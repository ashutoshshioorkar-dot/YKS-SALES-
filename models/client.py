from database import get_db


class Client:
    @staticmethod
    def get_all(search=None, status=None):
        conn = get_db()
        cur = conn.cursor()
        query = '''
            SELECT c.*,
                   (SELECT COUNT(*) FROM client_orders WHERE client_id = c.id) as order_count
            FROM clients c
            WHERE 1=1
        '''
        params = []
        if search:
            query += ' AND (c.brand_name ILIKE %s OR c.phone ILIKE %s OR c.email ILIKE %s)'
            search_term = f'%{search}%'
            params.extend([search_term, search_term, search_term])
        if status and status != 'All':
            query += ' AND c.status = %s'
            params.append(status)
        query += ' ORDER BY c.created_at DESC'
        cur.execute(query, params)
        rows = [dict(r) for r in cur.fetchall()]
        cur.close()
        conn.close()
        return rows

    @staticmethod
    def get_by_id(client_id):
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT * FROM clients WHERE id = %s', (client_id,))
        client = cur.fetchone()
        if client:
            client = dict(client)
            # Get orders
            cur.execute(
                'SELECT * FROM client_orders WHERE client_id = %s ORDER BY created_at DESC',
                (client_id,)
            )
            client['orders'] = [dict(o) for o in cur.fetchall()]
            # Get notes
            cur.execute(
                'SELECT * FROM notes WHERE entity_type = %s AND entity_id = %s ORDER BY created_at DESC',
                ('client', client_id)
            )
            client['notes'] = [dict(n) for n in cur.fetchall()]
        cur.close()
        conn.close()
        return client

    @staticmethod
    def create(data):
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            INSERT INTO clients (brand_name, brand_logo, phone, email, assigned_employee, status)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING *
        ''', (
            data.get('brand_name', ''),
            data.get('brand_logo', ''),
            data.get('phone', ''),
            data.get('email', ''),
            data.get('assigned_employee', ''),
            data.get('status', 'Active')
        ))
        row = dict(cur.fetchone())
        conn.commit()
        cur.close()
        conn.close()
        return row

    @staticmethod
    def update(client_id, data):
        conn = get_db()
        cur = conn.cursor()
        fields = []
        values = []
        allowed = ['brand_name', 'phone', 'email', 'assigned_employee', 'status', 'brand_logo']
        for key in allowed:
            if key in data:
                fields.append(f'{key} = %s')
                values.append(data[key])
        if not fields:
            cur.close()
            conn.close()
            return Client.get_by_id(client_id)
        fields.append('updated_at = CURRENT_TIMESTAMP')
        values.append(client_id)
        query = f"UPDATE clients SET {', '.join(fields)} WHERE id = %s RETURNING *"
        cur.execute(query, values)
        row = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        return dict(row) if row else None

from database import get_db


class Lead:
    @staticmethod
    def get_all(label_filter=None):
        conn = get_db()
        cur = conn.cursor()
        query = '''
            SELECT l.*,
                   (SELECT COUNT(*) FROM notes WHERE entity_type = 'lead' AND entity_id = l.id) as note_count
            FROM leads l
        '''
        params = []
        if label_filter and label_filter != 'All':
            query += ' WHERE l.label = %s'
            params.append(label_filter)
        query += ' ORDER BY l.created_at DESC'
        cur.execute(query, params)
        rows = cur.fetchall()
        cur.close()
        conn.close()
        return [dict(r) for r in rows]

    @staticmethod
    def get_by_id(lead_id):
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT * FROM leads WHERE id = %s', (lead_id,))
        lead = cur.fetchone()
        if lead:
            lead = dict(lead)
            # Get notes
            cur.execute(
                'SELECT * FROM notes WHERE entity_type = %s AND entity_id = %s ORDER BY created_at DESC',
                ('lead', lead_id)
            )
            lead['notes'] = [dict(n) for n in cur.fetchall()]
            # Get quotations
            cur.execute(
                'SELECT * FROM quotations WHERE lead_id = %s ORDER BY created_at DESC',
                (lead_id,)
            )
            quotations = [dict(q) for q in cur.fetchall()]
            for q in quotations:
                cur.execute(
                    'SELECT * FROM quotation_items WHERE quotation_id = %s',
                    (q['id'],)
                )
                q['items'] = [dict(i) for i in cur.fetchall()]
            lead['quotations'] = quotations
        cur.close()
        conn.close()
        return lead

    @staticmethod
    def create(data):
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            INSERT INTO leads (client_name, phone, original_message, lead_source)
            VALUES (%s, %s, %s, %s)
            RETURNING *
        ''', (
            data.get('client_name', ''),
            data.get('phone', ''),
            data.get('original_message', ''),
            data.get('lead_source', 'Other')
        ))
        row = dict(cur.fetchone())
        conn.commit()
        cur.close()
        conn.close()
        return row

    @staticmethod
    def update(lead_id, data):
        conn = get_db()
        cur = conn.cursor()
        # Build dynamic SET clause
        fields = []
        values = []
        allowed = ['label', 'assigned_to', 'contacted', 'sample_purchased']
        for key in allowed:
            if key in data:
                fields.append(f'{key} = %s')
                values.append(data[key])
        if not fields:
            cur.close()
            conn.close()
            return Lead.get_by_id(lead_id)
        fields.append('updated_at = CURRENT_TIMESTAMP')
        values.append(lead_id)
        query = f"UPDATE leads SET {', '.join(fields)} WHERE id = %s RETURNING *"
        cur.execute(query, values)
        row = cur.fetchone()
        conn.commit()
        cur.close()
        conn.close()
        return dict(row) if row else None

    @staticmethod
    def delete(lead_id):
        conn = get_db()
        cur = conn.cursor()
        # Delete related notes first
        cur.execute("DELETE FROM notes WHERE entity_type = 'lead' AND entity_id = %s", (lead_id,))
        cur.execute('DELETE FROM leads WHERE id = %s', (lead_id,))
        conn.commit()
        cur.close()
        conn.close()
        return True

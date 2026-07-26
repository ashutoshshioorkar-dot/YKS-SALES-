from database import get_db


class Quotation:
    @staticmethod
    def create(lead_id, items):
        conn = get_db()
        cur = conn.cursor()
        # Calculate grand total
        grand_total = sum(
            (item.get('quantity', 1) * item.get('price', 0)) for item in items
        )
        cur.execute('''
            INSERT INTO quotations (lead_id, grand_total)
            VALUES (%s, %s)
            RETURNING *
        ''', (lead_id, grand_total))
        quotation = dict(cur.fetchone())

        # Insert line items
        quotation_items = []
        for item in items:
            qty = item.get('quantity', 1)
            price = item.get('price', 0)
            subtotal = qty * price
            cur.execute('''
                INSERT INTO quotation_items (quotation_id, product_name, quantity, price, subtotal)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING *
            ''', (quotation['id'], item.get('product_name', ''), qty, price, subtotal))
            quotation_items.append(dict(cur.fetchone()))

        conn.commit()
        quotation['items'] = quotation_items
        cur.close()
        conn.close()
        return quotation

    @staticmethod
    def get_by_id(quotation_id):
        conn = get_db()
        cur = conn.cursor()
        cur.execute('SELECT * FROM quotations WHERE id = %s', (quotation_id,))
        quotation = cur.fetchone()
        if quotation:
            quotation = dict(quotation)
            cur.execute(
                'SELECT * FROM quotation_items WHERE quotation_id = %s ORDER BY id',
                (quotation_id,)
            )
            quotation['items'] = [dict(i) for i in cur.fetchall()]
            # Get lead info for PDF
            cur.execute('SELECT client_name, phone FROM leads WHERE id = %s', (quotation['lead_id'],))
            lead = cur.fetchone()
            if lead:
                quotation['client_name'] = lead['client_name']
                quotation['client_phone'] = lead['phone']
        cur.close()
        conn.close()
        return quotation

    @staticmethod
    def get_by_lead(lead_id):
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            'SELECT * FROM quotations WHERE lead_id = %s ORDER BY created_at DESC',
            (lead_id,)
        )
        rows = [dict(r) for r in cur.fetchall()]
        cur.close()
        conn.close()
        return rows

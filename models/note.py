from database import get_db


class Note:
    @staticmethod
    def get_by_entity(entity_type, entity_id):
        conn = get_db()
        cur = conn.cursor()
        cur.execute(
            'SELECT * FROM notes WHERE entity_type = %s AND entity_id = %s ORDER BY created_at DESC',
            (entity_type, entity_id)
        )
        rows = [dict(r) for r in cur.fetchall()]
        cur.close()
        conn.close()
        return rows

    @staticmethod
    def create(entity_type, entity_id, note_text):
        conn = get_db()
        cur = conn.cursor()
        cur.execute('''
            INSERT INTO notes (entity_type, entity_id, note_text)
            VALUES (%s, %s, %s)
            RETURNING *
        ''', (entity_type, entity_id, note_text))
        row = dict(cur.fetchone())
        conn.commit()
        cur.close()
        conn.close()
        return row

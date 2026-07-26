import psycopg2
from psycopg2.extras import RealDictCursor
from config import Config


def get_db():
    """Get a new database connection with RealDictCursor."""
    conn = psycopg2.connect(Config.DATABASE_URL, cursor_factory=RealDictCursor)
    conn.autocommit = False
    return conn


def init_db():
    """Create all tables if they don't exist."""
    conn = get_db()
    cur = conn.cursor()

    cur.execute('''
        CREATE TABLE IF NOT EXISTS leads (
            id              SERIAL PRIMARY KEY,
            client_name     VARCHAR(255) NOT NULL,
            phone           VARCHAR(50) NOT NULL,
            original_message TEXT DEFAULT '',
            lead_source     VARCHAR(50) NOT NULL DEFAULT 'Other',
            label           VARCHAR(50) NOT NULL DEFAULT 'New Lead',
            assigned_to     VARCHAR(255) DEFAULT '',
            contacted       BOOLEAN DEFAULT FALSE,
            sample_purchased BOOLEAN DEFAULT FALSE,
            created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cur.execute('''
        CREATE TABLE IF NOT EXISTS notes (
            id              SERIAL PRIMARY KEY,
            entity_type     VARCHAR(50) NOT NULL DEFAULT 'lead',
            entity_id       INTEGER NOT NULL,
            note_text       TEXT NOT NULL,
            created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cur.execute('''
        CREATE TABLE IF NOT EXISTS quotations (
            id              SERIAL PRIMARY KEY,
            lead_id         INTEGER NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
            grand_total     NUMERIC(12,2) DEFAULT 0,
            created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cur.execute('''
        CREATE TABLE IF NOT EXISTS quotation_items (
            id              SERIAL PRIMARY KEY,
            quotation_id    INTEGER NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
            product_name    VARCHAR(255) NOT NULL,
            quantity        INTEGER DEFAULT 1,
            price           NUMERIC(12,2) DEFAULT 0,
            subtotal        NUMERIC(12,2) DEFAULT 0
        )
    ''')

    cur.execute('''
        CREATE TABLE IF NOT EXISTS clients (
            id              SERIAL PRIMARY KEY,
            brand_name      VARCHAR(255) NOT NULL,
            brand_logo      VARCHAR(255) DEFAULT '',
            phone           VARCHAR(50) NOT NULL,
            email           VARCHAR(255) DEFAULT '',
            assigned_employee VARCHAR(255) DEFAULT '',
            status          VARCHAR(50) NOT NULL DEFAULT 'Active',
            created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    cur.execute('''
        CREATE TABLE IF NOT EXISTS client_orders (
            id              SERIAL PRIMARY KEY,
            client_id       INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
            order_ref       VARCHAR(100),
            amount          NUMERIC(12,2) DEFAULT 0,
            status          VARCHAR(50) DEFAULT 'Pending',
            created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    conn.commit()
    cur.close()
    conn.close()
    print("Database tables initialized successfully.")

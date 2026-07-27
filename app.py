import os
from flask import Flask
from config import Config
from database import init_db
from flask.json.provider import DefaultJSONProvider
from datetime import datetime, date
from decimal import Decimal


class CustomJSONProvider(DefaultJSONProvider):
    """Custom JSON encoder that handles datetime and Decimal objects."""
    def default(self, obj):
        if isinstance(obj, (datetime, date)):
            return obj.isoformat()
        if isinstance(obj, Decimal):
            return float(obj)
        return super().default(obj)


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    # Ensure upload folder exists
    os.makedirs(app.config.get('UPLOAD_FOLDER', 'static/uploads'), exist_ok=True)

    # Custom JSON serializer
    app.json = CustomJSONProvider(app)

    # Register blueprints
    from routes.dashboard import dashboard_bp
    from routes.leads_api import leads_bp
    from routes.clients_api import clients_bp
    from routes.quotations_api import quotations_bp

    app.register_blueprint(dashboard_bp)
    app.register_blueprint(leads_bp)
    app.register_blueprint(clients_bp)
    app.register_blueprint(quotations_bp)

    return app

# Expose app instance for gunicorn
app = create_app()

@app.route('/setup-db-force')
def setup_db_force():
    try:
        init_db()
        return "Database tables initialized successfully on Railway!"
    except Exception as e:
        return f"Failed to initialize database: {str(e)}"
if __name__ == '__main__':
    try:
        init_db()
    except Exception as e:
        print(f"Warning: Database initialization error: {e}")
        print("Make sure PostgreSQL is running.")
    
    # FIX: Read the dynamic port assigned by Railway, fallback to 5000 for local testing
    port = int(os.environ.get("PORT", 5000))
    
    print(f"YKS Sales OS running on port {port}")
    # FIX: Bind host to 0.0.0.0 so Railway can route traffic into the container
    app.run(host="0.0.0.0", port=port, debug=False) 

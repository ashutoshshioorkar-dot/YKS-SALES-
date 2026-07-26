import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'yks-sales-os-dev-key-2026')
    DATABASE_URL = os.environ.get('DATABASE_URL', 'postgresql://postgres:postgres123@localhost:5432/yks_sales')
    UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static', 'uploads')
    MAX_CONTENT_LENGTH = 5 * 1024 * 1024  # 5MB max upload
    SLA_DURATION_HOURS = 24

import datetime

def format_datetime(dt):
    if isinstance(dt, (datetime.datetime, datetime.date)):
        return dt.isoformat()
    return dt

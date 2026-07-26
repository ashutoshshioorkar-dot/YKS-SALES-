# YKS Sales OS

A comprehensive Sales Operating System built with Flask and PostgreSQL for managing leads, clients, and quotations.

## Features
- **Dashboard**: Overview of sales metrics and activities.
- **Lead Management**: Track and manage potential customers.
- **Client Management**: Maintain records of active clients and their orders.
- **Quotations**: Generate and manage sales quotations (PDF generation supported).

## Tech Stack
- **Backend**: Python, Flask
- **Database**: PostgreSQL
- **PDF Generation**: ReportLab
- **Server**: Gunicorn (for production)

## Local Development Setup

### 1. Prerequisites
- Python 3.8+
- PostgreSQL server running locally

### 2. Installation

Clone the repository:
```bash
git clone <your-repo-url>
cd sales
```

Create a virtual environment and activate it:
```bash
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate
```

Install the dependencies:
```bash
pip install -r requirements.txt
```

### 3. Environment Variables
Create a `.env` file in the root directory (this is ignored by Git) and add your configurations:
```env
SECRET_KEY=your_secret_key_here
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/yks_sales
```
*(Make sure to update the database URL with your actual PostgreSQL username and password)*

### 4. Database Setup
Create the PostgreSQL database manually:
```bash
createdb yks_sales
```
*(Alternatively, you can run `python setup_db.py` to create the database locally)*

### 5. Running the Application
Start the Flask development server:
```bash
python app.py
```

The application will be running at `http://localhost:5000`. 
(The application tables will automatically initialize the first time you run `app.py` in development mode).

## Deployment (Railway)
This project is configured to run on [Railway](https://railway.app) using a `Procfile` and `gunicorn`.
1. Link your GitHub repository to a new Railway project.
2. Add a PostgreSQL plugin in Railway.
3. Map the Railway `DATABASE_URL` to your app's variables and set a `SECRET_KEY`.
4. Run `python -c "from database import init_db; init_db()"` via the Railway Command Palette to set up the database tables on your first deployment.

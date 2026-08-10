# Viajes Dayana

Full-stack travel reservation management system scaffold.

## Backend (Django)

- Django REST API
- MySQL database support
- Role-based access control (admin, agencia, cliente)
- Token authentication
- Audit logging via Django signals and MySQL triggers

### Setup

1. Create a Python virtual environment:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```
2. Install dependencies:
   ```powershell
   pip install -r backend\requirements.txt
   ```
3. Copy and configure environment variables:
   ```powershell
   copy backend\.env.example backend\.env
   ```
4. Run migrations:
   ```powershell
   cd backend
   python manage.py migrate
   ```
5. Create a superuser:
   ```powershell
   python manage.py createsuperuser
   ```
6. (Opcional) Poblar la base de datos con datos de ejemplo:
   ```powershell
   python manage.py seed
   ```
   Esto crea una agencia (`agencia1`), varios `viajes` de ejemplo y usuarios `cliente1..3` con contraseñas `clientpass`.
6. Run the backend server:
   ```powershell
   python manage.py runserver
   ```

## Frontend (React + Vite + TailwindCSS)

- React SPA with auth pages
- Dashboard for viajes and reservas
- TailwindCSS styling

### Setup

1. Install dependencies:
   ```powershell
   cd frontend
   npm install
   ```
2. Run the frontend dev server:
   ```powershell
   npm run dev
   ```

## Notes

- Backend API is exposed at `http://localhost:8000/api/`
- Frontend defaults to `http://localhost:5173`
- Use the Django admin at `http://localhost:8000/admin/`

# Gym Management System - Backend

FastAPI backend for the Gym Management System.

## 🚀 Quick Start

### Installation

#### Option A: Using UV (⚡ Recommended - 10-100x Faster!)

1. Install UV:
```bash
# Windows PowerShell
powershell -c "irm https://astral.sh/uv/install.ps1 | iex"

# Or using pip
pip install uv
```

2. Sync dependencies (one command does everything!):
```bash
uv sync
```

This automatically:
- ✅ Creates `.venv` virtual environment
- ✅ Reads `pyproject.toml`
- ✅ Creates `uv.lock` for reproducibility
- ✅ Installs all dependencies

3. Activate virtual environment:
```bash
# Windows
.venv\Scripts\activate

# Mac/Linux
source .venv/bin/activate
```

**See [UV_SETUP.md](./UV_SETUP.md) for detailed UV guide.**

#### Option B: Using pip (Traditional)

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Create database:
```sql
CREATE DATABASE gym_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

5. Run migrations:
```bash
alembic upgrade head
```

6. Start server:
```bash
uvicorn app.main:app --reload
```

## 📚 API Documentation

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## 🗄️ Database Migrations

### Create a new migration:
```bash
alembic revision --autogenerate -m "description"
```

### Apply migrations:
```bash
alembic upgrade head
```

### Rollback migration:
```bash
alembic downgrade -1
```

## 🧪 Running Tests

```bash
pytest
```

With coverage:
```bash
pytest --cov=app tests/
```

## 📁 Project Structure

```
app/
├── api/
│   └── v1/
│       ├── endpoints/      # API route handlers
│       └── dependencies/   # Dependency injection
├── core/
│   ├── config.py          # Configuration
│   ├── database.py        # Database connection
│   ├── security.py        # Auth utilities
│   └── exceptions.py      # Custom exceptions
├── models/                # SQLAlchemy models
├── schemas/               # Pydantic schemas
├── services/              # Business logic
├── crud/                  # Database operations
└── utils/                 # Utility functions
```

## 🔑 Environment Variables

Required variables in `.env`:

```env
# Database
DATABASE_URL=mysql+pymysql://user:password@localhost:3306/gym_management

# Security
SECRET_KEY=your-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# CORS
BACKEND_CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

## 🛠️ Development

### Code Style
Follow PEP 8 guidelines.

### Adding a new endpoint:

1. Create model in `app/models/`
2. Create schema in `app/schemas/`
3. Create CRUD operations in `app/crud/`
4. Create service logic in `app/services/`
5. Create endpoint in `app/api/v1/endpoints/`
6. Register router in `app/api/v1/router.py`

## 📝 API Endpoints

### Authentication
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/register` - Register
- `POST /api/v1/auth/logout` - Logout

### Users
- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/{id}` - Get user by ID
- `POST /api/v1/users` - Create user
- `PUT /api/v1/users/{id}` - Update user
- `DELETE /api/v1/users/{id}` - Delete user

### Branches
- `GET /api/v1/branches` - Get all branches
- `POST /api/v1/branches` - Create branch
- `GET /api/v1/branches/{id}` - Get branch
- `PUT /api/v1/branches/{id}` - Update branch

### Memberships
- `GET /api/v1/memberships` - Get memberships
- `POST /api/v1/memberships` - Create membership
- `PUT /api/v1/memberships/{id}` - Update membership
- `POST /api/v1/memberships/{id}/renew` - Renew membership

### Attendance
- `POST /api/v1/attendance/check-in` - Check-in
- `POST /api/v1/attendance/check-out` - Check-out
- `GET /api/v1/attendance` - Get attendance records

### Payments
- `POST /api/v1/payments` - Record payment
- `GET /api/v1/payments/{id}` - Get payment
- `POST /api/v1/payments/generate-invoice` - Generate invoice

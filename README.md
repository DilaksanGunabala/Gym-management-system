# Gym Management System - MVP

A comprehensive web-based gym management system for multi-branch gym operations.

## 📋 Project Overview

This system enables management of members, staff, attendance, payments, and operations across multiple gym branches.

### Target Users
- **Super Admin**: Full system access across all branches
- **Branch Manager**: Access to specific branch data
- **Trainer**: Limited access to assigned members
- **Member**: Personal dashboard with own data

## 🏗️ Architecture

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **Database**: MySQL 8.0+
- **Authentication**: JWT-based
- **ORM**: SQLAlchemy with Alembic migrations

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand

## 🚀 Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+
- MySQL 8.0+
- Git

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file from example:
```bash
cp .env.example .env
```

5. Update database credentials in `.env`

6. Run migrations:
```bash
alembic upgrade head
```

7. Start the server:
```bash
uvicorn app.main:app --reload
```

Backend will run at: `http://localhost:8000`
API Documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file:
```bash
cp .env.local.example .env.local
```

4. Start development server:
```bash
npm run dev
```

Frontend will run at: `http://localhost:3000`

## 📁 Project Structure

```
GymManagementSystem/
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/            # API endpoints
│   │   ├── core/           # Core configuration
│   │   ├── models/         # Database models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # Business logic
│   │   ├── crud/           # Database operations
│   │   └── utils/          # Utilities
│   ├── alembic/            # Database migrations
│   └── tests/              # Tests
├── frontend/               # Next.js frontend
│   ├── app/                # App router pages
│   ├── components/         # React components
│   ├── lib/                # Utilities and hooks
│   ├── store/              # State management
│   └── styles/             # Global styles
└── docs/                   # Documentation
```

## 🎯 MVP Features

### Core Functionality
- ✅ Authentication & Authorization (JWT, Role-based)
- ✅ Branch Management
- ✅ Member Management (CRUD, status tracking)
- ✅ Membership Plans & Assignment
- ✅ Attendance Tracking (Manual & QR Code)
- ✅ Payment Recording & Invoice Generation
- ✅ Role-specific Dashboards
- ✅ Basic Reporting

### Excluded from MVP
- ❌ Biometric attendance
- ❌ Online payment gateway
- ❌ Class scheduling
- ❌ Email/SMS notifications
- ❌ Advanced analytics
- ❌ Freeze management
- ❌ Mobile app

## 🗄️ Database Schema

Main tables:
- `roles` - User roles and permissions
- `users` - All system users
- `branches` - Gym branches
- `trainers` - Trainer profiles
- `membership_plans` - Available plans
- `memberships` - Active memberships
- `attendance` - Check-in records
- `payments` - Payment transactions
- `invoices` - Generated invoices

## 🔐 Security

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control (RBAC)
- HTTPS encryption
- SQL injection prevention
- XSS protection
- CSRF tokens

## 📚 API Documentation

Once the backend is running, visit:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 🧪 Testing

### Backend Tests
```bash
cd backend
pytest
```

### Frontend Tests
```bash
cd frontend
npm test
```

## 📝 Sprint Plan

- **Sprint 0**: Planning & Setup (3-4 days)
- **Sprint 1**: Database & Authentication (Week 1)
- **Sprint 2**: Branch & Member Management (Week 2)
- **Sprint 3**: Memberships & Attendance (Week 3)
- **Sprint 4**: Payments & Invoices (Week 4)
- **Sprint 5**: Dashboards & Reports (Week 5)
- **Sprint 6**: Testing & Deployment (Week 6)

## 🤝 Contributing

This is a private project. For any queries, contact the project owner.

## 📄 License

Private and Confidential

## 🆘 Support

For issues or questions, create an issue in the project repository.
# Gym-management-system
# 🏋️ Gym Management System - Project Overview

## 📌 Project Summary

A comprehensive web-based gym management system designed for multi-branch gym operations. This MVP focuses on core functionality needed to manage daily gym operations efficiently.

**Version**: 0.1.0 (MVP)
**Timeline**: 6 weeks (6 sprints)
**Target**: 5 gym branches, 1000+ users

---

## 🎯 Core Objectives

1. **Digitize Operations**: Replace manual/Excel-based processes
2. **Multi-Branch Support**: Centralized system for multiple locations
3. **Role-Based Access**: Different dashboards for different user types
4. **Real-Time Tracking**: Attendance, payments, membership status
5. **Scalable Foundation**: Built for future enhancements

---

## 👥 User Roles

| Role | Access Level | Key Functions |
|------|-------------|---------------|
| **Super Admin** | All branches | System configuration, branch management, global analytics |
| **Branch Manager** | Single branch | Member management, attendance, payments, reports |
| **Trainer** | Assigned members | View member details, track progress |
| **Member** | Own data | View membership, attendance, payments, profile |

---

## ✨ MVP Features

### ✅ Included in MVP

#### 1. Authentication & Authorization
- JWT-based login/logout
- Role-based access control
- Branch-based data isolation

#### 2. Branch Management
- Create and manage branches
- Assign branch managers
- View branch statistics

#### 3. Member Management
- CRUD operations for members
- Status tracking (Active/Inactive/Expired/Suspended)
- Assign members to branches
- Assign trainers to members

#### 4. Membership Management
- Define membership plans (Monthly/Quarterly/Yearly)
- Plan categories (Basic/Premium/VIP)
- Assign memberships to members
- Track start/end dates
- Manual renewal process

#### 5. Attendance Tracking
- Manual check-in by staff
- QR code-based check-in
- Attendance history per member
- Daily attendance list per branch
- Check-in/check-out timestamps

#### 6. Payment & Billing
- Record payments (Cash/Card)
- Payment methods tracking
- Generate PDF invoices
- Payment history
- Link payments to memberships

#### 7. Dashboards
- **Super Admin**: System overview, all branches
- **Branch Manager**: Branch stats, daily operations
- **Trainer**: Assigned members list
- **Member**: Personal stats, membership info

#### 8. Reports
- Daily attendance report
- Monthly revenue report
- Expiring memberships list

### ❌ Excluded from MVP (Future Enhancements)

- ❌ Online payment gateway integration
- ❌ Biometric attendance
- ❌ Email/SMS notifications
- ❌ Class scheduling and booking
- ❌ Membership freeze/hold
- ❌ Equipment inventory management
- ❌ Lead management system
- ❌ Body measurements tracking
- ❌ Advanced analytics and predictions
- ❌ Mobile application
- ❌ WhatsApp integration

---

## 🏗️ Technical Architecture

### Backend Stack
```
Language:     Python 3.10+
Framework:    FastAPI
Database:     MySQL 8.0+
ORM:          SQLAlchemy
Migrations:   Alembic
Auth:         JWT (python-jose)
Password:     bcrypt (passlib)
Validation:   Pydantic
```

### Frontend Stack
```
Framework:    Next.js 14+ (App Router)
Language:     TypeScript
Styling:      Tailwind CSS
State:        Zustand
HTTP Client:  Axios
Date Utils:   date-fns
QR Codes:     qrcode.react
```

### Infrastructure
```
Backend API:  http://localhost:8000
Frontend:     http://localhost:3000
Database:     MySQL Server (local/cloud)
```

---

## 📊 Database Schema

### Core Tables (9)

1. **roles** - User roles and permissions
2. **users** - All system users (members, staff, admins)
3. **branches** - Gym branch information
4. **trainers** - Trainer-specific data
5. **membership_plans** - Available membership types
6. **memberships** - Active membership records
7. **attendance** - Check-in/check-out logs
8. **payments** - Payment transactions
9. **invoices** - Generated invoices

### Relationships

```
users (1) ←→ (many) memberships
users (1) ←→ (many) attendance
users (1) ←→ (many) payments
branches (1) ←→ (many) users
branches (1) ←→ (many) memberships
membership_plans (1) ←→ (many) memberships
trainers (many) ←→ (many) users (trainer_members)
```

---

## 📁 Project Structure

```
GymManagementSystem/
│
├── backend/                    # FastAPI Backend
│   ├── app/
│   │   ├── api/               # API endpoints
│   │   ├── core/              # Configuration & security
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── services/          # Business logic
│   │   ├── crud/              # Database operations
│   │   └── utils/             # Helper functions
│   ├── alembic/               # Database migrations
│   ├── tests/                 # Backend tests
│   ├── requirements.txt       # Python dependencies
│   ├── .env.example           # Environment template
│   └── README.md
│
├── frontend/                   # Next.js Frontend
│   ├── app/                   # App router pages
│   │   ├── (auth)/           # Authentication pages
│   │   └── (dashboard)/      # Dashboard pages
│   ├── components/            # React components
│   │   ├── ui/               # Reusable UI
│   │   ├── layout/           # Layout components
│   │   ├── features/         # Feature components
│   │   └── shared/           # Shared components
│   ├── lib/                   # Utilities
│   │   ├── api/              # API clients
│   │   ├── hooks/            # Custom hooks
│   │   ├── types/            # TypeScript types
│   │   └── utils/            # Helpers
│   ├── store/                 # State management
│   ├── styles/                # Global styles
│   ├── package.json           # Node dependencies
│   ├── .env.local.example     # Environment template
│   └── README.md
│
├── database_schema.sql        # Complete SQL schema
├── SETUP_GUIDE.md            # Detailed setup instructions
├── PROJECT_OVERVIEW.md       # This file
├── README.md                 # Main documentation
└── .gitignore                # Git ignore rules
```

---

## 🚀 Sprint Plan (6 Weeks)

### Sprint 0: Planning & Setup (3-4 Days)
- ✅ Finalize MVP scope
- ✅ Set up project structure
- ✅ Create database design
- ✅ Initialize repositories

### Sprint 1: Database & Authentication (Week 1)
- Create database schema
- Implement user models
- Build authentication system
- JWT token management
- Role-based access control

### Sprint 2: Branch & Member Management (Week 2)
- Branch CRUD operations
- Member CRUD operations
- Trainer assignment
- Branch-member associations
- Admin UI implementation

### Sprint 3: Memberships & Attendance (Week 3)
- Membership plan management
- Membership assignment
- Attendance check-in system
- QR code generation
- Attendance history tracking

### Sprint 4: Payments & Invoices (Week 4)
- Payment recording
- Invoice generation (PDF)
- Payment history
- Invoice management
- Payment tracking UI

### Sprint 5: Dashboards & Reports (Week 5)
- Super Admin dashboard
- Branch Manager dashboard
- Trainer dashboard
- Member dashboard
- Basic reports implementation

### Sprint 6: Testing & Deployment (Week 6)
- Comprehensive testing
- Bug fixes
- Documentation
- Deployment setup
- Demo preparation

---

## 🔐 Security Features

- **Password Security**: bcrypt hashing
- **Authentication**: JWT tokens
- **Authorization**: Role-based access control (RBAC)
- **Data Isolation**: Branch-based data separation
- **SQL Injection**: Parameterized queries (SQLAlchemy)
- **XSS Protection**: React auto-escaping
- **CORS**: Configured origins only
- **HTTPS**: Required in production

---

## 📈 Performance Targets

- **Page Load**: < 2 seconds
- **API Response**: < 500ms
- **Concurrent Users**: 1000+
- **Database Queries**: Optimized with indexes
- **Pagination**: 50-100 items per page

---

## 🔄 Development Workflow

### Starting Development
```bash
# Terminal 1 - Backend
cd backend
source venv/bin/activate
uvicorn app.main:app --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Making Changes
1. Create feature branch
2. Make changes
3. Test locally
4. Commit with clear message
5. Push and create PR

### Database Changes
```bash
# 1. Modify models
# 2. Generate migration
alembic revision --autogenerate -m "description"

# 3. Review migration
# 4. Apply migration
alembic upgrade head
```

---

## 📊 Success Metrics

### MVP Success Criteria
- ✅ Branch staff can operate without Excel
- ✅ Attendance is accurately recorded
- ✅ Membership expiry is visible
- ✅ Payments are traceable per member
- ✅ System supports 1000+ users
- ✅ All core features functional
- ✅ Role-based access working
- ✅ Reports generate correctly

---

## 🎓 Learning Resources

### Backend Development
- FastAPI Docs: https://fastapi.tiangolo.com/
- SQLAlchemy: https://docs.sqlalchemy.org/
- Alembic: https://alembic.sqlalchemy.org/

### Frontend Development
- Next.js: https://nextjs.org/docs
- React: https://react.dev/
- Tailwind CSS: https://tailwindcss.com/docs

### Database
- MySQL Docs: https://dev.mysql.com/doc/

---

## 🚦 Current Status

**Phase**: ✅ Sprint 0 - Complete
**Next**: Sprint 1 - Database & Authentication

### Completed
- ✅ Project structure created
- ✅ Backend skeleton ready
- ✅ Frontend skeleton ready
- ✅ Database schema designed
- ✅ Documentation written
- ✅ Environment configured

### Pending
- ⏳ Database implementation
- ⏳ Authentication system
- ⏳ API endpoints
- ⏳ UI components
- ⏳ Testing
- ⏳ Deployment

---

## 📞 Quick Reference

### URLs
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Frontend**: http://localhost:3000

### Default Credentials (After Setup)
- **Admin Email**: admin@gym.com
- **Password**: (Set during initial setup)

### Important Commands
```bash
# Backend
uvicorn app.main:app --reload
alembic upgrade head
pytest

# Frontend
npm run dev
npm run build
npm run lint
```

---

## 📝 Next Steps

1. ✅ Review project structure
2. ⏳ Set up development environment
3. ⏳ Create initial database
4. ⏳ Start Sprint 1 development
5. ⏳ Implement authentication
6. ⏳ Build first API endpoints

---

## 📚 Additional Documentation

- [README.md](./README.md) - Main documentation
- [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Detailed setup instructions
- [backend/README.md](./backend/README.md) - Backend documentation
- [frontend/README.md](./frontend/README.md) - Frontend documentation
- [database_schema.sql](./database_schema.sql) - Complete database schema

---

## 🎯 Vision

This MVP lays the foundation for a comprehensive gym management platform. Future enhancements will include mobile apps, advanced analytics, automated notifications, and integration with fitness wearables.

**Built with ❤️ for gym owners and members**

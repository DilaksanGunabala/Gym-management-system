# 🚀 Complete Setup Guide - Gym Management System

This guide will walk you through setting up the complete Gym Management System from scratch.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.10 or higher**: [Download Python](https://www.python.org/downloads/)
- **Node.js 18 or higher**: [Download Node.js](https://nodejs.org/)
- **MySQL 8.0 or higher**: [Download MySQL](https://dev.mysql.com/downloads/)
- **Git**: [Download Git](https://git-scm.com/downloads/)

Verify installations:
```bash
python --version
node --version
npm --version
mysql --version
git --version
```

---

## 🗄️ Step 1: Database Setup

### 1.1 Start MySQL Server

**Windows:**
- Start MySQL from Services or MySQL Workbench

**Mac/Linux:**
```bash
sudo systemctl start mysql
# or
mysql.server start
```

### 1.2 Create Database

Login to MySQL:
```bash
mysql -u root -p
```

Create the database:
```sql
CREATE DATABASE gym_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'gym_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON gym_management.* TO 'gym_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

## 🐍 Step 2: Backend Setup

### 2.1 Navigate to Backend Directory
```bash
cd backend
```

### 2.2 Create Virtual Environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**Mac/Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

### 2.3 Install Dependencies
```bash
pip install -r requirements.txt
```

### 2.4 Configure Environment

Copy the example environment file:
```bash
cp .env.example .env
```

Edit `.env` with your settings:
```env
# Database
DATABASE_URL=mysql+pymysql://gym_user:your_secure_password@localhost:3306/gym_management

# Security (Generate a secure secret key)
SECRET_KEY=your-super-secret-key-change-this
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080

# CORS
BACKEND_CORS_ORIGINS=http://localhost:3000,http://localhost:3001
```

**Generate a secure SECRET_KEY:**
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 2.5 Initialize Database

Run database migrations:
```bash
alembic upgrade head
```

### 2.6 (Optional) Seed Initial Data

You can create a seed script to add initial roles, branches, and admin user.

### 2.7 Start Backend Server
```bash
uvicorn app.main:app --reload
```

The backend should now be running at:
- API: http://localhost:8000
- Documentation: http://localhost:8000/docs
- Alternative docs: http://localhost:8000/redoc

---

## 🎨 Step 3: Frontend Setup

### 3.1 Open New Terminal

Keep the backend running and open a new terminal window.

### 3.2 Navigate to Frontend Directory
```bash
cd frontend
```

### 3.3 Install Dependencies
```bash
npm install
```

If you encounter errors, try:
```bash
npm install --legacy-peer-deps
```

### 3.4 Configure Environment

Copy the example environment file:
```bash
cp .env.local.example .env.local
```

The default configuration should work:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 3.5 Start Frontend Server
```bash
npm run dev
```

The frontend should now be running at:
- Application: http://localhost:3000

---

## ✅ Step 4: Verify Installation

### 4.1 Check Backend Health
```bash
curl http://localhost:8000/health
```

Should return:
```json
{"status": "healthy"}
```

### 4.2 Check API Documentation
Visit: http://localhost:8000/docs

You should see the Swagger UI with all API endpoints.

### 4.3 Check Frontend
Visit: http://localhost:3000

You should see the Gym Management System homepage.

---

## 🔧 Step 5: Initial Configuration

### 5.1 Create Initial Roles (via MySQL)

```sql
USE gym_management;

INSERT INTO roles (name, description, permissions) VALUES
('Super Admin', 'Full system access', '{"all": true}'),
('Branch Manager', 'Branch management access', '{"branch": true, "members": true}'),
('Trainer', 'Trainer access', '{"members": "assigned"}'),
('Member', 'Member access', '{"own_data": true}');
```

### 5.2 Create Super Admin User (via API)

Use the API documentation at http://localhost:8000/docs:

1. Go to `/api/v1/auth/register` endpoint
2. Click "Try it out"
3. Enter admin details:
```json
{
  "email": "admin@gym.com",
  "password": "SecurePassword123!",
  "first_name": "System",
  "last_name": "Admin",
  "phone": "1234567890",
  "role_id": 1
}
```
4. Execute and note the response

### 5.3 Login

1. Visit http://localhost:3000/login
2. Enter credentials
3. You should be redirected to the dashboard

---

## 🚨 Troubleshooting

### Backend Issues

**Problem: `ModuleNotFoundError: No module named 'app'`**
```bash
# Make sure you're in the backend directory and venv is activated
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
```

**Problem: Database connection error**
- Check MySQL is running: `sudo systemctl status mysql`
- Verify credentials in `.env` file
- Test connection: `mysql -u gym_user -p gym_management`

**Problem: Alembic migration fails**
```bash
# Reset migrations (WARNING: Deletes all data)
alembic downgrade base
alembic upgrade head
```

### Frontend Issues

**Problem: `Module not found` errors**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Problem: `Cannot connect to backend`**
- Verify backend is running: http://localhost:8000/health
- Check `.env.local` has correct API URL
- Check browser console for CORS errors

**Problem: Port 3000 already in use**
```bash
# Use different port
npm run dev -- -p 3001
# Then update BACKEND_CORS_ORIGINS in backend/.env
```

---

## 🎯 Next Steps

1. **Create Initial Data**:
   - Add branches
   - Add membership plans
   - Add staff members

2. **Test Core Flows**:
   - Member registration
   - Membership assignment
   - Attendance check-in
   - Payment recording

3. **Customize**:
   - Update branding colors in `tailwind.config.js`
   - Add gym logo
   - Configure email settings (for future features)

---

## 📚 Development Workflow

### Starting Development

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate
uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Making Changes

**Backend:**
1. Make changes to code
2. Backend auto-reloads
3. Test via http://localhost:8000/docs

**Frontend:**
1. Make changes to code
2. Frontend auto-reloads
3. Check browser at http://localhost:3000

**Database Schema Changes:**
1. Modify models in `backend/app/models/`
2. Create migration: `alembic revision --autogenerate -m "description"`
3. Review migration in `alembic/versions/`
4. Apply: `alembic upgrade head`

---

## 🔐 Security Notes

1. **Never commit `.env` files** - They contain secrets
2. **Change default passwords** - Use strong passwords
3. **Use HTTPS in production** - Not just HTTP
4. **Rotate SECRET_KEY** - Periodically change it
5. **Backup database regularly** - Protect your data

---

## 🆘 Getting Help

If you encounter issues:

1. Check the error message carefully
2. Review logs:
   - Backend: Terminal output
   - Frontend: Browser console (F12)
3. Verify all services are running
4. Check database connectivity
5. Review this guide for common issues

---

## 📝 Configuration Checklist

Before going to production:

- [ ] Change SECRET_KEY to strong random value
- [ ] Update database credentials
- [ ] Configure proper CORS origins
- [ ] Set up SSL/HTTPS
- [ ] Configure email service
- [ ] Set up backup strategy
- [ ] Configure monitoring
- [ ] Review security settings
- [ ] Test all features
- [ ] Document custom changes

---

## 🎉 You're Ready!

Your Gym Management System is now set up and running!

- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- Frontend: http://localhost:3000

Happy coding! 🚀

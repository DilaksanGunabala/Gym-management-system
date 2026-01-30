# ⚡ Quick Start Guide - Gym Management System

Get your Gym Management System up and running in **15 minutes**!

## 🎯 Prerequisites Checklist

Make sure you have these installed:
- [ ] Python 3.10+ (`python --version`)
- [ ] Node.js 18+ (`node --version`)
- [ ] MySQL 8.0+ (`mysql --version`)
- [ ] Git (`git --version`)

---

## 🚀 5-Step Quick Setup

### Step 1: Database (2 minutes)

```bash
# Login to MySQL
mysql -u root -p

# Run these commands
CREATE DATABASE gym_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# Import the schema
mysql -u root -p gym_management < database_schema.sql
```

### Step 2: Backend (5 minutes)

#### Option A: Using UV (⚡ Recommended - 10-100x Faster!)

```bash
# Install UV first (one-time setup)
powershell -c "irm https://astral.sh/uv/install.ps1 | iex"

# Navigate to backend
cd backend

# Sync all dependencies (creates venv + installs packages in one command!)
uv sync

# Activate virtual environment (UV creates .venv by default)
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # Mac/Linux

# Copy environment file (use your username)
copy .env.kobinath .env  # or .env.dilakshan, .env.rajeevan, .env.vibulan

# Run migrations
alembic upgrade head

# Start backend
uvicorn app.main:app --reload
```

**What `uv sync` does:**
- ✅ Reads `pyproject.toml`
- ✅ Creates `.venv` directory
- ✅ Creates `uv.lock` for reproducible builds
- ✅ Installs all dependencies (2-3 seconds!)

#### Option B: Using pip (Traditional)

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file (use your username)
copy .env.kobinath .env  # or .env.dilakshan, .env.rajeevan, .env.vibulan

# Run migrations
alembic upgrade head

# Start backend
uvicorn app.main:app --reload
```

**Note:** UV is 10-100x faster! See [backend/UV_SETUP.md](backend/UV_SETUP.md) for details.

✅ Backend running at: http://localhost:8000
✅ API Docs at: http://localhost:8000/docs

### Step 3: Frontend (5 minutes)

Open a **new terminal**:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.local.example .env.local

# Start frontend
npm run dev
```

✅ Frontend running at: http://localhost:3000

### Step 4: Create Admin User (2 minutes)

Visit: http://localhost:8000/docs

1. Find `/api/v1/auth/register` endpoint
2. Click "Try it out"
3. Use this data:
```json
{
  "email": "admin@gym.com",
  "password": "Admin@123",
  "first_name": "Super",
  "last_name": "Admin",
  "phone": "9999999999",
  "role_id": 1
}
```
4. Click "Execute"

### Step 5: Login (1 minute)

1. Visit: http://localhost:3000
2. Click "Login"
3. Enter:
   - Email: `admin@gym.com`
   - Password: `Admin@123`
4. 🎉 You're in!

---

## 🎯 What You Can Do Now

### View the System
- ✅ Backend API: http://localhost:8000
- ✅ API Documentation: http://localhost:8000/docs
- ✅ Frontend App: http://localhost:3000

### Test Core Features
1. **User Management**: Create members and staff
2. **Branch Management**: Add gym branches
3. **Membership Plans**: Define pricing
4. **Attendance**: Record check-ins
5. **Payments**: Track transactions

---

## 🔧 Quick Troubleshooting

### Backend Won't Start?
```bash
# Check if venv is activated
which python  # Should show venv path

# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Check database connection
mysql -u root -p gym_management
```

### Frontend Won't Start?
```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install

# Try different port
npm run dev -- -p 3001
```

### Can't Connect to API?
- Check backend is running: http://localhost:8000/health
- Verify `.env.local` has: `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`
- Check browser console for CORS errors

### Database Errors?
```bash
# Reset migrations
alembic downgrade base
alembic upgrade head

# Or reimport schema
mysql -u root -p gym_management < database_schema.sql
```

---

## 📝 Development Commands

### Backend Commands
```bash
# Start server
uvicorn app.main:app --reload

# Create migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1

# Run tests
pytest
```

### Frontend Commands
```bash
# Development mode
npm run dev

# Production build
npm run build

# Start production
npm run start

# Lint code
npm run lint
```

---

## 📚 Next Steps

Now that you're set up:

1. **Read the Documentation**
   - [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - Understand the system
   - [README.md](./README.md) - Complete guide
   - [SETUP_GUIDE.md](./SETUP_GUIDE.md) - Detailed setup

2. **Start Development**
   - Review Sprint 1 tasks
   - Implement authentication
   - Build first features

3. **Explore the Code**
   - Check backend models
   - Review API endpoints
   - Explore frontend components

---

## 🎉 You're Ready!

Your Gym Management System is now running locally!

- 🔥 Backend API: http://localhost:8000
- 📚 API Docs: http://localhost:8000/docs
- 🎨 Frontend: http://localhost:3000

**Happy Coding! 🚀**

---

## 🆘 Need Help?

- Check [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed instructions
- Review [CODEBASE_SUMMARY.md](./CODEBASE_SUMMARY.md) for structure
- Read error messages carefully
- Check logs in terminals

---

## 📞 System Health Check

Run these to verify everything works:

```bash
# Backend health
curl http://localhost:8000/health

# Check if frontend loads
curl http://localhost:3000

# Check database
mysql -u root -p -e "USE gym_management; SHOW TABLES;"
```

All working? **You're all set! 🎊**

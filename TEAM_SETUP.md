# 👥 Team Setup Guide - Gym Management System

## Team Members

| Name | Username | Password | Database User |
|------|----------|----------|---------------|
| Kobinath | kobinath1 | Kobinath1 | kobinath1@% |
| Dilakshan | dilakshan2 | Dilakshan2 | dilakshan2@% |
| Rajeevan | rajeevan3 | Rajeevan3 | rajeevan3@% |
| Vibulan | vibulan4 | Vibulan4 | vibulan4@% |

---

## 🚀 Quick Setup for Each Team Member

### Step 1: Verify Docker MySQL is Running
```bash
docker ps | grep gym-mysql
```

If not running:
```bash
docker start gym-mysql
```

### Step 2: Clone/Pull Latest Code
```bash
cd f:\StartUP\GymManagementSystem
git pull origin main  # Or clone if first time
```

### Step 3: Setup Backend Environment

**For Kobinath:**
```bash
cd backend
copy .env.kobinath .env
```

**For Dilakshan:**
```bash
cd backend
copy .env.dilakshan .env
```

**For Rajeevan:**
```bash
cd backend
copy .env.rajeevan .env
```

**For Vibulan:**
```bash
cd backend
copy .env.vibulan .env
```

### Step 4: Install UV (One-Time Setup) ⚡

**Recommended:** UV is 10-100x faster than pip!

```bash
# Windows PowerShell
powershell -c "irm https://astral.sh/uv/install.ps1 | iex"

# Verify installation
uv --version
```

**Skip this if you prefer using pip (slower but works fine).**

### Step 5: Create Python Virtual Environment

#### Option A: Using UV (⚡ Faster!)
```bash
# Still in backend directory
uv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# You should see (venv) in your terminal prompt
```

#### Option B: Using Traditional Method
```bash
# Still in backend directory
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# You should see (venv) in your terminal prompt
```

### Step 6: Install Python Dependencies

#### Option A: Using UV (⚡ Super Fast!)
```bash
# Make sure venv is activated
uv pip install -r requirements.txt
```

This takes **2-3 seconds** with UV!

#### Option B: Using pip (Traditional)
```bash
# Make sure venv is activated
pip install -r requirements.txt
```

This takes **30-45 seconds** with pip.

**Both install the same packages:**
- FastAPI
- SQLAlchemy
- Alembic
- PyMySQL
- JWT libraries
- And all other dependencies

**💡 Tip:** See [backend/UV_SETUP.md](backend/UV_SETUP.md) for detailed UV guide.

### Step 6: Verify Database Connection
```bash
# Test your database connection
python -c "from sqlalchemy import create_engine; engine = create_engine('mysql+pymysql://YOUR_USERNAME:YOUR_PASSWORD@localhost:3307/gym_mvp'); print('✅ Connection successful!')"
```

Replace YOUR_USERNAME and YOUR_PASSWORD with your credentials.

### Step 7: Run Database Migrations
```bash
# This creates all tables in the database
alembic upgrade head
```

### Step 8: Start Backend Server
```bash
uvicorn app.main:app --reload
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

### Step 9: Verify Backend is Working
Open browser and go to:
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health

Or test with curl:
```bash
curl http://localhost:8000/health
```

Should return: `{"status":"healthy"}`

---

## 🎨 Frontend Setup (Same for All)

### Step 1: Navigate to Frontend
```bash
# Open new terminal
cd f:\StartUP\GymManagementSystem\frontend
```

### Step 2: Install Node Dependencies
```bash
npm install
```

This will install:
- Next.js
- React
- TypeScript
- Tailwind CSS
- And all other dependencies

### Step 3: Create Environment File
```bash
copy .env.local.example .env.local
```

The default values should work:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### Step 4: Start Frontend Development Server
```bash
npm run dev
```

You should see:
```
▲ Next.js 14.1.0
- Local:        http://localhost:3000
✓ Ready in 2.5s
```

### Step 5: Open in Browser
Go to: http://localhost:3000

You should see the Gym Management System homepage!

---

## ✅ Verification Checklist

Before starting development, make sure all of these work:

### Backend Checks
- [ ] Docker MySQL container running: `docker ps | grep gym-mysql`
- [ ] Can connect to database with your credentials
- [ ] Virtual environment activated: `(venv)` shows in terminal
- [ ] Backend server starts without errors
- [ ] Can access http://localhost:8000/docs
- [ ] Health check returns success: `curl http://localhost:8000/health`

### Frontend Checks
- [ ] Node modules installed
- [ ] Frontend server starts without errors
- [ ] Can access http://localhost:3000
- [ ] Page loads without errors in browser console (F12)

---

## 🔧 Common Issues and Solutions

### Issue 1: "Module not found" (Python)
```bash
# Make sure venv is activated
venv\Scripts\activate

# Reinstall dependencies
pip install -r requirements.txt
```

### Issue 2: "Can't connect to MySQL"
```bash
# Check if Docker container is running
docker ps | grep gym-mysql

# If not running
docker start gym-mysql

# Wait 10 seconds for MySQL to start
timeout /t 10

# Test connection
mysql -h localhost -P 3307 -u YOUR_USERNAME -pYOUR_PASSWORD gym_mvp
```

### Issue 3: "Port already in use" (Backend)
```bash
# Someone else might be running the backend
# Use a different port
uvicorn app.main:app --reload --port 8001

# Update frontend .env.local
# NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1
```

### Issue 4: "Port already in use" (Frontend)
```bash
# Use a different port
npm run dev -- -p 3001

# Then open http://localhost:3001
```

### Issue 5: Alembic migrations fail
```bash
# Reset migrations (⚠️ This will delete all data)
alembic downgrade base
alembic upgrade head

# Or manually import schema
mysql -h localhost -P 3307 -u YOUR_USERNAME -pYOUR_PASSWORD gym_mvp < ../database_schema.sql
```

---

## 🎯 Daily Development Workflow

### Starting Your Dev Environment

**Terminal 1 - Backend:**
```bash
cd f:\StartUP\GymManagementSystem\backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd f:\StartUP\GymManagementSystem\frontend
npm run dev
```

### Before Making Changes
```bash
# Pull latest code
git pull origin main

# Check if database needs updates
alembic upgrade head
```

### After Making Changes
```bash
# Stage your changes
git add .

# Commit with clear message
git commit -m "Add feature: description of what you did"

# Push to your branch
git push origin your-branch-name
```

---

## 📚 Useful Commands Reference

### Database Commands
```bash
# Connect to database
mysql -h localhost -P 3307 -u YOUR_USERNAME -pYOUR_PASSWORD gym_mvp

# Show all tables
mysql -h localhost -P 3307 -u YOUR_USERNAME -pYOUR_PASSWORD gym_mvp -e "SHOW TABLES;"

# View table structure
mysql -h localhost -P 3307 -u YOUR_USERNAME -pYOUR_PASSWORD gym_mvp -e "DESCRIBE users;"

# View sample data
mysql -h localhost -P 3307 -u YOUR_USERNAME -pYOUR_PASSWORD gym_mvp -e "SELECT * FROM roles;"
```

### Backend Commands
```bash
# Activate venv
venv\Scripts\activate

# Install new package
pip install package-name
pip freeze > requirements.txt

# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback migration
alembic downgrade -1

# Start server
uvicorn app.main:app --reload

# Start with different port
uvicorn app.main:app --reload --port 8001
```

### Frontend Commands
```bash
# Install new package
npm install package-name

# Start development
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint

# Different port
npm run dev -- -p 3001
```

### Docker Commands
```bash
# Check container status
docker ps -a | grep gym-mysql

# Start container
docker start gym-mysql

# Stop container
docker stop gym-mysql

# View logs
docker logs gym-mysql

# Execute command in container
docker exec -it gym-mysql mysql -u root -proot123
```

---

## 🎓 Learning Resources

### Backend (FastAPI + Python)
- FastAPI Docs: https://fastapi.tiangolo.com/
- SQLAlchemy: https://docs.sqlalchemy.org/
- Alembic: https://alembic.sqlalchemy.org/

### Frontend (Next.js + React)
- Next.js Docs: https://nextjs.org/docs
- React Docs: https://react.dev/
- TypeScript: https://www.typescriptlang.org/docs/
- Tailwind CSS: https://tailwindcss.com/docs

### Database (MySQL)
- MySQL Docs: https://dev.mysql.com/doc/

---

## 💡 Development Best Practices

1. **Always pull before starting work**
   ```bash
   git pull origin main
   ```

2. **Create feature branches**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Write clear commit messages**
   ```bash
   git commit -m "Add user authentication endpoint"
   ```

4. **Test before pushing**
   - Test API endpoints in http://localhost:8000/docs
   - Test UI in browser
   - Check browser console for errors

5. **Keep your environment updated**
   ```bash
   # Backend
   pip install -r requirements.txt
   alembic upgrade head

   # Frontend
   npm install
   ```

---

## 🆘 Getting Help

### Check Documentation
1. [README.md](./README.md) - Main documentation
2. [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Docker/MySQL setup
3. [QUICK_START.md](./QUICK_START.md) - Quick start guide
4. [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md) - Project details

### Ask Team Members
- Kobinath (Database/Backend)
- Dilakshan (Backend/API)
- Rajeevan (Frontend/UI)
- Vibulan (Full Stack)

### Debug Yourself
1. Read error messages carefully
2. Check terminal/console for errors
3. Verify services are running
4. Test database connection
5. Check API documentation at `/docs`

---

## 🎉 You're Ready!

Once you complete these steps, you should have:
- ✅ Backend running on http://localhost:8000
- ✅ Frontend running on http://localhost:3000
- ✅ Database connected and working
- ✅ API documentation available
- ✅ Ready to start coding!

**Happy Coding! 🚀**

---

## 📞 Quick Contact

| Team Member | Role | Focus Area |
|-------------|------|------------|
| Kobinath | Lead Developer | Backend Architecture |
| Dilakshan | Backend Developer | API Development |
| Rajeevan | Frontend Developer | UI/UX |
| Vibulan | Full Stack Developer | Integration |

---

**Last Updated**: 2026-01-10
**Next Review**: Sprint 1 Start

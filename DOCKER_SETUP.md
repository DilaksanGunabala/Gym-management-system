# 🐳 Docker MySQL Setup Guide

## ✅ Current Setup

You have successfully set up MySQL 8.0 in Docker with the following configuration:

### Docker Container
- **Container Name**: gym-mysql
- **MySQL Version**: 8.0
- **Database Name**: gym_mvp
- **Root Password**: root123
- **Port Mapping**: 3307 (host) → 3306 (container)

### Database Users Created

| Username | Password | Access Level |
|----------|----------|--------------|
| root | root123 | Full admin access |
| kobinath1 | Kobinath1 | Full access to gym_mvp |
| dilakshan2 | Dilakshan2 | Full access to gym_mvp |
| rajeevan3 | Rajeevan3 | Full access to gym_mvp |
| vibulan4 | Vibulan4 | Full access to gym_mvp |

---

## 🚀 Quick Reference Commands

### Start MySQL Container
```bash
docker start gym-mysql
```

### Stop MySQL Container
```bash
docker stop gym-mysql
```

### Check Container Status
```bash
docker ps -a | grep gym-mysql
```

### View Container Logs
```bash
docker logs gym-mysql
```

### Connect to MySQL (from host)
```bash
# Using root
mysql -h localhost -P 3307 -u root -proot123 gym_mvp

# Using kobinath1
mysql -h localhost -P 3307 -u kobinath1 -pKobinath1 gym_mvp

# Using dilakshan2
mysql -h localhost -P 3307 -u dilakshan2 -pDilakshan2 gym_mvp

# Using rajeevan3
mysql -h localhost -P 3307 -u rajeevan3 -pRajeevan3 gym_mvp

# Using vibulan4
mysql -h localhost -P 3307 -u vibulan4 -pVibulan4 gym_mvp
```

### Execute SQL Commands Inside Container
```bash
docker exec -it gym-mysql mysql -u root -proot123 gym_mvp
```

---

## 📝 Import Database Schema

### Option 1: From Host Machine
```bash
# Import the schema
mysql -h localhost -P 3307 -u root -proot123 gym_mvp < database_schema.sql

# Verify tables were created
mysql -h localhost -P 3307 -u root -proot123 gym_mvp -e "SHOW TABLES;"
```

### Option 2: Copy File to Container and Import
```bash
# Copy schema file to container
docker cp database_schema.sql gym-mysql:/tmp/schema.sql

# Execute import inside container
docker exec -it gym-mysql mysql -u root -proot123 gym_mvp -e "source /tmp/schema.sql"
```

### Option 3: Using Docker Exec
```bash
cat database_schema.sql | docker exec -i gym-mysql mysql -u root -proot123 gym_mvp
```

---

## 🔧 Backend Configuration

### Update Backend .env File

Each team member should use their credentials in `backend/.env`:

**For Kobinath:**
```env
DATABASE_URL=mysql+pymysql://kobinath1:Kobinath1@localhost:3307/gym_mvp
```

**For Dilakshan:**
```env
DATABASE_URL=mysql+pymysql://dilakshan2:Dilakshan2@localhost:3307/gym_mvp
```

**For Rajeevan:**
```env
DATABASE_URL=mysql+pymysql://rajeevan3:Rajeevan3@localhost:3307/gym_mvp
```

**For Vibulan:**
```env
DATABASE_URL=mysql+pymysql://vibulan4:Vibulan4@localhost:3307/gym_mvp
```

**For Testing/Admin (using root):**
```env
DATABASE_URL=mysql+pymysql://root:root123@localhost:3307/gym_mvp
```

---

## 🏃 Complete Setup Steps

### Step 1: Ensure Container is Running
```bash
docker start gym-mysql

# Wait 5-10 seconds for MySQL to be ready
docker logs gym-mysql | tail -n 20
```

### Step 2: Import Database Schema
```bash
# Navigate to project root
cd f:\StartUP\GymManagementSystem

# Import schema
mysql -h localhost -P 3307 -u root -proot123 gym_mvp < database_schema.sql
```

### Step 3: Verify Database Setup
```bash
# Check tables
mysql -h localhost -P 3307 -u root -proot123 gym_mvp -e "SHOW TABLES;"

# Should show:
# - attendance
# - branches
# - invoices
# - membership_plans
# - memberships
# - payments
# - roles
# - trainer_members
# - trainers
# - users
```

### Step 4: Configure Backend
```bash
cd backend

# Create .env file
cp .env.example .env

# Edit .env with your user credentials
# Use your assigned username and password
```

### Step 5: Setup Backend Environment
```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 6: Run Migrations
```bash
# This will sync your database with the models
alembic upgrade head
```

### Step 7: Start Backend
```bash
uvicorn app.main:app --reload
```

### Step 8: Verify Backend Connection
```bash
# In another terminal, test the health endpoint
curl http://localhost:8000/health

# Should return: {"status": "healthy"}
```

---

## 👥 Team Member Setup

Each team member should:

1. **Pull the latest code**
   ```bash
   git pull origin main
   ```

2. **Ensure Docker container is running**
   ```bash
   docker start gym-mysql
   ```

3. **Create their backend/.env file**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your assigned credentials
   ```

4. **Setup Python environment**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   pip install -r requirements.txt
   ```

5. **Run backend**
   ```bash
   uvicorn app.main:app --reload
   ```

---

## 🔍 Troubleshooting

### Container Won't Start
```bash
# Check if port 3307 is already in use
netstat -ano | findstr :3307

# If port is in use, stop the process or use different port
docker run --name gym-mysql-new -e MYSQL_ROOT_PASSWORD=root123 -e MYSQL_DATABASE=gym_mvp -p 3308:3306 -d mysql:8.0
```

### Can't Connect to Database
```bash
# Check if container is running
docker ps | grep gym-mysql

# Check MySQL logs
docker logs gym-mysql

# Try pinging the database
mysql -h localhost -P 3307 -u root -proot123 -e "SELECT 1;"
```

### Permission Denied Errors
```bash
# Reconnect as root and re-grant permissions
mysql -h localhost -P 3307 -u root -proot123

# Then run:
GRANT ALL PRIVILEGES ON gym_mvp.* TO 'your_username'@'%';
FLUSH PRIVILEGES;
```

### Backend Can't Connect
```bash
# Verify DATABASE_URL in backend/.env
# Make sure format is:
# mysql+pymysql://username:password@localhost:3307/gym_mvp

# Test connection with Python
python -c "from sqlalchemy import create_engine; engine = create_engine('mysql+pymysql://root:root123@localhost:3307/gym_mvp'); print('Connection successful!')"
```

---

## 🗄️ Database Management

### Backup Database
```bash
# Backup entire database
docker exec gym-mysql mysqldump -u root -proot123 gym_mvp > backup_$(date +%Y%m%d).sql

# Backup specific tables
docker exec gym-mysql mysqldump -u root -proot123 gym_mvp users branches > backup_users_branches.sql
```

### Restore Database
```bash
# Restore from backup
mysql -h localhost -P 3307 -u root -proot123 gym_mvp < backup_20260110.sql
```

### Reset Database (⚠️ Deletes all data)
```bash
# Drop and recreate database
mysql -h localhost -P 3307 -u root -proot123 -e "DROP DATABASE gym_mvp; CREATE DATABASE gym_mvp;"

# Re-import schema
mysql -h localhost -P 3307 -u root -proot123 gym_mvp < database_schema.sql
```

---

## 🐳 Docker Container Management

### Remove and Recreate Container
```bash
# Stop and remove existing container
docker stop gym-mysql
docker rm gym-mysql

# Create new container with same settings
docker run --name gym-mysql -e MYSQL_ROOT_PASSWORD=root123 -e MYSQL_DATABASE=gym_mvp -p 3307:3306 -d mysql:8.0

# Wait for MySQL to start
sleep 10

# Recreate users
docker exec -it gym-mysql mysql -u root -proot123 <<EOF
CREATE USER 'kobinath1'@'%' IDENTIFIED BY 'Kobinath1';
CREATE USER 'dilakshan2'@'%' IDENTIFIED BY 'Dilakshan2';
CREATE USER 'rajeevan3'@'%' IDENTIFIED BY 'Rajeevan3';
CREATE USER 'vibulan4'@'%' IDENTIFIED BY 'Vibulan4';
GRANT ALL PRIVILEGES ON gym_mvp.* TO 'kobinath1'@'%';
GRANT ALL PRIVILEGES ON gym_mvp.* TO 'dilakshan2'@'%';
GRANT ALL PRIVILEGES ON gym_mvp.* TO 'rajeevan3'@'%';
GRANT ALL PRIVILEGES ON gym_mvp.* TO 'vibulan4'@'%';
FLUSH PRIVILEGES;
EOF

# Import schema
mysql -h localhost -P 3307 -u root -proot123 gym_mvp < database_schema.sql
```

---

## 📊 Database Information

### View All Tables
```sql
USE gym_mvp;
SHOW TABLES;
```

### View Table Structure
```sql
DESCRIBE users;
DESCRIBE branches;
DESCRIBE memberships;
```

### View Sample Data
```sql
-- View roles
SELECT * FROM roles;

-- View branches
SELECT * FROM branches;

-- View membership plans
SELECT * FROM membership_plans;
```

---

## 🔐 Security Notes

### Development Environment
- ✅ Current setup is perfect for development
- ✅ Each team member has their own credentials
- ✅ Easy to track who made what changes

### Production Environment (Future)
- 🔒 Change all passwords to strong, random values
- 🔒 Use environment variables for credentials
- 🔒 Limit user permissions (no GRANT ALL)
- 🔒 Use SSL/TLS for connections
- 🔒 Regular backups
- 🔒 Monitor access logs

---

## 📝 Quick Setup Script

Save this as `setup_database.sh` (for Git Bash/WSL on Windows):

```bash
#!/bin/bash

# Start MySQL container
docker start gym-mysql

# Wait for MySQL to be ready
echo "Waiting for MySQL to start..."
sleep 10

# Import schema
echo "Importing database schema..."
mysql -h localhost -P 3307 -u root -proot123 gym_mvp < database_schema.sql

# Verify
echo "Verifying database setup..."
mysql -h localhost -P 3307 -u root -proot123 gym_mvp -e "SHOW TABLES;"

echo "✅ Database setup complete!"
```

Make it executable:
```bash
chmod +x setup_database.sh
./setup_database.sh
```

---

## ✅ Verification Checklist

Before starting development, verify:

- [ ] Docker container is running: `docker ps | grep gym-mysql`
- [ ] Database exists: `mysql -h localhost -P 3307 -u root -proot123 -e "SHOW DATABASES;"`
- [ ] Tables created: `mysql -h localhost -P 3307 -u root -proot123 gym_mvp -e "SHOW TABLES;"`
- [ ] Your user can connect: `mysql -h localhost -P 3307 -u YOUR_USERNAME -pYOUR_PASSWORD gym_mvp`
- [ ] Backend .env configured with your credentials
- [ ] Backend starts successfully: `uvicorn app.main:app --reload`
- [ ] Health check works: `curl http://localhost:8000/health`

---

## 🎉 You're Ready!

Your Docker MySQL setup is complete and ready for development!

**Quick Start:**
1. `docker start gym-mysql`
2. Import schema (if not done already)
3. Configure backend/.env with your credentials
4. Start backend: `uvicorn app.main:app --reload`
5. Start coding! 🚀

---

**Team Members:**
- Kobinath (kobinath1)
- Dilakshan (dilakshan2)
- Rajeevan (rajeevan3)
- Vibulan (vibulan4)

Happy Development! 🎊

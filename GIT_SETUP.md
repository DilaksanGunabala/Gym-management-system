# 🚀 Git Setup & GitHub Upload Guide

## 📋 Repository Information

**Company Repository**: https://github.com/CodeGloFix/GymSytemManager.git
**Organization**: CodeGloFix
**Repository**: GymSytemManager

---

## 🎯 Initial Setup & Upload

### Step 1: Initialize Git Repository

```bash
# Navigate to project root
cd f:\StartUP\GymManagementSystem

# Initialize git (if not already done)
git init

# Check current status
git status
```

### Step 2: Configure Git (First Time Only)

```bash
# Set your name and email
git config --global user.name "Your Name"
git config --global user.email "your.email@company.com"

# Verify configuration
git config --global --list
```

### Step 3: Review Files to Commit

```bash
# See what will be committed
git status

# Check .gitignore is working
git status --ignored
```

**Important files that WILL be committed:**
- ✅ All source code (backend/frontend)
- ✅ Documentation (.md files)
- ✅ Configuration examples (.env.example)
- ✅ Database schema (database_schema.sql)
- ✅ Requirements files

**Important files that WON'T be committed (ignored):**
- ❌ .env files (contains secrets)
- ❌ node_modules/ (too large, can be regenerated)
- ❌ venv/ (Python virtual environment)
- ❌ __pycache__/ (Python cache)
- ❌ .next/ (Next.js build)
- ❌ uploads/ (user uploads)

### Step 4: Stage All Files

```bash
# Add all files
git add .

# Verify what's staged
git status
```

### Step 5: Create Initial Commit

```bash
# Create initial commit
git commit -m "Initial commit: Gym Management System MVP

- Complete FastAPI backend with 9 database models
- Next.js 14 frontend with TypeScript
- MySQL database schema with sample data
- Comprehensive documentation (8 files)
- Docker MySQL setup
- Team environment configuration
- Authentication and security setup
- Sprint 0 complete, ready for Sprint 1

Team: Kobinath, Dilakshan, Rajeevan, Vibulan
Version: 0.1.0 (MVP)"
```

### Step 6: Add Remote Repository

```bash
# Add GitHub remote
git remote add origin https://github.com/CodeGloFix/GymSytemManager.git

# Verify remote
git remote -v
```

### Step 7: Push to GitHub

```bash
# Push to main branch
git push -u origin main

# Or if using master branch
git push -u origin master
```

**If the repository already has content:**
```bash
# Pull first to merge
git pull origin main --allow-unrelated-histories

# Then push
git push -u origin main
```

---

## 🔐 GitHub Authentication

### Option 1: Personal Access Token (Recommended)

1. **Generate Token:**
   - Go to: https://github.com/settings/tokens
   - Click "Generate new token (classic)"
   - Select scopes: `repo`, `workflow`
   - Copy the token (save it securely!)

2. **Use Token:**
   ```bash
   # When prompted for password, use the token
   git push -u origin main
   # Username: your-github-username
   # Password: <paste-your-token>
   ```

3. **Save Credentials (Windows):**
   ```bash
   git config --global credential.helper wincred
   ```

### Option 2: SSH Key

1. **Generate SSH Key:**
   ```bash
   ssh-keygen -t ed25519 -C "your.email@company.com"
   ```

2. **Add to GitHub:**
   - Copy key: `cat ~/.ssh/id_ed25519.pub`
   - Go to: https://github.com/settings/keys
   - Add new SSH key

3. **Update Remote URL:**
   ```bash
   git remote set-url origin git@github.com:CodeGloFix/GymSytemManager.git
   ```

---

## 📂 Recommended Branch Strategy

### Main Branches

```
main (or master)
├── develop
│   ├── feature/authentication
│   ├── feature/user-management
│   ├── feature/membership
│   └── feature/attendance
└── hotfix/critical-bugs
```

### Create Develop Branch

```bash
# Create develop branch
git checkout -b develop

# Push develop branch
git push -u origin develop

# Switch back to main
git checkout main
```

### Create Feature Branches

**For Kobinath (Database & Auth):**
```bash
git checkout develop
git checkout -b feature/database-setup
# Make changes
git add .
git commit -m "Setup database models and migrations"
git push -u origin feature/database-setup
```

**For Dilakshan (API Development):**
```bash
git checkout develop
git checkout -b feature/api-endpoints
# Make changes
git add .
git commit -m "Implement user management endpoints"
git push -u origin feature/api-endpoints
```

**For Rajeevan (Frontend):**
```bash
git checkout develop
git checkout -b feature/ui-components
# Make changes
git add .
git commit -m "Create login and dashboard UI"
git push -u origin feature/ui-components
```

**For Vibulan (Integration):**
```bash
git checkout develop
git checkout -b feature/integration
# Make changes
git add .
git commit -m "Integrate frontend with backend APIs"
git push -u origin feature/integration
```

---

## 🔄 Daily Git Workflow

### Before Starting Work

```bash
# 1. Switch to develop
git checkout develop

# 2. Pull latest changes
git pull origin develop

# 3. Create/switch to your feature branch
git checkout -b feature/your-feature-name
# or if branch exists
git checkout feature/your-feature-name

# 4. Merge latest develop into your branch
git merge develop
```

### While Working

```bash
# Check what changed
git status

# Stage specific files
git add path/to/file.py

# Or stage all changes
git add .

# Commit with clear message
git commit -m "Add user authentication endpoint"

# Push to your branch
git push origin feature/your-feature-name
```

### Commit Message Best Practices

```bash
# Good commit messages:
git commit -m "Add JWT authentication middleware"
git commit -m "Fix: Handle null values in user profile"
git commit -m "Update: Improve error handling in login API"
git commit -m "Docs: Add API documentation for auth endpoints"

# Bad commit messages:
git commit -m "update"
git commit -m "fix bug"
git commit -m "changes"
```

### After Completing Feature

```bash
# 1. Ensure all changes are committed
git status

# 2. Push final changes
git push origin feature/your-feature-name

# 3. Create Pull Request on GitHub
# Go to: https://github.com/CodeGloFix/GymSytemManager/pulls
# Click "New Pull Request"
# Select: base: develop <- compare: feature/your-feature-name
# Add description and request review
```

---

## 🛠️ Common Git Commands

### Status & Information
```bash
# Check status
git status

# View commit history
git log --oneline

# See what changed
git diff

# See branches
git branch -a
```

### Branch Management
```bash
# Create new branch
git checkout -b feature/branch-name

# Switch branches
git checkout branch-name

# Delete branch locally
git branch -d feature/branch-name

# Delete branch remotely
git push origin --delete feature/branch-name
```

### Undoing Changes
```bash
# Discard changes in file
git checkout -- filename

# Unstage file
git reset HEAD filename

# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes) ⚠️
git reset --hard HEAD~1
```

### Syncing
```bash
# Fetch changes without merging
git fetch origin

# Pull and merge
git pull origin branch-name

# Push to remote
git push origin branch-name
```

---

## 🚨 Important: What NOT to Commit

### Never Commit These Files:

```
❌ .env files (contains secrets, passwords)
❌ node_modules/ (too large, regenerate with npm install)
❌ venv/ (virtual environment, regenerate)
❌ __pycache__/ (Python cache)
❌ .DS_Store (Mac OS files)
❌ uploads/ (user uploaded files)
❌ *.log files (log files)
❌ Database files (.db, .sqlite)
❌ Personal IDE settings (.vscode/, .idea/)
```

### Always Commit These:

```
✅ Source code (.py, .ts, .tsx)
✅ Configuration examples (.env.example)
✅ Requirements (requirements.txt, package.json)
✅ Documentation (.md files)
✅ Database schema (.sql)
✅ Tests
✅ .gitignore file
✅ README files
```

---

## 🔍 Verify Before Pushing

### Pre-Push Checklist

```bash
# 1. Check no secrets in code
git diff

# 2. Ensure .env is not staged
git status | grep ".env"
# Should not show .env files

# 3. Test code works
# Run backend tests
cd backend && pytest

# Run frontend build
cd frontend && npm run build

# 4. Check commit message is clear
git log -1

# 5. Push
git push origin your-branch-name
```

---

## 👥 Team Collaboration Guidelines

### 1. Branch Naming
```
feature/feature-name     - New features
bugfix/bug-description   - Bug fixes
hotfix/critical-bug      - Critical production bugs
docs/documentation-type  - Documentation updates
refactor/component-name  - Code refactoring
test/test-type          - Test additions
```

### 2. Pull Request Process

1. **Create PR on GitHub**
   - Clear title describing the change
   - Description of what was changed and why
   - Link to related issues

2. **Request Reviews**
   - Assign at least one team member
   - Wait for approval before merging

3. **Address Feedback**
   - Make requested changes
   - Push to same branch (PR updates automatically)

4. **Merge**
   - Use "Squash and merge" for cleaner history
   - Delete branch after merging

### 3. Resolving Conflicts

```bash
# If you get merge conflicts:

# 1. Pull latest changes
git pull origin develop

# 2. Git will mark conflicts in files
# Edit files and resolve conflicts manually

# 3. Stage resolved files
git add path/to/resolved-file

# 4. Complete merge
git commit -m "Resolve merge conflicts"

# 5. Push
git push origin your-branch-name
```

---

## 📊 Repository Structure on GitHub

After upload, your repository should look like:

```
GymSytemManager/
├── backend/              (FastAPI backend)
├── frontend/             (Next.js frontend)
├── .gitignore           (Git ignore rules)
├── README.md            (Main documentation)
├── PROJECT_OVERVIEW.md  (Project details)
├── SETUP_GUIDE.md       (Setup instructions)
├── QUICK_START.md       (Quick start guide)
├── DOCKER_SETUP.md      (Docker guide)
├── TEAM_SETUP.md        (Team setup)
├── GIT_SETUP.md         (This file)
└── database_schema.sql  (Database schema)
```

---

## 🎯 Initial Upload Checklist

Before pushing to GitHub:

- [ ] Reviewed all files to be committed
- [ ] Verified .env files are NOT included
- [ ] Checked .gitignore is working correctly
- [ ] Created clear commit message
- [ ] Tested that code runs locally
- [ ] Documented any setup requirements
- [ ] Updated README if needed
- [ ] Removed any temporary/test files
- [ ] Verified no hardcoded passwords/secrets

---

## 🔐 Security Checklist

- [ ] No passwords in code
- [ ] No API keys in code
- [ ] .env files in .gitignore
- [ ] Database credentials in .env only
- [ ] No sensitive data in commit history
- [ ] Team credentials documented separately
- [ ] Production secrets different from dev

---

## 🆘 Troubleshooting

### Issue: "Repository already exists"

```bash
# Pull existing content first
git pull origin main --allow-unrelated-histories

# Then push
git push -u origin main
```

### Issue: "Authentication failed"

```bash
# Use personal access token instead of password
# Or setup SSH key (see above)

# Cache credentials (Windows)
git config --global credential.helper wincred
```

### Issue: "Large files rejected"

```bash
# Files over 100MB are rejected by GitHub
# Ensure these are in .gitignore:
# - node_modules/
# - venv/
# - uploads/
# - Database files
```

### Issue: "Merge conflicts"

```bash
# See conflicting files
git status

# Edit files to resolve conflicts
# Look for <<<<<<< markers

# After resolving
git add .
git commit -m "Resolve conflicts"
git push
```

---

## 📚 Useful Git Resources

- **Git Documentation**: https://git-scm.com/doc
- **GitHub Guides**: https://guides.github.com/
- **Atlassian Git Tutorial**: https://www.atlassian.com/git/tutorials
- **Learn Git Branching**: https://learngitbranching.js.org/

---

## 🎉 Ready to Upload!

Follow these steps to upload your project:

```bash
# 1. Navigate to project
cd f:\StartUP\GymManagementSystem

# 2. Check status
git status

# 3. Add all files
git add .

# 4. Commit
git commit -m "Initial commit: Gym Management System MVP"

# 5. Add remote
git remote add origin https://github.com/CodeGloFix/GymSytemManager.git

# 6. Push
git push -u origin main
```

**Your project will be live at:**
https://github.com/CodeGloFix/GymSytemManager

**Happy Coding! 🚀**

"""
Seed database with default admin user
"""
from app.core.database import SessionLocal
from app.models.user import User
from app.models.role import Role
from app.core.security import get_password_hash

def seed_admin():
    """Create default admin user if doesn't exist"""
    db = SessionLocal()

    try:
        # Check if admin role exists
        admin_role = db.query(Role).filter(Role.name == "Admin").first()
        if not admin_role:
            print("[ERROR] Admin role not found. Please run seed_roles.py first!")
            return

        # Check if admin user already exists
        existing_admin = db.query(User).filter(User.email == "codeglofix@gmail.com").first()
        if existing_admin:
            print(f"[OK] Admin user already exists (ID: {existing_admin.id})")
            print(f"    Email: {existing_admin.email}")
            return

        # Create admin user
        admin_user = User(
            email="codeglofix@gmail.com",
            phone="9999999999",
            password_hash=get_password_hash("admin123"),
            first_name="Super",
            last_name="Admin",
            role_id=admin_role.id,
            is_active=True,
            status="ACTIVE"
        )

        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)

        print("[OK] Successfully created admin user:")
        print(f"    Email: codeglofix@gmail.com")
        print(f"    Password: admin123")
        print(f"    Role: Admin (ID: {admin_role.id})")
        print(f"    User ID: {admin_user.id}")
        print("\nIMPORTANT: Change this password after first login!")

    except Exception as e:
        print(f"[ERROR] Error seeding admin user: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding database with default admin user...")
    seed_admin()
    print("\nDone!")

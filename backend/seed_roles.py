"""
Seed database with default roles
"""
from app.core.database import SessionLocal
from app.models.role import Role

def seed_roles():
    """Create default roles if they don't exist"""
    db = SessionLocal()

    try:
        # Check if roles already exist
        existing_roles = db.query(Role).count()
        if existing_roles > 0:
            print(f"[OK] Roles already exist ({existing_roles} roles found)")
            return

        # Create default roles
        roles = [
            Role(
                id=1,
                name="Admin",
                description="System administrator with full access",
                permissions={"all": True}
            ),
            Role(
                id=2,
                name="Trainer",
                description="Gym trainer with access to member management",
                permissions={
                    "members": ["view", "update"],
                    "attendance": ["view", "create"],
                    "workouts": ["all"]
                }
            ),
            Role(
                id=3,
                name="Member",
                description="Gym member with limited access",
                permissions={
                    "profile": ["view", "update"],
                    "attendance": ["view"],
                    "payments": ["view"]
                }
            ),
            Role(
                id=4,
                name="Staff",
                description="Gym staff with access to daily operations",
                permissions={
                    "members": ["view", "create", "update"],
                    "attendance": ["all"],
                    "payments": ["all"],
                    "branches": ["view"]
                }
            ),
        ]

        db.add_all(roles)
        db.commit()

        print("[OK] Successfully created 4 default roles:")
        print("  1. Admin - System administrator")
        print("  2. Trainer - Gym trainer")
        print("  3. Member - Gym member")
        print("  4. Staff - Gym staff")

    except Exception as e:
        print(f"[ERROR] Error seeding roles: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    print("Seeding database with default roles...")
    seed_roles()
    print("\nDone!")

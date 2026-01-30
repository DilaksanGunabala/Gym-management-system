"""
Script to generate user_numbers for existing users
Run this once after the migration to populate user_number for existing users
"""
from app.core.database import SessionLocal
from app.models.user import User
from app.crud.user import generate_user_number


def main():
    db = SessionLocal()
    try:
        users = db.query(User).filter(User.user_number == None).all()
        print(f"Found {len(users)} users without user_number")

        for user in users:
            user.user_number = generate_user_number(user.id, user.role_id, user.branch_id)
            print(f"  {user.id}: {user.email} -> {user.user_number}")

        db.commit()
        print("\nDone! All users now have user_numbers.")
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()

"""
User CRUD Operations
"""
from typing import Optional, Tuple
from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import get_password_hash, generate_random_password


def get_user_by_email(db: Session, email: str):
    """Get user by email"""
    return db.query(User).filter(User.email == email).first()


def get_user_by_phone(db: Session, phone: str):
    """Get user by phone"""
    return db.query(User).filter(User.phone == phone).first()


def get_user_by_id(db: Session, user_id: int):
    """Get user by ID"""
    return db.query(User).filter(User.id == user_id).first()


def generate_user_number(user_id: int, role_id: int, branch_id: Optional[int]) -> str:
    """
    Generate a unique user number based on role and branch.

    Format:
    - Super Admin (role_id=1): SA0001, SA0002, etc.
    - Branch Manager (role_id=2): B{branch_id}M0001, e.g., B1M0002
    - Trainer (role_id=3): B{branch_id}T0001, e.g., B1T0003
    - Member (role_id=4): B{branch_id}U0001, e.g., B1U0004

    The number part is the user's ID padded to 4 digits.
    """
    padded_id = str(user_id).zfill(4)

    if role_id == 1:
        # Super Admin
        return f"SA{padded_id}"
    elif role_id == 2:
        # Branch Manager
        branch_prefix = f"B{branch_id}" if branch_id else "B0"
        return f"{branch_prefix}M{padded_id}"
    elif role_id == 3:
        # Trainer
        branch_prefix = f"B{branch_id}" if branch_id else "B0"
        return f"{branch_prefix}T{padded_id}"
    elif role_id == 4:
        # Member
        branch_prefix = f"B{branch_id}" if branch_id else "B0"
        return f"{branch_prefix}U{padded_id}"
    else:
        # Unknown role
        branch_prefix = f"B{branch_id}" if branch_id else "B0"
        return f"{branch_prefix}X{padded_id}"


def create_user(
    db: Session,
    user: UserCreate,
    auto_generate_password: bool = True
) -> Tuple[User, Optional[str]]:
    """
    Create new user

    Args:
        db: Database session
        user: User creation data
        auto_generate_password: If True and no password provided, generate one

    Returns:
        Tuple of (created user, plain password if auto-generated else None)
    """
    plain_password = None
    must_change_password = False

    if user.password:
        # Use provided password
        password = user.password
    elif auto_generate_password:
        # Generate random password
        password = generate_random_password()
        plain_password = password
        must_change_password = True
    else:
        raise ValueError("Password is required")

    hashed_password = get_password_hash(password)

    db_user = User(
        email=user.email,
        phone=user.phone,
        password_hash=hashed_password,
        first_name=user.first_name,
        last_name=user.last_name,
        date_of_birth=user.date_of_birth,
        gender=user.gender,
        address=user.address,
        city=user.city,
        state=user.state,
        pincode=user.pincode,
        role_id=user.role_id,
        branch_id=user.branch_id,
        must_change_password=must_change_password,
    )

    db.add(db_user)
    db.commit()
    db.refresh(db_user)

    # Generate and set user_number after we have the ID
    db_user.user_number = generate_user_number(db_user.id, db_user.role_id, db_user.branch_id)
    db.commit()
    db.refresh(db_user)

    return db_user, plain_password


def update_user_password(db: Session, user: User, new_password: str) -> User:
    """Update user password"""
    user.password_hash = get_password_hash(new_password)
    user.must_change_password = False
    db.commit()
    db.refresh(user)
    return user

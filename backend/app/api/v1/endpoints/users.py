"""
User Management Endpoints
"""
import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, BackgroundTasks
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import verify_password
from app.models.user import User, UserStatus
from app.schemas.user import UserCreate, UserUpdate, User as UserSchema, ChangePassword
from app.crud import user as user_crud
from app.api.v1.dependencies.auth import get_current_active_user
from app.services.email import email_service

logger = logging.getLogger(__name__)

router = APIRouter()

# Role hierarchy: lower number = higher privilege
# 1: Super Admin, 2: Branch Manager, 3: Trainer, 4: Member
ROLE_HIERARCHY = {
    1: [2, 3, 4],  # Super Admin can create: Branch Manager, Trainer, Member
    2: [3, 4],     # Branch Manager can create: Trainer, Member
    3: [],         # Trainer cannot create users
    4: [],         # Member cannot create users
}

ROLE_NAMES = {
    1: "Super Admin",
    2: "Branch Manager",
    3: "Trainer",
    4: "Member",
}


def get_allowed_roles_for_user(user_role_id: int) -> List[int]:
    """Get list of role IDs that a user can create"""
    return ROLE_HIERARCHY.get(user_role_id, [])


def can_create_role(creator_role_id: int, target_role_id: int) -> bool:
    """Check if a user with creator_role_id can create a user with target_role_id"""
    allowed_roles = get_allowed_roles_for_user(creator_role_id)
    return target_role_id in allowed_roles


@router.get("/me", response_model=UserSchema)
async def get_current_user_profile(
    current_user: User = Depends(get_current_active_user)
):
    """
    Get current logged-in user's profile
    """
    return current_user


@router.get("/allowed-roles", response_model=List[dict])
async def get_allowed_roles(
    current_user: User = Depends(get_current_active_user)
):
    """
    Get list of roles that the current user can create
    """
    allowed_role_ids = get_allowed_roles_for_user(current_user.role_id)
    return [
        {"id": role_id, "name": ROLE_NAMES.get(role_id, f"Role {role_id}")}
        for role_id in allowed_role_ids
    ]


@router.get("", response_model=List[UserSchema])
async def get_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    role_id: Optional[int] = None,
    branch_id: Optional[int] = None,
    status: Optional[UserStatus] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get all users with optional filters.
    Users can only see users they have permission to manage.
    """
    query = db.query(User)

    # Filter by role_id if provided
    if role_id is not None:
        query = query.filter(User.role_id == role_id)

    # Filter by branch_id if provided
    if branch_id is not None:
        query = query.filter(User.branch_id == branch_id)

    # Filter by status if provided
    if status is not None:
        query = query.filter(User.status == status)

    # Branch managers can only see users from their branch
    if current_user.role_id == 2 and current_user.branch_id:
        query = query.filter(User.branch_id == current_user.branch_id)

    # Trainers and members can only see themselves
    if current_user.role_id in [3, 4]:
        query = query.filter(User.id == current_user.id)

    users = query.offset(skip).limit(limit).all()
    return users


@router.get("/{user_id}", response_model=UserSchema)
async def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Get user by ID
    """
    user = user_crud.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check permission: users can view themselves, or users they can manage
    if current_user.id != user_id:
        # Branch managers can only view users in their branch
        if current_user.role_id == 2:
            if user.branch_id != current_user.branch_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only view users in your branch"
                )
        # Trainers and members can only view themselves
        elif current_user.role_id in [3, 4]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only view your own profile"
            )

    return user


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_user(
    user_data: UserCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Create a new user. Enforces role hierarchy:
    - Super Admin can create: Branch Manager, Trainer, Member
    - Branch Manager can create: Trainer, Member (in their branch only)
    - Trainer and Member cannot create users

    Password is auto-generated and sent to the user's email.
    User must change password on first login.

    If email is not configured, the temporary password is returned in the response.
    """
    # Check role hierarchy permission
    if not can_create_role(current_user.role_id, user_data.role_id):
        allowed_roles = get_allowed_roles_for_user(current_user.role_id)
        if not allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to create users"
            )
        allowed_role_names = [ROLE_NAMES.get(r, f"Role {r}") for r in allowed_roles]
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"You can only create users with roles: {', '.join(allowed_role_names)}"
        )

    # Branch managers can only create users in their own branch
    if current_user.role_id == 2:
        if user_data.branch_id and user_data.branch_id != current_user.branch_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only create users in your own branch"
            )
        # Auto-assign branch if not provided
        if not user_data.branch_id:
            user_data.branch_id = current_user.branch_id

    # Check if email already exists
    existing_user = user_crud.get_user_by_email(db, email=user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )

    # Check if phone already exists
    existing_phone = user_crud.get_user_by_phone(db, phone=user_data.phone)
    if existing_phone:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already registered"
        )

    # Create user with auto-generated password
    user, plain_password = user_crud.create_user(db=db, user=user_data)

    # Prepare response
    response_data = {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "phone": user.phone,
        "role_id": user.role_id,
        "branch_id": user.branch_id,
        "status": user.status.value if hasattr(user.status, 'value') else user.status,
        "is_active": user.is_active,
        "created_at": user.created_at.isoformat() if user.created_at else None,
        "updated_at": user.updated_at.isoformat() if user.updated_at else None,
    }

    # Try to send welcome email with credentials
    email_sent = False
    if plain_password:
        if email_service.is_configured():
            background_tasks.add_task(
                email_service.send_welcome_email,
                to_email=user.email,
                first_name=user.first_name,
                temporary_password=plain_password
            )
            logger.info(f"Welcome email queued for {user.email}")
            email_sent = True
        else:
            # Email not configured - include password in response for development
            logger.warning(f"Email not configured. Returning temporary password in response for {user.email}")
            response_data["temporary_password"] = plain_password
            response_data["email_sent"] = False

    if email_sent:
        response_data["email_sent"] = True

    return response_data


@router.put("/{user_id}", response_model=UserSchema)
async def update_user(
    user_id: int,
    user_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Update user by ID
    """
    user = user_crud.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Check permission
    if current_user.id != user_id:
        # Super admin can update anyone
        if current_user.role_id == 1:
            pass
        # Branch managers can update users in their branch (except super admins)
        elif current_user.role_id == 2:
            if user.role_id == 1:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You cannot modify a Super Admin"
                )
            if user.branch_id != current_user.branch_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="You can only update users in your branch"
                )
        # Others can only update themselves
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only update your own profile"
            )

    # Update fields
    update_data = user_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)

    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", response_model=UserSchema)
async def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Soft delete user by ID (sets status to inactive)
    """
    user = user_crud.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Cannot delete yourself
    if current_user.id == user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own account"
        )

    # Check permission
    if current_user.role_id == 1:
        pass  # Super admin can delete anyone
    elif current_user.role_id == 2:
        if user.role_id in [1, 2]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You cannot delete Super Admins or Branch Managers"
            )
        if user.branch_id != current_user.branch_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only delete users in your branch"
            )
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to delete users"
        )

    # Soft delete
    user.status = UserStatus.INACTIVE
    user.is_active = False
    db.commit()
    db.refresh(user)
    return user


@router.post("/change-password", response_model=dict)
async def change_password(
    password_data: ChangePassword,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Change current user's password.
    Required on first login when must_change_password is True.
    """
    # Verify current password
    if not verify_password(password_data.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )

    # Ensure new password is different
    if password_data.current_password == password_data.new_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New password must be different from current password"
        )

    # Update password
    user_crud.update_user_password(db, current_user, password_data.new_password)

    return {"message": "Password changed successfully"}

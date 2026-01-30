"""
Branch CRUD Operations
"""
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.branch import Branch
from app.schemas.branch import BranchCreate, BranchUpdate


def get_branch_by_id(db: Session, branch_id: int) -> Optional[Branch]:
    """Get branch by ID"""
    return db.query(Branch).filter(Branch.id == branch_id).first()


def get_branch_by_code(db: Session, code: str) -> Optional[Branch]:
    """Get branch by code"""
    return db.query(Branch).filter(Branch.code == code).first()


def get_branches(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    is_active: Optional[bool] = None
) -> List[Branch]:
    """Get all branches with optional filtering"""
    query = db.query(Branch)

    if is_active is not None:
        query = query.filter(Branch.is_active == is_active)

    return query.offset(skip).limit(limit).all()


def create_branch(db: Session, branch: BranchCreate) -> Branch:
    """Create new branch"""
    db_branch = Branch(
        name=branch.name,
        code=branch.code,
        address=branch.address,
        city=branch.city,
        state=branch.state,
        pincode=branch.pincode,
        phone=branch.phone,
        email=branch.email,
        manager_id=branch.manager_id,
        is_active=branch.is_active,
    )

    db.add(db_branch)
    db.commit()
    db.refresh(db_branch)
    return db_branch


def update_branch(
    db: Session,
    branch_id: int,
    branch_update: BranchUpdate
) -> Optional[Branch]:
    """Update branch"""
    db_branch = get_branch_by_id(db, branch_id)

    if not db_branch:
        return None

    # Update only provided fields
    update_data = branch_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_branch, field, value)

    db.commit()
    db.refresh(db_branch)
    return db_branch


def delete_branch(db: Session, branch_id: int) -> bool:
    """Delete branch (soft delete by setting is_active to False)"""
    db_branch = get_branch_by_id(db, branch_id)

    if not db_branch:
        return False

    db_branch.is_active = False
    db.commit()
    return True


def hard_delete_branch(db: Session, branch_id: int) -> bool:
    """Hard delete branch (permanently remove from database)"""
    db_branch = get_branch_by_id(db, branch_id)

    if not db_branch:
        return False

    db.delete(db_branch)
    db.commit()
    return True

"""
Membership CRUD Operations
"""
from typing import List, Optional
from datetime import date, timedelta
from sqlalchemy.orm import Session, joinedload
from app.models.membership import Membership, MembershipStatus
from app.models.membership_plan import MembershipPlan
from app.schemas.membership import MembershipCreate, MembershipUpdate


def get_membership_by_id(db: Session, membership_id: int) -> Optional[Membership]:
    """Get membership by ID with related data"""
    return db.query(Membership).options(
        joinedload(Membership.user),
        joinedload(Membership.plan),
        joinedload(Membership.branch)
    ).filter(Membership.id == membership_id).first()


def get_memberships(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    user_id: Optional[int] = None,
    branch_id: Optional[int] = None,
    status: Optional[MembershipStatus] = None,
    is_frozen: Optional[bool] = None
) -> List[Membership]:
    """Get all memberships with optional filtering"""
    query = db.query(Membership).options(
        joinedload(Membership.user),
        joinedload(Membership.plan),
        joinedload(Membership.branch)
    )

    if user_id is not None:
        query = query.filter(Membership.user_id == user_id)

    if branch_id is not None:
        query = query.filter(Membership.branch_id == branch_id)

    if status is not None:
        query = query.filter(Membership.status == status)

    if is_frozen is not None:
        query = query.filter(Membership.is_frozen == is_frozen)

    return query.offset(skip).limit(limit).all()


def get_user_active_membership(db: Session, user_id: int) -> Optional[Membership]:
    """Get user's active membership"""
    return db.query(Membership).filter(
        Membership.user_id == user_id,
        Membership.status == MembershipStatus.ACTIVE
    ).first()


def create_membership(db: Session, membership: MembershipCreate) -> Membership:
    """Create new membership"""
    db_membership = Membership(
        user_id=membership.user_id,
        plan_id=membership.plan_id,
        branch_id=membership.branch_id,
        start_date=membership.start_date,
        end_date=membership.end_date,
        status=MembershipStatus.ACTIVE,
        is_frozen=False,
        frozen_days=0,
    )

    db.add(db_membership)
    db.commit()
    db.refresh(db_membership)
    return db_membership


def update_membership(
    db: Session,
    membership_id: int,
    membership_update: MembershipUpdate
) -> Optional[Membership]:
    """Update membership"""
    db_membership = get_membership_by_id(db, membership_id)

    if not db_membership:
        return None

    # Update only provided fields
    update_data = membership_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_membership, field, value)

    db.commit()
    db.refresh(db_membership)
    return db_membership


def renew_membership(
    db: Session,
    membership_id: int,
    plan_id: int,
    start_date: Optional[date] = None
) -> Optional[Membership]:
    """
    Renew membership with a new plan
    - Sets old membership to EXPIRED
    - Creates new membership with new plan
    """
    # Get current membership
    current_membership = get_membership_by_id(db, membership_id)
    if not current_membership:
        return None

    # Get new plan to calculate end date
    new_plan = db.query(MembershipPlan).filter(MembershipPlan.id == plan_id).first()
    if not new_plan:
        return None

    # Set old membership to expired
    current_membership.status = MembershipStatus.EXPIRED

    # Calculate new dates
    new_start_date = start_date if start_date else current_membership.end_date + timedelta(days=1)
    new_end_date = new_start_date + timedelta(days=new_plan.duration_days)

    # Create new membership
    new_membership = Membership(
        user_id=current_membership.user_id,
        plan_id=plan_id,
        branch_id=current_membership.branch_id,
        start_date=new_start_date,
        end_date=new_end_date,
        status=MembershipStatus.ACTIVE,
        is_frozen=False,
        frozen_days=0,
    )

    db.add(new_membership)
    db.commit()
    db.refresh(new_membership)
    return new_membership


def freeze_membership(db: Session, membership_id: int) -> Optional[Membership]:
    """Freeze a membership"""
    db_membership = get_membership_by_id(db, membership_id)

    if not db_membership:
        return None

    if db_membership.is_frozen:
        return db_membership  # Already frozen

    db_membership.is_frozen = True
    db_membership.frozen_date = date.today()
    db_membership.status = MembershipStatus.FROZEN

    db.commit()
    db.refresh(db_membership)
    return db_membership


def unfreeze_membership(db: Session, membership_id: int) -> Optional[Membership]:
    """Unfreeze a membership and extend end date"""
    db_membership = get_membership_by_id(db, membership_id)

    if not db_membership:
        return None

    if not db_membership.is_frozen or not db_membership.frozen_date:
        return db_membership  # Not frozen

    # Calculate frozen days
    days_frozen = (date.today() - db_membership.frozen_date).days
    db_membership.frozen_days += days_frozen

    # Extend end date by frozen days
    db_membership.end_date = db_membership.end_date + timedelta(days=days_frozen)

    # Unfreeze
    db_membership.is_frozen = False
    db_membership.status = MembershipStatus.ACTIVE
    db_membership.frozen_date = None

    db.commit()
    db.refresh(db_membership)
    return db_membership


def cancel_membership(db: Session, membership_id: int) -> Optional[Membership]:
    """Cancel a membership"""
    db_membership = get_membership_by_id(db, membership_id)

    if not db_membership:
        return None

    db_membership.status = MembershipStatus.CANCELLED

    db.commit()
    db.refresh(db_membership)
    return db_membership


def delete_membership(db: Session, membership_id: int) -> bool:
    """Hard delete membership (permanently remove from database)"""
    db_membership = get_membership_by_id(db, membership_id)

    if not db_membership:
        return False

    db.delete(db_membership)
    db.commit()
    return True

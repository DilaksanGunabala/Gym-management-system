"""
Membership Plan CRUD Operations
"""
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.membership_plan import MembershipPlan, PlanCategory, PlanDuration
from app.schemas.membership_plan import MembershipPlanCreate, MembershipPlanUpdate


def get_plan_by_id(db: Session, plan_id: int) -> Optional[MembershipPlan]:
    """Get membership plan by ID"""
    return db.query(MembershipPlan).filter(MembershipPlan.id == plan_id).first()


def get_plans(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    is_active: Optional[bool] = None,
    category: Optional[PlanCategory] = None,
    duration: Optional[PlanDuration] = None
) -> List[MembershipPlan]:
    """Get all membership plans with optional filtering"""
    query = db.query(MembershipPlan)

    if is_active is not None:
        query = query.filter(MembershipPlan.is_active == is_active)

    if category is not None:
        query = query.filter(MembershipPlan.category == category)

    if duration is not None:
        query = query.filter(MembershipPlan.duration == duration)

    return query.offset(skip).limit(limit).all()


def create_plan(db: Session, plan: MembershipPlanCreate) -> MembershipPlan:
    """Create new membership plan"""
    db_plan = MembershipPlan(
        name=plan.name,
        description=plan.description,
        duration=plan.duration,
        duration_days=plan.duration_days,
        category=plan.category,
        price=plan.price,
        features=plan.features,
        is_active=plan.is_active,
    )

    db.add(db_plan)
    db.commit()
    db.refresh(db_plan)
    return db_plan


def update_plan(
    db: Session,
    plan_id: int,
    plan_update: MembershipPlanUpdate
) -> Optional[MembershipPlan]:
    """Update membership plan"""
    db_plan = get_plan_by_id(db, plan_id)

    if not db_plan:
        return None

    # Update only provided fields
    update_data = plan_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_plan, field, value)

    db.commit()
    db.refresh(db_plan)
    return db_plan


def delete_plan(db: Session, plan_id: int) -> bool:
    """Soft delete plan (set is_active to False)"""
    db_plan = get_plan_by_id(db, plan_id)

    if not db_plan:
        return False

    db_plan.is_active = False
    db.commit()
    return True


def hard_delete_plan(db: Session, plan_id: int) -> bool:
    """Hard delete plan (permanently remove from database)"""
    db_plan = get_plan_by_id(db, plan_id)

    if not db_plan:
        return False

    db.delete(db_plan)
    db.commit()
    return True

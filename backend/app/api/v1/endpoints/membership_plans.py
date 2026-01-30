"""
Membership Plan Management Endpoints
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.membership_plan import (
    MembershipPlan,
    MembershipPlanCreate,
    MembershipPlanUpdate
)
from app.models.membership_plan import PlanCategory, PlanDuration
from app.crud import membership_plan as plan_crud

router = APIRouter()


@router.get("", response_model=List[MembershipPlan])
async def get_membership_plans(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    category: Optional[PlanCategory] = Query(None, description="Filter by category (basic, premium, vip)"),
    duration: Optional[PlanDuration] = Query(None, description="Filter by duration (monthly, quarterly, yearly)"),
    db: Session = Depends(get_db)
):
    """
    Get all membership plans with pagination and optional filtering

    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **is_active**: Filter by active status (optional)
    - **category**: Filter by category - basic, premium, vip (optional)
    - **duration**: Filter by duration - monthly, quarterly, yearly (optional)
    """
    plans = plan_crud.get_plans(
        db=db,
        skip=skip,
        limit=limit,
        is_active=is_active,
        category=category,
        duration=duration
    )
    return plans


@router.get("/{plan_id}", response_model=MembershipPlan)
async def get_membership_plan(
    plan_id: int,
    db: Session = Depends(get_db)
):
    """
    Get membership plan by ID
    """
    plan = plan_crud.get_plan_by_id(db, plan_id=plan_id)

    if not plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership plan with ID {plan_id} not found"
        )

    return plan


@router.post("", response_model=MembershipPlan, status_code=status.HTTP_201_CREATED)
async def create_membership_plan(
    plan_data: MembershipPlanCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new membership plan

    Required fields:
    - **name**: Plan name
    - **duration**: Plan duration (monthly, quarterly, yearly)
    - **duration_days**: Number of days (e.g., 30, 90, 365)
    - **price**: Plan price (decimal)

    Optional fields:
    - **description**: Plan description
    - **category**: Plan category (basic, premium, vip) - default: basic
    - **features**: Comma-separated features list
    - **is_active**: Active status (default: true)
    """
    plan = plan_crud.create_plan(db=db, plan=plan_data)
    return plan


@router.put("/{plan_id}", response_model=MembershipPlan)
async def update_membership_plan(
    plan_id: int,
    plan_data: MembershipPlanUpdate,
    db: Session = Depends(get_db)
):
    """
    Update membership plan by ID

    All fields are optional. Only provided fields will be updated.
    """
    updated_plan = plan_crud.update_plan(
        db=db,
        plan_id=plan_id,
        plan_update=plan_data
    )

    if not updated_plan:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership plan with ID {plan_id} not found"
        )

    return updated_plan


@router.delete("/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_membership_plan(
    plan_id: int,
    hard_delete: bool = Query(False, description="Permanently delete the plan"),
    db: Session = Depends(get_db)
):
    """
    Delete membership plan by ID

    - By default, performs soft delete (sets is_active to false)
    - Use hard_delete=true to permanently remove from database
    """
    if hard_delete:
        success = plan_crud.hard_delete_plan(db=db, plan_id=plan_id)
    else:
        success = plan_crud.delete_plan(db=db, plan_id=plan_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership plan with ID {plan_id} not found"
        )

    return None

"""
Membership Management Endpoints
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.membership import (
    Membership,
    MembershipCreate,
    MembershipUpdate,
    MembershipRenew
)
from app.models.membership import MembershipStatus
from app.crud import membership as membership_crud

router = APIRouter()


@router.get("", response_model=List[Membership])
async def get_memberships(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    user_id: Optional[int] = Query(None, description="Filter by user ID"),
    branch_id: Optional[int] = Query(None, description="Filter by branch ID"),
    status: Optional[MembershipStatus] = Query(None, description="Filter by membership status"),
    is_frozen: Optional[bool] = Query(None, description="Filter by frozen status"),
    db: Session = Depends(get_db)
):
    """
    Get all memberships with pagination and optional filtering

    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **user_id**: Filter by user ID (optional)
    - **branch_id**: Filter by branch ID (optional)
    - **status**: Filter by membership status (active, expired, frozen, cancelled)
    - **is_frozen**: Filter by frozen status (optional)
    """
    memberships = membership_crud.get_memberships(
        db=db,
        skip=skip,
        limit=limit,
        user_id=user_id,
        branch_id=branch_id,
        status=status,
        is_frozen=is_frozen
    )
    return memberships


@router.get("/{membership_id}", response_model=Membership)
async def get_membership(
    membership_id: int,
    db: Session = Depends(get_db)
):
    """
    Get membership by ID
    """
    membership = membership_crud.get_membership_by_id(db, membership_id=membership_id)

    if not membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership with ID {membership_id} not found"
        )

    return membership


@router.get("/user/{user_id}/active", response_model=Membership)
async def get_user_active_membership(
    user_id: int,
    db: Session = Depends(get_db)
):
    """
    Get user's active membership
    """
    membership = membership_crud.get_user_active_membership(db, user_id=user_id)

    if not membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No active membership found for user {user_id}"
        )

    return membership


@router.post("", response_model=Membership, status_code=status.HTTP_201_CREATED)
async def create_membership(
    membership_data: MembershipCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new membership

    Required fields:
    - **user_id**: ID of the user
    - **plan_id**: ID of the membership plan
    - **branch_id**: ID of the branch
    - **start_date**: Membership start date (YYYY-MM-DD)
    - **end_date**: Membership end date (YYYY-MM-DD)

    The membership will be created with:
    - Status: ACTIVE
    - is_frozen: false
    - frozen_days: 0
    """
    # Check if user already has an active membership
    existing_membership = membership_crud.get_user_active_membership(
        db, user_id=membership_data.user_id
    )

    if existing_membership:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"User {membership_data.user_id} already has an active membership (ID: {existing_membership.id})"
        )

    # Create membership
    membership = membership_crud.create_membership(db=db, membership=membership_data)
    return membership


@router.put("/{membership_id}", response_model=Membership)
async def update_membership(
    membership_id: int,
    membership_data: MembershipUpdate,
    db: Session = Depends(get_db)
):
    """
    Update membership by ID

    All fields are optional. Only provided fields will be updated.

    Updatable fields:
    - **plan_id**: Change membership plan
    - **branch_id**: Change branch
    - **start_date**: Modify start date
    - **end_date**: Modify end date
    - **status**: Change status (active, expired, frozen, cancelled)
    - **is_frozen**: Set frozen status
    - **frozen_date**: Set frozen date
    - **frozen_days**: Update frozen days count
    """
    updated_membership = membership_crud.update_membership(
        db=db,
        membership_id=membership_id,
        membership_update=membership_data
    )

    if not updated_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership with ID {membership_id} not found"
        )

    return updated_membership


@router.post("/{membership_id}/renew", response_model=Membership, status_code=status.HTTP_201_CREATED)
async def renew_membership(
    membership_id: int,
    renew_data: MembershipRenew,
    db: Session = Depends(get_db)
):
    """
    Renew membership with a new plan

    This will:
    1. Set the current membership status to EXPIRED
    2. Create a new membership with the new plan
    3. Start date: Next day after current end_date (or custom date)
    4. End date: Calculated based on new plan duration

    Required fields:
    - **plan_id**: ID of the new membership plan

    Optional fields:
    - **start_date**: Custom start date (default: current end_date + 1 day)
    """
    renewed_membership = membership_crud.renew_membership(
        db=db,
        membership_id=membership_id,
        plan_id=renew_data.plan_id,
        start_date=renew_data.start_date
    )

    if not renewed_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership with ID {membership_id} or plan with ID {renew_data.plan_id} not found"
        )

    return renewed_membership


@router.post("/{membership_id}/freeze", response_model=Membership)
async def freeze_membership(
    membership_id: int,
    db: Session = Depends(get_db)
):
    """
    Freeze a membership

    This will:
    1. Set is_frozen to true
    2. Set frozen_date to today
    3. Change status to FROZEN
    """
    frozen_membership = membership_crud.freeze_membership(db=db, membership_id=membership_id)

    if not frozen_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership with ID {membership_id} not found"
        )

    return frozen_membership


@router.post("/{membership_id}/unfreeze", response_model=Membership)
async def unfreeze_membership(
    membership_id: int,
    db: Session = Depends(get_db)
):
    """
    Unfreeze a membership

    This will:
    1. Calculate days frozen
    2. Add frozen days to frozen_days counter
    3. Extend end_date by frozen days
    4. Set is_frozen to false
    5. Change status back to ACTIVE
    6. Clear frozen_date
    """
    unfrozen_membership = membership_crud.unfreeze_membership(db=db, membership_id=membership_id)

    if not unfrozen_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership with ID {membership_id} not found"
        )

    return unfrozen_membership


@router.post("/{membership_id}/cancel", response_model=Membership)
async def cancel_membership(
    membership_id: int,
    db: Session = Depends(get_db)
):
    """
    Cancel a membership

    This will set the membership status to CANCELLED
    """
    cancelled_membership = membership_crud.cancel_membership(db=db, membership_id=membership_id)

    if not cancelled_membership:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership with ID {membership_id} not found"
        )

    return cancelled_membership


@router.delete("/{membership_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_membership(
    membership_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete membership by ID

    Permanently removes the membership from the database.
    Use with caution - this action cannot be undone.
    """
    success = membership_crud.delete_membership(db=db, membership_id=membership_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Membership with ID {membership_id} not found"
        )

    return None

"""
Branch Management Endpoints
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.branch import Branch, BranchCreate, BranchUpdate
from app.crud import branch as branch_crud

router = APIRouter()


@router.get("", response_model=List[Branch])
async def get_branches(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    db: Session = Depends(get_db)
):
    """
    Get all branches with pagination and optional filtering

    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **is_active**: Filter by active status (optional)
    """
    branches = branch_crud.get_branches(
        db=db,
        skip=skip,
        limit=limit,
        is_active=is_active
    )
    return branches


@router.get("/{branch_id}", response_model=Branch)
async def get_branch(
    branch_id: int,
    db: Session = Depends(get_db)
):
    """
    Get branch by ID
    """
    branch = branch_crud.get_branch_by_id(db, branch_id=branch_id)

    if not branch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Branch with ID {branch_id} not found"
        )

    return branch


@router.post("", response_model=Branch, status_code=status.HTTP_201_CREATED)
async def create_branch(
    branch_data: BranchCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new branch

    Required fields:
    - **name**: Branch name
    - **code**: Unique branch code

    Optional fields:
    - **address**: Branch address
    - **city**: City
    - **state**: State
    - **pincode**: Postal code
    - **phone**: Contact phone number
    - **email**: Contact email
    - **manager_id**: ID of the branch manager (must be existing user)
    - **is_active**: Active status (default: true)
    """
    # Check if branch code already exists
    existing_branch = branch_crud.get_branch_by_code(db, code=branch_data.code)
    if existing_branch:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Branch with code '{branch_data.code}' already exists"
        )

    # Create branch
    branch = branch_crud.create_branch(db=db, branch=branch_data)
    return branch


@router.put("/{branch_id}", response_model=Branch)
async def update_branch(
    branch_id: int,
    branch_data: BranchUpdate,
    db: Session = Depends(get_db)
):
    """
    Update branch by ID

    All fields are optional. Only provided fields will be updated.
    """
    # Check if branch code is being updated and if it already exists
    if branch_data.code:
        existing_branch = branch_crud.get_branch_by_code(db, code=branch_data.code)
        if existing_branch and existing_branch.id != branch_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Branch with code '{branch_data.code}' already exists"
            )

    # Update branch
    updated_branch = branch_crud.update_branch(
        db=db,
        branch_id=branch_id,
        branch_update=branch_data
    )

    if not updated_branch:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Branch with ID {branch_id} not found"
        )

    return updated_branch


@router.delete("/{branch_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_branch(
    branch_id: int,
    hard_delete: bool = Query(False, description="Permanently delete the branch"),
    db: Session = Depends(get_db)
):
    """
    Delete branch by ID

    - By default, performs soft delete (sets is_active to false)
    - Use hard_delete=true to permanently remove from database
    """
    if hard_delete:
        success = branch_crud.hard_delete_branch(db=db, branch_id=branch_id)
    else:
        success = branch_crud.delete_branch(db=db, branch_id=branch_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Branch with ID {branch_id} not found"
        )

    return None

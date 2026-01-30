"""
Attendance Management Endpoints
"""
from typing import List, Optional
from datetime import date
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.attendance import (
    Attendance,
    AttendanceCheckIn,
    AttendanceCheckOut,
    AttendanceUpdate
)
from app.crud import attendance as attendance_crud

router = APIRouter()


@router.post("/check-in", response_model=Attendance, status_code=status.HTTP_201_CREATED)
async def check_in(
    check_in_data: AttendanceCheckIn,
    db: Session = Depends(get_db)
):
    """
    Check-in user to the gym

    Required fields:
    - **user_id**: ID of the user
    - **branch_id**: ID of the branch
    - **check_in_method**: Method used (manual, qr_code) - default: manual
    - **notes**: Optional notes

    Returns the created attendance record
    """
    # Check if user already has an active check-in
    active_checkin = attendance_crud.get_user_active_checkin(db, user_id=check_in_data.user_id)

    if active_checkin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"User {check_in_data.user_id} is already checked in (Attendance ID: {active_checkin.id}). Please check out first."
        )

    attendance = attendance_crud.check_in(db=db, check_in_data=check_in_data)
    return attendance


@router.post("/check-out", response_model=Attendance)
async def check_out(
    check_out_data: AttendanceCheckOut,
    db: Session = Depends(get_db)
):
    """
    Check-out user from the gym

    Required fields:
    - **attendance_id**: ID of the attendance record to check out

    Optional fields:
    - **notes**: Additional notes
    """
    attendance = attendance_crud.check_out(
        db=db,
        attendance_id=check_out_data.attendance_id,
        notes=check_out_data.notes
    )

    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Attendance record with ID {check_out_data.attendance_id} not found"
        )

    return attendance


@router.get("", response_model=List[Attendance])
async def get_attendance(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    user_id: Optional[int] = Query(None, description="Filter by user ID"),
    branch_id: Optional[int] = Query(None, description="Filter by branch ID"),
    start_date: Optional[date] = Query(None, description="Filter by start date (YYYY-MM-DD)"),
    end_date: Optional[date] = Query(None, description="Filter by end date (YYYY-MM-DD)"),
    db: Session = Depends(get_db)
):
    """
    Get all attendance records with pagination and optional filtering

    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **user_id**: Filter by user ID (optional)
    - **branch_id**: Filter by branch ID (optional)
    - **start_date**: Filter by start date (optional)
    - **end_date**: Filter by end date (optional)
    """
    attendance_records = attendance_crud.get_all_attendance(
        db=db,
        skip=skip,
        limit=limit,
        user_id=user_id,
        branch_id=branch_id,
        start_date=start_date,
        end_date=end_date
    )
    return attendance_records


@router.get("/user/{user_id}", response_model=List[Attendance])
async def get_user_attendance(
    user_id: int,
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    start_date: Optional[date] = Query(None, description="Filter by start date (YYYY-MM-DD)"),
    end_date: Optional[date] = Query(None, description="Filter by end date (YYYY-MM-DD)"),
    db: Session = Depends(get_db)
):
    """
    Get user attendance history

    - **user_id**: ID of the user
    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **start_date**: Filter by start date (optional)
    - **end_date**: Filter by end date (optional)
    """
    attendance_records = attendance_crud.get_user_attendance_history(
        db=db,
        user_id=user_id,
        skip=skip,
        limit=limit,
        start_date=start_date,
        end_date=end_date
    )
    return attendance_records


@router.get("/user/{user_id}/active", response_model=Attendance)
async def get_user_active_checkin(
    user_id: int,
    db: Session = Depends(get_db)
):
    """
    Get user's active check-in (not checked out yet)

    Returns 404 if no active check-in found
    """
    attendance = attendance_crud.get_user_active_checkin(db, user_id=user_id)

    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No active check-in found for user {user_id}"
        )

    return attendance


@router.get("/user/{user_id}/stats")
async def get_user_attendance_stats(
    user_id: int,
    start_date: date = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: date = Query(..., description="End date (YYYY-MM-DD)"),
    db: Session = Depends(get_db)
):
    """
    Get user attendance statistics for a date range

    Required query parameters:
    - **start_date**: Start date (YYYY-MM-DD)
    - **end_date**: End date (YYYY-MM-DD)
    """
    stats = attendance_crud.get_user_attendance_stats(
        db=db,
        user_id=user_id,
        start_date=start_date,
        end_date=end_date
    )
    return stats


@router.get("/branch/{branch_id}", response_model=List[Attendance])
async def get_branch_attendance(
    branch_id: int,
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    start_date: Optional[date] = Query(None, description="Filter by start date (YYYY-MM-DD)"),
    end_date: Optional[date] = Query(None, description="Filter by end date (YYYY-MM-DD)"),
    db: Session = Depends(get_db)
):
    """
    Get branch attendance records

    - **branch_id**: ID of the branch
    - **skip**: Number of records to skip (default: 0)
    - **limit**: Maximum number of records to return (default: 100)
    - **start_date**: Filter by start date (optional)
    - **end_date**: Filter by end date (optional)
    """
    attendance_records = attendance_crud.get_branch_attendance(
        db=db,
        branch_id=branch_id,
        skip=skip,
        limit=limit,
        start_date=start_date,
        end_date=end_date
    )
    return attendance_records


@router.get("/{attendance_id}", response_model=Attendance)
async def get_attendance_by_id(
    attendance_id: int,
    db: Session = Depends(get_db)
):
    """
    Get attendance record by ID
    """
    attendance = attendance_crud.get_attendance_by_id(db, attendance_id=attendance_id)

    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Attendance record with ID {attendance_id} not found"
        )

    return attendance


@router.put("/{attendance_id}", response_model=Attendance)
async def update_attendance(
    attendance_id: int,
    attendance_data: AttendanceUpdate,
    db: Session = Depends(get_db)
):
    """
    Update attendance record by ID

    All fields are optional. Only provided fields will be updated.
    """
    updated_attendance = attendance_crud.update_attendance(
        db=db,
        attendance_id=attendance_id,
        attendance_update=attendance_data
    )

    if not updated_attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Attendance record with ID {attendance_id} not found"
        )

    return updated_attendance


@router.delete("/{attendance_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_attendance(
    attendance_id: int,
    db: Session = Depends(get_db)
):
    """
    Delete attendance record by ID

    Permanently removes the attendance record from the database.
    Use with caution - this action cannot be undone.
    """
    success = attendance_crud.delete_attendance(db=db, attendance_id=attendance_id)

    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Attendance record with ID {attendance_id} not found"
        )

    return None

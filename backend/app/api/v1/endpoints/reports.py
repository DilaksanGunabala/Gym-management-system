"""
Reports and Dashboard Endpoints
"""
from typing import Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.crud import reports as crud_reports
from app.crud import user as crud_user
from app.api.v1.dependencies.auth import get_current_active_user
from app.models.user import User

router = APIRouter()


# ==================== Dashboard Stats ====================

@router.get("/dashboard/stats")
def get_dashboard_statistics(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get dashboard statistics based on user role

    Returns different stats based on role:
    - Admin: System-wide statistics
    - Staff/Branch Manager: Branch-specific statistics
    - Member: Personal statistics
    - Trainer: General statistics
    """
    stats = crud_reports.get_dashboard_stats(
        db,
        role_id=current_user.role_id,
        user_id=current_user.id,
        branch_id=current_user.branch_id
    )

    return {
        'user_role': current_user.role_id,
        'stats': stats
    }


# ==================== Attendance Reports ====================

@router.get("/attendance/summary")
def get_attendance_summary_report(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    branch_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get attendance summary statistics

    Returns:
    - Total check-ins
    - Unique members
    - Average per day
    - Peak attendance day
    - Breakdown by branch

    Query Parameters:
    - start_date: Filter from this date (ISO format)
    - end_date: Filter until this date (ISO format)
    - branch_id: Filter by specific branch (optional)
    """
    # If user is staff/branch manager, filter to their branch
    if current_user.role_id == 4 and current_user.branch_id:
        branch_id = current_user.branch_id

    summary = crud_reports.get_attendance_summary(
        db,
        start_date=start_date,
        end_date=end_date,
        branch_id=branch_id
    )

    return summary


@router.get("/attendance/member/{user_id}")
def get_member_attendance_report(
    user_id: int,
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get detailed attendance report for a specific member

    Returns:
    - Total visits
    - Average duration
    - Visit history with timestamps
    - Breakdown by check-in method
    """
    # Members can only view their own report
    if current_user.role_id == 3 and current_user.id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view your own attendance report"
        )

    # Verify user exists
    user = crud_user.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found"
        )

    report = crud_reports.get_member_attendance_report(
        db,
        user_id=user_id,
        start_date=start_date,
        end_date=end_date
    )

    return report


# ==================== Revenue Reports ====================

@router.get("/revenue/summary")
def get_revenue_summary_report(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    branch_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive revenue report

    Returns:
    - Total revenue
    - Revenue by payment method
    - Revenue by membership plan
    - Daily breakdown
    - Average transaction value

    Query Parameters:
    - start_date: Filter from this date (ISO format)
    - end_date: Filter until this date (ISO format)
    - branch_id: Filter by specific branch (optional)
    """
    # Members cannot access revenue reports
    if current_user.role_id == 3:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view revenue reports"
        )

    # If user is staff/branch manager, filter to their branch
    if current_user.role_id == 4 and current_user.branch_id:
        branch_id = current_user.branch_id

    report = crud_reports.get_revenue_report(
        db,
        start_date=start_date,
        end_date=end_date,
        branch_id=branch_id
    )

    return report


# ==================== Membership Reports ====================

@router.get("/memberships/expiring")
def get_expiring_memberships_report(
    days_ahead: int = Query(30, ge=1, le=365),
    branch_id: Optional[int] = Query(None),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """
    Get list of memberships expiring in the next X days

    Returns list of memberships with:
    - Member details (name, email, phone)
    - Membership plan details
    - Start and end dates
    - Days until expiry

    Query Parameters:
    - days_ahead: Number of days to look ahead (default: 30, max: 365)
    - branch_id: Filter by specific branch (optional)
    """
    # Members cannot access this report
    if current_user.role_id == 3:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view expiring memberships"
        )

    # If user is staff/branch manager, filter to their branch
    if current_user.role_id == 4 and current_user.branch_id:
        branch_id = current_user.branch_id

    memberships = crud_reports.get_expiring_memberships(
        db,
        days_ahead=days_ahead,
        branch_id=branch_id
    )

    return {
        'days_ahead': days_ahead,
        'count': len(memberships),
        'memberships': memberships
    }


# ==================== General Reports Info ====================

@router.get("/available")
def get_available_reports(
    current_user: User = Depends(get_current_active_user)
):
    """
    Get list of available reports based on user role
    """
    all_reports = [
        {
            'id': 'dashboard_stats',
            'name': 'Dashboard Statistics',
            'description': 'Key metrics and statistics for dashboard',
            'endpoint': '/reports/dashboard/stats',
            'roles': [1, 2, 3, 4]
        },
        {
            'id': 'attendance_summary',
            'name': 'Attendance Summary',
            'description': 'Summary of attendance statistics with daily breakdown',
            'endpoint': '/reports/attendance/summary',
            'roles': [1, 2, 4]
        },
        {
            'id': 'member_attendance',
            'name': 'Member Attendance Report',
            'description': 'Detailed attendance history for a specific member',
            'endpoint': '/reports/attendance/member/{user_id}',
            'roles': [1, 2, 3, 4]
        },
        {
            'id': 'revenue_summary',
            'name': 'Revenue Summary',
            'description': 'Comprehensive revenue report with breakdowns',
            'endpoint': '/reports/revenue/summary',
            'roles': [1, 4]
        },
        {
            'id': 'expiring_memberships',
            'name': 'Expiring Memberships',
            'description': 'List of memberships expiring soon',
            'endpoint': '/reports/memberships/expiring',
            'roles': [1, 4]
        }
    ]

    # Filter reports based on user role
    available = [
        report for report in all_reports
        if current_user.role_id in report['roles']
    ]

    return {
        'user_role': current_user.role_id,
        'available_reports': available
    }

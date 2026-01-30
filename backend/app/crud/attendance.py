"""
Attendance CRUD Operations
"""
from typing import List, Optional
from datetime import datetime, date
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, and_
from app.models.attendance import Attendance
from app.schemas.attendance import AttendanceCheckIn, AttendanceUpdate


def get_attendance_by_id(db: Session, attendance_id: int) -> Optional[Attendance]:
    """Get attendance by ID with related data"""
    return db.query(Attendance).options(
        joinedload(Attendance.user),
        joinedload(Attendance.branch)
    ).filter(Attendance.id == attendance_id).first()


def get_all_attendance(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    user_id: Optional[int] = None,
    branch_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
) -> List[Attendance]:
    """Get all attendance records with optional filtering"""
    query = db.query(Attendance).options(
        joinedload(Attendance.user),
        joinedload(Attendance.branch)
    )

    if user_id is not None:
        query = query.filter(Attendance.user_id == user_id)

    if branch_id is not None:
        query = query.filter(Attendance.branch_id == branch_id)

    if start_date is not None:
        query = query.filter(func.date(Attendance.check_in_time) >= start_date)

    if end_date is not None:
        query = query.filter(func.date(Attendance.check_in_time) <= end_date)

    return query.order_by(Attendance.check_in_time.desc()).offset(skip).limit(limit).all()


def get_user_attendance_history(
    db: Session,
    user_id: int,
    skip: int = 0,
    limit: int = 100,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
) -> List[Attendance]:
    """Get user's attendance history"""
    query = db.query(Attendance).filter(Attendance.user_id == user_id)

    if start_date is not None:
        query = query.filter(func.date(Attendance.check_in_time) >= start_date)

    if end_date is not None:
        query = query.filter(func.date(Attendance.check_in_time) <= end_date)

    return query.order_by(Attendance.check_in_time.desc()).offset(skip).limit(limit).all()


def get_branch_attendance(
    db: Session,
    branch_id: int,
    skip: int = 0,
    limit: int = 100,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None
) -> List[Attendance]:
    """Get branch attendance records"""
    query = db.query(Attendance).options(
        joinedload(Attendance.user)
    ).filter(Attendance.branch_id == branch_id)

    if start_date is not None:
        query = query.filter(func.date(Attendance.check_in_time) >= start_date)

    if end_date is not None:
        query = query.filter(func.date(Attendance.check_in_time) <= end_date)

    return query.order_by(Attendance.check_in_time.desc()).offset(skip).limit(limit).all()


def get_user_active_checkin(db: Session, user_id: int) -> Optional[Attendance]:
    """Get user's active check-in (not checked out yet)"""
    return db.query(Attendance).filter(
        and_(
            Attendance.user_id == user_id,
            Attendance.check_out_time.is_(None)
        )
    ).order_by(Attendance.check_in_time.desc()).first()


def check_in(db: Session, check_in_data: AttendanceCheckIn) -> Attendance:
    """
    Create attendance record (check-in)
    """
    db_attendance = Attendance(
        user_id=check_in_data.user_id,
        branch_id=check_in_data.branch_id,
        check_in_time=datetime.now(),
        check_in_method=check_in_data.check_in_method,
        notes=check_in_data.notes,
    )

    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    return db_attendance


def check_out(db: Session, attendance_id: int, notes: Optional[str] = None) -> Optional[Attendance]:
    """
    Update attendance record with check-out time
    """
    db_attendance = get_attendance_by_id(db, attendance_id)

    if not db_attendance:
        return None

    if db_attendance.check_out_time is not None:
        return db_attendance  # Already checked out

    db_attendance.check_out_time = datetime.now()
    if notes:
        db_attendance.notes = notes

    db.commit()
    db.refresh(db_attendance)
    return db_attendance


def update_attendance(
    db: Session,
    attendance_id: int,
    attendance_update: AttendanceUpdate
) -> Optional[Attendance]:
    """Update attendance record"""
    db_attendance = get_attendance_by_id(db, attendance_id)

    if not db_attendance:
        return None

    # Update only provided fields
    update_data = attendance_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_attendance, field, value)

    db.commit()
    db.refresh(db_attendance)
    return db_attendance


def delete_attendance(db: Session, attendance_id: int) -> bool:
    """Hard delete attendance (permanently remove from database)"""
    db_attendance = get_attendance_by_id(db, attendance_id)

    if not db_attendance:
        return False

    db.delete(db_attendance)
    db.commit()
    return True


def get_user_attendance_stats(db: Session, user_id: int, start_date: date, end_date: date) -> dict:
    """Get user attendance statistics for a date range"""
    attendance_count = db.query(func.count(Attendance.id)).filter(
        and_(
            Attendance.user_id == user_id,
            func.date(Attendance.check_in_time) >= start_date,
            func.date(Attendance.check_in_time) <= end_date
        )
    ).scalar()

    return {
        "user_id": user_id,
        "start_date": start_date,
        "end_date": end_date,
        "total_visits": attendance_count or 0
    }

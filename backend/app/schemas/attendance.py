"""
Attendance Schemas
"""
from typing import Optional
from datetime import datetime
from pydantic import BaseModel


class AttendanceBase(BaseModel):
    user_id: int
    branch_id: int
    check_in_method: str = "manual"
    notes: Optional[str] = None


class AttendanceCheckIn(BaseModel):
    """Check-in request"""
    user_id: int
    branch_id: int
    check_in_method: str = "manual"
    notes: Optional[str] = None


class AttendanceCheckOut(BaseModel):
    """Check-out request"""
    attendance_id: int
    notes: Optional[str] = None


class AttendanceUpdate(BaseModel):
    """Update attendance - all fields optional"""
    check_out_time: Optional[datetime] = None
    check_in_method: Optional[str] = None
    notes: Optional[str] = None


class AttendanceInDB(AttendanceBase):
    id: int
    check_in_time: datetime
    check_out_time: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Attendance(AttendanceInDB):
    pass


class AttendanceWithDetails(AttendanceInDB):
    """Attendance with user and branch details"""
    user_email: Optional[str] = None
    user_name: Optional[str] = None
    branch_name: Optional[str] = None

    class Config:
        from_attributes = True

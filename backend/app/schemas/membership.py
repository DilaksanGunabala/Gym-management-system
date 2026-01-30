"""
Membership Schemas
"""
from typing import Optional
from datetime import date, datetime
from pydantic import BaseModel
from app.models.membership import MembershipStatus


class MembershipBase(BaseModel):
    user_id: int
    plan_id: int
    branch_id: int
    start_date: date
    end_date: date


class MembershipCreate(MembershipBase):
    """Create membership - dates are required"""
    pass


class MembershipUpdate(BaseModel):
    """Update membership - all fields optional"""
    plan_id: Optional[int] = None
    branch_id: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: Optional[MembershipStatus] = None
    is_frozen: Optional[bool] = None
    frozen_date: Optional[date] = None
    frozen_days: Optional[int] = None


class MembershipRenew(BaseModel):
    """Renew membership with a new plan"""
    plan_id: int
    start_date: Optional[date] = None  # If not provided, use current end_date + 1 day


class MembershipInDB(MembershipBase):
    id: int
    status: MembershipStatus
    is_frozen: bool
    frozen_date: Optional[date] = None
    frozen_days: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Membership(MembershipInDB):
    pass


class MembershipWithDetails(MembershipInDB):
    """Membership with user, plan, and branch details"""
    user_email: Optional[str] = None
    user_name: Optional[str] = None
    plan_name: Optional[str] = None
    branch_name: Optional[str] = None

    class Config:
        from_attributes = True

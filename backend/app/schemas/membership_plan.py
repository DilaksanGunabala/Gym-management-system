"""
Membership Plan Schemas
"""
from typing import Optional
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, Field
from app.models.membership_plan import PlanDuration, PlanCategory


class MembershipPlanBase(BaseModel):
    name: str
    description: Optional[str] = None
    duration: PlanDuration
    duration_days: int = Field(gt=0, description="Number of days for this plan")
    category: PlanCategory = PlanCategory.BASIC
    price: Decimal = Field(ge=0, decimal_places=2)
    features: Optional[str] = None
    is_active: bool = True


class MembershipPlanCreate(MembershipPlanBase):
    pass


class MembershipPlanUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    duration: Optional[PlanDuration] = None
    duration_days: Optional[int] = Field(None, gt=0)
    category: Optional[PlanCategory] = None
    price: Optional[Decimal] = Field(None, ge=0, decimal_places=2)
    features: Optional[str] = None
    is_active: Optional[bool] = None


class MembershipPlanInDB(MembershipPlanBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MembershipPlan(MembershipPlanInDB):
    pass

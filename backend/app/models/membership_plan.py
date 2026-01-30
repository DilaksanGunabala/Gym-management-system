"""
Membership Plan Model
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Numeric, Enum, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class PlanDuration(str, enum.Enum):
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    YEARLY = "yearly"


class PlanCategory(str, enum.Enum):
    BASIC = "basic"
    PREMIUM = "premium"
    VIP = "vip"


class MembershipPlan(Base):
    __tablename__ = "membership_plans"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    description = Column(Text)
    duration = Column(Enum(PlanDuration), nullable=False)
    duration_days = Column(Integer, nullable=False)  # Exact days for calculation
    category = Column(Enum(PlanCategory), default=PlanCategory.BASIC)
    price = Column(Numeric(10, 2), nullable=False)
    features = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    memberships = relationship("Membership", back_populates="plan")

"""
Payment Schemas
"""
from typing import Optional
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel
from app.models.payment import PaymentMethod, PaymentStatus


class PaymentBase(BaseModel):
    user_id: int
    membership_id: Optional[int] = None
    amount: Decimal
    payment_method: PaymentMethod
    payment_date: datetime
    notes: Optional[str] = None


class PaymentCreate(PaymentBase):
    """Create payment"""
    transaction_id: Optional[str] = None
    received_by: Optional[int] = None


class PaymentUpdate(BaseModel):
    """Update payment - all fields optional"""
    payment_status: Optional[PaymentStatus] = None
    notes: Optional[str] = None


class PaymentInDB(PaymentBase):
    id: int
    payment_status: PaymentStatus
    transaction_id: Optional[str] = None
    received_by: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Payment(PaymentInDB):
    pass

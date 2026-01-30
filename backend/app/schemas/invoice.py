"""
Invoice Schemas
"""
from typing import Optional
from datetime import datetime
from decimal import Decimal
from pydantic import BaseModel, field_validator


class InvoiceBase(BaseModel):
    user_id: int
    membership_id: Optional[int] = None
    payment_id: Optional[int] = None
    subtotal: Decimal
    tax_amount: Optional[Decimal] = Decimal("0.00")
    discount_amount: Optional[Decimal] = Decimal("0.00")
    invoice_date: datetime
    due_date: Optional[datetime] = None
    notes: Optional[str] = None

    @field_validator('subtotal', 'tax_amount', 'discount_amount')
    @classmethod
    def validate_amounts(cls, v: Decimal) -> Decimal:
        if v < 0:
            raise ValueError('Amount cannot be negative')
        return v


class InvoiceCreate(InvoiceBase):
    pass


class InvoiceUpdate(BaseModel):
    payment_id: Optional[int] = None
    notes: Optional[str] = None
    pdf_path: Optional[str] = None


class InvoiceInDB(InvoiceBase):
    id: int
    invoice_number: str
    total_amount: Decimal
    pdf_path: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class Invoice(InvoiceInDB):
    pass


class InvoiceWithDetails(InvoiceInDB):
    user_first_name: Optional[str] = None
    user_last_name: Optional[str] = None
    user_email: Optional[str] = None
    user_phone: Optional[str] = None
    membership_plan_name: Optional[str] = None
    payment_status: Optional[str] = None
    payment_method: Optional[str] = None

    class Config:
        from_attributes = True

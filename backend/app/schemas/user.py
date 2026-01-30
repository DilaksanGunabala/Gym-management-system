"""
User Schemas
"""
from typing import Optional
from datetime import date, datetime
from pydantic import BaseModel, EmailStr, field_validator
from app.models.user import UserStatus, Gender


class UserBase(BaseModel):
    email: EmailStr
    phone: str
    first_name: str
    last_name: str
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    branch_id: Optional[int] = None
    role_id: int
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    profile_photo: Optional[str] = None


class UserCreate(UserBase):
    password: Optional[str] = None  # Optional - will be auto-generated if not provided

    @field_validator('password')
    @classmethod
    def validate_password(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        if len(v.encode('utf-8')) > 72:
            raise ValueError('Password is too long (max 72 bytes)')
        return v


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[Gender] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    branch_id: Optional[int] = None
    status: Optional[UserStatus] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    profile_photo: Optional[str] = None


class UserInDB(UserBase):
    id: int
    user_number: Optional[str] = None
    status: UserStatus
    is_active: bool
    must_change_password: Optional[bool] = False
    created_at: datetime
    updated_at: Optional[datetime] = None
    last_login: Optional[datetime] = None

    @field_validator('must_change_password', mode='before')
    @classmethod
    def coerce_must_change_password(cls, v):
        """Convert None to False for must_change_password field."""
        return v if v is not None else False

    class Config:
        from_attributes = True


class User(UserInDB):
    pass


class ChangePassword(BaseModel):
    current_password: str
    new_password: str

    @field_validator('new_password')
    @classmethod
    def validate_new_password(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters long')
        if len(v.encode('utf-8')) > 72:
            raise ValueError('Password is too long (max 72 bytes)')
        return v

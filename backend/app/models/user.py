"""
User Model
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Enum, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.core.database import Base


class UserStatus(str, enum.Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    SUSPENDED = "suspended"
    EXPIRED = "expired"


class Gender(str, enum.Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    user_number = Column(String(20), unique=True, nullable=True, index=True)  # e.g., SA0001, B1T0002, B1M0003
    email = Column(String(100), unique=True, nullable=False, index=True)
    phone = Column(String(15), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)

    # Personal Information
    first_name = Column(String(50), nullable=False)
    last_name = Column(String(50), nullable=False)
    date_of_birth = Column(Date)
    gender = Column(Enum(Gender))
    address = Column(Text)
    city = Column(String(50))
    state = Column(String(50))
    pincode = Column(String(10))
    profile_photo = Column(String(255))

    # Role and Branch
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    branch_id = Column(Integer, ForeignKey("branches.id"), nullable=True)

    # Status
    status = Column(Enum(UserStatus), default=UserStatus.ACTIVE)
    is_active = Column(Boolean, default=True)
    must_change_password = Column(Boolean, default=False)

    # Emergency Contact
    emergency_contact_name = Column(String(100))
    emergency_contact_phone = Column(String(15))

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    last_login = Column(DateTime(timezone=True))

    # Relationships
    role = relationship("Role", back_populates="users")
    branch = relationship("Branch", foreign_keys=[branch_id], back_populates="members")
    trainer_profile = relationship("Trainer", back_populates="user", uselist=False)
    memberships = relationship("Membership", back_populates="user")
    attendance = relationship("Attendance", back_populates="user")
    payments = relationship("Payment", foreign_keys="Payment.user_id", back_populates="user")

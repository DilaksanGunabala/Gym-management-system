"""
Branch Model
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base


class Branch(Base):
    __tablename__ = "branches"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, index=True)
    code = Column(String(20), unique=True, nullable=False, index=True)
    address = Column(Text)
    city = Column(String(50))
    state = Column(String(50))
    pincode = Column(String(10))
    phone = Column(String(15))
    email = Column(String(100))
    manager_id = Column(Integer, ForeignKey("users.id", use_alter=True, name="fk_branch_manager"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    manager = relationship("User", foreign_keys=[manager_id])
    members = relationship("User", back_populates="branch", foreign_keys="User.branch_id")
    memberships = relationship("Membership", back_populates="branch")
    attendance = relationship("Attendance", back_populates="branch")

"""
Trainer Model
"""
from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Table
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

# Association table for trainer-member relationship
trainer_members = Table(
    'trainer_members',
    Base.metadata,
    Column('trainer_id', Integer, ForeignKey('trainers.id'), primary_key=True),
    Column('user_id', Integer, ForeignKey('users.id'), primary_key=True),
    Column('assigned_date', DateTime(timezone=True), server_default=func.now())
)


class Trainer(Base):
    __tablename__ = "trainers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    specialization = Column(String(100))
    certifications = Column(Text)
    experience_years = Column(Integer)
    bio = Column(Text)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="trainer_profile")
    assigned_members = relationship("User", secondary=trainer_members, backref="trainers")

from sqlalchemy import Column, String, DateTime, Boolean, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
import uuid
from app.db.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    supabase_user_id = Column(UUID(as_uuid=True), unique=True, index=True, nullable=True)
    email = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    organization = Column(String, nullable=True)
    # Retained nullable for old profile rows; Supabase now owns credentials.
    password_hash = Column(String, nullable=True)
    is_admin = Column(Boolean, default=False, nullable=False, server_default="false")
    is_active = Column(Boolean, default=True)
    
    api_limit_daily = Column(Integer, default=50, server_default="50")
    api_limit_used = Column(Integer, default=0)
    api_key = Column(String, unique=True, nullable=True)
    last_limit_reset = Column(DateTime(timezone=True), server_default=func.now())
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Mirrors Supabase's authoritative email confirmation state.
    is_verified = Column(Boolean, default=False)

    # Security: Account Lockout
    failed_login_attempts = Column(Integer, default=0)
    locked_until = Column(DateTime(timezone=True), nullable=True)
    last_login_ip = Column(String, nullable=True)

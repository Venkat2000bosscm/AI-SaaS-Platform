from sqlalchemy import Column, DateTime, String, func
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)  # Clerk user ID
    email = Column(String, unique=True, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    stripe_customer_id = Column(String, nullable=True)
    subscription_status = Column(String, default="free")

    chats = relationship("Chat", back_populates="user", cascade="all, delete-orphan")

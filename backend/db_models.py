from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import declarative_base, relationship
from datetime import datetime
import uuid

Base = declarative_base()

def new_uuid() -> str:
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=new_uuid)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False) # business, influencer, admin
    phone = Column(String(20), nullable=True)
    status = Column(String(50), default="active")
    is_verified = Column(Boolean, default=False)
    avatar_url = Column(String(1000), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    influencer_profile = relationship("Influencer", back_populates="user", uselist=False)
    business_profile = relationship("Business", back_populates="user", uselist=False)
    notifications = relationship("Notification", back_populates="user")


class Influencer(Base):
    __tablename__ = "influencers"

    id = Column(String(36), primary_key=True, default=new_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), unique=True)
    instagram_username = Column(String(255), nullable=True)
    followers = Column(Integer, default=0)
    category = Column(String(255), nullable=True)
    price_per_post = Column(Float, default=0.0)
    engagement_rate = Column(Float, default=0.0)
    bio = Column(Text, nullable=True)
    location = Column(String(255), nullable=True)
    platform = Column(String(100), default="Instagram")
    avatar_url = Column(String(1000), nullable=True)
    is_ig_connected = Column(Boolean, default=False)
    ig_access_token = Column(String(1000), nullable=True)
    media_count = Column(Integer, default=0)
    is_platform_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="influencer_profile")
    campaigns = relationship("Campaign", back_populates="influencer")


class Business(Base):
    __tablename__ = "businesses"

    id = Column(String(36), primary_key=True, default=new_uuid)
    user_id = Column(String(36), ForeignKey("users.id"), unique=True)
    business_name = Column(String(255), nullable=False)
    category = Column(String(255), nullable=True)
    budget = Column(Float, nullable=True)
    logo_url = Column(String(1000), nullable=True)
    description = Column(Text, nullable=True)
    website = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="business_profile")
    campaigns = relationship("Campaign", back_populates="business")


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(String(36), primary_key=True, default=new_uuid)
    business_id = Column(String(36), ForeignKey("businesses.id"))
    influencer_id = Column(String(36), ForeignKey("influencers.id"))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    budget = Column(Float, nullable=False)
    original_price = Column(Float, default=0.0)
    discounted_price = Column(Float, default=0.0)
    platform_fee = Column(Float, default=0.0)
    status = Column(String(50), default="pending") # pending, accepted, rejected, active, completed
    admin_status = Column(String(100), default="awaiting_admin") # awaiting_admin, admin_vetted, influencer_contacted, influencer_accepted, proposal_moved
    ai_tracker_summary = Column(Text, nullable=True) # AI-generated tracking message
    deadline = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    business = relationship("Business", back_populates="campaigns")
    influencer = relationship("Influencer", back_populates="campaigns")
    messages = relationship("Message", back_populates="campaign")


class Message(Base):
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=new_uuid)
    campaign_id = Column(String(36), ForeignKey("campaigns.id"))
    sender_id = Column(String(36), ForeignKey("users.id"))
    content = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    campaign = relationship("Campaign", back_populates="messages")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=new_uuid)
    user_id = Column(String(36), ForeignKey("users.id"))
    type = Column(String(100), nullable=False)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")

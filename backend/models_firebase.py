import uuid
from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional, List
import enum


def new_uuid() -> str:
    return str(uuid.uuid4())


# ── Enums ──────────────────────────────────────────
class UserRole(str, enum.Enum):
    business = "business"
    influencer = "influencer"
    admin = "admin"


class CampaignStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"
    active = "active"
    completed = "completed"


# ── Base Models (for Firestore) ────────────────────
class User(BaseModel):
    """User document in Firestore."""
    id: str = Field(default_factory=new_uuid)
    name: str
    email: str  # Used as unique index in Firestore
    password: str  # Hash this before storing
    role: UserRole
    status: str = "active"  # active, inactive, suspended
    is_verified: bool = False
    avatar_url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        use_enum_values = True


class Influencer(BaseModel):
    """Influencer profile document in Firestore."""
    id: str = Field(default_factory=new_uuid)
    user_id: str  # Reference to Users collection
    instagram_username: Optional[str] = None
    followers: int = 0
    category: Optional[str] = None
    price_per_post: float = 0.0
    engagement_rate: float = 0.0
    bio: Optional[str] = None
    location: Optional[str] = None
    platform: str = "Instagram"  # Instagram, YouTube, TikTok, etc.
    avatar_url: Optional[str] = None
    is_ig_connected: bool = False
    ig_access_token: Optional[str] = None  # Encrypt in production
    media_count: int = 0
    is_platform_verified: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @property
    def followers_display(self) -> str:
        if self.followers >= 1_000_000:
            return f"{self.followers / 1_000_000:.1f}M"
        elif self.followers >= 1_000:
            return f"{self.followers / 1_000:.0f}K"
        return str(self.followers)

    class Config:
        use_enum_values = True


class Business(BaseModel):
    """Business profile document in Firestore."""
    id: str = Field(default_factory=new_uuid)
    user_id: str  # Reference to Users collection
    business_name: str
    category: Optional[str] = None
    budget: Optional[float] = None
    logo_url: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        use_enum_values = True


class Campaign(BaseModel):
    """Campaign document in Firestore."""
    id: str = Field(default_factory=new_uuid)
    business_id: str  # Reference to Businesses collection
    influencer_id: str  # Reference to Influencers collection
    title: str
    description: str
    budget: float
    original_price: float
    discounted_price: float
    platform_fee: float
    status: CampaignStatus = CampaignStatus.pending
    deadline: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        use_enum_values = True


class Message(BaseModel):
    """Message document in Firestore (subcollection of Campaigns)."""
    id: str = Field(default_factory=new_uuid)
    campaign_id: str
    sender_id: str  # Reference to Users collection
    content: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        use_enum_values = True


class Notification(BaseModel):
    """Notification document in Firestore (subcollection of Users)."""
    id: str = Field(default_factory=new_uuid)
    user_id: str
    type: str
    title: str
    message: str
    is_read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        use_enum_values = True

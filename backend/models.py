import uuid
from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional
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


# ── Pydantic Models (for API validation) ──────────

class UserSchema(BaseModel):
    """Pydantic schema for User (used for reading from DB)."""
    id: str
    name: str
    email: str
    role: str
    status: str = "active"
    is_verified: bool = False
    avatar_url: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class InfluencerSchema(BaseModel):
    """Pydantic schema for Influencer."""
    id: str
    user_id: str
    instagram_username: Optional[str] = None
    followers: int = 0
    category: Optional[str] = None
    price_per_post: float = 0.0
    engagement_rate: float = 0.0
    bio: Optional[str] = None
    location: Optional[str] = None
    platform: str = "Instagram"
    avatar_url: Optional[str] = None
    is_ig_connected: bool = False
    media_count: int = 0
    is_platform_verified: bool = False
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}

    @property
    def followers_display(self) -> str:
        if self.followers >= 1_000_000:
            return f"{self.followers / 1_000_000:.1f}M"
        elif self.followers >= 1_000:
            return f"{self.followers / 1_000:.0f}K"
        return str(self.followers)


class BusinessSchema(BaseModel):
    """Pydantic schema for Business."""
    id: str
    user_id: str
    business_name: str
    category: Optional[str] = None
    budget: Optional[float] = None
    logo_url: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class CampaignSchema(BaseModel):
    """Pydantic schema for Campaign."""
    id: str
    business_id: str
    influencer_id: str
    title: str
    description: str
    budget: float
    original_price: float = 0.0
    discounted_price: float = 0.0
    platform_fee: float = 0.0
    status: str = "pending"
    deadline: Optional[datetime] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class MessageSchema(BaseModel):
    """Pydantic schema for Message."""
    id: str
    campaign_id: str
    sender_id: str
    content: str
    is_read: bool = False
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class NotificationSchema(BaseModel):
    """Pydantic schema for Notification."""
    id: str
    user_id: str
    type: str
    title: str
    message: str
    is_read: bool = False
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}

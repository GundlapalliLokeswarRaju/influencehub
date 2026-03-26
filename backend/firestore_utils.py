"""Firestore utility functions for common database operations."""
from firebase_admin import firestore
from typing import List, Dict, Optional, Any
from models import User, Influencer, Business, Campaign, Message, Notification
from database import Collections
import uuid

# Lazy initialization - will be called after Firebase is initialized
_db = None

def _get_db():
    """Get Firestore client (lazy initialization)."""
    global _db
    if _db is None:
        _db = firestore.client()
    return _db


# ── User Operations ────────────────────────────────
def create_user(user: User) -> str:
    """Create a new user document."""
    user_dict = user.model_dump(exclude={"id"})
    doc_ref = _get_db().collection(Collections.USERS).document(user.id)
    doc_ref.set(user_dict)
    return user.id


def get_user_by_email(email: str) -> Optional[User]:
    """Get user by email."""
    docs = _get_db().collection(Collections.USERS).where("email", "==", email).stream()
    for doc in docs:
        return User(**doc.to_dict())
    return None


def get_user_by_id(user_id: str) -> Optional[User]:
    """Get user by ID."""
    doc = _get_db().collection(Collections.USERS).document(user_id).get()
    if doc.exists:
        return User(**doc.to_dict())
    return None


def update_user(user_id: str, updates: Dict[str, Any]) -> None:
    """Update user document."""
    _get_db().collection(Collections.USERS).document(user_id).update(updates)


# ── Influencer Operations ──────────────────────────
def create_influencer(influencer: Influencer) -> str:
    """Create a new influencer profile."""
    inf_dict = influencer.model_dump(exclude={"id"})
    doc_ref = _get_db().collection(Collections.INFLUENCERS).document(influencer.id)
    doc_ref.set(inf_dict)
    return influencer.id


def get_influencer_by_user_id(user_id: str) -> Optional[Influencer]:
    """Get influencer profile by user ID."""
    docs = _get_db().collection(Collections.INFLUENCERS).where("user_id", "==", user_id).stream()
    for doc in docs:
        return Influencer(**doc.to_dict())
    return None


def get_all_influencers(limit: int = 100) -> List[Influencer]:
    """Get all influencers with optional limit."""
    docs = _get_db().collection(Collections.INFLUENCERS).limit(limit).stream()
    return [Influencer(**doc.to_dict()) for doc in docs]


def update_influencer(influencer_id: str, updates: Dict[str, Any]) -> None:
    """Update influencer document."""
    _get_db().collection(Collections.INFLUENCERS).document(influencer_id).update(updates)


# ── Business Operations ────────────────────────────
def create_business(business: Business) -> str:
    """Create a new business profile."""
    biz_dict = business.model_dump(exclude={"id"})
    doc_ref = _get_db().collection(Collections.BUSINESSES).document(business.id)
    doc_ref.set(biz_dict)
    return business.id


def get_business_by_user_id(user_id: str) -> Optional[Business]:
    """Get business profile by user ID."""
    docs = _get_db().collection(Collections.BUSINESSES).where("user_id", "==", user_id).stream()
    for doc in docs:
        return Business(**doc.to_dict())
    return None


def update_business(business_id: str, updates: Dict[str, Any]) -> None:
    """Update business document."""
    _get_db().collection(Collections.BUSINESSES).document(business_id).update(updates)


# ── Campaign Operations ────────────────────────────
def create_campaign(campaign: Campaign) -> str:
    """Create a new campaign."""
    camp_dict = campaign.model_dump(exclude={"id"})
    doc_ref = _get_db().collection(Collections.CAMPAIGNS).document(campaign.id)
    doc_ref.set(camp_dict)
    return campaign.id


def get_campaign_by_id(campaign_id: str) -> Optional[Campaign]:
    """Get campaign by ID."""
    doc = _get_db().collection(Collections.CAMPAIGNS).document(campaign_id).get()
    if doc.exists:
        return Campaign(**doc.to_dict())
    return None


def get_campaigns_by_business(business_id: str) -> List[Campaign]:
    """Get all campaigns for a business."""
    docs = _get_db().collection(Collections.CAMPAIGNS).where("business_id", "==", business_id).stream()
    return [Campaign(**doc.to_dict()) for doc in docs]


def get_campaigns_by_influencer(influencer_id: str) -> List[Campaign]:
    """Get all campaigns for an influencer."""
    docs = _get_db().collection(Collections.CAMPAIGNS).where("influencer_id", "==", influencer_id).stream()
    return [Campaign(**doc.to_dict()) for doc in docs]


def update_campaign(campaign_id: str, updates: Dict[str, Any]) -> None:
    """Update campaign document."""
    _get_db().collection(Collections.CAMPAIGNS).document(campaign_id).update(updates)


# ── Message Operations (Subcollection) ─────────────
def create_message(message: Message) -> str:
    """Create a new message in a campaign."""
    msg_dict = message.model_dump(exclude={"id"})
    doc_ref = (
        _get_db().collection(Collections.CAMPAIGNS)
        .document(message.campaign_id)
        .collection("messages")
        .document(message.id)
    )
    doc_ref.set(msg_dict)
    return message.id


def get_campaign_messages(campaign_id: str, limit: int = 100) -> List[Message]:
    """Get all messages for a campaign."""
    docs = (
        _get_db().collection(Collections.CAMPAIGNS)
        .document(campaign_id)
        .collection("messages")
        .order_by("created_at")
        .limit(limit)
        .stream()
    )
    return [Message(**doc.to_dict()) for doc in docs]


# ── Notification Operations (Subcollection) ────────
def create_notification(notification: Notification) -> str:
    """Create a new notification for a user."""
    notif_dict = notification.model_dump(exclude={"id"})
    doc_ref = (
        _get_db().collection(Collections.USERS)
        .document(notification.user_id)
        .collection("notifications")
        .document(notification.id)
    )
    doc_ref.set(notif_dict)
    return notification.id


def get_user_notifications(user_id: str, limit: int = 50) -> List[Notification]:
    """Get all notifications for a user."""
    docs = (
        _get_db().collection(Collections.USERS)
        .document(user_id)
        .collection("notifications")
        .order_by("created_at", direction=firestore.Query.DESCENDING)
        .limit(limit)
        .stream()
    )
    return [Notification(**doc.to_dict()) for doc in docs]


def mark_notification_as_read(user_id: str, notification_id: str) -> None:
    """Mark notification as read."""
    (
        _get_db().collection(Collections.USERS)
        .document(user_id)
        .collection("notifications")
        .document(notification_id)
        .update({"is_read": True})
    )

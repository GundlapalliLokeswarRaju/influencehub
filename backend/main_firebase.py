"""
InfluenceHub Backend - FastAPI Application
Complete workflow: Login → Register Profile → View Matches → Campaign → Messages → Admin Dashboard
"""
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from config import get_settings
from database import get_db, Collections
from firestore_utils import *

# Initialize FastAPI app
app = FastAPI(
    title="InfluenceHub API",
    description="Backend API for the Influencer Marketplace Platform",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models for request/response
class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str  # business, influencer, admin


class InfluencerRegistration(BaseModel):
    user_id: str
    instagram_username: str
    followers: int
    category: str
    location: str
    price_per_post: float
    bio: str
    platform: str = "Instagram"
    engagement_rate: Optional[float] = 0.0


class BusinessRegistration(BaseModel):
    user_id: str
    business_name: str
    category: str
    budget: float
    description: Optional[str] = None
    website: Optional[str] = None


class CampaignRequest(BaseModel):
    business_id: str
    influencer_id: str
    title: str
    description: str
    budget: float
    deadline: Optional[datetime] = None


class MessageRequest(BaseModel):
    campaign_id: str
    sender_id: str
    content: str

# Get settings
settings = get_settings()


# ── Health Check ────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    """Root endpoint - API is running."""
    return {
        "message": "InfluenceHub API is running 🚀",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint."""
    return {"status": "healthy"}


# ════════════════════════════════════════════════════════════════════════════
# ── AUTH ENDPOINTS (LOGIN & SIGNUP) ────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/auth/signup", tags=["Auth"])
def signup(request: SignupRequest):
    """
    Register a new user (business, influencer, or admin).
    After signup, user must complete profile registration.
    """
    try:
        db = get_db()
        
        # Check if user already exists
        existing = list(db.collection(Collections.USERS).where("email", "==", request.email).stream())
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Validate role
        if request.role not in ["business", "influencer", "admin"]:
            raise HTTPException(status_code=400, detail="Invalid role")
        
        # Create new user
        user_data = {
            "name": request.name,
            "email": request.email,
            "password": request.password,  # IMPORTANT: Hash this in production!
            "role": request.role,
            "status": "active",
            "is_verified": False,
            "avatar_url": None,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }
        
        doc_ref = db.collection(Collections.USERS).document()
        doc_ref.set(user_data)
        
        return {
            "message": "User created successfully",
            "user_id": doc_ref.id,
            "email": request.email,
            "role": request.role,
            "next_step": "Complete your profile registration"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/auth/login", tags=["Auth"])
def login(request: LoginRequest):
    """
    Login user (business, influencer, or admin).
    Returns user_id, role, and profile status.
    """
    try:
        db = get_db()
        
        # Special admin credentials
        if request.email == "lokesh8374@gmail.com" and request.password == "Loke@8374":
            return {
                "message": "Admin login successful",
                "user_id": "admin_001",
                "email": request.email,
                "role": "admin",
                "status": "verified",
                "dashboard": "/api/admin/dashboard"
            }
        
        # Find user by email
        docs = list(db.collection(Collections.USERS).where("email", "==", request.email).stream())
        if not docs:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        user = docs[0].to_dict()
        user_id = docs[0].id
        
        # Verify password (In production, use bcrypt!)
        if user.get("password") != request.password:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        # Check if profile is complete
        role = user.get("role")
        profile_status = "incomplete"
        
        if role == "influencer":
            influencer = get_influencer_by_user_id(user_id)
            profile_status = "complete" if influencer else "incomplete"
        elif role == "business":
            business = get_business_by_user_id(user_id)
            profile_status = "complete" if business else "incomplete"
        
        return {
            "message": "Login successful",
            "user_id": user_id,
            "email": request.email,
            "name": user.get("name"),
            "role": role,
            "status": user.get("status"),
            "profile_status": profile_status,
            "next_step": "Complete profile" if profile_status == "incomplete" else "View dashboard"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ════════════════════════════════════════════════════════════════════════════
# ── PROFILE REGISTRATION (After Login) ────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/influencers/register", tags=["Influencer Registration"])
def register_influencer(request: InfluencerRegistration):
    """
    Complete influencer profile registration after login.
    Links to user account via user_id.
    """
    try:
        db = get_db()
        
        # Verify user exists
        user = get_user_by_id(request.user_id)
        if not user or user.role != "influencer":
            raise HTTPException(status_code=400, detail="User not found or not an influencer")
        
        # Check if profile already exists
        existing = get_influencer_by_user_id(request.user_id)
        if existing:
            raise HTTPException(status_code=400, detail="Influencer profile already exists")
        
        influencer_data = {
            "user_id": request.user_id,
            "instagram_username": request.instagram_username,
            "followers": request.followers,
            "category": request.category,
            "location": request.location,
            "price_per_post": request.price_per_post,
            "bio": request.bio,
            "platform": request.platform,
            "engagement_rate": request.engagement_rate,
            "is_ig_connected": False,
            "media_count": 0,
            "is_platform_verified": False,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }
        
        doc_ref = db.collection(Collections.INFLUENCERS).document()
        doc_ref.set(influencer_data)
        
        return {
            "message": "Influencer profile created successfully",
            "influencer_id": doc_ref.id,
            "user_id": request.user_id,
            "next_step": "Browse business opportunities"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/businesses/register", tags=["Business Registration"])
def register_business(request: BusinessRegistration):
    """
    Complete business profile registration after login.
    Links to user account via user_id.
    """
    try:
        db = get_db()
        
        # Verify user exists
        user = get_user_by_id(request.user_id)
        if not user or user.role != "business":
            raise HTTPException(status_code=400, detail="User not found or not a business user")
        
        # Check if profile already exists
        existing = get_business_by_user_id(request.user_id)
        if existing:
            raise HTTPException(status_code=400, detail="Business profile already exists")
        
        business_data = {
            "user_id": request.user_id,
            "business_name": request.business_name,
            "category": request.category,
            "budget": request.budget,
            "description": request.description,
            "website": request.website,
            "logo_url": None,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }
        
        doc_ref = db.collection(Collections.BUSINESSES).document()
        doc_ref.set(business_data)
        
        return {
            "message": "Business profile created successfully",
            "business_id": doc_ref.id,
            "user_id": request.user_id,
            "next_step": "Find influencers to collaborate with"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ════════════════════════════════════════════════════════════════════════════
# ── VIEW MATCHING PROFILES ────────────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.get("/api/influencers/for-business", tags=["Discovery"])
def get_influencers_for_business(
    category: Optional[str] = None,
    location: Optional[str] = None,
    min_followers: Optional[int] = None,
    max_price: Optional[float] = None,
    limit: int = 20
):
    """
    Business users view a curated list of influencers.
    Filters: category, location, followers, pricePerPost
    """
    try:
        db = get_db()
        query = db.collection(Collections.INFLUENCERS)
        
        # Apply filters
        if category:
            query = query.where("category", "==", category)
        if location:
            query = query.where("location", "==", location)
        
        docs = list(query.limit(limit).stream())
        
        influencers = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            
            # Filter by followers and price on client side
            if min_followers and data.get("followers", 0) < min_followers:
                continue
            if max_price and data.get("price_per_post", 0) > max_price:
                continue
            
            influencers.append(data)
        
        return {
            "total": len(influencers),
            "influencers": influencers
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/influencers/{influencer_id}", tags=["Discovery"])
def get_influencer_by_id(influencer_id: str):
    """
    Get a single influencer profile by their Firestore document ID.
    """
    try:
        db = get_db()
        doc = db.collection(Collections.INFLUENCERS).document(influencer_id).get()
        if not doc.exists:
            raise HTTPException(status_code=404, detail="Influencer not found")
        data = doc.to_dict()
        data["id"] = doc.id
        return data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/businesses/for-influencer", tags=["Discovery"])
def get_businesses_for_influencer(
    category: Optional[str] = None,
    min_budget: Optional[float] = None,
    limit: int = 20
):
    """
    Influencer users view a curated list of businesses.
    Filters: category, budget
    """
    try:
        db = get_db()
        query = db.collection(Collections.BUSINESSES)
        
        # Apply filters
        if category:
            query = query.where("category", "==", category)
        
        docs = list(query.limit(limit).stream())
        
        businesses = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            
            # Filter by budget on client side
            if min_budget and data.get("budget", 0) < min_budget:
                continue
            
            businesses.append(data)
        
        return {
            "total": len(businesses),
            "businesses": businesses
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ════════════════════════════════════════════════════════════════════════════
# ── CAMPAIGN MANAGEMENT ────────────────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/campaigns/create", tags=["Campaigns"])
def create_campaign(request: CampaignRequest):
    """
    Create a new campaign (Business sends to Influencer).
    business_id can be either the Firestore business doc ID OR the user_id.
    Status starts as 'pending'.
    """
    try:
        db = get_db()
        
        # Resolve business: try direct doc ID first, then resolve via user_id
        business_doc = db.collection(Collections.BUSINESSES).document(request.business_id).get()
        if not business_doc.exists:
            # Try resolving by user_id
            business_obj = get_business_by_user_id(request.business_id)
            if not business_obj:
                raise HTTPException(status_code=400, detail="Business not found. Please complete your business profile first.")
            resolved_business_id = business_obj.id
        else:
            resolved_business_id = request.business_id
        
        # Verify influencer exists
        influencer_doc = db.collection(Collections.INFLUENCERS).document(request.influencer_id).get()
        if not influencer_doc.exists:
            raise HTTPException(status_code=400, detail="Influencer not found")
        
        campaign_data = {
            "business_id": resolved_business_id,
            "influencer_id": request.influencer_id,
            "title": request.title,
            "description": request.description,
            "budget": request.budget,
            "status": "pending",
            "deadline": request.deadline.isoformat() if request.deadline else None,
            "created_at": datetime.utcnow().isoformat(),
            "updated_at": datetime.utcnow().isoformat(),
        }
        
        doc_ref = db.collection(Collections.CAMPAIGNS).document()
        doc_ref.set(campaign_data)
        
        return {
            "message": "Campaign created successfully",
            "campaign_id": doc_ref.id,
            "status": "pending",
            "next_step": "Wait for influencer response or send message"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



@app.get("/api/campaigns/my-campaigns/{user_id}", tags=["Campaigns"])
def get_my_campaigns(user_id: str, role: str = Query(...)):
    """
    Get campaigns for current user (business or influencer).
    Business: see campaigns they created
    Influencer: see campaigns sent to them
    """
    try:
        db = get_db()
        
        # Get user role
        user = get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        campaigns = []
        
        if role == "business":
            # Get business profile
            business = get_business_by_user_id(user_id)
            if business:
                docs = list(db.collection(Collections.CAMPAIGNS).where("business_id", "==", business.id).stream())
                for doc in docs:
                    data = doc.to_dict()
                    data["id"] = doc.id
                    campaigns.append(data)
        
        elif role == "influencer":
            # Get influencer profile
            influencer = get_influencer_by_user_id(user_id)
            if influencer:
                docs = list(db.collection(Collections.CAMPAIGNS).where("influencer_id", "==", influencer.id).stream())
                for doc in docs:
                    data = doc.to_dict()
                    data["id"] = doc.id
                    campaigns.append(data)
        
        return {
            "total": len(campaigns),
            "campaigns": campaigns
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/api/campaigns/{campaign_id}/status", tags=["Campaigns"])
def update_campaign_status(
    campaign_id: str,
    new_status: str  # pending, accepted, rejected, active, completed
):
    """
    Update campaign status (influencer accepts/rejects).
    Statuses: pending, accepted, rejected, active, completed
    """
    try:
        db = get_db()
        
        # Validate status
        valid_statuses = ["pending", "accepted", "rejected", "active", "completed"]
        if new_status not in valid_statuses:
            raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")
        
        doc = db.collection(Collections.CAMPAIGNS).document(campaign_id).get()
        if not doc.exists:
            raise HTTPException(status_code=404, detail="Campaign not found")
        
        db.collection(Collections.CAMPAIGNS).document(campaign_id).update({
            "status": new_status,
            "updated_at": datetime.utcnow().isoformat()
        })
        
        return {
            "message": f"Campaign status updated to {new_status}",
            "campaign_id": campaign_id,
            "status": new_status
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ════════════════════════════════════════════════════════════════════════════
# ── CAMPAIGN MESSAGES ──────────────────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/campaigns/{campaign_id}/messages", tags=["Messages"])
def send_message(campaign_id: str, request: MessageRequest):
    """
    Send a message in a campaign (between business and influencer).
    """
    try:
        db = get_db()
        
        # Verify campaign exists
        campaign = db.collection(Collections.CAMPAIGNS).document(campaign_id).get()
        if not campaign.exists:
            raise HTTPException(status_code=404, detail="Campaign not found")
        
        message_data = {
            "campaign_id": campaign_id,
            "sender_id": request.sender_id,
            "content": request.content,
            "is_read": False,
            "created_at": datetime.utcnow().isoformat(),
        }
        
        # Store message as subcollection
        doc_ref = (
            db.collection(Collections.CAMPAIGNS)
            .document(campaign_id)
            .collection("messages")
            .document()
        )
        doc_ref.set(message_data)
        
        return {
            "message": "Message sent successfully",
            "message_id": doc_ref.id,
            "campaign_id": campaign_id
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/campaigns/{campaign_id}/messages", tags=["Messages"])
def get_campaign_messages(campaign_id: str, limit: int = 50):
    """
    Get all messages for a campaign.
    """
    try:
        db = get_db()
        
        docs = (
            db.collection(Collections.CAMPAIGNS)
            .document(campaign_id)
            .collection("messages")
            .order_by("created_at")
            .limit(limit)
            .stream()
        )
        
        messages = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            messages.append(data)
        
        return {
            "total": len(messages),
            "campaign_id": campaign_id,
            "messages": messages
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ════════════════════════════════════════════════════════════════════════════
# ── ADMIN DASHBOARD ────────────────────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.get("/api/admin/dashboard", tags=["Admin"])
def admin_dashboard(admin_id: str = "admin_001"):
    """
    Admin dashboard - View all platform data.
    Returns: total users, influencers, businesses, campaigns, messages.
    """
    try:
        db = get_db()
        
        # Count collections
        users = list(db.collection(Collections.USERS).stream())
        influencers = list(db.collection(Collections.INFLUENCERS).stream())
        businesses = list(db.collection(Collections.BUSINESSES).stream())
        campaigns = list(db.collection(Collections.CAMPAIGNS).stream())
        
        return {
            "admin_id": admin_id,
            "timestamp": datetime.utcnow().isoformat(),
            "platform_stats": {
                "total_users": len(users),
                "total_influencers": len(influencers),
                "total_businesses": len(businesses),
                "total_campaigns": len(campaigns),
            },
            "user_breakdown": {
                "influencers": len([u for u in users if u.to_dict().get("role") == "influencer"]),
                "businesses": len([u for u in users if u.to_dict().get("role") == "business"]),
                "admins": 1
            },
            "campaign_breakdown": {
                "pending": len([c for c in campaigns if c.to_dict().get("status") == "pending"]),
                "accepted": len([c for c in campaigns if c.to_dict().get("status") == "accepted"]),
                "active": len([c for c in campaigns if c.to_dict().get("status") == "active"]),
                "completed": len([c for c in campaigns if c.to_dict().get("status") == "completed"]),
                "rejected": len([c for c in campaigns if c.to_dict().get("status") == "rejected"]),
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/admin/earnings", tags=["Admin"])
def admin_earnings(admin_id: str = "admin_001"):
    """
    Admin view - Platform earnings from completed campaigns.
    Returns: total earnings, campaign breakdown, top businesses.
    """
    try:
        db = get_db()
        
        # Get all completed campaigns
        campaigns = list(db.collection(Collections.CAMPAIGNS).where("status", "==", "completed").stream())
        
        total_earnings = 0
        total_campaigns = len(campaigns)
        
        campaign_earnings = []
        for camp in campaigns:
            camp_data = camp.to_dict()
            budget = camp_data.get("budget", 0)
            total_earnings += budget
            campaign_earnings.append({
                "campaign_id": camp.id,
                "amount": budget,
                "title": camp_data.get("title")
            })
        
        return {
            "admin_id": admin_id,
            "timestamp": datetime.utcnow().isoformat(),
            "earnings_summary": {
                "total_earnings": total_earnings,
                "completed_campaigns": total_campaigns,
                "average_per_campaign": total_earnings / total_campaigns if total_campaigns > 0 else 0
            },
            "top_campaigns": sorted(campaign_earnings, key=lambda x: x["amount"], reverse=True)[:10]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/admin/stats", tags=["Admin"])
def admin_platform_stats(admin_id: str = "admin_001"):
    """
    Admin view - Overall platform statistics and reach metrics.
    Returns: total reach, engagement metrics, platform growth.
    """
    try:
        db = get_db()
        
        influencers = list(db.collection(Collections.INFLUENCERS).stream())
        campaigns = list(db.collection(Collections.CAMPAIGNS).stream())
        
        # Calculate metrics
        total_followers = 0
        total_engagement = 0
        influencer_count = 0
        
        for inf in influencers:
            inf_data = inf.to_dict()
            total_followers += inf_data.get("followers", 0)
            total_engagement += inf_data.get("engagement_rate", 0)
            influencer_count += 1
        
        avg_engagement = total_engagement / influencer_count if influencer_count > 0 else 0
        
        return {
            "admin_id": admin_id,
            "timestamp": datetime.utcnow().isoformat(),
            "reach_metrics": {
                "total_followers_on_platform": total_followers,
                "total_influencers": influencer_count,
                "average_engagement_rate": round(avg_engagement, 2),
                "estimated_monthly_reach": total_followers * (avg_engagement / 100) if avg_engagement > 0 else 0
            },
            "campaign_metrics": {
                "total_campaigns": len(campaigns),
                "completed_campaigns": len([c for c in campaigns if c.to_dict().get("status") == "completed"]),
                "active_campaigns": len([c for c in campaigns if c.to_dict().get("status") == "active"]),
                "pending_campaigns": len([c for c in campaigns if c.to_dict().get("status") == "pending"])
            },
            "growth_indicators": {
                "status": "Growing ⬆️" if len(campaigns) > 10 else "Developing"
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ════════════════════════════════════════════════════════════════════════════
# ── DEBUG/REFERENCE ENDPOINTS ──────────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.get("/api/admin/all-users", tags=["Admin"])
def get_all_users(admin_id: str = "admin_001"):
    """Admin: View all users."""
    try:
        db = get_db()
        docs = list(db.collection(Collections.USERS).stream())
        
        users = []
        for doc in docs:
            data = doc.to_dict()
            data["id"] = doc.id
            users.append(data)
        
        return {"total": len(users), "users": users}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)


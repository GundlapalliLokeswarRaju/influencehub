"""
InfluenceHub Backend - FastAPI Application (SQL Server Edition)
Complete workflow: Login → Register Profile → View Matches → Campaign → Messages → Admin Dashboard
"""
from fastapi import FastAPI, HTTPException, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel
from sqlalchemy.orm import Session
from config import get_settings
from database import get_db
from db_models import User, Influencer, Business, Campaign, Message, Notification
import uuid
from ai_service import AIService

# Initialize FastAPI app
app = FastAPI(
    title="InfluenceHub API",
    description="Backend API for the Influencer Marketplace Platform (SQL Server Edition)",
    version="2.0.0"
)

# Enable CORS
origins = [
    "http://localhost",
    "http://localhost:80",
    "http://localhost:5173",
    "http://127.0.0.1",
    "http://127.0.0.1:80",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get settings
settings = get_settings()


# ── Pydantic Models for Request/Response ────────────
class LoginRequest(BaseModel):
    email: str
    password: str


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: Optional[str] = None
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


# ── AI Request Models ────────────
class AIRecommendationRequest(BaseModel):
    business_id: str


class AICampaignBriefRequest(BaseModel):
    business_id: str
    goal: str


class AIBioOptimizationRequest(BaseModel):
    current_bio: str
    category: str


class AdminStatusUpdateRequest(BaseModel):
    new_admin_status: str # awaiting_admin, admin_vetted, influencer_contacted, influencer_accepted, proposal_moved


class ChatMessage(BaseModel):
    role: str # user or model
    content: str


class AIChatRequest(BaseModel):
    business_id: str
    query: str
    history: Optional[List[ChatMessage]] = []


# ── AI Chat Endpoint ────────────────────────────────
@app.post("/api/ai/chat", tags=["AI"])
def ai_chat(request: AIChatRequest, db: Session = Depends(get_db)):
    """
    AI Chat bot for business users.
    Provides guidance, business strategy, and platform help.
    """
    # Fetch business name from ID or user_id
    business = db.query(Business).filter(Business.id == request.business_id).first()
    if not business:
        business = db.query(Business).filter(Business.user_id == request.business_id).first()
    
    business_name = business.business_name if business else "Our Valued Business Partnear"
    
    # Convert history for AIService
    history_list = [{"role": h.role, "content": h.content} for h in request.history]
    
    response = AIService.get_business_strategy_response(
        business_name=business_name,
        query=request.query,
        history=history_list
    )
    
    return {"reply": response}


class AIInfluencerChatRequest(BaseModel):
    user_id: str
    query: str
    history: Optional[List[ChatMessage]] = []


@app.post("/api/ai/influencer-chat", tags=["AI"])
def ai_influencer_chat(request: AIInfluencerChatRequest, db: Session = Depends(get_db)):
    """
    AI Chat bot for Influencer users.
    Provides guidance on growing brand, follower engagement, and platform help.
    """
    # Fetch influencer details
    influencer = db.query(Influencer).filter(Influencer.user_id == request.user_id).first()
    
    influencer_name = influencer.instagram_username if influencer else "Creator"
    category = influencer.category if influencer else "General"
    
    # Convert history
    history_list = [{"role": h.role, "content": h.content} for h in request.history]
    
    response = AIService.get_influencer_strategy_response(
        influencer_name=influencer_name,
        category=category,
        query=request.query,
        history=history_list
    )
    
    return {"reply": response}


class AIAdminChatRequest(BaseModel):
    query: str
    history: Optional[List[ChatMessage]] = []


@app.post("/api/ai/admin-chat", tags=["AI"])
def ai_admin_chat(request: AIAdminChatRequest):
    """
    AI Chatbot for Admin dashboard.
    Uses ADMIN_GROQ_API_KEY → GROQ_API_KEY → Gemini fallback chain.
    """
    history_list = [{"role": h.role, "content": h.content} for h in request.history]
    response = AIService.get_admin_strategy_response(
        query=request.query,
        history=history_list
    )
    return {"reply": response}


# ── Health Check ────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    """Root endpoint - API is running."""
    return {
        "message": "InfluenceHub API is running 🚀",
        "version": "2.0.0",
        "database": "SQL Server",
        "docs": "/docs"
    }


@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "database": "SQL Server"}


# ════════════════════════════════════════════════════════════════════════════
# ── AUTH ENDPOINTS (LOGIN & SIGNUP) ────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/auth/signup", tags=["Auth"])
def signup(request: SignupRequest, db: Session = Depends(get_db)):
    """
    Register a new user (business, influencer, or admin).
    After signup, user must complete profile registration.
    """
    # Check if user already exists
    existing = db.query(User).filter(User.email == request.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Validate role
    if request.role not in ["business", "influencer", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role. Must be 'business', 'influencer', or 'admin'")

    # Create new user
    new_user = User(
        id=str(uuid.uuid4()),
        name=request.name,
        email=request.email,
        password=request.password,  # TODO: Hash with bcrypt in production
        phone=request.phone,
        role=request.role,
        status="active",
        is_verified=False,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User created successfully",
        "user_id": new_user.id,
        "email": new_user.email,
        "role": new_user.role,
        "next_step": "Complete your profile registration"
    }


@app.post("/api/auth/login", tags=["Auth"])
def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Login user (business, influencer, or admin).
    Returns user_id, role, and profile status.
    """
    email_clean = request.email.strip().lower()
    
    # Special admin credentials
    if email_clean in ["lokesh8374@gmail.com", "glokesh8374@gmail.com"] and request.password == "Loke@8374":
        return {
            "message": "Admin login successful",
            "user_id": "admin_001",
            "email": request.email,
            "name": "Admin",
            "role": "admin",
            "status": "verified",
            "profile_status": "complete",
            "next_step": "View dashboard"
        }

    # Find user by email
    user = db.query(User).filter(User.email == request.email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Verify password (In production, use bcrypt!)
    if user.password != request.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Check if profile is complete
    profile_status = "incomplete"
    if user.role == "influencer":
        influencer = db.query(Influencer).filter(Influencer.user_id == user.id).first()
        profile_status = "complete" if influencer else "incomplete"
    elif user.role == "business":
        business = db.query(Business).filter(Business.user_id == user.id).first()
        profile_status = "complete" if business else "incomplete"

    return {
        "message": "Login successful",
        "user_id": user.id,
        "email": user.email,
        "name": user.name,
        "role": user.role,
        "status": user.status,
        "profile_status": profile_status,
        "next_step": "Complete profile" if profile_status == "incomplete" else "View dashboard"
    }


# ════════════════════════════════════════════════════════════════════════════
# ── PROFILE REGISTRATION & INSTAGRAM OAUTH ────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

class InstagramConnectRequest(BaseModel):
    code: str
    user_id: str

@app.get("/api/influencers/instagram/auth-url", tags=["Instagram Auth"])
def get_instagram_auth_url(user_id: Optional[str] = None):
    """
    Returns the Instagram authorization URL for the frontend to redirect to.
    Passes the user_id (or 'signup') as the 'state' parameter.
    """
    if not settings.instagram_app_id:
        raise HTTPException(status_code=500, detail="Instagram App ID not configured in backend.")
        
    state = user_id if user_id else "signup"
    auth_url = (
        f"https://api.instagram.com/oauth/authorize"
        f"?client_id={settings.instagram_app_id}"
        f"&redirect_uri={settings.instagram_redirect_uri}"
        f"&scope=user_profile,user_media"
        f"&response_type=code"
        f"&state={state}"
    )
    return {"auth_url": auth_url}

import httpx

@app.post("/api/influencers/instagram/connect", tags=["Instagram Auth"])
async def connect_instagram(request: InstagramConnectRequest, db: Session = Depends(get_db)):
    """
    Receives the Instagram authorization code from frontend and exchanges it for an access token.
    Updates the influencer's profile status.
    """
    influencer = db.query(Influencer).filter(Influencer.user_id == request.user_id).first()
    if not influencer:
        raise HTTPException(status_code=404, detail="Influencer profile not found. Please complete profile setup first.")

    if not settings.instagram_app_secret or not settings.instagram_app_id:
        raise HTTPException(status_code=500, detail="Instagram credentials missing in backend environment.")

    # Exchange code for access token
    async with httpx.AsyncClient() as client:
        res = await client.post("https://api.instagram.com/oauth/access_token", data={
            "client_id": settings.instagram_app_id,
            "client_secret": settings.instagram_app_secret,
            "grant_type": "authorization_code",
            "redirect_uri": settings.instagram_redirect_uri,
            "code": request.code,
        })
        
        if res.status_code != 200:
            error_data = res.json()
            raise HTTPException(status_code=400, detail=f"Failed to connect Instagram: {error_data.get('error_message', 'Unknown error')}")
            
        token_data = res.json()
        access_token = token_data.get("access_token")
        ig_user_id = token_data.get("user_id")
        
        if not access_token:
            raise HTTPException(status_code=400, detail="Failed to retrieve access token from Instagram")

        # Step 3: Fetch Extended Profile Details (Username, Media Count, and Profile Pic if available)
        # Note: Instagram Basic Display API has limited fields. 
        # For Professional/Business accounts, we use the Graph API.
        try:
            profile_res = await client.get(
                f"https://graph.instagram.com/me?fields=id,username,account_type,media_count&access_token={access_token}"
            )
            if profile_res.status_code == 200:
                p_data = profile_res.json()
                influencer.instagram_username = p_data.get("username", influencer.instagram_username)
                influencer.media_count = p_data.get("media_count", 0)
                
                # Attempt to get a profile picture. 
                # Since IG Basic API is restrictive, we can sometimes use external avatars based on username 
                # or fetch specific fields if it's a Business/Creator account.
                # For now, we'll use a high-quality initial-based avatar or the one from User if set.
                if not influencer.avatar_url:
                    influencer.avatar_url = f"https://api.dicebear.com/7.x/avataaars/svg?seed={influencer.instagram_username}"
                    # Sync to User table as well
                    user = db.query(User).filter(User.id == influencer.user_id).first()
                    if user:
                        user.avatar_url = influencer.avatar_url
        except Exception as e:
            print(f"DEBUG: Failed to fetch extended IG profile: {e}")

        # Save to influencer
        influencer.ig_access_token = access_token
        influencer.is_ig_connected = True
        influencer.updated_at = datetime.utcnow()
        db.commit()

    return {"message": "Instagram connected successfully!", "is_ig_connected": True}


@app.post("/api/influencers/register", tags=["Influencer Registration"])
def register_influencer(request: InfluencerRegistration, db: Session = Depends(get_db)):
    """
    Complete influencer profile registration after login.
    """
    # Verify user exists and is an influencer
    user = db.query(User).filter(User.id == request.user_id).first()
    if not user or user.role != "influencer":
        raise HTTPException(status_code=400, detail="User not found or not an influencer")

    # Check if profile already exists
    existing = db.query(Influencer).filter(Influencer.user_id == request.user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Influencer profile already exists")

    new_influencer = Influencer(
        id=str(uuid.uuid4()),
        user_id=request.user_id,
        instagram_username=request.instagram_username,
        followers=request.followers,
        category=request.category,
        location=request.location,
        price_per_post=request.price_per_post,
        bio=request.bio,
        platform=request.platform,
        engagement_rate=request.engagement_rate or 0.0,
        is_ig_connected=False,
        media_count=0,
        is_platform_verified=False,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(new_influencer)
    db.commit()
    db.refresh(new_influencer)

    return {
        "message": "Influencer profile created successfully",
        "influencer_id": new_influencer.id,
        "user_id": request.user_id,
        "next_step": "Browse business opportunities"
    }


@app.post("/api/businesses/register", tags=["Business Registration"])
def register_business(request: BusinessRegistration, db: Session = Depends(get_db)):
    """
    Complete business profile registration after login.
    """
    # Verify user exists and is a business
    user = db.query(User).filter(User.id == request.user_id).first()
    if not user or user.role != "business":
        raise HTTPException(status_code=400, detail="User not found or not a business user")

    # Check if profile already exists
    existing = db.query(Business).filter(Business.user_id == request.user_id).first()
    if existing:
        raise HTTPException(status_code=400, detail="Business profile already exists")

    new_business = Business(
        id=str(uuid.uuid4()),
        user_id=request.user_id,
        business_name=request.business_name,
        category=request.category,
        budget=request.budget,
        description=request.description,
        website=request.website,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(new_business)
    db.commit()
    db.refresh(new_business)

    return {
        "message": "Business profile created successfully",
        "business_id": new_business.id,
        "user_id": request.user_id,
        "next_step": "Find influencers to collaborate with"
    }


# ── VIEW PROFILES ───

@app.get("/api/influencers/me/{user_id}", tags=["Discovery"])
def get_my_influencer_profile(user_id: str, db: Session = Depends(get_db)):
    """
    Get the influencer's own profile by their user_id.
    """
    inf = db.query(Influencer).filter(Influencer.user_id == user_id).first()
    if not inf:
        return {"status": "incomplete", "influencer": None}
        
    return {
        "status": "complete",
        "influencer": {
            "id": inf.id,
            "user_id": inf.user_id,
            "instagram_username": inf.instagram_username,
            "followers": inf.followers,
            "category": inf.category,
            "location": inf.location,
            "price_per_post": inf.price_per_post,
            "engagement_rate": inf.engagement_rate,
            "bio": inf.bio,
            "platform": inf.platform,
            "is_ig_connected": inf.is_ig_connected,
            "is_platform_verified": inf.is_platform_verified,
        }
    }


@app.get("/api/influencers/for-business", tags=["Discovery"])
def get_influencers_for_business(
    category: Optional[str] = None,
    location: Optional[str] = None,
    min_followers: Optional[int] = None,
    max_price: Optional[float] = None,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """
    Business users view a curated list of influencers.
    Filters: category, location, followers, price_per_post
    """
    query = db.query(Influencer)

    if category:
        query = query.filter(Influencer.category == category)
    if location:
        query = query.filter(Influencer.location == location)
    if min_followers:
        query = query.filter(Influencer.followers >= min_followers)
    if max_price:
        query = query.filter(Influencer.price_per_post <= max_price)

    influencers = query.limit(limit).all()

    result = []
    for inf in influencers:
        result.append({
            "id": inf.id,
            "user_id": inf.user_id,
            "instagram_username": inf.instagram_username,
            "followers": inf.followers,
            "category": inf.category,
            "location": inf.location,
            "price_per_post": inf.price_per_post,
            "engagement_rate": inf.engagement_rate,
            "bio": inf.bio,
            "platform": inf.platform,
            "avatar_url": inf.avatar_url,
            "is_platform_verified": inf.is_platform_verified,
            "created_at": inf.created_at.isoformat() if inf.created_at else None,
        })

    return {"total": len(result), "influencers": result}


@app.get("/api/influencers/{influencer_id}", tags=["Discovery"])
def get_influencer_by_id(influencer_id: str, db: Session = Depends(get_db)):
    """
    Get a single influencer profile by their database ID.
    """
    inf = db.query(Influencer).filter(Influencer.id == influencer_id).first()
    if not inf:
        raise HTTPException(status_code=404, detail="Influencer not found")

    return {
        "id": inf.id,
        "user_id": inf.user_id,
        "instagram_username": inf.instagram_username,
        "followers": inf.followers,
        "category": inf.category,
        "location": inf.location,
        "price_per_post": inf.price_per_post,
        "engagement_rate": inf.engagement_rate,
        "bio": inf.bio,
        "platform": inf.platform,
        "avatar_url": inf.avatar_url,
        "is_platform_verified": inf.is_platform_verified,
        "created_at": inf.created_at.isoformat() if inf.created_at else None,
    }


@app.get("/api/businesses/for-influencer", tags=["Discovery"])
def get_businesses_for_influencer(
    category: Optional[str] = None,
    min_budget: Optional[float] = None,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """
    Influencer users view a curated list of businesses.
    Filters: category, budget
    """
    query = db.query(Business)

    if category:
        query = query.filter(Business.category == category)
    if min_budget:
        query = query.filter(Business.budget >= min_budget)

    businesses = query.limit(limit).all()

    result = []
    for biz in businesses:
        result.append({
            "id": biz.id,
            "user_id": biz.user_id,
            "business_name": biz.business_name,
            "category": biz.category,
            "budget": biz.budget,
            "description": biz.description,
            "website": biz.website,
            "logo_url": biz.logo_url,
            "created_at": biz.created_at.isoformat() if biz.created_at else None,
        })

    return {"total": len(result), "businesses": result}


@app.get("/api/businesses/{business_id}", tags=["Discovery"])
def get_business_profile(business_id: str, db: Session = Depends(get_db)):
    """
    Get detailed profile for a specific business.
    """
    print(f"DEBUG: Looking for business with ID: {business_id}")
    biz = db.query(Business).filter(Business.id == business_id).first()
    
    if not biz:
        print(f"DEBUG: Business with ID {business_id} NOT FOUND in Business table.")
        # Try looking by user_id just in case
        biz_by_user = db.query(Business).filter(Business.user_id == business_id).first()
        if biz_by_user:
            print(f"DEBUG: Found business by USER_ID {business_id} instead!")
            biz = biz_by_user
    
    if not biz:
        raise HTTPException(status_code=404, detail="Business not found")

    return {
        "id": biz.id,
        "user_id": biz.user_id,
        "business_name": biz.business_name,
        "category": biz.category,
        "budget": biz.budget,
        "description": biz.description,
        "website": biz.website,
        "logo_url": biz.logo_url,
        "created_at": biz.created_at.isoformat() if biz.created_at else None,
    }


# ════════════════════════════════════════════════════════════════════════════
# ── CAMPAIGN MANAGEMENT ────────────────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/campaigns/create", tags=["Campaigns"])
def create_campaign(request: CampaignRequest, db: Session = Depends(get_db)):
    """
    Create a new campaign (Business sends to Influencer).
    business_id can be the Business ID or the User ID.
    Status starts as 'pending'.
    """
    # Resolve business_id: direct ID or via user_id
    business = db.query(Business).filter(Business.id == request.business_id).first()
    if not business:
        business = db.query(Business).filter(Business.user_id == request.business_id).first()
    if not business:
        raise HTTPException(status_code=400, detail="Business not found. Please complete your business profile first.")

    # Verify influencer exists
    influencer = db.query(Influencer).filter(Influencer.id == request.influencer_id).first()
    if not influencer:
        raise HTTPException(status_code=400, detail="Influencer not found")

    new_campaign = Campaign(
        id=str(uuid.uuid4()),
        business_id=business.id,
        influencer_id=request.influencer_id,
        title=request.title,
        description=request.description,
        budget=request.budget,
        original_price=request.budget,
        discounted_price=request.budget,
        platform_fee=request.budget * 0.1,  # 10% platform fee
        status="pending",
        deadline=request.deadline,
        admin_status="awaiting_admin",
        ai_tracker_summary=AIService.generate_tracking_summary("awaiting_admin", business.business_name, influencer.instagram_username),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(new_campaign)
    db.commit()
    db.refresh(new_campaign)

    return {
        "message": "Campaign created successfully",
        "campaign_id": new_campaign.id,
        "status": "pending",
        "next_step": "Wait for influencer response or send message"
    }


@app.get("/api/campaigns/my-campaigns/{user_id}", tags=["Campaigns"])
def get_my_campaigns(user_id: str, role: str = Query(...), db: Session = Depends(get_db)):
    """
    Get campaigns for current user (business or influencer).
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    campaigns = []

    if role == "business":
        business = db.query(Business).filter(Business.user_id == user_id).first()
        if business:
            rows = db.query(Campaign).filter(Campaign.business_id == business.id).all()
            for c in rows:
                campaigns.append({
                    "id": c.id,
                    "business_id": c.business_id,
                    "influencer_id": c.influencer_id,
                    "title": c.title,
                    "description": c.description,
                    "budget": c.budget,
                    "status": c.status,
                    "admin_status": getattr(c, "admin_status", "awaiting_admin"),
                    "ai_tracker_summary": getattr(c, "ai_tracker_summary", None),
                    "deadline": c.deadline.isoformat() if c.deadline else None,
                    "created_at": c.created_at.isoformat() if c.created_at else None,
                })

    elif role == "influencer":
        influencer = db.query(Influencer).filter(Influencer.user_id == user_id).first()
        if influencer:
            rows = db.query(Campaign).filter(Campaign.influencer_id == influencer.id).all()
            for c in rows:
                campaigns.append({
                    "id": c.id,
                    "business_id": c.business_id,
                    "influencer_id": c.influencer_id,
                    "title": c.title,
                    "description": c.description,
                    "budget": c.budget,
                    "status": c.status,
                    "admin_status": getattr(c, "admin_status", "awaiting_admin"),
                    "ai_tracker_summary": getattr(c, "ai_tracker_summary", None),
                    "deadline": c.deadline.isoformat() if c.deadline else None,
                    "created_at": c.created_at.isoformat() if c.created_at else None,
                })

    return {"total": len(campaigns), "campaigns": campaigns}


@app.put("/api/campaigns/{campaign_id}/status", tags=["Campaigns"])
def update_campaign_status(
    campaign_id: str,
    new_status: str,
    db: Session = Depends(get_db)
):
    """
    Update campaign status (influencer accepts/rejects).
    Statuses: pending, accepted, rejected, active, completed
    """
    valid_statuses = ["pending", "accepted", "rejected", "active", "completed"]
    if new_status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign.status = new_status
    campaign.updated_at = datetime.utcnow()
    db.commit()

    return {
        "message": f"Campaign status updated to {new_status}",
        "campaign_id": campaign_id,
        "status": new_status
    }


# ════════════════════════════════════════════════════════════════════════════
# ── CAMPAIGN MESSAGES ──────────────────────────────────────────────────────
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/campaigns/{campaign_id}/messages", tags=["Messages"])
def send_message(campaign_id: str, request: MessageRequest, db: Session = Depends(get_db)):
    """
    Send a message in a campaign (between business and influencer).
    """
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    new_message = Message(
        id=str(uuid.uuid4()),
        campaign_id=campaign_id,
        sender_id=request.sender_id,
        content=request.content,
        is_read=False,
        created_at=datetime.utcnow(),
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)

    return {
        "message": "Message sent successfully",
        "message_id": new_message.id,
        "campaign_id": campaign_id
    }


@app.get("/api/campaigns/{campaign_id}/messages", tags=["Messages"])
def get_campaign_messages(campaign_id: str, limit: int = 50, db: Session = Depends(get_db)):
    """
    Get all messages for a campaign.
    """
    messages = (
        db.query(Message)
        .filter(Message.campaign_id == campaign_id)
        .order_by(Message.created_at)
        .limit(limit)
        .all()
    )

    result = []
    for msg in messages:
        result.append({
            "id": msg.id,
            "campaign_id": msg.campaign_id,
            "sender_id": msg.sender_id,
            "content": msg.content,
            "is_read": msg.is_read,
            "created_at": msg.created_at.isoformat() if msg.created_at else None,
        })

    return {
        "total": len(result),
        "campaign_id": campaign_id,
        "messages": result
    }


# ════════════════════════════════════════════════════════════════════════════
# ── ADMIN DASHBOARD ────────────────────────────────════════════════════════
# ════════════════════════════════════════════════════════════════════════════

@app.get("/api/admin/dashboard", tags=["Admin"])
def admin_dashboard(admin_id: str = "admin_001", db: Session = Depends(get_db)):
    """
    Admin dashboard - View all platform data.
    """
    total_users = db.query(User).count()
    total_influencers = db.query(Influencer).count()
    total_businesses = db.query(Business).count()
    total_campaigns = db.query(Campaign).count()

    influencer_users = db.query(User).filter(User.role == "influencer").count()
    business_users = db.query(User).filter(User.role == "business").count()

    campaign_breakdown = {}
    for status in ["pending", "accepted", "rejected", "active", "completed"]:
        campaign_breakdown[status] = db.query(Campaign).filter(Campaign.status == status).count()

    return {
        "admin_id": admin_id,
        "timestamp": datetime.utcnow().isoformat(),
        "platform_stats": {
            "total_users": total_users,
            "total_influencers": total_influencers,
            "total_businesses": total_businesses,
            "total_campaigns": total_campaigns,
        },
        "user_breakdown": {
            "influencers": influencer_users,
            "businesses": business_users,
            "admins": 1
        },
        "campaign_breakdown": campaign_breakdown
    }


@app.get("/api/admin/earnings", tags=["Admin"])
def admin_earnings(admin_id: str = "admin_001", db: Session = Depends(get_db)):
    """
    Admin view - Platform earnings from completed campaigns.
    """
    completed = db.query(Campaign).filter(Campaign.status == "completed").all()
    total_earnings = sum(c.budget for c in completed)
    total_campaigns = len(completed)

    top_campaign_list = sorted(
        [{"campaign_id": c.id, "amount": c.budget, "title": c.title} for c in completed],
        key=lambda x: x["amount"],
        reverse=True
    )
    top_campaigns = top_campaign_list[:10]

    return {
        "admin_id": admin_id,
        "timestamp": datetime.utcnow().isoformat(),
        "earnings_summary": {
            "total_earnings": total_earnings,
            "completed_campaigns": total_campaigns,
            "average_per_campaign": total_earnings / total_campaigns if total_campaigns > 0 else 0
        },
        "top_campaigns": top_campaigns
    }


@app.get("/api/admin/stats", tags=["Admin"])
def admin_platform_stats(admin_id: str = "admin_001", db: Session = Depends(get_db)):
    """
    Admin view - Overall platform statistics and reach metrics.
    """
    influencers = db.query(Influencer).all()
    total_campaigns = db.query(Campaign).count()

    total_followers = sum(i.followers or 0 for i in influencers)
    total_engagement = sum(i.engagement_rate or 0 for i in influencers)
    influencer_count = len(influencers)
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
            "total_campaigns": total_campaigns,
            "completed_campaigns": db.query(Campaign).filter(Campaign.status == "completed").count(),
            "active_campaigns": db.query(Campaign).filter(Campaign.status == "active").count(),
            "pending_campaigns": db.query(Campaign).filter(Campaign.status == "pending").count(),
        },
        "growth_indicators": {
            "status": "Growing ⬆️" if total_campaigns > 10 else "Developing"
        }
    }


@app.get("/api/admin/all-users", tags=["Admin"])
def get_all_users(admin_id: str = "admin_001", db: Session = Depends(get_db)):
    """Admin: View all users."""
    users = db.query(User).all()
    result = []
    for u in users:
        result.append({
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "status": u.status,
            "is_verified": u.is_verified,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        })
    return {"total": len(result), "users": result}


@app.get("/api/admin/all-campaigns", tags=["Admin"])
def get_all_campaigns_admin(db: Session = Depends(get_db)):
    """Admin: Get ALL campaigns with business and influencer details."""
    campaigns = db.query(Campaign).order_by(Campaign.created_at.desc()).all()
    result = []
    for c in campaigns:
        biz = c.business
        inf = c.influencer
        biz_user = db.query(User).filter(User.id == biz.user_id).first() if biz else None
        inf_user = db.query(User).filter(User.id == inf.user_id).first() if inf else None
        result.append({
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "budget": c.budget,
            "status": c.status,
            "admin_status": c.admin_status or "awaiting_admin",
            "ai_tracker_summary": c.ai_tracker_summary,
            "deadline": c.deadline.isoformat() if c.deadline else None,
            "created_at": c.created_at.isoformat() if c.created_at else None,
            "business": {
                "id": biz.id if biz else None,
                "name": biz.business_name if biz else "Unknown",
                "category": biz.category if biz else "",
                "budget": biz.budget if biz else 0,
                "email": biz_user.email if biz_user else "",
            },
            "influencer": {
                "id": inf.id if inf else None,
                "username": inf.instagram_username if inf else "Unknown",
                "category": inf.category if inf else "",
                "followers": inf.followers if inf else 0,
                "email": inf_user.email if inf_user else "",
            },
        })
    return {"total": len(result), "campaigns": result}


@app.put("/api/admin/campaigns/{campaign_id}/admin-status", tags=["Admin"])
def update_admin_campaign_status(
    campaign_id: str,
    request: AdminStatusUpdateRequest,
    db: Session = Depends(get_db)
):
    """
    Admin: Manually move the workflow steps.
    Also regenerates the AI tracking message.
    """
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign.admin_status = request.new_admin_status
    campaign.updated_at = datetime.utcnow()
    
    # Sync main status if we reach the final stage
    if request.new_admin_status == "active":
        campaign.status = "active"
    elif request.new_admin_status in ["influencer_accepted", "proposal_moved"]:
        campaign.status = "accepted"

    # Generate a new AI tracking summary
    biz_name = campaign.business.business_name if campaign.business else "Brand"
    inf_name = campaign.influencer.instagram_username if campaign.influencer else "Influencer"
    campaign.ai_tracker_summary = AIService.generate_tracking_summary(request.new_admin_status, biz_name, inf_name)

    db.commit()
    db.refresh(campaign)

    return {
        "message": f"Admin status updated to {request.new_admin_status}",
        "ai_summary": campaign.ai_tracker_summary
    }


# ════════════════════════════════════════════════════════════════════════════
# ── AI ENDPOINTS ────────────────────────────────════════════════════════════
# ════════════════════════════════════════════════════════════════════════════

@app.post("/api/ai/recommend-influencers", tags=["AI"])
def recommend_influencers(request: AIRecommendationRequest, db: Session = Depends(get_db)):
    """
    Get AI-powered influencer recommendations for a business.
    """
    business = db.query(Business).filter(Business.id == request.business_id).first()
    if not business:
        business = db.query(Business).filter(Business.user_id == request.business_id).first()
    
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")

    # Get all influencers
    influencers = db.query(Influencer).all()
    
    # Map to JSON format for AIService
    influencer_data = []
    for inf in influencers:
        influencer_data.append({
            "id": inf.id,
            "instagram_username": inf.instagram_username,
            "followers": inf.followers,
            "category": inf.category,
            "location": inf.location,
            "bio": inf.bio,
            "avatar_url": inf.avatar_url,
            "price_per_post": inf.price_per_post,
            "engagement_rate": inf.engagement_rate,
        })

    desc = f"Name: {business.business_name}. Category: {business.category}. Description: {business.description or ''}"
    recommendations = AIService.get_recommendations(desc, influencer_data)

    return {"total": len(recommendations), "recommendations": recommendations}


@app.post("/api/ai/generate-brief", tags=["AI"])
def generate_brief(request: AICampaignBriefRequest, db: Session = Depends(get_db)):
    """
    Generate a professional campaign brief using AI.
    """
    business = db.query(Business).filter(Business.id == request.business_id).first()
    if not business:
        business = db.query(Business).filter(Business.user_id == request.business_id).first()

    name = business.business_name if business else "Brand"
    brief = AIService.generate_campaign_brief(name, request.goal)
    
    return brief


@app.post("/api/ai/optimize-bio", tags=["AI"])
def optimize_bio(request: AIBioOptimizationRequest):
    """
    Optimize an influencer's bio using AI.
    """
    optimized = AIService.optimize_influencer_bio(request.current_bio, request.category)
    return {"optimized_bio": optimized}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

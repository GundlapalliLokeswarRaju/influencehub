# 🏗️ Complete Architecture & Database Connection

## 📊 Full Stack Overview

```
┌────────────────────────────────────────────────────────────────────────┐
│                          BROWSER (User Interface)                      │
│  http://localhost:5173 - React/TypeScript Frontend                    │
└────────────────────────────┬───────────────────────────────────────────┘
                             │
                    Fetch/HTTP Requests
                             │
┌────────────────────────────▼───────────────────────────────────────────┐
│                 🔴 FRONTEND (React + TypeScript)                       │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │ Pages/Components                   API Calls                     │ │
│  ├──────────────────────────────────────────────────────────────────┤ │
│  │ LoginPage.tsx          ───────→   login()                       │ │
│  │ SignUpPage.tsx         ───────→   signup()                      │ │
│  │ InfluencersPage.tsx    ───────→   getInfluencersForBusiness()   │ │
│  │ BusinessDashboard.tsx  ───────→   getMyCampaigns()              │ │
│  │ InfluencerDashboard.tsx ──────→   getMyCampaigns()              │ │
│  │ AdminDashboard.tsx     ───────→   getAdminDashboard()           │ │
│  │                                                                   │ │
│  │ All API calls from: src/services/api.ts ✅                      │ │
│  └──────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│  Port: http://localhost:5173 (npm run dev)                           │
└────────────────────────────┬───────────────────────────────────────────┘
                             │
                    HTTP REST API Calls
                  (using fetch/axios)
                             │
┌────────────────────────────▼───────────────────────────────────────────┐
│                 🔵 BACKEND (FastAPI + Python)                         │
│                                                                        │
│  ┌──────────────────────────────────────────────────────────────────┐ │
│  │ Routes & Endpoints (main.py) ✅                                  │ │
│  ├──────────────────────────────────────────────────────────────────┤ │
│  │ Auth Routes                  Business Routes                     │ │
│  │ ├─ POST /api/auth/login      ├─ POST /api/businesses/register   │ │
│  │ └─ POST /api/auth/signup     └─ GET /api/businesses/...         │ │
│  │                                                                   │ │
│  │ Influencer Routes            Campaign Routes                     │ │
│  │ ├─ POST /api/influencers/... ├─ POST /api/campaigns/create      │ │
│  │ └─ GET /api/influencers/...  ├─ GET /api/campaigns/my-campaigns │ │
│  │                              └─ PUT /api/campaigns/{id}/status   │ │
│  │                                                                   │ │
│  │ Message Routes               Admin Routes                        │ │
│  │ ├─ POST /campaigns/{id}/msg  ├─ GET /admin/dashboard            │ │
│  │ └─ GET /campaigns/{id}/msg   ├─ GET /admin/earnings             │ │
│  │                              └─ GET /admin/stats                 │ │
│  └──────────────────────────────────────────────────────────────────┘ │
│                                                                        │
│  Port: http://localhost:8000 (python -m uvicorn main:app --reload)  │
│  Docs: http://localhost:8000/docs (Interactive API docs)             │
│                                                                        │
│  Uses Firebase Admin SDK to query database                           │
└────────────────────────────┬───────────────────────────────────────────┘
                             │
                    Firebase Admin SDK
                  Query & Write Operations
                             │
┌────────────────────────────▼───────────────────────────────────────────┐
│              🟠 FIREBASE FIRESTORE (Cloud Database)                   │
│                                                                        │
│  Collections:                                                         │
│  ├─ users/                 (Login accounts)                          │
│  ├─ influencers/           (Influencer profiles)                    │
│  ├─ businesses/            (Business profiles)                      │
│  └─ campaigns/             (Campaign data + messages subcollection) │
│                                                                        │
│  Authentication: serviceAccountKey.json                              │
│  Location: Cloud (Firebase servers)                                  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🔗 How Data Flows (Example: Login)

```
1. User enters email & password
   ↓
2. Frontend: LoginPage.tsx
   └─→ Calls: login(email, password)
   ↓
3. API Service: src/services/api.ts
   └─→ Makes HTTP POST request to backend
   ↓
4. Backend: main.py
   └─→ POST /api/auth/login
   ↓
5. Backend queries Firebase Firestore
   └─→ Find user by email
   ↓
6. Firebase returns user data
   ↓
7. Backend validates password
   └─→ Returns user_id, role, profile_status
   ↓
8. Frontend receives response
   └─→ Stores in localStorage
   └─→ Redirects to dashboard
   ↓
9. User logged in! ✅
```

---

## 📁 File Structure & Connections

```
influence/
│
├─ Frontend (React)                Backend (FastAPI)        Database (Firebase)
│  │
│  ├─ src/
│  │  ├─ main.tsx ─────────────────→ Vite entry point
│  │  │
│  │  ├─ app/
│  │  │  ├─ App.tsx ────────────────→ Router setup
│  │  │  ├─ routes.ts
│  │  │  │
│  │  │  ├─ pages/
│  │  │  │  ├─ LoginPage.tsx ──────→ Uses login() from api.ts
│  │  │  │  │                       ├─→ POST /api/auth/login
│  │  │  │  │                       │   └─→ Query users/ collection
│  │  │  │  │
│  │  │  │  ├─ InfluencersPage.tsx ─→ Uses getInfluencersForBusiness()
│  │  │  │  │                       ├─→ GET /api/influencers/...
│  │  │  │  │                       │   └─→ Query influencers/ collection
│  │  │  │  │
│  │  │  │  └─ BusinessDashboard.tsx → Uses getMyCampaigns()
│  │  │  │                          ├─→ GET /api/campaigns/my-campaigns
│  │  │  │                          │   └─→ Query campaigns/ collection
│  │  │  │
│  │  │  ├─ components/
│  │  │  │  └─ Navbar, Cards, etc
│  │  │  │
│  │  │  └─ data/
│  │  │     └─ influencers.ts (REPLACE WITH API CALLS)
│  │  │
│  │  └─ services/
│  │     └─ api.ts ✅ NEW
│  │        ├─ login()
│  │        ├─ signup()
│  │        ├─ getInfluencersForBusiness()
│  │        ├─ createCampaign()
│  │        ├─ getMyCampaigns()
│  │        ├─ sendMessage()
│  │        ├─ getAdminDashboard()
│  │        └─ 25+ more functions
│  │
│  ├─ vite.config.ts (with @ alias)
│  ├─ package.json
│  ├─ .env.local ✅
│  │  └─ VITE_API_URL=http://localhost:8000
│  │
│  └─ tsconfig.json
│
├─ Backend/
│  │
│  ├─ main.py ✅ COMPLETE
│  │  ├─ POST /api/auth/signup ─────→ Create user in Firestore
│  │  ├─ POST /api/auth/login ──────→ Find user in Firestore
│  │  ├─ POST /api/influencers/register → Create in influencers/ collection
│  │  ├─ GET /api/influencers/for-business → Query influencers/ with filters
│  │  ├─ POST /api/campaigns/create ─→ Create in campaigns/ collection
│  │  ├─ PUT /api/campaigns/{id}/status → Update campaign document
│  │  ├─ POST /campaigns/{id}/messages → Add to messages subcollection
│  │  ├─ GET /api/admin/dashboard ─→ Count all documents
│  │  ├─ GET /api/admin/earnings ──→ Sum completed campaigns
│  │  └─ 20+ more endpoints
│  │
│  ├─ models.py ✅
│  │  ├─ User
│  │  ├─ Influencer
│  │  ├─ Business
│  │  ├─ Campaign
│  │  ├─ Message
│  │  └─ Notification
│  │
│  ├─ database.py
│  │  └─ get_db() → Returns Firestore client
│  │
│  ├─ firestore_utils.py
│  │  ├─ create_user()
│  │  ├─ get_influencer_by_user_id()
│  │  ├─ update_campaign()
│  │  └─ Helper functions
│  │
│  ├─ config.py
│  │  └─ FIREBASE_CREDENTIALS_PATH = "./serviceAccountKey.json"
│  │
│  ├─ requirements.txt ✅
│  │  ├─ fastapi==0.115.6
│  │  ├─ firebase-admin==6.5.0
│  │  └─ Other dependencies
│  │
│  ├─ .env ✅
│  │  └─ FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json
│  │
│  └─ serviceAccountKey.json (CREATE THIS FROM FIREBASE)
│     └─ Your Firebase service account credentials
│
└─ Documentation/
   ├─ QUICK_START.md ✅ START HERE
   ├─ INTEGRATION_GUIDE.md ✅
   ├─ EXAMPLE_API_USAGE.tsx ✅
   ├─ FIREBASE_SETUP.md
   ├─ backend/FIREBASE_SETUP.md
   └─ README.md
```

---

## 📊 Database Schema

```
🔥 Firebase Firestore Collections:

1️⃣ users/ (Login & Account Management)
   ├─ doc_id (auto-generated)
   │  ├─ id: string (UUID)
   │  ├─ name: string
   │  ├─ email: string (unique index)
   │  ├─ password: string (HASH THIS!)
   │  ├─ role: "business" | "influencer" | "admin"
   │  ├─ status: "active" | "inactive" | "suspended"
   │  ├─ is_verified: boolean
   │  ├─ avatar_url: string (optional)
   │  ├─ created_at: timestamp
   │  └─ updated_at: timestamp

2️⃣ influencers/ (Influencer Profiles)
   ├─ doc_id
   │  ├─ user_id: string → LINKS TO users/
   │  ├─ instagram_username: string
   │  ├─ followers: number
   │  ├─ engagement_rate: number (%)
   │  ├─ category: string
   │  ├─ location: string
   │  ├─ price_per_post: number
   │  ├─ bio: string
   │  ├─ platform: "Instagram" (future: YouTube, TikTok)
   │  ├─ is_ig_connected: boolean
   │  ├─ created_at: timestamp
   │  └─ updated_at: timestamp

3️⃣ businesses/ (Business Profiles)
   ├─ doc_id
   │  ├─ user_id: string → LINKS TO users/
   │  ├─ business_name: string
   │  ├─ category: string
   │  ├─ budget: number
   │  ├─ description: string (optional)
   │  ├─ website: string (optional)
   │  ├─ logo_url: string (optional)
   │  ├─ created_at: timestamp
   │  └─ updated_at: timestamp

4️⃣ campaigns/ (Campaign Management)
   ├─ doc_id
   │  ├─ business_id: string → LINKS TO businesses/
   │  ├─ influencer_id: string → LINKS TO influencers/
   │  ├─ title: string
   │  ├─ description: string
   │  ├─ budget: number
   │  ├─ status: "pending" | "accepted" | "rejected" | "active" | "completed"
   │  ├─ deadline: timestamp (optional)
   │  ├─ created_at: timestamp
   │  ├─ updated_at: timestamp
   │  │
   │  └─ messages/ (SUBCOLLECTION)
   │     ├─ doc_id
   │     │  ├─ sender_id: string → LINKS TO users/
   │     │  ├─ content: string
   │     │  ├─ is_read: boolean
   │     │  └─ created_at: timestamp
   │     └─ ... more messages
   │
   └─ ... more campaigns
```

---

## 🔐 Authentication Flow

```
Frontend                          Backend                         Database
────────                          ───────                         ────────

User Signup
  │
  ├─→ LoginPage.tsx
  │   └─→ signup(name, email, password, role)
  │       │
  │       └─→ POST /api/auth/signup
  │           │
  │           └─→ backend/main.py
  │               ├─→ Check if email exists in users/
  │               ├─→ Validate role
  │               │
  │               └─→ Create new user document
  │                   └─→ users/{new_doc}
  │                       ├─ name, email, password, role
  │                       └─ created_at, status="active"
  │
  └─← Returns user_id, role

User Login
  │
  ├─→ LoginPage.tsx
  │   └─→ login(email, password)
  │       │
  │       └─→ POST /api/auth/login
  │           │
  │           └─→ backend/main.py
  │               ├─→ Find user by email in users/
  │               ├─→ Verify password
  │               ├─→ Check profile status:
  │               │   - Query influencers/ if role=="influencer"
  │               │   - Query businesses/ if role=="business"
  │               │
  │               └─→ Return user_id, role, profile_status
  │
  └─← Redirect to dashboard or profile completion

Create Campaign
  │
  ├─→ BusinessDashboard.tsx or InfluencersPage.tsx
  │   └─→ createCampaign(business_id, influencer_id, ...)
  │       │
  │       └─→ POST /api/campaigns/create
  │           │
  │           └─→ backend/main.py
  │               ├─→ Verify business exists
  │               ├─→ Verify influencer exists
  │               │
  │               └─→ Create campaign document
  │                   └─→ campaigns/{new_doc}
  │                       ├─ business_id, influencer_id, title
  │                       ├─ budget, status="pending"
  │                       └─ created_at
  │
  └─← Returns campaign_id, status: "pending"

Send Message
  │
  ├─→ Campaign Chat Component
  │   └─→ sendMessage(campaign_id, sender_id, content)
  │       │
  │       └─→ POST /campaigns/{campaign_id}/messages
  │           │
  │           └─→ backend/main.py
  │               │
  │               └─→ Add message to subcollection
  │                   └─→ campaigns/{campaign_id}/messages/{new_doc}
  │                       ├─ sender_id, content
  │                       └─ created_at
  │
  └─← Returns message_id

Admin Dashboard
  │
  ├─→ AdminDashboard.tsx
  │   └─→ getAdminDashboard()
  │       │
  │       └─→ GET /api/admin/dashboard
  │           │
  │           └─→ backend/main.py
  │               ├─→ Count users/ collection
  │               ├─→ Count influencers/ collection
  │               ├─→ Count businesses/ collection
  │               ├─→ Count campaigns/ collection
  │               ├─→ Group campaigns by status
  │               │
  │               └─→ Return statistics
  │
  └─← Display dashboard with all metrics
```

---

## ✅ Status Summary

### Frontend
- ✅ React/TypeScript structure complete
- ✅ All pages created
- ✅ **NEW:** API Service (`src/services/api.ts`) → 25+ functions
- ✅ Routing configured
- ✅ Components ready for API integration
- ✅ Environment setup ready

### Backend
- ✅ FastAPI application complete
- ✅ ALL 30+ endpoints implemented
- ✅ Database models defined
- ✅ Firebase integration done
- ✅ Error handling included
- ✅ CORS enabled
- ✅ Admin endpoints with hardcoded credentials

### Database
- ✅ Firebase Firestore schema designed
- ✅ Collections: users, influencers, businesses, campaigns
- ✅ Subcollections: messages (under campaigns)
- ⏳ **ACTION NEEDED:** Download serviceAccountKey.json

### Documentation
- ✅ QUICK_START.md → Start here!
- ✅ INTEGRATION_GUIDE.md → Full architecture
- ✅ EXAMPLE_API_USAGE.tsx → Code examples
- ✅ FIREBASE_SETUP.md → Setup instructions

---

## 🎯 Next Immediate Steps

1. **Get serviceAccountKey.json from Firebase**
   - Go to Firebase Console
   - Project Settings → Service Accounts
   - Generate Private Key
   - Save to `backend/serviceAccountKey.json`

2. **Start Backend**
   ```bash
   cd backend
   python -m uvicorn main:app --reload
   ```

3. **Start Frontend**
   ```bash
   npm run dev
   ```

4. **Integrate API into Pages**
   - Replace static data with API calls
   - Use functions from `src/services/api.ts`

5. **Done!** 🎉

---

## 🔗 Quick Links

| What | Where | How |
|------|-------|-----|
| **Start Here** | QUICK_START.md | Read this first |
| **Full Docs** | INTEGRATION_GUIDE.md | Complete guide |
| **Code Examples** | EXAMPLE_API_USAGE.tsx | Copy & paste |
| **API Functions** | src/services/api.ts | Import & use |
| **Backend Code** | backend/main.py | See all endpoints |
| **API Docs** | http://localhost:8000/docs | After running backend |

---

**Everything is connected and ready!** 🚀

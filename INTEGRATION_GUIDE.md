# InfluenceHub - Frontend & Backend Integration Guide

## 🏗️ **Complete Architecture**

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (USER)                           │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              │ HTTP Requests
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                   FRONTEND (React/TypeScript)                   │
│ ┌──────────────────────────────────────────────────────────────┐│
│ │ Pages: Login, SignUp, Influencers, Dashboard, etc           ││
│ │ Components: Navbar, InfluencerCard, Forms, etc              ││
│ │ API Service: /src/services/api.ts (ALL API calls here) ✅   ││
│ │ Port: http://localhost:5173                                 ││
│ └──────────────────────────────────────────────────────────────┘│
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              │ axios/fetch
                              │
        ┌─────────────────────▼─────────────────────┐
        │   Backend API (FastAPI)                   │
        │ http://localhost:8000                    │
        │                                          │
        │  ✅ ALL endpoints implemented:           │
        │  • /api/auth/login                      │
        │  • /api/auth/signup                     │
        │  • /api/influencers/register            │
        │  • /api/businesses/register             │
        │  • /api/campaigns/create                │
        │  • /api/admin/dashboard                 │
        │  • etc...                               │
        └──────────────┬──────────────────────────┘
                       │
                       │ Firebase Admin SDK
                       │
        ┌──────────────▼──────────────────────┐
        │   Firebase Firestore Database       │
        │   (Cloud-hosted Datastore)          │
        │                                     │
        │   Collections:                      │
        │   • users/                          │
        │   • influencers/                    │
        │   • businesses/                     │
        │   • campaigns/                      │
        │   • (+ messages subcollections)     │
        └─────────────────────────────────────┘
```

---

## 📁 **Project Structure**

```
influence/
├── frontend (React/TypeScript)
│   ├── src/
│   │   ├── main.tsx              # Entry point
│   │   ├── app/
│   │   │   ├── App.tsx           # Router setup
│   │   │   ├── routes.ts         # All routes
│   │   │   ├── pages/            # Page components
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   ├── SignUpPage.tsx
│   │   │   │   ├── HomePage.tsx
│   │   │   │   ├── InfluencersPage.tsx
│   │   │   │   ├── BusinessDashboard.tsx
│   │   │   │   └── InfluencerDashboard.tsx
│   │   │   ├── components/       # Reusable components
│   │   │   └── data/             # Static data (will replace with API)
│   │   └── services/
│   │       └── api.ts ✅         # NEW: API service (all endpoints)
│   ├── vite.config.ts
│   ├── package.json
│   └── .env.example ✅           # NEW: Environment config
│
└── backend (FastAPI + Firebase)
    ├── main.py ✅                # ALL endpoints implemented
    ├── models.py ✅              # Database models
    ├── firestore_utils.py        # Database utilities
    ├── database.py               # Firebase setup
    ├── config.py                 # Configuration
    ├── requirements.txt ✅       # Dependencies
    ├── FIREBASE_SETUP.md         # Firebase setup guide
    └── serviceAccountKey.json    # Your Firebase credentials (create this)
```

---

## 🚀 **Setup Instructions**

### **Step 1: Setup Backend (Firebase)**

1. **Get Firebase Credentials**
   - Go to [Firebase Console](https://console.firebase.google.com)
   - Create a new project named `influence-hub`
   - Create Firestore Database (Production mode)
   - Download Service Account Key from Project Settings
   - Save as `backend/serviceAccountKey.json`

2. **Create `.env` file in `backend/`**
   ```bash
   cp backend/.env.example backend/.env
   ```
   
   Edit `backend/.env`:
   ```
   FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json
   FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
   ```

3. **Install Backend Dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

4. **Run Backend**
   ```bash
   cd backend
   python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```
   
   Backend will be at: `http://localhost:8000`
   API Docs at: `http://localhost:8000/docs`

---

### **Step 2: Setup Frontend**

1. **Create `.env.local` in `frontend/` root**
   ```bash
   cp .env.example .env.local
   ```
   
   Contents (should already be correct):
   ```
   VITE_API_URL=http://localhost:8000
   ```

2. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

3. **Run Frontend**
   ```bash
   npm run dev
   ```
   
   Frontend will be at: `http://localhost:5173`

---

## 🔗 **How to Use API Service in Your Components**

### **Import the API Service**
```typescript
import { 
  login, 
  signup, 
  getInfluencersForBusiness,
  createCampaign,
  getAdminDashboard 
} from "@/services/api";
```

### **Example 1: Login**
```typescript
import { login } from "@/services/api";

async function handleLogin() {
  try {
    const response = await login("user@example.com", "password");
    
    // Store user data
    localStorage.setItem("user_id", response.user_id);
    localStorage.setItem("user_role", response.role);
    
    // Redirect to dashboard
    navigate(`/dashboard/${response.role}`);
  } catch (error) {
    console.error("Login failed:", error);
  }
}
```

### **Example 2: Browse Influencers (Business User)**
```typescript
import { getInfluencersForBusiness } from "@/services/api";
import { useState } from "react";

function InfluencersPage() {
  const [influencers, setInfluencers] = useState([]);
  
  async function loadInfluencers() {
    const response = await getInfluencersForBusiness({
      category: "food",
      location: "Hyderabad",
      limit: 20
    });
    setInfluencers(response.influencers);
  }
  
  return (
    <div>
      <button onClick={loadInfluencers}>Load Influencers</button>
      {influencers.map(inf => (
        <div key={inf.id}>
          <h3>{inf.instagram_username}</h3>
          <p>{inf.followers} followers</p>
          <p>${inf.price_per_post} per post</p>
        </div>
      ))}
    </div>
  );
}
```

### **Example 3: Create Campaign**
```typescript
import { createCampaign } from "@/services/api";

async function createNewCampaign() {
  const response = await createCampaign({
    business_id: "business_123",
    influencer_id: "influencer_456",
    title: "Promote my cafe",
    description: "Help launch our new cafe",
    budget: 5000,
    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
  });
  
  console.log("Campaign created:", response.campaign_id);
}
```

### **Example 4: Admin Dashboard**
```typescript
import { getAdminDashboard, getAdminEarnings, getAdminStats } from "@/services/api";

async function loadAdminData() {
  const dashboard = await getAdminDashboard();
  const earnings = await getAdminEarnings();
  const stats = await getAdminStats();
  
  console.log("Total Users:", dashboard.platform_stats.total_users);
  console.log("Total Earnings:", earnings.earnings_summary.total_earnings);
  console.log("Platform Reach:", stats.reach_metrics.total_followers_on_platform);
}
```

---

## ✅ **Complete API Endpoints Available**

### **Auth**
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user

### **Influencer**
- `POST /api/influencers/register` - Create influencer profile
- `GET /api/influencers/for-business` - Browse influencers (filters available)

### **Business**
- `POST /api/businesses/register` - Create business profile
- `GET /api/businesses/for-influencer` - Browse businesses

### **Campaigns**
- `POST /api/campaigns/create` - Create new campaign
- `GET /api/campaigns/my-campaigns/{user_id}` - Get user's campaigns
- `PUT /api/campaigns/{id}/status` - Update campaign status

### **Messages**
- `POST /api/campaigns/{id}/messages` - Send message
- `GET /api/campaigns/{id}/messages` - Get campaign messages

### **Admin**
- `GET /api/admin/dashboard` - Overall statistics
- `GET /api/admin/earnings` - Money earned from campaigns
- `GET /api/admin/stats` - Platform reach & metrics
- `GET /api/admin/all-users` - List all users

---

## 🔐 **Admin Login Credentials**
```
Email: admin@influence.com
Password: admin123
```

---

## 📱 **User Journey**

### **Business User Flow**
```
1. Signup (role: "business")
   ↓
2. Register Business Profile
   (business_name, category, budget, description)
   ↓
3. Browse Influencers
   GET /api/influencers/for-business
   ↓
4. Create Campaign
   POST /api/campaigns/create
   ↓
5. Send Messages
   POST /api/campaigns/{id}/messages
   ↓
6. View Dashboard
   GET /api/campaigns/my-campaigns/{user_id}?role=business
```

### **Influencer User Flow**
```
1. Signup (role: "influencer")
   ↓
2. Register Influencer Profile
   (instagram_username, followers, category, location, price_per_post)
   ↓
3. Browse Businesses
   GET /api/businesses/for-influencer
   ↓
4. Receive Campaigns
   GET /api/campaigns/my-campaigns/{user_id}?role=influencer
   ↓
5. Accept/Reject Campaign
   PUT /api/campaigns/{id}/status
   ↓
6. Send Messages
   POST /api/campaigns/{id}/messages
```

---

## 🐛 **Troubleshooting**

### **Backend Connection Error**
```
Error: "API request failed"
→ Make sure backend is running: uvicorn main:app --reload
→ Check CORS is enabled in main.py ✅
→ Backend must be on http://localhost:8000
```

### **Firebase Error**
```
Error: "Firebase not initialized"
→ Add serviceAccountKey.json to backend/ folder
→ Check FIREBASE_CREDENTIALS_PATH in .env
```

### **CORS Issues**
```
Error: "No 'Access-Control-Allow-Origin'"
→ Already fixed in main.py (CORSMiddleware added) ✅
```

---

## 📚 **File Reference**

| File | Purpose |
|------|---------|
| `src/services/api.ts` | ✅ All API calls (USE THIS IN COMPONENTS) |
| `backend/main.py` | ✅ All FastAPI endpoints |
| `backend/models.py` | ✅ Database models |
| `.env.example` | ✅ Environment template |
| `EXAMPLE_API_USAGE.tsx` | ✅ Usage examples |

---

## 🎯 **Next Steps**

1. **Setup Firebase** - Download service account key
2. **Run Backend** - `python -m uvicorn main:app --reload`
3. **Install Frontend** - `npm install && npm run dev`
4. **Import API Service** - Use `src/services/api.ts` in your components
5. **Replace Static Data** - Use API calls instead of `data/influencers.ts`
6. **Build UI** - Use components that call the API service

**All endpoints are ready to use!** 🚀

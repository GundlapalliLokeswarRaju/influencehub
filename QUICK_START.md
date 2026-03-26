# 🚀 Quick Start Guide - Connect Frontend to Backend

## What Just Happened?

I've created a complete **API Service Layer** that connects your React frontend to your FastAPI backend.

```
✅ Created: src/services/api.ts
✅ Created: INTEGRATION_GUIDE.md
✅ Created: .env.example
✅ Created: EXAMPLE_API_USAGE.tsx
✅ Backend: All 30+ endpoints ready
```

---

## 📋 Checklist to Get Running

### **Phase 1: Firebase Setup (One-time)**
- [ ] Go to [Firebase Console](https://console.firebase.google.com)
- [ ] Create project: `influence-hub`
- [ ] Enable Firestore Database
- [ ] Download service account key → `backend/serviceAccountKey.json`
- [ ] Create `backend/.env` with credentials path
- [ ] Run: `pip install -r backend/requirements.txt`

### **Phase 2: Start Backend**
```bash
cd backend
python -m uvicorn main:app --reload
```
✅ Backend runs on: `http://localhost:8000`

### **Phase 3: Start Frontend**
```bash
npm install
npm run dev
```
✅ Frontend runs on: `http://localhost:5173`

### **Phase 4: Update Your Pages**

Replace static data with API calls. Example:

**Before (Static):**
```typescript
import { influencers } from "@/app/data/influencers";

function InfluencersPage() {
  return (
    <div>
      {influencers.map(inf => <div>{inf.name}</div>)}
    </div>
  );
}
```

**After (API):**
```typescript
import { useState, useEffect } from "react";
import { getInfluencersForBusiness } from "@/services/api";

function InfluencersPage() {
  const [influencers, setInfluencers] = useState([]);

  useEffect(() => {
    getInfluencersForBusiness({ limit: 20 })
      .then(res => setInfluencers(res.influencers));
  }, []);

  return (
    <div>
      {influencers.map(inf => (
        <div key={inf.id}>{inf.instagram_username}</div>
      ))}
    </div>
  );
}
```

---

## 🔧 All Available API Functions

Import these in your components:

```typescript
// Auth
import { login, signup } from "@/services/api";

// Influencer
import { 
  registerInfluencer, 
  getInfluencersForBusiness,
  getInfluencerDetail 
} from "@/services/api";

// Business
import { 
  registerBusiness,
  getBusinessesForInfluencer 
} from "@/services/api";

// Campaigns
import {
  createCampaign,
  getMyCampaigns,
  updateCampaignStatus
} from "@/services/api";

// Messages
import {
  sendMessage,
  getCampaignMessages
} from "@/services/api";

// Admin
import {
  getAdminDashboard,
  getAdminEarnings,
  getAdminStats,
  getAllUsers
} from "@/services/api";
```

---

## 📊 Data Flow Diagram

```
User Types:
│
├─ Business User
│  ├─ Login → Profile Registration → Browse Influencers
│  ├─ Select Influencer → Create Campaign → Send Message
│  └─ Dashboard: View campaigns, track responses
│
├─ Influencer User
│  ├─ Login → Profile Registration → Browse Businesses
│  ├─ Receive Campaigns → Accept/Reject → Send Message
│  └─ Dashboard: View campaigns, manage collaborations
│
└─ Admin User
   ├─ Login (admin@influence.com / admin123)
   └─ Dashboard: View all users, earnings, reach metrics
```

---

## 📱 Pages That Need API Integration

Your pages should use these API calls:

| Page | API Function | Purpose |
|------|---|---|
| **LoginPage** | `login()` | Authenticate user |
| **SignUpPage** | `signup()` | Register new user |
| **InfluencersPage** | `getInfluencersForBusiness()` | Browse influencers |
| **InfluencerProfilePage** | `getInfluencerDetail()` | View influencer details |
| **BusinessDashboard** | `getMyCampaigns()` | View business campaigns |
| **InfluencerDashboard** | `getMyCampaigns()` | View influencer campaigns |

---

## 📝 Example: Converting a Page

### LoginPage.tsx
```typescript
import { useState } from "react";
import { login } from "@/services/api";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await login(email, password);
      
      // Store auth data
      localStorage.setItem("user_id", response.user_id);
      localStorage.setItem("user_role", response.role);
      localStorage.setItem("profile_status", response.profile_status);

      // Redirect
      if (response.profile_status === "incomplete") {
        window.location.href = "/profile/complete";
      } else {
        window.location.href = `/dashboard/${response.role}`;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleLogin}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? "Logging in..." : "Login"}
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}
```

---

## 🎯 Database Architecture

```
Firebase Firestore:

users/
  ├── user-id-1/
  │   ├── name: "John"
  │   ├── email: "john@example.com"
  │   ├── role: "business"
  │   ├── status: "active"
  │   └── created_at: timestamp

influencers/
  ├── influencer-id-1/
  │   ├── user_id: "user-id-2"
  │   ├── instagram_username: "foodie_raj"
  │   ├── followers: 50000
  │   ├── category: "food"
  │   ├── location: "Hyderabad"
  │   ├── price_per_post: 4000
  │   ├── bio: "Food blogger"
  │   ├── platform: "Instagram"
  │   └── engagement_rate: 4.2

businesses/
  ├── business-id-1/
  │   ├── user_id: "user-id-1"
  │   ├── business_name: "My Cafe"
  │   ├── category: "food"
  │   ├── budget: 50000
  │   └── description: "New cafe"

campaigns/
  ├── campaign-id-1/
  │   ├── business_id: "business-id-1"
  │   ├── influencer_id: "influencer-id-1"
  │   ├── title: "Promote cafe"
  │   ├── description: "Launch campaign"
  │   ├── budget: 5000
  │   ├── status: "pending"
  │   ├── created_at: timestamp
  │   └── messages/ (subcollection)
  │       ├── msg-1/
  │       │   ├── sender_id: "user-id-1"
  │       │   ├── content: "Hi, interested?"
  │       │   └── created_at: timestamp
```

---

## ⚙️ Environment Setup

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:8000
```

### Backend (.env)
```
FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json
FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
```

---

## 🧪 Test Your Setup

### Test Backend is Running
```bash
curl http://localhost:8000/health
# Expected: {"status": "healthy"}
```

### Test API Connection
Go to browser console:
```javascript
const res = await fetch('http://localhost:8000/api/influencers/for-business')
console.log(await res.json())
```

### Test Admin Login
```javascript
import { login } from "./src/services/api.ts"
await login("admin@influence.com", "admin123")
```

---

## 🚨 Common Issues & Fixes

### ❌ "API request failed"
- [ ] Backend not running on port 8000
- [ ] `.env` file missing in backend/
- [ ] `serviceAccountKey.json` not in backend/

### ❌ "Firebase not initialized"
- [ ] Firebase credentials file path wrong
- [ ] Environment variable not set

### ❌ "CORS error"
- [ ] Already fixed! ✅ CORS middleware in main.py

### ❌ Import error `@/services/api`
- [ ] Check `vite.config.ts` has alias (already configured ✅)
- [ ] Restart dev server: `npm run dev`

---

## 📞 Need Help?

Check these files:
1. `INTEGRATION_GUIDE.md` - Full architecture explanation
2. `EXAMPLE_API_USAGE.tsx` - Code examples
3. `src/services/api.ts` - All available functions
4. `backend/main.py` - All API endpoints

---

## ✨ You're All Set!

Your app is now ready to:
- ✅ Login users
- ✅ Register profiles
- ✅ Browse matches (influencers ↔ businesses)
- ✅ Create campaigns
- ✅ Send messages
- ✅ Admin dashboard with analytics

**Happy coding!** 🎉

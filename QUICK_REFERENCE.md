# 🚀 Quick Reference Card

## 📍 Start Here
```
1. Configure backend/.env with your database connection
2. Ensure SQL Server is running
3. Run backend: cd backend && python -m uvicorn main:app --reload
4. Run frontend: npm run dev
5. Go to http://localhost:5173
```

---

## 🔗 Connection Map

```
Frontend                Backend              Database
────────                ───────              ────────
React App          FastAPI Endpoints       SQL Server
http://5173    ->  http://8000:API   ->   mssql://localhost
src/services/
api.ts
```

---

## 📝 API Functions to Import

```typescript
// Auth
import { login, signup } from "@/services/api";

// Influencer
import { 
  registerInfluencer, 
  getInfluencersForBusiness 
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
import { sendMessage, getCampaignMessages } from "@/services/api";

// Admin
import { 
  getAdminDashboard,
  getAdminEarnings,
  getAdminStats
} from "@/services/api";
```

---

## 💾 File Locations

| What | Where |
|------|-------|
| API Service | `src/services/api.ts` |
| Backend | `backend/main.py` |
| Database Setup | `backend/config.py` |
| Frontend Pages | `src/app/pages/` |
| Example Usage | `EXAMPLE_API_USAGE.tsx` |

---

## 🎯 Before You Run

- [ ] SQL Server is installed and running
- [ ] `backend/.env` configured with SQL_DATABASE_URL
- [ ] `pip install -r requirements.txt` done
- [ ] Database tables created (auto-created on first run)

---

## 🏃 Run Commands

```bash
# Terminal 1: Backend
cd backend
python -m uvicorn main:app --reload

# Terminal 2: Frontend  
npm run dev

# Terminal 3: Check backend health
curl http://localhost:8000/health
```

---

## 🌐 URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

---

## 👤 Admin Access

```
Email: admin@influence.com
Password: admin123
URL: http://localhost:5173/dashboard/admin
Endpoints:
- /api/admin/dashboard
- /api/admin/earnings
- /api/admin/stats
```

---

## 🗄️ Database Tables

```
users                  (Login accounts)
influencers           (Influencer profiles)
businesses            (Business profiles)
campaigns             (Campaigns)
messages              (Campaign messages)
notifications         (User notifications)
```

---

## 📊 Common API Calls

```typescript
// Login
const res = await login("email@com", "password");
console.log(res.user_id, res.role, res.profile_status);

// Browse Influencers
const res = await getInfluencersForBusiness({
  category: "food",
  limit: 20
});
console.log(res.influencers); // Array of influencers

// Create Campaign
const res = await createCampaign({
  business_id: "...",
  influencer_id: "...",
  title: "Campaign name",
  budget: 5000
});
console.log(res.campaign_id);

// Get My Campaigns
const res = await getMyCampaigns(user_id, "business");
console.log(res.campaigns);

// Send Message
const res = await sendMessage(campaign_id, sender_id, "Hello!");
console.log(res.message_id);

// Admin Dashboard
const res = await getAdminDashboard();
console.log(res.platform_stats);
console.log(res.campaign_breakdown);
```

---

## ✅ Checklist

- [ ] SQL Server installed and running
- [ ] Backend dependencies installed
- [ ] Backend running on :8000
- [ ] Frontend running on :5173
- [ ] Can login to app
- [ ] Can register profile (influencer/business)
- [ ] Can browse matches
- [ ] Can create campaign
- [ ] Can send message
- [ ] Admin can view dashboard

---

## 📚 Read These

1. **QUICK_START.md** ← Read first!
2. **INTEGRATION_GUIDE.md** ← Full setup
3. **COMPLETE_ARCHITECTURE.md** ← Deep dive
4. **EXAMPLE_API_USAGE.tsx** ← Code samples

---

## 🆘 Common Issues

| Issue | Solution |
|-------|----------|
| API request failed | Start backend on :8000 |
| Firebase not found | Add serviceAccountKey.json |
| Database connection error | Check SQL_DATABASE_URL in .env and SQL Server is running
| Port already in use | `lsof -i :8000` then kill |
| Import error @/services | Restart `npm run dev` |

---

## 🎓 Example Component

```typescript
import { useState, useEffect } from "react";
import { getMyCampaigns } from "@/services/api";

export function MyDashboard() {
  const [campaigns, setCampaigns] = useState([]);
  const userId = localStorage.getItem("user_id");
  const userRole = localStorage.getItem("user_role");

  useEffect(() => {
    getMyCampaigns(userId, userRole).then(res => {
      setCampaigns(res.campaigns);
    });
  }, []);

  return (
    <div>
      <h2>My Campaigns: {campaigns.length}</h2>
      {campaigns.map(c => (
        <div key={c.id}>
          <h3>{c.title}</h3>
          <p>Status: {c.status}</p>
          <p>Budget: ${c.budget}</p>
        </div>
      ))}
    </div>
  );
}
```

---

**Everything is ready.** Start with QUICK_START.md! 🚀

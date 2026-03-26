# Firebase Firestore Migration Guide

Your app has been successfully migrated from SQLite to **Firebase Firestore**! 🎉

## What Changed

✅ **Removed:**
- SQLAlchemy ORM
- Alembic migrations
- PostgreSQL/SQLite dependencies
- Supabase integration

✅ **Added:**
- Firebase Admin SDK
- Pydantic models (instead of SQLAlchemy)
- Firestore utility functions

## Setup Instructions

### 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Create a project"**
   - Project name: `influence-hub` (or your choice)
   - Disable Analytics (optional)
3. Click **"Create project"**

### 2. Set Up Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click **"Create database"**
   - Start in **Production mode**
   - Select your region (closest to your location)
3. Click **"Create"**

### 3. Get Service Account Key

1. Go to **Project Settings** (gear icon)
2. Click on **"Service Accounts"** tab
3. Click **"Generate Private Key"**
4. A `serviceAccountKey.json` file will download
5. Save it in your `backend/` folder

### 4. Update Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your Firebase details:
   ```
   FIREBASE_CREDENTIALS_PATH=./serviceAccountKey.json
   FIREBASE_DATABASE_URL=https://your-project.firebaseio.com
   ```

### 5. Install Dependencies

```bash
pip install -r requirements.txt
```

## Firestore Collection Structure

Your data is organized in Firestore like this:

```
users/
  ├── user_id_1/
  │   ├── name, email, role, created_at, ...
  │   └── notifications/ (subcollection)
  │       ├── notification_1/
  │       └── notification_2/
  └── user_id_2/

influencers/
  ├── influencer_id_1/
  │   ├── user_id, followers, category, ...
  └── influencer_id_2/

businesses/
  ├── business_id_1/
  │   ├── user_id, business_name, budget, ...
  └── business_id_2/

campaigns/
  ├── campaign_id_1/
  │   ├── business_id, influencer_id, status, ...
  │   └── messages/ (subcollection)
  │       ├── message_1/
  │       └── message_2/
  └── campaign_id_2/
```

## Usage in Your Code

### Using the Firestore Utils

```python
from firestore_utils import (
    create_user, get_user_by_email, get_influencer_by_user_id,
    create_campaign, get_campaigns_by_business, create_message
)
from models import User, UserRole

# Create a user
user = User(
    name="John Doe",
    email="john@example.com",
    password="hashed_password",
    role=UserRole.influencer
)
user_id = create_user(user)

# Get user by email
user = get_user_by_email("john@example.com")

# Create campaign
campaign = Campaign(
    business_id="biz_123",
    influencer_id="inf_456",
    title="Summer Campaign",
    description="...",
    budget=5000.0,
    original_price=5000.0,
    discounted_price=4500.0,
    platform_fee=500.0
)
campaign_id = create_campaign(campaign)
```

### Direct Firestore Access

```python
from database import get_db, Collections

db = get_db()

# Read
doc = db.collection(Collections.USERS).document("user_id").get()

# Write
db.collection(Collections.USERS).document("user_id").set({...})

# Update
db.collection(Collections.USERS).document("user_id").update({...})

# Delete
db.collection(Collections.USERS).document("user_id").delete()

# Query
docs = db.collection(Collections.INFLUENCERS).where("category", "==", "fashion").stream()
```

## FastAPI Integration Example

```python
from fastapi import FastAPI, Depends
from database import get_db
from firestore_utils import get_user_by_email, create_user
from models import User, UserRole

app = FastAPI()

@app.post("/auth/signup")
async def signup(name: str, email: str, password: str, db=Depends(get_db)):
    # Check if user exists
    existing = get_user_by_email(email)
    if existing:
        return {"error": "Email already registered"}
    
    # Create new user
    new_user = User(
        name=name,
        email=email,
        password=password,  # Hash this in production!
        role=UserRole.influencer
    )
    user_id = create_user(new_user)
    return {"id": user_id, "email": email}
```

## Security Notes

⚠️ **Before going to production:**

1. **Hash passwords** - Use `bcrypt` or `argon2`:
   ```python
   from passlib.context import CryptContext
   pwd_context = CryptContext(schemes=["bcrypt"])
   hashed = pwd_context.hash("password")
   ```

2. **Set Firestore Security Rules** - Go to Firestore → Rules:
   ```
   match /databases/{database}/documents {
     match /users/{userId} {
       allow read: if request.auth.uid == userId;
       allow create: if request.auth.uid == userId;
     }
   }
   ```

3. **Environment Variables** - Never commit `.env` or `serviceAccountKey.json`
   ```
   # .gitignore
   .env
   serviceAccountKey.json
   ```

4. **Change JWT Secret** - Update `JWT_SECRET` in `.env`

## Firestore Pricing

✅ **Free Tier (Spark):**
- 1 GB storage
- 50k reads/day
- 20k writes/day

⬆️ **Blaze Plan (Pay-as-you-go):**
- Unlimited storage
- $0.06 per 100k reads
- $0.18 per 100k writes
- **$0.20 per GB downloads**

📊 Your 10 GB free storage mentioned is in the **Spark Plan**!

## Migrating Existing Data

If you have existing data in SQLite/PostgreSQL, you can:

1. Export as JSON/CSV
2. Write a migration script to convert and import to Firestore
3. Or use Firebase's bulk import feature

Need help? Check the [Firestore Documentation](https://firebase.google.com/docs/firestore)

# Quick Start Guide - Testing Signup & Login

## Running Services
- **Backend API**: http://localhost:8000
- **Frontend**: http://localhost:81
- **API Docs**: http://localhost:8000/docs

## Test Credentials (Admin Account)
```
Email: admin@influence.com
Password: admin123
```

## Test Signup Flow

### Go to Signup Page
```
http://localhost:81/sign-up
```

### Fill the Form
```
Role:              Influencer  or  Business
Full Name:         John Doe
Email:             john@example.com
Password:          password123
Confirm Password:  password123
✓ Accept Terms
```

### Expected Result
- ✅ Account created in Firestore
- ✅ Redirected to `/influencer-dashboard` or `/business-dashboard`
- ✅ localStorage populated with:
  - user_id
  - email  
  - role
  - name

---

## Test Login Flow

### Go to Login Page
```
http://localhost:81/login
```

### Enter Credentials
```
Email:    john@example.com
Password: password123
```

### Expected Result
- ✅ Authenticated against Firestore
- ✅ Redirected to dashboard
- ✅ localStorage populated with user data
- ✅ Profile status shown

---

## Common Issues & Troubleshooting

### Issue: "Email already registered"
- ✅ Expected if using same email twice
- Solution: Use different email

### Issue: "Invalid email or password"
- Check email exists in Firestore
- Check password is correct (case-sensitive)

### Issue: Backend not responding
- Check if `http://localhost:8000/health` returns `{"status": "healthy"}`
- Restart backend: `cd backend && python main.py`

### Issue: Frontend not loading
- Check if `http://localhost:81` loads
- Clear browser cache: `Ctrl+Shift+Delete`
- Restart frontend: `npm run dev`

---

## Database Structure

### Firestore Collections

#### `users`
```json
{
  "id": "uuid",
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "influencer|business|admin",
  "status": "active",
  "is_verified": false,
  "avatar_url": null,
  "created_at": "2025-03-17T...",
  "updated_at": "2025-03-17T..."
}
```

#### `influencers` (linked via user_id)
```json
{
  "user_id": "uuid",
  "instagram_username": "@johndoe",
  "followers": 50000,
  "category": "Fashion",
  "location": "New York",
  "price_per_post": 5000,
  "bio": "Fashion blogger",
  ...
}
```

#### `businesses` (linked via user_id)
```json
{
  "user_id": "uuid",
  "business_name": "Nike India",
  "category": "Sports",
  "budget": 100000,
  "description": "Sports brand",
  ...
}
```

---

## API Endpoints

### POST /api/auth/signup
Create new user account
```bash
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "influencer"
  }'
```

### POST /api/auth/login
Login and verify credentials
```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### POST /api/influencers/register
Complete influencer profile (after login)
```bash
curl -X POST http://localhost:8000/api/influencers/register \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "uuid",
    "instagram_username": "@johndoe",
    "followers": 50000,
    "category": "Fashion",
    "location": "New York",
    "price_per_post": 5000,
    "bio": "Fashion blogger"
  }'
```

---

## Frontend Components

### SignUpPage.tsx
- ✅ Role selection (Influencer/Business)
- ✅ Form validation
- ✅ API integration
- ✅ Error handling
- ✅ localStorage persistence
- ✅ Role-based redirects

### LoginPage.tsx
- ✅ Email & password fields
- ✅ Form validation
- ✅ API integration  
- ✅ Error handling & display
- ✅ localStorage persistence
- ✅ Profile status awareness

---

## File Changes Summary

### Backend
- `firestore_utils.py` - Lazy Firestore initialization ✅
- `serviceAccountKey.json` - Renamed credentials file ✅

### Frontend
- `src/app/pages/SignUpPage.tsx` - Added role selection + API call ✅
- `src/app/pages/LoginPage.tsx` - Added API call + error handling ✅

---

## Security Notes ⚠️

### Currently (Development)
- Passwords stored in plain text in Firestore
- No token expiration
- No session timeout
- No password hashing

### For Production
- Implement bcrypt password hashing
- Use JWT tokens with expiration
- Implement refresh tokens
- Add session timeout
- Use HTTPS only
- Implement rate limiting
- Add email verification
- Add password reset flow

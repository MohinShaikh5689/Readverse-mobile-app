# Backend User Sync - Quick Reference

## API Endpoints

### Check User Exists
```http
GET /api/v1/users/me
Authorization: Bearer {supabase_access_token}
```

**Responses:**
- `200 OK` - User exists (returns user profile)
- `404 Not Found` - User doesn't exist
- `401 Unauthorized` - Invalid/missing token

### Create User
```http
POST /api/v1/users
Authorization: Bearer {supabase_access_token}
Content-Type: application/json

{
  "name": "John Doe",              // Required
  "email": "john@example.com",      // Required
  "profilePicture": "https://...",  // Optional
  "gender": "male",                 // Optional
  "dob": "1990-01-01"              // Optional
}
```

**Response:**
- `201 Created` - User created successfully
- `400 Bad Request` - Validation error
- `401 Unauthorized` - Invalid/missing token
- `409 Conflict` - User already exists

## Data Flow

### New User (Google Sign In)
```
┌─────────────────────────────────────────────────────────────────┐
│ 1. User clicks "Sign in with Google"                           │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. OAuth flow completes, Supabase session created              │
│    User metadata includes:                                      │
│    - email: john@gmail.com                                      │
│    - full_name: "John Doe"                                      │
│    - avatar_url: "https://lh3.googleusercontent.com/..."       │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. Auth Context detects SIGNED_IN event                        │
│    Calls: syncUserWithBackend()                                 │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. Check backend: GET /api/v1/users/me                         │
│    Response: 404 Not Found                                      │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. Extract user data from Supabase:                            │
│    {                                                            │
│      name: "John Doe",                                          │
│      email: "john@gmail.com",                                   │
│      profilePicture: "https://lh3.googleusercontent.com/..."   │
│    }                                                            │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 6. Create user: POST /api/v1/users                             │
│    Response: 201 Created                                        │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 7. User synced! Continue to app                                │
└─────────────────────────────────────────────────────────────────┘
```

### Existing User (Sign In)
```
┌─────────────────────────────────────────────────────────────────┐
│ 1. User signs in (Google or Email)                             │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. Supabase session created                                     │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 3. Auth Context detects SIGNED_IN event                        │
│    Calls: syncUserWithBackend()                                 │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 4. Check backend: GET /api/v1/users/me                         │
│    Response: 200 OK (user profile returned)                     │
└─────────────────────┬───────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────────┐
│ 5. User already exists, continue to app                        │
└─────────────────────────────────────────────────────────────────┘
```

## Code Examples

### Using the User Service
```typescript
import { syncUserWithBackend, checkUserExists, createUser } from '@/services/user-service';

// Automatic sync (called by auth context)
await syncUserWithBackend();

// Manual check
const user = await checkUserExists();
if (user) {
  console.log('User exists:', user.email);
} else {
  console.log('User not found');
}

// Manual create
const newUser = await createUser({
  name: 'John Doe',
  email: 'john@example.com',
  profilePicture: 'https://...',
});
```

### Getting Access Token
```typescript
import { supabase } from '@/lib/supabase';

const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;

// Use token in API calls
fetch('http://localhost:3000/api/v1/users/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Testing Checklist

### ✅ Prerequisites
- [ ] Backend API running on `http://localhost:3000` or configured IP
- [ ] `EXPO_PUBLIC_API` set in `.env`
- [ ] Supabase project configured
- [ ] Google OAuth configured

### ✅ Test New User
- [ ] Sign up with new Google account
- [ ] Console shows "Creating new user in backend"
- [ ] Console shows "User created successfully"
- [ ] Backend database has new user record
- [ ] User can access app

### ✅ Test Existing User
- [ ] Sign in with existing Google account
- [ ] Console shows "User already exists in backend"
- [ ] No duplicate user created
- [ ] User can access app

### ✅ Test Error Handling
- [ ] Stop backend API
- [ ] Sign in with Google
- [ ] Console shows "Failed to sync user with backend"
- [ ] User can still access app (non-blocking)

## Common Issues

### Issue: User Not Created
**Symptoms:** Console shows 404 but no user created

**Solutions:**
1. Check backend API is running: `curl http://localhost:3000/api/v1/health`
2. Verify `EXPO_PUBLIC_API` in `.env`
3. Check backend logs for errors
4. Verify token is valid (check console logs)

### Issue: 401 Unauthorized
**Symptoms:** Backend returns 401

**Solutions:**
1. Check token extraction in user-service.ts
2. Verify backend JWT verification
3. Check Supabase JWT secret is configured in backend
4. Ensure token is not expired

### Issue: Duplicate User Error
**Symptoms:** Backend returns 409 Conflict

**Solutions:**
1. Check if user already exists in backend
2. Verify email uniqueness constraint
3. Clear backend database if testing

## Environment Variables

```bash
# .env file
EXPO_PUBLIC_SUPABASE_URL="https://yzukzmwzzpoumcpqgzxs.supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="eyJhbG..."
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID="459973361215-5g2k..."
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID="459973361215-aj8e..."
EXPO_PUBLIC_API="http://192.168.0.102:3000/api/v1"  # ← Backend API URL
```

## Backend Requirements

Your backend API must:
1. Accept Bearer token authentication
2. Verify Supabase JWT tokens
3. Implement `GET /api/v1/users/me` endpoint
4. Implement `POST /api/v1/users` endpoint
5. Handle optional fields (gender, dob, profilePicture)

### Example Backend JWT Verification (Node.js)
```javascript
const jwt = require('jsonwebtoken');

function verifySupabaseToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.SUPABASE_JWT_SECRET);
    req.userId = decoded.sub; // Supabase user ID
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
```

## Files Reference

| File | Purpose |
|------|---------|
| `services/user-service.ts` | Backend API communication |
| `contexts/auth-context.tsx` | Triggers user sync on auth events |
| `app/auth.tsx` | Google OAuth and sync after sign in |
| `lib/supabase.ts` | Supabase client configuration |
| `.env` | Environment variables including API URL |

## Support Commands

```bash
# Test backend reachability
curl http://192.168.0.102:3000/api/v1/health

# Test user creation (replace TOKEN)
curl -X POST http://192.168.0.102:3000/api/v1/users \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'

# Check user exists (replace TOKEN)
curl http://192.168.0.102:3000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get Supabase session in app
# In React Native DevTools console:
import { supabase } from '@/lib/supabase';
const { data } = await supabase.auth.getSession();
console.log(data.session?.access_token);
```

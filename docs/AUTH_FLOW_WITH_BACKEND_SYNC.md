# Authentication Flow with Backend User Sync

## Overview
This document explains how the ReadVerse app handles authentication and automatically syncs users with the backend API.

## Architecture

### Components
1. **Supabase Authentication** - Primary auth provider (email/password & Google OAuth)
2. **Backend API** - Custom API at `http://localhost:3000/api/v1` (or configured via `EXPO_PUBLIC_API`)
3. **User Service** - Handles communication with backend API
4. **Auth Context** - Manages auth state and triggers user sync

## Flow Diagram

```
User Action (Sign In/Sign Up)
         ↓
Supabase Authentication
         ↓
   Auth Successful
         ↓
   Auth State Change Event
         ↓
Check Backend: GET /api/v1/users/me
         ↓
   ┌─────────────────┐
   │  User Exists?   │
   └────────┬────────┘
            │
    ┌───────┴───────┐
    │               │
   YES              NO
    │               │
    │               ↓
    │     Create User: POST /api/v1/users
    │               ↓
    └──────►  Continue to App
```

## Implementation Details

### 1. User Service (`services/user-service.ts`)

#### Functions:

**`checkUserExists()`**
- Endpoint: `GET /api/v1/users/me`
- Headers: `Authorization: Bearer {supabase_access_token}`
- Returns: 
  - `UserProfile` if user exists
  - `null` if user not found (404)
  - Throws error for other failures

**`createUser(userData)`**
- Endpoint: `POST /api/v1/users`
- Headers: 
  - `Authorization: Bearer {supabase_access_token}`
  - `Content-Type: application/json`
- Body:
  ```json
  {
    "name": "string",          // Required
    "email": "string",          // Required
    "gender": "string",         // Optional
    "profilePicture": "string", // Optional
    "dob": "string"            // Optional
  }
  ```

**`syncUserWithBackend()`**
- Orchestrates the check and create flow
- Called automatically after authentication
- Extracts user data from Supabase user metadata
- Creates user if doesn't exist

### 2. Auth Context (`contexts/auth-context.tsx`)

**User Sync Triggers:**

1. **Initial Session Load**
   ```typescript
   supabase.auth.getSession().then(async ({ data: { session } }) => {
     if (session?.user) {
       await syncUserWithBackend();
     }
   });
   ```

2. **Auth State Changes**
   ```typescript
   supabase.auth.onAuthStateChange(async (event, session) => {
     if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
       await syncUserWithBackend();
     }
   });
   ```

### 3. Auth Screen (`app/auth.tsx`)

**Google OAuth Flow:**
1. User clicks "Sign in with Google"
2. Opens browser for OAuth
3. Receives tokens in redirect URL
4. Sets Supabase session with tokens
5. **Explicitly calls `syncUserWithBackend()`**
6. Shows success message

**Email/Password Flow:**
1. User enters credentials
2. Calls `signIn()` or `signUp()`
3. Auth context automatically handles sync via state change listener

## User Data Mapping

### From Supabase to Backend

| Supabase Field | Backend Field | Required | Notes |
|---------------|---------------|----------|-------|
| `user.email` | `email` | ✅ | Primary identifier |
| `user_metadata.full_name` or `user_metadata.name` | `name` | ✅ | Falls back to email username if missing |
| `user_metadata.avatar_url` or `user_metadata.picture` | `profilePicture` | ❌ | Google profile picture |
| `user_metadata.gender` | `gender` | ❌ | If provided during sign up |
| `user_metadata.dob` or `user_metadata.birth_date` | `dob` | ❌ | Date of birth |

## Error Handling

### Non-Blocking Errors
User sync errors are **logged but not thrown** to prevent auth flow interruption:

```typescript
try {
  await syncUserWithBackend();
} catch (error) {
  console.error('Failed to sync user with backend:', error);
  // User can still access the app
}
```

### Scenarios:
- ✅ Backend API is down → User can still use app
- ✅ Network timeout → User can still use app
- ✅ 500 server error → User can still use app
- ❌ Invalid token → User cannot authenticate (expected behavior)

## Testing the Flow

### 1. New User Sign Up (Email)
```bash
# Expected API calls:
1. POST /api/v1/users/me (404 - user not found)
2. POST /api/v1/users (201 - user created)
```

### 2. New User Sign In (Google)
```bash
# Expected API calls:
1. POST /api/v1/users/me (404 - user not found)
2. POST /api/v1/users (201 - user created)
```

### 3. Existing User Sign In
```bash
# Expected API calls:
1. POST /api/v1/users/me (200 - user found)
# No user creation needed
```

## Configuration

### Environment Variables
```bash
# .env file
EXPO_PUBLIC_API="http://192.168.0.102:3000/api/v1"
```

### Local Development
For local testing, use your machine's IP address instead of `localhost` so mobile devices can reach it.

## Console Logs

Watch for these logs during authentication:

```
Auth state changed: SIGNED_IN
Syncing user with backend after SIGNED_IN
User already exists in backend: user@example.com
# OR
Creating new user in backend: { name: "...", email: "..." }
User created successfully: user@example.com
```

## Security

### Token Management
- Uses Supabase JWT access tokens for backend API authentication
- Tokens are automatically refreshed by Supabase
- Backend should verify token with Supabase JWT secret

### API Authorization
```typescript
headers: {
  'Authorization': `Bearer ${supabase_access_token}`
}
```

Backend should:
1. Verify JWT signature
2. Check token expiration
3. Extract user ID from token
4. Validate user permissions

## Future Enhancements

### Potential Improvements:
1. **Offline Queue** - Queue user creation if backend is offline, retry later
2. **Profile Updates** - Sync profile changes from Supabase to backend
3. **User Preferences** - Store app preferences in backend
4. **Analytics** - Track user sign-ups and sync success rate
5. **Retry Logic** - Exponential backoff for failed sync attempts

## Troubleshooting

### User Not Created in Backend
**Check:**
1. Network connectivity to backend API
2. Backend API is running on correct port
3. `EXPO_PUBLIC_API` environment variable is set correctly
4. Access token is valid (check console logs)
5. Backend API accepts the request format

### Console Commands
```bash
# Check if backend is reachable
curl http://192.168.0.102:3000/api/v1/health

# Test user creation (replace token)
curl -X POST http://192.168.0.102:3000/api/v1/users \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'
```

## Related Files
- `services/user-service.ts` - Backend API communication
- `contexts/auth-context.tsx` - Auth state management
- `app/auth.tsx` - Auth UI and Google OAuth
- `lib/supabase.ts` - Supabase client configuration
- `utils/api.ts` - Other API utilities

## Support
For issues related to:
- **Authentication:** Check Supabase dashboard and auth logs
- **Backend API:** Check backend server logs
- **User Sync:** Check React Native console logs

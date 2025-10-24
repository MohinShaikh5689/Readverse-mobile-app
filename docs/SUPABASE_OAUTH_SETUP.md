# Supabase OAuth Setup Guide

## ✅ What You've Done Right

You've already added the correct redirect URL to Supabase:
- `https://auth.expo.io/@mohin.shaikh/ReadVerse`

## 📋 Complete Setup Checklist

### 1. Supabase Dashboard Setup

1. Go to your Supabase project dashboard
2. Navigate to **Authentication** → **URL Configuration**
3. Add these redirect URLs:

   **For Development (Expo Go):**
   ```
   https://auth.expo.io/@mohin.shaikh/ReadVerse
   ```

   **For Production (Standalone App):**
   ```
   readverse://auth/callback
   ```

4. Click **Save**

### 2. Google OAuth Setup in Supabase

1. In Supabase Dashboard → **Authentication** → **Providers**
2. Find **Google** and click to configure
3. Enable the provider
4. Add your Google OAuth credentials:
   - **Client ID**: Your Web Client ID from Google Cloud Console
   - **Client Secret**: Your Web Client Secret from Google Cloud Console

5. Click **Save**

### 3. Google Cloud Console Setup

Since you're using Supabase OAuth, you need to add **Supabase's redirect URI** to Google:

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Find your **Web OAuth Client** (the one you configured in Supabase)
3. Click **Edit**
4. Under **Authorized redirect URIs**, add:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
   Replace `<your-project-ref>` with your Supabase project reference ID (found in your Supabase URL)
   
   For example: `https://yzukzmwzzpoumcpqgzxs.supabase.co/auth/v1/callback`

5. Click **Save**

### 4. App Configuration

Your app is already configured correctly with:
- Deep link scheme: `readverse://`
- Expo slug: `ReadVerse`
- Expo username: `mohin.shaikh`

## 🧪 Testing

### In Development (Expo Go):

1. Start your app: `npm start`
2. Click "Continue with Google"
3. Browser will open with Google sign-in
4. After authentication, you'll be redirected back to your app

### Expected Flow:

```
Your App 
  → Opens Browser
  → User signs in with Google
  → Google redirects to Supabase
  → Supabase processes OAuth
  → Redirects to https://auth.expo.io/@mohin.shaikh/ReadVerse
  → Expo Go catches the redirect
  → Returns to your app with session
```

## 🔧 Troubleshooting

### Issue: "redirect_uri_mismatch"
**Solution**: Make sure you added the Supabase callback URL to Google Console (Step 3 above)

### Issue: "Invalid redirect URL"
**Solution**: Verify the redirect URL in Supabase matches exactly (including https://)

### Issue: App doesn't return after Google sign-in
**Solution**: 
1. Check that `scheme: "readverse"` is in app.json
2. Restart Expo app after adding the scheme

## 📱 Production Build

When you build a standalone app with EAS:

1. The redirect will use: `readverse://auth/callback`
2. Make sure this is added to Supabase redirect URLs
3. No changes needed in Google Cloud Console (Supabase handles it)

## 🔐 Environment Variables

You don't need these anymore (can remove from .env):
- ~~EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID~~
- ~~EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID~~

All Google OAuth is now handled through Supabase's backend!

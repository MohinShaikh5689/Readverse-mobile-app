# ⚠️ IMPORTANT: Updated Setup Instructions

## The Problem
The Expo AuthSession proxy (`https://auth.expo.io/@...`) is **deprecated and unreliable**. It causes the "something went wrong" error you're seeing.

## ✅ The Solution
Use **direct deep linking** with your app's custom URL scheme.

---

## 🔧 Updated Setup Steps

### 1. ⚠️ Update Supabase Redirect URLs (CRITICAL)

Go to your Supabase Dashboard:
- Project: https://yzukzmwzzpoumcpqgzxs.supabase.co
- Navigate to: **Authentication** → **URL Configuration**
- **REMOVE this URL:**
  ```
  ❌ https://auth.expo.io/@mohin.shaikh/ReadVerse
  ```
- **KEEP only this URL:**
  ```
  ✅ readverse://auth/callback
  ```

Your redirect URLs should look like:
```
Redirect URLs:
  readverse://auth/callback

Total URLs: 1
```

### 2. Google Cloud Console (No Changes Needed)

Your existing setup is correct:
- **Web OAuth Client**: 459973361215-5g2k7rbhbsr281p70cj0t9gfsod54rve
- **Authorized redirect URI**: `https://yzukzmwzzpoumcpqgzxs.supabase.co/auth/v1/callback`

### 3. Test with Development Build

⚠️ **IMPORTANT**: Deep links with custom URL schemes (`readverse://`) **DO NOT WORK** in Expo Go!

You need to create a development build:

```bash
# Install EAS CLI if you haven't
npm install -g eas-cli

# Login to Expo
eas login

# Create development build for your device
# For Android:
eas build --profile development --platform android

# For iOS:
eas build --profile development --platform ios
```

After the build completes, install it on your device and test Google Sign In.

### Alternative: Test on Web First

If you want to test immediately without building:

```bash
# Run on web (deep links work differently on web)
npx expo start --web
```

---

## 📱 Why Development Build is Required

| Feature | Expo Go | Development Build |
|---------|---------|-------------------|
| Custom URL Scheme (`readverse://`) | ❌ Not supported | ✅ Supported |
| Google OAuth Deep Link | ❌ Requires proxy | ✅ Direct link |
| Production-like behavior | ❌ Limited | ✅ Full support |

---

## 🎯 Quick Start

1. **Remove Expo proxy URL from Supabase** (step 1 above)
2. **Run one of these commands:**

   **Option A - Test on Web:**
   ```bash
   npx expo start --web
   ```

   **Option B - Create Android Development Build:**
   ```bash
   eas build --profile development --platform android
   ```

3. **Test Google Sign In**

---

## 🔍 What Changed in Code

1. **app/auth.tsx**: Now uses `readverse://auth/callback` directly
2. **app/auth/callback.tsx**: New route to handle OAuth redirect
3. **No more Expo proxy**: Direct deep link from Supabase to your app

---

## ✅ Expected Flow

```
Your App (Development Build)
  → Opens Browser with Google Sign In
  → User authenticates with Google
  → Google redirects to Supabase
  → Supabase processes OAuth and creates session
  → Supabase redirects to: readverse://auth/callback?access_token=...
  → Your app catches the deep link
  → app/auth/callback.tsx processes the tokens
  → User is signed in! 🎉
```

---

## 🐛 Troubleshooting

### "Something went wrong trying to finish signing in"
**Cause**: Using Expo Go with custom URL scheme
**Solution**: Build a development build (not Expo Go)

### "Invalid redirect URL"
**Cause**: Supabase still has the old Expo proxy URL
**Solution**: Remove it, keep only `readverse://auth/callback`

### "Redirect URI mismatch" (Google error)
**Cause**: Missing Supabase callback in Google Console
**Solution**: Add `https://yzukzmwzzpoumcpqgzxs.supabase.co/auth/v1/callback`

---

## 📚 More Info

- [Expo Deep Linking Guide](https://docs.expo.dev/guides/deep-linking/)
- [EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [Supabase OAuth Guide](https://supabase.com/docs/guides/auth/social-login/auth-google)

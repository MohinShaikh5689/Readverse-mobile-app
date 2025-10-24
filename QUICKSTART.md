# 🚀 Quick Start - ReadVerse

## Essential Setup (5 minutes)

### 1️⃣ Get Supabase Credentials
```
1. Visit: https://supabase.com/dashboard
2. Create new project
3. Go to Settings > API
4. Copy URL and anon key
```

### 2️⃣ Update .env File
```bash
EXPO_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3️⃣ Enable Google Auth in Supabase
```
1. Authentication > Providers > Google
2. Add Google OAuth credentials
3. Set redirect URL: https://xxxxx.supabase.co/auth/v1/callback
```

### 4️⃣ Run the App
```bash
npx expo start
```

## ✨ What You Get

✅ **Dark/Light/Auto themes** with smooth transitions
✅ **Google authentication** via Supabase
✅ **Beautiful UI** with gradients and animations
✅ **Protected routes** - auth-required screens
✅ **Persistent theme** - saves user preference
✅ **Cross-platform** - iOS, Android, Web

## 🎨 Key Components

- `<ThemeToggle />` - Switch between light/dark/auto
- `useTheme()` - Access colors and theme state
- `useAuth()` - Access user and auth functions

## 📱 Screens

1. **Auth Screen** (`/auth`) - Beautiful Google sign-in
2. **Home Screen** (`/(tabs)/`) - Features showcase
3. **Explore Screen** (`/(tabs)/explore`) - Settings & info

## 🎯 Try It Now

1. Run the app
2. Sign in with Google
3. Toggle theme in Explore tab
4. See changes apply instantly!

---

**Need help?** Check `SETUP_GUIDE.md` for detailed instructions.

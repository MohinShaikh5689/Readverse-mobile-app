# ReadVerse - Setup Guide

## 🎨 Dark & Light Mode with Supabase Google Auth

Your ReadVerse app now features a beautiful dark/light mode theme system with secure Google authentication via Supabase!

## 📋 Setup Instructions

### 1. Supabase Configuration

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Wait for the project to finish setting up

2. **Enable Google OAuth**
   - In your Supabase dashboard, go to **Authentication** > **Providers**
   - Enable **Google** provider
   - Add your Google OAuth credentials:
     - Go to [Google Cloud Console](https://console.cloud.google.com)
     - Create a new project or select existing
     - Enable Google+ API
     - Go to **Credentials** > **Create Credentials** > **OAuth 2.0 Client ID**
     - For application type, select **Web application**
     - Add authorized redirect URIs:
       - `https://your-project.supabase.co/auth/v1/callback`
     - Copy the Client ID and Client Secret
     - Paste them in Supabase Google provider settings

3. **Configure Redirect URLs**
   - In Supabase, go to **Authentication** > **URL Configuration**
   - Add your redirect URLs:
     - For development: `exp://localhost:8081` (or your Expo dev URL)
     - For production: Your production URL

4. **Update Environment Variables**
   - Open the `.env` file in your project root
   - Replace the placeholder values:
     ```env
     EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
     EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
     ```
   - Find these values in Supabase dashboard under **Settings** > **API**

### 2. Install Dependencies

Dependencies are already installed! If you need to reinstall:

```bash
npm install
```

### 3. Run the App

```bash
npx expo start
```

Press:
- `i` for iOS simulator
- `a` for Android emulator
- `w` for web browser

## 🎨 Features Implemented

### ✅ Theme System
- **Light Mode** - Bright, clean interface
- **Dark Mode** - Easy on the eyes for night reading
- **Auto Mode** - Automatically matches device settings
- Theme preference is persisted across app restarts

### ✅ Authentication
- **Google Sign-In** - Secure OAuth authentication
- **Session Management** - Auto-refresh tokens
- **Protected Routes** - Auth-only screens
- **Sign Out** - Secure logout functionality

### ✅ Beautiful UI
- **Gradient Backgrounds** - Stunning visual design
- **Smooth Animations** - Polished interactions
- **Theme Toggle Component** - Easy theme switching
- **Responsive Design** - Works on all screen sizes

## 📁 Project Structure

```
├── app/
│   ├── _layout.tsx          # Root layout with providers
│   ├── auth.tsx             # Authentication screen
│   └── (tabs)/
│       ├── index.tsx        # Home screen with theme demo
│       └── explore.tsx      # Explore screen with settings
├── components/
│   ├── theme-toggle.tsx     # Theme switcher component
│   ├── themed-text.tsx      # Themed text component
│   └── themed-view.tsx      # Themed view component
├── contexts/
│   ├── theme-context.tsx    # Theme provider & hook
│   └── auth-context.tsx     # Auth provider & hook
├── lib/
│   └── supabase.ts          # Supabase client config
└── .env                     # Environment variables
```

## 🎯 Usage Examples

### Using Theme in Components

```tsx
import { useTheme } from '@/contexts/theme-context';

function MyComponent() {
  const { colors, activeTheme, setThemeMode } = useTheme();
  
  return (
    <View style={{ backgroundColor: colors.background }}>
      <Text style={{ color: colors.text }}>
        Current theme: {activeTheme}
      </Text>
    </View>
  );
}
```

### Using Authentication

```tsx
import { useAuth } from '@/contexts/auth-context';

function MyScreen() {
  const { user, signInWithGoogle, signOut } = useAuth();
  
  return (
    <View>
      {user ? (
        <Button title="Sign Out" onPress={signOut} />
      ) : (
        <Button title="Sign In" onPress={signInWithGoogle} />
      )}
    </View>
  );
}
```

## 🎨 Color Palette

### Light Mode
- Primary: `#007AFF`
- Background: `#FFFFFF`
- Surface: `#F2F2F7`
- Text: `#000000`

### Dark Mode
- Primary: `#0A84FF`
- Background: `#000000`
- Surface: `#1C1C1E`
- Text: `#FFFFFF`

## 🔧 Troubleshooting

### Authentication Issues
- Ensure Google OAuth is properly configured in Supabase
- Check that redirect URLs match your development environment
- Verify environment variables are correct

### Theme Not Persisting
- Check that AsyncStorage permissions are granted
- Clear app data and restart

### Build Errors
- Run `npx expo prebuild --clean` to rebuild native code
- Delete `node_modules` and run `npm install` again

## 📚 Resources

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Expo Router Docs](https://docs.expo.dev/router/introduction/)
- [React Native Docs](https://reactnative.dev/)

## 🚀 Next Steps

1. Configure your Supabase project
2. Set up Google OAuth credentials
3. Update `.env` file with your keys
4. Run the app and test authentication
5. Customize colors and styling to match your brand

Enjoy your beautiful themed ReadVerse app! 📚✨

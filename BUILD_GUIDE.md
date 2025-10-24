# ReadVerse Production Build Guide

## 📱 Building Production APK

### Prerequisites
1. **EAS CLI**: Make sure you have EAS CLI installed
   ```bash
   npm install -g eas-cli
   ```

2. **Expo Account**: You need to be logged in to Expo
   ```bash
   eas login
   ```

### Build Commands

#### 🚀 Production APK (Recommended)
```bash
eas build --platform android --profile production
```

This will:
- Build a production-ready APK
- Auto-increment version numbers
- Create an optimized, signed build
- Generate a downloadable APK file

#### 📦 Alternative: Production AAB (for Play Store)
If you want to upload to Google Play Store later:
```bash
eas build --platform android --profile production-aab
```

#### 🔍 Preview Build (for testing)
For testing before production:
```bash
eas build --platform android --profile preview
```

### Build Process

1. **Start the Build**
   ```bash
   eas build --platform android --profile production
   ```

2. **EAS will ask you:**
   - Generate a new Android Keystore? → **Yes** (first time only)
   - EAS will handle the keystore automatically

3. **Monitor Progress**
   - Build will be queued on EAS servers
   - You'll see a link to monitor progress: `https://expo.dev/accounts/[account]/projects/readverse/builds/[build-id]`
   - Typical build time: 5-15 minutes

4. **Download APK**
   - Once complete, you'll get a download link
   - Or visit: https://expo.dev/accounts/[your-account]/projects/readverse/builds
   - Download the APK file

### Installing the APK

#### On Your Device
1. Download the APK to your Android device
2. Open the APK file
3. Allow installation from unknown sources (if prompted)
4. Install and launch the app

#### Via ADB (Android Debug Bridge)
```bash
adb install path/to/ReadVerse.apk
```

### Build Profiles Explained

| Profile | Type | Use Case |
|---------|------|----------|
| `production` | APK | Direct installation, testing, distribution |
| `production-aab` | AAB | Google Play Store submission |
| `preview` | APK | Internal testing before production |
| `development` | Dev Client | Active development with hot reload |

### Configuration Details

Your `eas.json` is now configured with:

```json
{
  "build": {
    "production": {
      "autoIncrement": true,    // Auto-increments versionCode
      "android": {
        "buildType": "apk"       // Builds APK format
      }
    }
  }
}
```

### Version Management

- **Version**: Set in `app.json` → `"version": "1.0.0"`
- **Version Code**: Auto-incremented by EAS with `"autoIncrement": true`

To manually update version:
```json
// app.json
{
  "expo": {
    "version": "1.0.1",
    "android": {
      "versionCode": 2  // Optional: EAS auto-increments this
    }
  }
}
```

### Troubleshooting

#### Build Fails?
1. Check logs in the EAS dashboard
2. Verify your `app.json` is valid
3. Make sure all dependencies are properly installed

#### APK Won't Install?
1. Enable "Install from Unknown Sources" on Android
2. Check if you have enough storage
3. Uninstall any previous versions

#### Need to Reset Keystore?
```bash
eas credentials
```
Choose Android → Production → Manage credentials

### Quick Reference Commands

```bash
# Build production APK
eas build -p android --profile production

# Check build status
eas build:list

# View build logs
eas build:view [build-id]

# Download completed build
# Visit: https://expo.dev and navigate to your builds
```

### Production Checklist

Before building production APK:
- [ ] Update version in `app.json`
- [ ] Test app thoroughly on development build
- [ ] Review app.json configuration
- [ ] Ensure all API keys are properly configured in `.env`
- [ ] Check app icons and splash screens
- [ ] Verify app name and package name

### Next Steps After Build

1. **Test the APK** on multiple devices
2. **Share with beta testers** for feedback
3. **Prepare Play Store listing** (if publishing)
4. **Create promotional materials** (screenshots, description)

### Support

- **EAS Documentation**: https://docs.expo.dev/build/introduction/
- **Build Dashboard**: https://expo.dev/accounts/[account]/projects/readverse/builds
- **Expo Forums**: https://forums.expo.dev/

---

## 🎉 You're Ready to Build!

Run this command to start:
```bash
eas build --platform android --profile production
```

The build will take 5-15 minutes, and you'll get a downloadable APK when complete!

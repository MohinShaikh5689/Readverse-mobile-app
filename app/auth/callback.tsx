import { useTheme } from '@/contexts/theme-context';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

/**
 * Auth Callback Handler
 * This route handles the OAuth redirect from Supabase after Google sign in
 * Deep link format: readverse://auth/callback?access_token=...&refresh_token=...
 */
export default function AuthCallbackScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  useEffect(() => {
    // The session will be automatically handled by Supabase auth state listener
    // Once the session is set, the user will be redirected to the home screen
    // by the auth context and root layout
    
    // Small delay to allow the session to be processed
    const timer = setTimeout(() => {
      // Close this screen and return to app
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/(tabs)');
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.text, { color: colors.text }]}>
        Completing sign in...
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  text: {
    fontSize: 16,
    fontWeight: '500',
  },
});

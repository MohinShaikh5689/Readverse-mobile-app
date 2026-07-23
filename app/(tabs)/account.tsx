import { AppHeader } from '@/components/app-header';
import { LanguageSelector } from '@/components/language-selector';
import { ThemeToggle } from '@/components/theme-toggle';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { getUserAvatarUrl, getUserDisplayName } from '@/lib/user-utils';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

export default function AccountScreen() {
  const { user, signOut } = useAuth();
  const { colors } = useTheme();
  const { t, language } = useI18n();
  const tabBarHeight = useBottomTabBarHeight();
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);

  const avatarUrl = getUserAvatarUrl(user);
  const displayName = getUserDisplayName(user);

  const getLanguageDisplay = () => {
    const languageNames: Record<string, string> = {
      en: 'English',
      hi: 'हिंदी',
      ar: 'العربية',
      id: 'Bahasa Indonesia',
    };
    return languageNames[language] || 'English';
  };

  const handleProfilePress = () => {
    // Already on account page, do nothing
  };

  const handleNotificationPress = () => {
    Alert.alert('Notifications', 'No new notifications');
  };

  const handleSearchPress = () => {
    Alert.alert('Search', 'Search feature coming soon!');
  };

  const handleSignOut = () => {
    Alert.alert(
      t('settings.signOutTitle'),
      t('settings.signOutConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('auth.signOut'), style: 'destructive', onPress: signOut },
      ]
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: tabBarHeight + 16 }}
    >
      <ThemedView style={styles.container}>
        {/* Header */}
        <AppHeader
          onProfilePress={handleProfilePress}
          onNotificationPress={handleNotificationPress}
          onSearchPress={handleSearchPress}
          userAvatarUrl={avatarUrl}
        />

        {/* Back Button */}
        <View style={styles.backButtonContainer}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: colors.surface }]}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={20} color={colors.text} />
            <ThemedText style={styles.backText}>{t('common.back')}</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Profile Section */}
        <View style={styles.profileSection}>
          <View style={[styles.profileCircle, { backgroundColor: colors.primary }]}>
            {avatarUrl ? (
              <Image 
                source={{ uri: avatarUrl }} 
                style={styles.profileImage}
              />
            ) : (
              <Ionicons name="person" size={56} color="#FFFFFF" />
            )}
          </View>
          <ThemedText type="title" style={[styles.name, { color: colors.text }]}>
            {displayName}
          </ThemedText>
          <ThemedText style={[styles.email, { color: colors.textSecondary }]}>
            {user?.email}
          </ThemedText>
          <View style={styles.profileBadge}>
            <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
            <ThemedText style={[styles.badgeText, { color: colors.primary }]}>Verified Account</ThemedText>
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            {t('settings.settings')}
          </ThemedText>

          {/* Theme Preference */}
          <View style={[styles.settingCard, { backgroundColor: colors.card }]}>
            <View style={styles.settingHeader}>
              <View style={styles.settingInfo}>
                <Ionicons name="color-palette-outline" size={24} color={colors.primary} />
                <ThemedText type="defaultSemiBold" style={styles.settingTitle}>
                  {t('settings.themePreference')}
                </ThemedText>
              </View>
            </View>
            <View style={styles.themeToggleContainer}>
              <ThemeToggle />
            </View>
          </View>

          {/* Language */}
          <TouchableOpacity 
            style={[styles.settingCard, { backgroundColor: colors.card }]}
            onPress={() => setShowLanguageSelector(true)}
          >
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="language-outline" size={24} color={colors.primary} />
                <ThemedText type="defaultSemiBold" style={styles.settingTitle}>
                  {t('settings.language')}
                </ThemedText>
              </View>
              <View style={styles.settingValue}>
                <ThemedText style={[styles.valueText, { color: colors.textSecondary }]}>{getLanguageDisplay()}</ThemedText>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </View>
            </View>
          </TouchableOpacity>

          {/* Notifications */}
          <TouchableOpacity style={[styles.settingCard, { backgroundColor: colors.card }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="notifications-outline" size={24} color={colors.primary} />
                <ThemedText type="defaultSemiBold" style={styles.settingTitle}>
                  {t('settings.notifications')}
                </ThemedText>
              </View>
              <View style={styles.settingValue}>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </View>
            </View>
          </TouchableOpacity>

          {/* Privacy */}
          <TouchableOpacity style={[styles.settingCard, { backgroundColor: colors.card }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Ionicons name="shield-checkmark-outline" size={24} color={colors.primary} />
                <ThemedText type="defaultSemiBold" style={styles.settingTitle}>
                  {t('settings.privacy')}
                </ThemedText>
              </View>
              <View style={styles.settingValue}>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
            {t('settings.aboutApp')}
          </ThemedText>

          <TouchableOpacity style={[styles.settingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
                </View>
                <ThemedText type="defaultSemiBold" style={[styles.settingTitle, { color: colors.text }]}>
                  About ReadVerse
                </ThemedText>
              </View>
              <View style={styles.settingValue}>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.settingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                  <Ionicons name="help-circle-outline" size={20} color={colors.primary} />
                </View>
                <ThemedText type="defaultSemiBold" style={[styles.settingTitle, { color: colors.text }]}>
                  {t('settings.helpSupport')}
                </ThemedText>
              </View>
              <View style={styles.settingValue}>
                <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <View style={styles.signOutSection}>
          <TouchableOpacity
            style={[styles.signOutButton, { backgroundColor: colors.error }]}
            onPress={handleSignOut}
          >
            <Ionicons name="log-out-outline" size={24} color={colors.background} />
            <ThemedText style={[styles.signOutText, { color: colors.background }]}>
              {t('auth.signOut')}
            </ThemedText>
          </TouchableOpacity>
        </View>

        {/* Version Info */}
        <View style={styles.versionSection}>
          <ThemedText style={[styles.versionText, { color: colors.textSecondary }]}>
            ReadVerse v1.0.0
          </ThemedText>
        </View>
      </ThemedView>

      {/* Language Selector Modal */}
      <LanguageSelector 
        visible={showLanguageSelector} 
        onClose={() => setShowLanguageSelector(false)} 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButtonContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 16,
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  profileCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
  profileImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
  },
  name: {
    marginBottom: 6,
    fontSize: 28,
    fontWeight: '800',
  },
  email: {
    fontSize: 14,
    marginBottom: 12,
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F9FF',
    marginTop: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 28,
  },
  sectionTitle: {
    marginBottom: 14,
    fontSize: 16,
    fontWeight: '700',
  },
  settingCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingHeader: {
    marginBottom: 12,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  settingValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  valueText: {
    fontSize: 13,
    fontWeight: '500',
  },
  themeToggleContainer: {
    marginTop: 10,
  },
  signOutSection: {
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 32,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '700',
  },
  versionSection: {
    alignItems: 'center',
    paddingBottom: 32,
  },
  versionText: {
    fontSize: 12,
    fontWeight: '500',
  },
});

import { useTheme } from '@/contexts/theme-context';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LanguageDropdown } from './language-dropdown';

interface AppHeaderProps {
  onProfilePress?: () => void;
  onNotificationPress?: () => void;
  onSearchPress?: () => void;
  userAvatarUrl?: string | null;
}

export function AppHeader({ 
  onProfilePress, 
  onNotificationPress, 
  onSearchPress,
  userAvatarUrl,
}: AppHeaderProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: insets.top + 12,
        },
      ]}
    >
      {/* Left Section - Logo */}
      <View style={styles.leftSection}>
        <View style={[styles.logoContainer, { backgroundColor: colors.primary }]}>
          <Image
            source={require('@/assets/images/icon.jpg')}
            style={styles.logoImage}
          />
        </View>

        {/* Language Dropdown */}
        <LanguageDropdown />
      </View>

      {/* Right Section - Icons */}
      <View style={styles.rightSection}>
        {/* Notifications */}
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: colors.surface }]}
          onPress={onNotificationPress}
        >
          <Ionicons name="notifications-outline" size={20} color={colors.text} />
        </TouchableOpacity>

        {/* Search */}
        <TouchableOpacity
          style={[styles.iconButton, { backgroundColor: colors.surface }]}
          onPress={onSearchPress}
        >
          <Ionicons name="search-outline" size={20} color={colors.text} />
        </TouchableOpacity>

        {/* Profile */}
        <TouchableOpacity
          style={styles.profileButton}
          onPress={onProfilePress}
        >
          <View style={[styles.profileCircle, { backgroundColor: colors.primary }]}>
            {userAvatarUrl ? (
              <Image
                source={{ uri: userAvatarUrl }}
                style={styles.profileImage}
              />
            ) : (
              <Ionicons name="person" size={20} color={colors.background} />
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  logoImage: {
    width: 42,
    height: 42,
    borderRadius: 10,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileButton: {
    marginLeft: 4,
  },
  profileCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
});

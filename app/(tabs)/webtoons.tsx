import { ActivityIndicator, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useMangaByGenre } from '@/hooks/use-api';
import { getUserAvatarUrl } from '@/lib/user-utils';
import { MangaSearchResult } from '@/utils/api';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';

export default function MangasScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { t } = useI18n();
  const tabBarHeight = useBottomTabBarHeight();

  // Fetch different manhwa (Asurascans) genre sections
  const { data: actionData, isLoading: actionLoading } = useMangaByGenre('action');
  const { data: romanceData, isLoading: romanceLoading } = useMangaByGenre('romance');
  const { data: comedyData, isLoading: comedyLoading } = useMangaByGenre('comedy');
  const { data: dramaData, isLoading: dramaLoading } = useMangaByGenre('drama');
  const { data: fantasyData, isLoading: fantasyLoading } = useMangaByGenre('fantasy');

  const handleProfilePress = () => {
    router.push('/(tabs)/account');
  };

  const handleNotificationPress = () => {
    // Alert.alert('Notifications', 'No new notifications');
  };

  const handleSearchPress = () => {
    router.push('/(tabs)/explore');
  };

  const renderMangaCard = (manga: MangaSearchResult, index: number) => {
    return (
      <TouchableOpacity
        key={index}
        style={[styles.mangaCard, { backgroundColor: colors.surface }]}
        onPress={() => {
          router.push({
            pathname: '/manga/[id]',
            params: { id: encodeURIComponent(manga.id), source: 'asurascans' },
          });
        }}
      >
        {manga.image && (
          <View style={styles.mangaCoverContainer}>
            <Image
              source={{ uri: manga.image }}
              style={styles.mangaCover}
              resizeMode="cover"
              onError={(error) => console.log('Image failed to load:', error)}
            />
          </View>
        )}
        <View style={styles.mangaInfo}>
          <ThemedText style={styles.mangaTitle} numberOfLines={2}>
            {manga.title}
          </ThemedText>
          {manga.chapters && (
            <ThemedText style={[styles.mangaGenres, { color: colors.textSecondary }]} numberOfLines={1}>
              {manga.chapters} Chapters
            </ThemedText>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderSection = (title: string, data: MangaSearchResult[] | undefined, isLoading: boolean) => {
    if (isLoading) {
      return (
        <View key={title} style={styles.section}>
          <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
            {title}
          </ThemedText>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        </View>
      );
    }

    if (!data || !Array.isArray(data) || data.length === 0) {
      return null;
    }

    const mangaItems = data.slice(0, 6);

    return (
      <View key={title} style={styles.section}>
        <View style={styles.sectionHeader}>
          <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
            {title}
          </ThemedText>
          <TouchableOpacity>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.mangaScroll}
        >
          {mangaItems.map((manga, index) => renderMangaCard(manga, index))}
        </ScrollView>
      </View>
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
          userAvatarUrl={getUserAvatarUrl(user)}
        />

        {/* Title Section */}
        <View style={styles.titleSection}>
          <View style={styles.titleContent}>
            <Ionicons name="library" size={32} color={colors.primary} />
            <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
              Mangas
            </ThemedText>
          </View>
          <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
            Discover trending manhwa and webtoons
          </ThemedText>
        </View>

        {/* Manga Sections */}
        <View style={styles.sectionsContainer}>
          {renderSection('Action Manhwa', actionData, actionLoading)}
          {renderSection('Romance Stories', romanceData, romanceLoading)}
          {renderSection('Comedy Hits', comedyData, comedyLoading)}
          {renderSection('Drama Series', dramaData, dramaLoading)}
          {renderSection('Fantasy Worlds', fantasyData, fantasyLoading)}
        </View>

        <View style={styles.bottomSpacing} />
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  titleSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  titleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  sectionsContainer: {
    paddingBottom: 20,
  },
  section: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  mangaScroll: {
    paddingVertical: 8,
    gap: 12,
  },
  mangaCard: {
    width: 140,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  mangaCoverContainer: {
    position: 'relative',
    width: '100%',
    height: 200,
  },
  mangaCover: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  mangaInfo: {
    padding: 10,
    minHeight: 90,
    justifyContent: 'flex-start',
  },
  mangaTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 16,
  },
  mangaGenres: {
    fontSize: 11,
    marginBottom: 4,
  },
  loadingContainer: {
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSpacing: {
    height: 40,
  },
});

import { ActivityIndicator, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useMangaByGenre } from '@/hooks/use-api';
import { getUserAvatarUrl } from '@/lib/user-utils';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';

export default function MangasScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { t } = useI18n();

  // Fetch different manga categories
  const { data: actionData, isLoading: actionLoading } = useMangaByGenre('action', 0);
  const { data: romanceData, isLoading: romanceLoading } = useMangaByGenre('romance', 0);
  const { data: comedyData, isLoading: comedyLoading } = useMangaByGenre('comedy', 0);
  const { data: dramaData, isLoading: dramaLoading } = useMangaByGenre('drama', 0);
  const { data: horrorData, isLoading: horrorLoading } = useMangaByGenre('horror', 0);

  const handleProfilePress = () => {
    router.push('/(tabs)/account');
  };

  const handleNotificationPress = () => {
    // Alert.alert('Notifications', 'No new notifications');
  };

  const handleSearchPress = () => {
    router.push('/(tabs)/explore');
  };

  const renderMangaCard = (manga: any, index: number) => {
    return (
      <TouchableOpacity
        key={index}
        style={[styles.mangaCard, { backgroundColor: colors.surface }]}
        onPress={() => {
          if (manga.url) {
            router.push({
              pathname: '/manga/[id]',
              params: { id: encodeURIComponent(manga.url) },
            });
          }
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
            {manga.rating && (
              <View style={styles.mangaRating}>
                <Ionicons name="star" size={12} color="#FFD700" />
                <ThemedText style={styles.ratingText}>{manga.rating}</ThemedText>
              </View>
            )}
            {manga.isHot && (
              <View style={styles.hotBadge}>
                <ThemedText style={styles.hotText}>🔥 Hot</ThemedText>
              </View>
            )}
          </View>
        )}
        <View style={styles.mangaInfo}>
          <ThemedText style={styles.mangaTitle} numberOfLines={2}>
            {manga.title}
          </ThemedText>
          {manga.genres && manga.genres.length > 0 && (
            <ThemedText style={[styles.mangaGenres, { color: colors.textSecondary }]} numberOfLines={1}>
              {manga.genres.slice(0, 2).join(', ')}
            </ThemedText>
          )}
          {manga.authorInfo && (
            <ThemedText style={[styles.mangaAuthor, { color: colors.textSecondary }]} numberOfLines={1}>
              {manga.authorInfo}
            </ThemedText>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderSection = (title: string, data: any, isLoading: boolean) => {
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

    if (!data?.data || !Array.isArray(data.data) || data.data.length === 0) {
      return null;
    }

    const mangaItems = data.data.slice(0, 6);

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
          {mangaItems.map((manga: any, index: number) => renderMangaCard(manga, index))}
        </ScrollView>
      </View>
    );
  };

  return (
    <ScrollView style={{ backgroundColor: colors.background }}>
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
            Discover trending manga and webtoons
          </ThemedText>
        </View>

        {/* Manga Sections */}
        <View style={styles.sectionsContainer}>
          {renderSection('Action Manga', actionData, actionLoading)}
          {renderSection('Romance Stories', romanceData, romanceLoading)}
          {renderSection('Comedy Hits', comedyData, comedyLoading)}
          {renderSection('Drama Series', dramaData, dramaLoading)}
          {renderSection('Horror Tales', horrorData, horrorLoading)}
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
  mangaRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFD700',
  },
  hotBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  hotText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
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
  mangaAuthor: {
    fontSize: 10,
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

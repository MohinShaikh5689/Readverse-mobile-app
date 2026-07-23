import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import { AppHeader } from '@/components/app-header';
import { BlockRenderer } from '@/components/block-renderer';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useHomePage } from '@/hooks/use-api';
import { useIncompleteProgress } from '@/hooks/use-progress';
import { getUserAvatarUrl, getUserFirstName } from '@/lib/user-utils';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function HomeScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { language, t } = useI18n();
  const tabBarHeight = useBottomTabBarHeight();
  const { data: homePage, isLoading, error } = useHomePage();
  const { data: incompleteProgress, isLoading: isLoadingProgress } = useIncompleteProgress(1, language);

  const handleProfilePress = () => {
    router.push('/(tabs)/account');
  };

  const handleNotificationPress = () => {
    Alert.alert('Notifications', 'No new notifications');
  };

  const handleSearchPress = () => {
    router.push('/(tabs)/explore');
  };

  const handleBookPress = (bookId: string) => {
    router.push(`/book/${bookId}`);
  };

  const handleReadPress = (bookId: string, lastChapter: number) => {
    // Navigate to the reading screen, resuming at the last chapter
    router.push(`/read/${bookId}?part=${lastChapter}`);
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

        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <ThemedText type="title" style={styles.title}>
            {t('home.welcomeBack', { name: getUserFirstName(user) })}
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
            {user?.email}
          </ThemedText>
        </View>

        {/* Recently Visited Section */}
        {incompleteProgress && incompleteProgress.length > 0 && (
          <View style={styles.recentlyVisitedSection}>
            <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
              {t('home.recentlyVisited')}
            </ThemedText>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recentlyVisitedScroll}
            >
              {incompleteProgress.slice(0, 5).map((item, index) => {
                const translation = item.book?.translations?.[0];
                if (!translation) return null;

                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.recentlyVisitedCard, { backgroundColor: colors.surface }]}
                    onPress={() => handleBookPress(translation.bookId)}
                  >
                    <Image
                      source={{ uri: translation.coverUrl }}
                      style={styles.recentlyVisitedCover}
                      resizeMode="cover"
                    />
                    <View style={styles.recentlyVisitedInfo}>
                      <ThemedText 
                        style={[styles.recentlyVisitedTitle, { color: colors.text }]} 
                        numberOfLines={2}
                      >
                        {translation.title}
                      </ThemedText>
                      <ThemedText style={[styles.recentlyVisitedStatus, { color: colors.textSecondary }]}>
                        {t('home.continue')}
                      </ThemedText>
                      <TouchableOpacity
                        style={[styles.resumeButton, { backgroundColor: colors.primary }]}
                        onPress={(e) => {
                          e.stopPropagation();
                          handleReadPress(translation.bookId, item.lastChapter);
                        }}
                      >
                        <Ionicons name="play" size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                        <ThemedText style={styles.resumeButtonText}>
                          {t('home.resumePart', { part: item.lastChapter })}
                        </ThemedText>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Loading State */}
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <ThemedText style={[styles.loadingText, { color: colors.textSecondary }]}>
              {t('home.loadingContent')}
            </ThemedText>
          </View>
        )}

        {/* Error State */}
        {error && (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
            <ThemedText style={[styles.errorText, { color: colors.error }]}>
              {t('home.failedToLoadContent')}
            </ThemedText>
            <ThemedText style={[styles.errorSubText, { color: colors.textSecondary }]}>
              {error.message}
            </ThemedText>
          </View>
        )}

        {/* Content Blocks */}
        {homePage && homePage.blocks && homePage.blocks.length > 0 && (
          <View style={styles.blocksContainer}>
            {homePage.blocks
              .sort((a, b) => a.order - b.order)
              .map((block) => (
                <BlockRenderer key={block.id} block={block} language={language} />
              ))}
          </View>
        )}
        {/* Empty State */}
        {homePage && (!homePage.blocks || homePage.blocks.length === 0) && (
          <View style={styles.emptyContainer}>
            <Ionicons name="file-tray-outline" size={64} color={colors.textSecondary} />
            <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
              {t('home.noContentAvailable')}
            </ThemedText>
          </View>
        )}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  welcomeSection: {
    padding: 20,
    paddingTop: 8,
    marginBottom: 16,
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  errorSubText: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
  },
  blocksContainer: {
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  blockSection: {
    marginBottom: 24,
  },
  blockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  blockTitle: {
    marginBottom: 4,
  },
  blockSubTitle: {
    fontSize: 14,
  },
  carouselContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  bookCard: {
    width: 140,
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookCover: {
    width: '100%',
    height: 180,
    borderRadius: 8,
    marginBottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 12,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  featureCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  featureTitle: {
    marginTop: 12,
    marginBottom: 8,
  },
  featureDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  recentlyVisitedSection: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  recentlyVisitedScroll: {
    paddingVertical: 8,
    gap: 16,
  },
  recentlyVisitedCard: {
    width: 300,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  recentlyVisitedCover: {
    width: 85,
    height: 128,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recentlyVisitedInfo: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  recentlyVisitedTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 22,
  },
  recentlyVisitedStatus: {
    fontSize: 13,
    marginBottom: 12,
    opacity: 0.8,
  },
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    minWidth: 100,
  },
  resumeButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  mangaSection: {
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  mangaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 4,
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
  mangaCover: {
    width: '100%',
    height: 200,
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
    fontSize: 12,
    fontWeight: '700',
    color: '#FFD700',
  },
  mangaTitle: {
    fontSize: 13,
    fontWeight: '600',
    padding: 10,
    minHeight: 50,
  },
});

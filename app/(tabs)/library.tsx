import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useBookmarks } from '@/hooks/use-bookmarks';
import { useCompletedProgress, useIncompleteProgress } from '@/hooks/use-progress';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Image,
    RefreshControl,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

export default function LibraryScreen() {
  const { colors } = useTheme();
  const { language } = useI18n();
  const tabBarHeight = useBottomTabBarHeight();
  const [activeTab, setActiveTab] = useState<'all' | 'saved' | 'complete'>('all');
  
  // Fetch data
  const { data: incompleteProgress, isLoading: isLoadingIncomplete, refetch: refetchIncomplete } = useIncompleteProgress(1, language);
  const { data: completedProgress, isLoading: isLoadingComplete, refetch: refetchComplete } = useCompletedProgress(1, language);
  const { data: bookmarksData, isLoading: isLoadingBookmarks, refetch: refetchBookmarks } = useBookmarks(1, 10, language);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchIncomplete(), refetchComplete(), refetchBookmarks()]);
    setRefreshing(false);
  };

  const handleBookPress = (bookId: string) => {
    router.push(`/book/${bookId}`);
  };

  const continueReadingBooks = incompleteProgress || [];
  const completedBooks = completedProgress || [];
  const bookmarkedBooks = bookmarksData?.bookmarks || [];

  const isLoading = isLoadingIncomplete || isLoadingComplete || isLoadingBookmarks;

  // Filter data based on active tab
  const getFilteredData = () => {
    switch (activeTab) {
      case 'saved':
        return { type: 'bookmarks', data: bookmarkedBooks };
      case 'complete':
        return { type: 'completed', data: completedBooks };
      case 'all':
      default:
        return { type: 'all', data: { incomplete: continueReadingBooks, bookmarks: bookmarkedBooks } };
    }
  };

  const filteredData = getFilteredData();

  return (
    <ThemedView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <ThemedText type="title" style={styles.headerTitle}>Library</ThemedText>
      </View>

      {/* Tabs */}
      <View style={[styles.tabsContainer, { backgroundColor: colors.background }]}>
        <TouchableOpacity
          style={[styles.tab]}
          onPress={() => setActiveTab('all')}
        >
          <ThemedText 
            style={[
              styles.tabText,
              activeTab === 'all' && styles.tabTextActive,
              { color: activeTab === 'all' ? colors.text : colors.textSecondary }
            ]}
          >
            All
          </ThemedText>
          {activeTab === 'all' && <View style={[styles.tabIndicator, { backgroundColor: colors.text }]} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab]}
          onPress={() => setActiveTab('saved')}
        >
          <ThemedText 
            style={[
              styles.tabText,
              activeTab === 'saved' && styles.tabTextActive,
              { color: activeTab === 'saved' ? colors.text : colors.textSecondary }
            ]}
          >
            Saved
          </ThemedText>
          {activeTab === 'saved' && <View style={[styles.tabIndicator, { backgroundColor: colors.text }]} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab]}
          onPress={() => setActiveTab('complete')}
        >
          <ThemedText 
            style={[
              styles.tabText,
              activeTab === 'complete' && styles.tabTextActive,
              { color: activeTab === 'complete' ? colors.text : colors.textSecondary }
            ]}
          >
            Complete
          </ThemedText>
          {activeTab === 'complete' && <View style={[styles.tabIndicator, { backgroundColor: colors.text }]} />}
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={[styles.contentContainer, { paddingBottom: tabBarHeight + 16 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filteredData.type === 'all' ? (
          // All Tab - Show Continue Learning and Reading Lists
          <View>
            {/* Continue Learning Section */}
            {continueReadingBooks.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                    Continue learning
                  </ThemedText>
                  <TouchableOpacity>
                    <ThemedText style={[styles.viewAllText, { color: colors.textSecondary }]}>
                      View all
                    </ThemedText>
                  </TouchableOpacity>
                </View>
                
                {continueReadingBooks.map((item, index) => {
                  const translation = item.book?.translations?.[0];
                  if (!translation) return null;

                  return (
                    <TouchableOpacity
                      key={index}
                      style={[styles.continueReadingCard, { backgroundColor: colors.surface }]}
                      onPress={() => handleBookPress(translation.bookId)}
                    >
                      <Image
                        source={{ uri: translation.coverUrl }}
                        style={styles.continueReadingCover}
                        resizeMode="cover"
                      />
                      <View style={styles.continueReadingInfo}>
                        <ThemedText 
                          style={[styles.continueReadingTitle, { color: colors.text }]} 
                          numberOfLines={2}
                        >
                          {translation.title}
                        </ThemedText>
                        <ThemedText style={[styles.continueReadingSubtitle, { color: colors.textSecondary }]}>
                          Chapter {item.lastChapter}
                        </ThemedText>
                        <View style={styles.continueReadingButton}>
                          <ThemedText style={[styles.continueReadingButtonText, { color: colors.textSecondary }]}>
                            Continue Reading
                          </ThemedText>
                        </View>
                      </View>
                      <TouchableOpacity style={styles.menuButton}>
                        <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Reading Lists Section */}
            {bookmarkedBooks.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <ThemedText style={[styles.sectionTitle, { color: colors.text }]}>
                    Reading Lists
                  </ThemedText>
                  <TouchableOpacity>
                    <ThemedText style={[styles.viewAllText, { color: colors.textSecondary }]}>
                      View all
                    </ThemedText>
                  </TouchableOpacity>
                </View>
                
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.readingListsScroll}
                >
                  {bookmarkedBooks.map((item, index) => {
                    const translation = item.book?.translations?.[0];
                    if (!translation) return null;

                    return (
                      <TouchableOpacity
                        key={index}
                        style={styles.readingListCard}
                        onPress={() => handleBookPress(translation.bookId)}
                      >
                        <Image
                          source={{ uri: translation.coverUrl }}
                          style={styles.readingListCover}
                          resizeMode="cover"
                        />
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Empty State */}
            {continueReadingBooks.length === 0 && bookmarkedBooks.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="book-outline" size={64} color={colors.textSecondary} />
                <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No books yet
                </ThemedText>
                <ThemedText style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                  Start reading to build your library
                </ThemedText>
              </View>
            )}
          </View>
        ) : filteredData.type === 'bookmarks' ? (
          // Saved Tab - Grid of bookmarks
          bookmarkedBooks.length > 0 ? (
            <View style={styles.gridContainer}>
              {bookmarkedBooks.map((item, index) => {
                const translation = item.book?.translations?.[0];
                if (!translation) return null;

                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.gridCard}
                    onPress={() => handleBookPress(translation.bookId)}
                  >
                    <Image
                      source={{ uri: translation.coverUrl }}
                      style={styles.gridCover}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="bookmark-outline" size={64} color={colors.textSecondary} />
              <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                No saved books
              </ThemedText>
              <ThemedText style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                Bookmark books to save them for later
              </ThemedText>
            </View>
          )
        ) : (
          // Complete Tab - Grid of completed books
          completedBooks.length > 0 ? (
            <View style={styles.gridContainer}>
              {completedBooks.map((item, index) => {
                const translation = item.book?.translations?.[0];
                if (!translation) return null;

                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.gridCard}
                    onPress={() => handleBookPress(translation.bookId)}
                  >
                    <Image
                      source={{ uri: translation.coverUrl }}
                      style={styles.gridCover}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="checkmark-circle-outline" size={64} color={colors.textSecondary} />
              <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                No completed books
              </ThemedText>
              <ThemedText style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                Finish reading books to see them here
              </ThemedText>
            </View>
          )
        )}
      </ScrollView>
    </ThemedView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  tabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  tab: {
    marginRight: 24,
    paddingBottom: 12,
    position: 'relative',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '400',
  },
  tabTextActive: {
    fontWeight: '600',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingTop: 24,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '400',
  },
  continueReadingCard: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 12,
    borderRadius: 12,
  },
  continueReadingCover: {
    width: 60,
    height: 90,
    borderRadius: 8,
  },
  continueReadingInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  continueReadingTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  continueReadingSubtitle: {
    fontSize: 12,
    marginBottom: 8,
  },
  continueReadingButton: {
    alignSelf: 'flex-start',
  },
  continueReadingButtonText: {
    fontSize: 13,
    fontWeight: '500',
  },
  menuButton: {
    padding: 8,
  },
  readingListsScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  readingListCard: {
    width: 100,
  },
  readingListCover: {
    width: 100,
    height: 150,
    borderRadius: 8,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 12,
  },
  gridCard: {
    width: '31%',
    marginBottom: 12,
  },
  gridCover: {
    width: '100%',
    aspectRatio: 2 / 3,
    borderRadius: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});


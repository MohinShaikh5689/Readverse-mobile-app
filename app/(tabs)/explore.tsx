import { ActivityIndicator, Alert, Animated, Dimensions, Image, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useAuth } from '@/contexts/auth-context';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useSearchManga } from '@/hooks/use-api';
import { getUserAvatarUrl } from '@/lib/user-utils';
import { MangaSearchResult, MangaSource } from '@/utils/api';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';

const { width } = Dimensions.get('window');

type SearchType = 'books' | 'manga' | 'manhwa';

interface SearchResult {
  title: string;
  description: string;
  bookId: string;
  coverUrl: string;
  source?: MangaSource;
}

function describeMangaResult(item: MangaSearchResult): string {
  if (item.source === 'asurascans') {
    return item.chapters ? `${item.chapters} chapters` : 'Manhwa';
  }
  if (item.subheading && item.subheading !== '?') return item.subheading;
  return [item.type, item.year, item.status].filter(Boolean).join(' • ') || 'Manga';
}

export default function TabTwoScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { language, t } = useI18n();
  const tabBarHeight = useBottomTabBarHeight();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchType, setSearchType] = useState<SearchType>('books');
  const slideAnim = useRef(new Animated.Value(0)).current;

  // Manga (Mangapill) and Manhwa (Asurascans) search hooks - only the active tab's query is enabled
  const { data: mangaSearchData, isLoading: isMangaLoading, isError: isMangaError } = useSearchManga(
    'mangapill',
    searchType === 'manga' ? searchQuery : ''
  );
  const { data: manhwaSearchData, isLoading: isManhwaLoading, isError: isManhwaError } = useSearchManga(
    'asurascans',
    searchType === 'manhwa' ? searchQuery : ''
  );

  const handleProfilePress = () => {
    router.push('/(tabs)/account');
  };

  const handleNotificationPress = () => {
    Alert.alert('Notifications', 'No new notifications');
  };

  const handleSearchPress = () => {
    Alert.alert('Search', 'Search feature coming soon!');
  };

  const searchTypeIndex: Record<SearchType, number> = { books: 0, manga: 1, manhwa: 2 };

  const handleSearchTypeChange = (newType: SearchType) => {
    setSearchType(newType);
    Animated.timing(slideAnim, {
      toValue: searchTypeIndex[newType],
      duration: 300,
      useNativeDriver: false,
    }).start();
    setSearchResults([]);
    setHasSearched(false);
  };

  const handleBookPress = (id: string, source?: MangaSource) => {
    if (source) {
      router.push({
        pathname: '/manga/[id]',
        params: { id: encodeURIComponent(id), source },
      });
    } else {
      router.push(`/book/${id}`);
    }
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      setError(null);
      return;
    }

    // For manga/manhwa search, use the hooks above - no need to manually fetch
    if (searchType === 'manga' || searchType === 'manhwa') {
      setHasSearched(true);
      return;
    }

    setIsSearching(true);
    setError(null);
    setHasSearched(true);

    try {
      const response = await fetch(
        `https://read-verse-backend.onrender.com/api/v1/books/search?query=${encodeURIComponent(query)}&language=${language}&page=1`
      );

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data: SearchResult[] = await response.json();
      setSearchResults(data);
      setError(null);
    } catch (err) {
      console.error('Search error:', err);
      setError('search.searchFailed');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Update results based on search type
  useEffect(() => {
    if (searchType === 'manga' && mangaSearchData?.results) {
      const mangaResults = mangaSearchData.results.map((manga) => ({
        title: manga.title || 'Unknown Title',
        description: describeMangaResult(manga),
        bookId: manga.id,
        coverUrl: manga.image || 'https://via.placeholder.com/150x225?text=No+Cover',
        source: manga.source,
      }));
      setSearchResults(mangaResults);
      setError(isMangaError ? 'search.searchFailed' : null);
    } else if (searchType === 'manhwa' && manhwaSearchData?.results) {
      const manhwaResults = manhwaSearchData.results.map((manga) => ({
        title: manga.title || 'Unknown Title',
        description: describeMangaResult(manga),
        bookId: manga.id,
        coverUrl: manga.image || 'https://via.placeholder.com/150x225?text=No+Cover',
        source: manga.source,
      }));
      setSearchResults(manhwaResults);
      setError(isManhwaError ? 'search.searchFailed' : null);
    }
  }, [searchType, mangaSearchData, manhwaSearchData, isMangaError, isManhwaError]);

  // Update isSearching based on book, manga, or manhwa loading
  useEffect(() => {
    if (searchType === 'books') {
      // isSearching is already handled in performSearch
    } else if (searchType === 'manga') {
      setIsSearching(isMangaLoading);
    } else {
      setIsSearching(isManhwaLoading);
    }
  }, [isMangaLoading, isManhwaLoading, searchType]);

  // Auto-search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, language]);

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

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search" size={20} color={colors.primary} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder={t('search.searchPlaceholder')}
              placeholderTextColor={colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearButton} activeOpacity={0.6}>
                <Ionicons name="close-circle-sharp" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Tab Buttons - Minimal Style */}
          <View style={styles.tabsSection}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
              <TouchableOpacity
                style={[
                  styles.tabButton,
                  searchType === 'books' && [styles.tabButtonActive, { borderBottomColor: colors.primary }],
                ]}
                onPress={() => handleSearchTypeChange('books')}
              >
                <ThemedText
                  style={[
                    styles.tabButtonText,
                    searchType === 'books' && { color: colors.text, fontWeight: '700' },
                  ]}
                >
                  Books
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.tabButton,
                  searchType === 'manga' && [styles.tabButtonActive, { borderBottomColor: colors.primary }],
                ]}
                onPress={() => handleSearchTypeChange('manga')}
              >
                <ThemedText
                  style={[
                    styles.tabButtonText,
                    searchType === 'manga' && { color: colors.text, fontWeight: '700' },
                  ]}
                >
                  Manga
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.tabButton,
                  searchType === 'manhwa' && [styles.tabButtonActive, { borderBottomColor: colors.primary }],
                ]}
                onPress={() => handleSearchTypeChange('manhwa')}
              >
                <ThemedText
                  style={[
                    styles.tabButtonText,
                    searchType === 'manhwa' && { color: colors.text, fontWeight: '700' },
                  ]}
                >
                  Manhwa
                </ThemedText>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>

        {/* Loading State */}
        {isSearching && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <ThemedText style={[styles.loadingText, { color: colors.textSecondary }]}>
              {t('search.searching')}
            </ThemedText>
          </View>
        )}

        {/* Error State */}
        {error && !isSearching && (
          <View style={styles.errorContainer}>
            <View style={[styles.errorIconContainer, { backgroundColor: colors.surface }]}>
              <Ionicons name="alert-circle" size={56} color={colors.error} />
            </View>
            <ThemedText style={[styles.errorText, { color: colors.error }]}>
              {t('search.searchFailed')}
            </ThemedText>
            <ThemedText style={[styles.errorSubText, { color: colors.textSecondary }]}>
              Please try again or check your connection
            </ThemedText>
          </View>
        )}

        {/* Search Results */}
        {!isSearching && !error && searchResults.length > 0 && (
          <View style={styles.resultsSection}>
            <View style={styles.resultsHeader}>
              <ThemedText style={[styles.resultsCount, { color: colors.textSecondary }]}>
                {searchResults.length} {searchResults.length === 1 ? 'Result' : 'Results'}
              </ThemedText>
            </View>
            <View style={styles.resultsContainer}>
              {searchResults.map((book, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.bookCard, { backgroundColor: colors.surface }]}
                  onPress={() => handleBookPress(book.bookId, book.source)}
                  activeOpacity={0.7}
                >
                  <View style={styles.cardContent}>
                    <Image
                      source={{ uri: book.coverUrl }}
                      style={styles.bookCover}
                      resizeMode="cover"
                    />
                    <View style={styles.bookInfo}>
                      <ThemedText style={[styles.bookTitle, { color: colors.text }]} numberOfLines={2}>
                        {book.title}
                      </ThemedText>
                      <ThemedText style={[styles.bookDescription, { color: colors.textSecondary }]} numberOfLines={2}>
                        {book.description}
                      </ThemedText>
                      <View style={styles.cardFooter}>
                        <TouchableOpacity
                          style={[styles.badgeButton, { borderColor: colors.primary, backgroundColor: colors.primary }]}
                          onPress={() => handleBookPress(book.bookId, book.source)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="book" size={12} color="#FFFFFF" />
                          <ThemedText style={[styles.badgeText, { color: '#FFFFFF' }]}>Read</ThemedText>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Empty State - No Results */}
        {!isSearching && !error && hasSearched && searchResults.length === 0 && (
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconContainer, { backgroundColor: colors.surface }]}>
              <Ionicons name="search-outline" size={64} color={colors.primary} />
            </View>
            <ThemedText style={[styles.emptyText, { color: colors.text }]}>
              No Results Found
            </ThemedText>
            <ThemedText style={[styles.emptySubText, { color: colors.textSecondary }]}>
              Try searching with different keywords
            </ThemedText>
          </View>
        )}

        {/* Initial State - No Search */}
        {!isSearching && !error && !hasSearched && (
          <View style={styles.initialContainer}>
            <View style={[styles.initialIconContainer, { backgroundColor: colors.surface }]}>
              <Ionicons name="compass-outline" size={80} color={colors.primary} style={{ opacity: 0.6 }} />
            </View>
            <ThemedText type="title" style={[styles.initialTitle, { color: colors.text }]}>
              Discover & Explore
            </ThemedText>
            <ThemedText style={[styles.initialText, { color: colors.textSecondary }]}>
              Search for books, manga, and manhwa to get started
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
  searchSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 8,
  },
  // ===== SEARCH BAR =====
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 4,
    fontWeight: '400',
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  // ===== MINIMAL TABS =====
  tabsSection: {
    marginBottom: 16,
  },
  tabsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  tabButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomWidth: 2.5,
  },
  tabButtonText: {
    fontSize: 15,
    fontWeight: '500',
    opacity: 0.5,
  },
  // ===== STATE CONTAINERS =====
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
    gap: 16,
  },
  loadingText: {
    marginTop: 0,
    fontSize: 15,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: 40,
  },
  errorIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  errorText: {
    marginTop: 0,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubText: {
    fontSize: 13,
    textAlign: 'center',
    opacity: 0.6,
    lineHeight: 19,
  },
  // ===== RESULTS SECTION =====
  resultsSection: {
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  resultsHeader: {
    marginBottom: 16,
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
    opacity: 0.6,
  },
  resultsContainer: {
    gap: 12,
  },
  bookCard: {
    borderRadius: 14,
    padding: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 14,
    alignItems: 'flex-start',
  },
  bookCover: {
    width: 80,
    height: 120,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  bookInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'flex-start',
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
    lineHeight: 22,
  },
  bookDescription: {
    fontSize: 12,
    lineHeight: 18,
    opacity: 0.6,
    marginBottom: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    gap: 8,
  },
  badgeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  // ===== EMPTY STATES =====
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 110,
    height: 110,
    borderRadius: 55,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  emptyText: {
    marginTop: 0,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 13,
    textAlign: 'center',
    opacity: 0.6,
    lineHeight: 19,
  },
  // ===== INITIAL STATE =====
  initialContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 120,
    paddingHorizontal: 40,
  },
  initialIconContainer: {
    width: 130,
    height: 130,
    borderRadius: 65,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  initialTitle: {
    marginTop: 0,
    marginBottom: 10,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
  },
  initialText: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.7,
  },
});

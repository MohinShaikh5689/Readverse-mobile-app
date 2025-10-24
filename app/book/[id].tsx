import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useAuthorsByIds, useBook, useBooksByAuthorIds, useBooksByCategoryIds, useCategoriesByIds } from '@/hooks/use-api';
import { useBookmarkToggle } from '@/hooks/use-bookmarks';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');
const COVER_WIDTH = width * 0.5;
const COVER_HEIGHT = COVER_WIDTH * 1.5;

export default function BookDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { language, t } = useI18n();
  const [isDescriptionExpanded, setIsDescriptionExpanded] = React.useState(false);
  const [isAuthorDescExpanded, setIsAuthorDescExpanded] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState('Parts');
  
  const partsRef = React.useRef<View>(null);
  const genreRef = React.useRef<View>(null);
  const descriptionRef = React.useRef<View>(null);
  const moreLikeThisRef = React.useRef<View>(null);
  const authorRef = React.useRef<View>(null);
  const scrollViewRef = React.useRef<ScrollView>(null);

  const { data: book, isLoading, error } = useBook(id || '', language);
  
  // Bookmark functionality
  const { isBookmarked, isLoading: isBookmarkLoading, toggleBookmark } = useBookmarkToggle(id || '');

  // Extract author and category IDs
  const authorIds = useMemo(() => {
    return book?.book.authors.map(a => a.id) || [];
  }, [book]);

  const categoryIds = useMemo(() => {
    return book?.book.categories.map(c => c.id) || [];
  }, [book]);

  // Fetch authors and categories
  const { data: authors } = useAuthorsByIds(authorIds, language, {
    enabled: authorIds.length > 0,
  });

  const { data: categories } = useCategoriesByIds(categoryIds, language, {
    enabled: categoryIds.length > 0,
  });

  // Fetch books by category (More like this)
  const { data: similarBooks } = useBooksByCategoryIds(categoryIds, language, 1, {
    enabled: categoryIds.length > 0,
  });

  // Fetch books by author
  const { data: authorBooks } = useBooksByAuthorIds(authorIds, language, 1, {
    enabled: authorIds.length > 0,
  });

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !book) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <ThemedText style={{ color: colors.error }}>{t('book.failedToLoad')}</ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity 
            onPress={toggleBookmark} 
            style={styles.bookmarkButton}
            disabled={isBookmarkLoading}
          >
            {isBookmarkLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Ionicons 
                name={isBookmarked ? "bookmark" : "bookmark-outline"} 
                size={24} 
                color={isBookmarked ? colors.primary : colors.text} 
              />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
        {/* Book Cover */}
        <View style={styles.coverContainer}>
          <View style={[styles.coverWrapper, { backgroundColor: colors.surface }]}>
            {book.coverUrl ? (
              <Image
                source={{ uri: book.coverUrl }}
                style={styles.cover}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.coverPlaceholder, { backgroundColor: colors.surface }]}>
                <ThemedText style={styles.coverPlaceholderText}>
                  {book.title.charAt(0)}
                </ThemedText>
              </View>
            )}
          </View>
        </View>

        {/* Book Info */}
        <View style={styles.content}>
          <ThemedText type="title" style={styles.title}>
            {book.title}
          </ThemedText>

          {/* Authors */}
          {authors && authors.length > 0 && (
            <ThemedText style={[styles.author, { color: colors.primary }]}>
              {authors.map(a => a.name).join(', ')}
            </ThemedText>
          )}

          {/* Meta Info */}
          <View style={styles.metaRow}>
            {book.book.totalDuration > 0 && (
              <View style={[styles.metaChip, { backgroundColor: colors.surface }]}>
                <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
                  {book.book.totalDuration} {t('book.min')}
                </ThemedText>
              </View>
            )}
            {book.book.summaries && book.book.summaries.length > 0 && (
              <View style={[styles.metaChip, { backgroundColor: colors.surface }]}>
                <Ionicons name="list-outline" size={16} color={colors.textSecondary} />
                <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
                  {book.book.summaries.length} {t('book.parts')}
                </ThemedText>
              </View>
            )}
          </View>

          {/* Tab Navigation */}
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.tabContainer}
            contentContainerStyle={styles.tabContent}
          >
                {[
                  { key: 'Parts', label: t('book.tabs.parts') },
                  { key: 'Preface', label: t('book.tabs.preface') },
                  { key: 'Genre', label: t('book.tabs.genre') },
                  { key: 'More like this', label: t('book.tabs.moreLikeThis') },
                  { key: 'About Author', label: t('book.tabs.aboutAuthor') }
                ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                onPress={() => {
                  setActiveTab(tab.key);
                  // Scroll to the respective section
                  if (tab.key === 'Parts' && partsRef.current) {
                    partsRef.current.measureLayout(
                      scrollViewRef.current as any,
                      (x, y) => {
                        scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
                      },
                      () => {}
                    );
                  } else if (tab.key === 'Preface' && descriptionRef.current) {
                    descriptionRef.current.measureLayout(
                      scrollViewRef.current as any,
                      (x, y) => {
                        scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
                      },
                      () => {}
                    );
                  } else if (tab.key === 'Genre' && genreRef.current) {
                    genreRef.current.measureLayout(
                      scrollViewRef.current as any,
                      (x, y) => {
                        scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
                      },
                      () => {}
                    );
                  } else if (tab.key === 'More like this' && moreLikeThisRef.current) {
                    moreLikeThisRef.current.measureLayout(
                      scrollViewRef.current as any,
                      (x, y) => {
                        scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
                      },
                      () => {}
                    );
                  } else if (tab.key === 'About Author' && authorRef.current) {
                    authorRef.current.measureLayout(
                      scrollViewRef.current as any,
                      (x, y) => {
                        scrollViewRef.current?.scrollTo({ y: y - 20, animated: true });
                      },
                      () => {}
                    );
                  }
                }}
                style={[
                  styles.tab,
                  activeTab === tab.key && { borderBottomColor: colors.text, borderBottomWidth: 2 }
                ]}
              >
                <ThemedText style={[
                  styles.tabText,
                  { color: activeTab === tab.key ? colors.text : colors.textSecondary }
                ]}>
                  {tab.label}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Key Parts */}
          {book.book.summaries && book.book.summaries.length > 0 && (
            <View ref={partsRef} style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                {t('book.keyParts')}
              </ThemedText>
              {book.book.summaries.map((summary, index) => {
                const translation = summary.translatedSummary.find(t => t.language === 'en')
                  || summary.translatedSummary[0];
                return (
                  <TouchableOpacity
                    key={summary.id}
                    style={styles.keyPartItem}
                    onPress={() => router.push(`/read/${book.bookId}?part=${summary.order}` as any)}
                  >
                    <View style={styles.keyPartHeader}>
                      <ThemedText style={styles.keyPartNumber}>
                        {['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][index] || `${index + 1}`}
                      </ThemedText>
                      <ThemedText style={[styles.keyPartTitle, { color: colors.text }]}>
                        {translation?.title || t('book.part')}
                      </ThemedText>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* What's inside */}
          {book.description && (
            <View ref={descriptionRef} style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                {t('book.whatsInside')}
              </ThemedText>
              <ThemedText style={[styles.description, { color: colors.textSecondary }]}>
                {isDescriptionExpanded 
                  ? book.description 
                  : book.description.length > 150 
                    ? `${book.description.substring(0, 150)}...` 
                    : book.description}
              </ThemedText>
              {book.description.length > 150 && (
                <TouchableOpacity 
                  onPress={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                  style={styles.readMoreButton}
                >
                  <ThemedText style={[styles.readMoreText, { color: colors.primary }]}>
                    {isDescriptionExpanded ? t('book.seeLess') : t('book.seeMore')} →
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Genre */}
          {categories && categories.length > 0 && (
            <View ref={genreRef} style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                {t('book.genre')}
              </ThemedText>
              <View style={styles.genreContainer}>
                {categories.slice(0, 2).map((category) => {
                  const translation = category.translations.find(t => t.language === 'en') 
                    || category.translations[0];
                  return (
                    <View key={category.id} style={[styles.genreChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                      <Ionicons name="book-outline" size={16} color={colors.text} />
                      <ThemedText style={[styles.genreText, { color: colors.text }]}>
                        {translation?.name || category.name}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* About the Authors */}
          {authors && authors.length > 0 && authors[0].description && (
            <View ref={authorRef} style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                {t('book.aboutAuthors')}
              </ThemedText>
              <View style={[styles.authorCard, { backgroundColor: colors.surface }]}>
                <View style={styles.authorCardHeader}>
                  {authors[0].author?.imageUrl && (
                    <Image
                      source={{ uri: authors[0].author.imageUrl }}
                      style={styles.authorCardImage}
                      resizeMode="cover"
                    />
                  )}
                  <View style={styles.authorCardInfo}>
                    <ThemedText style={[styles.authorCardName, { color: colors.text }]}>
                      {authors[0].name}
                    </ThemedText>
                    <TouchableOpacity style={[styles.seeAuthorButton, { backgroundColor: colors.primary }]}>
                      <ThemedText style={styles.seeAuthorText}>{t('book.seeAuthor')}</ThemedText>
                    </TouchableOpacity>
                  </View>
                </View>
                <ThemedText style={[styles.authorCardDesc, { color: colors.textSecondary }]}>
                  {isAuthorDescExpanded 
                    ? authors[0].description 
                    : authors[0].description.length > 120 
                      ? `${authors[0].description.substring(0, 120)}...` 
                      : authors[0].description}
                </ThemedText>
                {authors[0].description.length > 120 && (
                  <TouchableOpacity 
                    onPress={() => setIsAuthorDescExpanded(!isAuthorDescExpanded)}
                    style={styles.readMoreButton}
                  >
                    <ThemedText style={[styles.readMoreText, { color: colors.primary }]}>
                      {isAuthorDescExpanded ? t('book.seeLess') : t('book.seeMore')} →
                    </ThemedText>
                  </TouchableOpacity>
                )}
                
              </View>
            </View>
          )}

          {/* Carousels: More like this (by category) and Other books by author - placed beneath the About the Authors section */}
          {similarBooks && similarBooks.books && similarBooks.books.length > 0 && (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                {t('book.moreLikeThis')}
              </ThemedText>
              <View ref={moreLikeThisRef}>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.horizontalScrollContent}
                >
                  {similarBooks.books.filter(b => b.slug !== book.book.slug).map((similarBook) => {
                  const translation = similarBook.translations?.[0];
                  const coverUrl = translation?.coverUrl || similarBook.coverUrl;
                  
                  return (
                    <TouchableOpacity
                      key={similarBook.id}
                      style={styles.similarBookItem}
                      onPress={() => router.push(`/book/${similarBook.id}` as any)}
                    >
                      {coverUrl ? (
                        <Image
                          source={{ uri: coverUrl }}
                          style={styles.similarBookCover}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={[styles.similarBookCover, { backgroundColor: colors.surface }]}>
                          <Ionicons name="book-outline" size={40} color={colors.textSecondary} />
                        </View>
                      )}
                      <ThemedText 
                        style={[styles.similarBookTitle, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {translation?.title || similarBook.title}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
                </ScrollView>
              </View>
            </View>
          )}

          {authorBooks && authorBooks.length > 1 && (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                {t('book.otherBooksByAuthor')} {authors && authors[0] ? authors[0].name : ''}
              </ThemedText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.authorBooksScrollContent}
              >
                {authorBooks.filter(b => b.slug !== book.book.slug).slice(0, 8).map((authorBook) => {
                  const translation = authorBook.translations?.[0];
                  const coverUrl = translation?.coverUrl || authorBook.coverUrl;

                  return (
                    <TouchableOpacity
                      key={authorBook.id}
                      style={styles.authorBookItem}
                      onPress={() => router.push(`/book/${authorBook.id}` as any)}
                    >
                      {coverUrl ? (
                        <Image
                          source={{ uri: coverUrl }}
                          style={styles.authorBookCover}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={[styles.authorBookCover, { backgroundColor: colors.surface }]}>
                          <Ionicons name="book-outline" size={24} color={colors.textSecondary} />
                        </View>
                      )}
                      <ThemedText 
                        style={[styles.authorBookTitle, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {translation?.title || authorBook.title}
                      </ThemedText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Button */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.readButton, { backgroundColor: colors.primary }]}
          onPress={() => {
            // Navigate to first part if available
            if (book.book.summaries && book.book.summaries.length > 0) {
              router.push(`/read/${book.bookId}` as any);
            }
          }}
        >
          <Ionicons name="book-outline" size={20} color="#FFFFFF" />
          <ThemedText style={styles.readButtonText}>
            {t('book.startReading')}
          </ThemedText>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bookmarkButton: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  coverContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  coverWrapper: {
    width: COVER_WIDTH,
    height: COVER_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  cover: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPlaceholderText: {
    fontSize: 72,
    fontWeight: '700',
    opacity: 0.3,
  },
  content: {
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 32,
  },
  author: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  authorName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  authorInfoContainer: {
    flexDirection: 'row',
    gap: 16,
  },
  authorImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  authorTextContainer: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  tabContainer: {
    marginBottom: 20,
    marginHorizontal: -20,
  },
  tabContent: {
    paddingHorizontal: 20,
    gap: 24,
  },
  tab: {
    paddingVertical: 12,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '500',
  },
  keyPartItem: {
    marginBottom: 16,
  },
  keyPartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  keyPartNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  keyPartTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  durationBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '600',
  },
  genreContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  genreChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  genreText: {
    fontSize: 14,
    fontWeight: '500',
  },
  authorCard: {
    padding: 16,
    borderRadius: 12,
  },
  authorCardHeader: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  authorCardImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  authorCardInfo: {
    flex: 1,
    gap: 8,
  },
  authorCardName: {
    fontSize: 16,
    fontWeight: '600',
  },
  seeAuthorButton: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  seeAuthorText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  authorCardDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
  },
  readMoreButton: {
    marginTop: 8,
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  readButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  readButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  horizontalScrollContent: {
    gap: 16,
    paddingRight: 20,
  },
  similarBookItem: {
    width: 120,
  },
  similarBookCover: {
    width: 120,
    height: 180,
    borderRadius: 8,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  similarBookTitle: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  authorBooksSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  authorBooksSectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  authorBooksScrollContent: {
    gap: 12,
  },
  authorBookItem: {
    width: 90,
  },
  authorBookCover: {
    width: 90,
    height: 135,
    borderRadius: 6,
    marginBottom: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  authorBookTitle: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
});

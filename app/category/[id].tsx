import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useBooksByCategoryIds, useCategoryById } from '@/hooks/use-api';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Image,
    StatusBar,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';

const { width } = Dimensions.get('window');
const BOOK_CARD_WIDTH = (width - 60) / 2; // 2 columns with padding
const BOOK_CARD_HEIGHT = BOOK_CARD_WIDTH * 1.6;

export default function CategoryBooksScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t, language } = useI18n();
  const [page, setPage] = React.useState(1);
  const [allBooks, setAllBooks] = React.useState<any[]>([]);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const { data: category, isLoading: categoryLoading, error: categoryError } = useCategoryById(
    id || '',
    language
  );

  const { data: booksData, isLoading: booksLoading, error: booksError } = useBooksByCategoryIds(
    id ? [id] : [],
    language,
    page,
    {
      enabled: !!id,
    }
  );

  // Accumulate books when new data arrives
  React.useEffect(() => {
    if (booksData?.books) {
      if (page === 1) {
        // First page - replace all books
        setAllBooks(booksData.books);
      } else {
        // Subsequent pages - append new books
        setAllBooks(prev => {
          const newBooks = booksData.books.filter(
            newBook => !prev.some(existingBook => existingBook.id === newBook.id)
          );
          return [...prev, ...newBooks];
        });
      }
      setIsLoadingMore(false);
    }
  }, [booksData, page]);

  const isLoading = categoryLoading || (booksLoading && page === 1);
  const error = categoryError || booksError;

  const handleLoadMore = () => {
    // Check if we have more books to load and not already loading
    if (booksData && allBooks.length < booksData.total && !isLoadingMore && !booksLoading) {
      setIsLoadingMore(true);
      setPage(prev => prev + 1);
    }
  };

  if (isLoading && page === 1) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.headerAbsolute}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (error || !category) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.headerAbsolute}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <ThemedText style={{ color: colors.error }}>{t('category.failedToLoad')}</ThemedText>
        </View>
      </View>
    );
  }

  const renderHeader = () => (
    <View>
      {/* Category Hero Section - Full resolution image */}
      <View style={styles.heroSection}>
        {category.category.categoryImage && (
          <Image
            source={{ uri: category.category.categoryImage }}
            style={styles.categoryImage}
            resizeMode="cover"
          />
        )}
        {/* Category Title - No overlay */}
        <View style={styles.categoryTitleContainer}>
          <ThemedText type="title" style={styles.categoryName}>
            {category.name}
          </ThemedText>
        </View>
        {/* Category Description - Overlapping the image */}
        {category.description && (
          <View style={styles.descriptionOverlay}>
            <ThemedText style={styles.description}>
              {category.description}
            </ThemedText>
          </View>
        )}
      </View>

      {/* Books Header */}
      <View style={styles.booksHeader}>
        <ThemedText type="subtitle" style={[styles.booksTitle, { color: colors.text }]}>
          {t('category.books')}
        </ThemedText>
        {booksData && (
          <ThemedText style={[styles.booksCount, { color: colors.textSecondary }]}>
            {t('category.booksCount', { count: booksData.total })}
          </ThemedText>
        )}
      </View>
    </View>
  );

  const renderBookItem = ({ item }: { item: any }) => {
    const translation = item.translations?.[0];
    const coverUrl = translation?.coverUrl || item.coverUrl;
    const title = translation?.title || item.title;

    return (
      <TouchableOpacity
        style={styles.bookCard}
        onPress={() => router.push(`/book/${item.id}` as any)}
      >
        {coverUrl ? (
          <Image
            source={{ uri: coverUrl }}
            style={[styles.bookCover, { backgroundColor: colors.surface }]}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.bookCover, styles.bookCoverPlaceholder, { backgroundColor: colors.surface }]}>
            <Ionicons name="book-outline" size={40} color={colors.textSecondary} />
          </View>
        )}
        <View style={styles.bookInfo}>
          <ThemedText
            style={[styles.bookTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {title}
          </ThemedText>
          {item.authors && item.authors.length > 0 && (
            <ThemedText
              style={[styles.bookAuthor, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {item.authors[0].name}
            </ThemedText>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="book-outline" size={64} color={colors.textSecondary} />
      <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
        {t('errors.notFound')}
      </ThemedText>
    </View>
  );

  const renderFooter = () => {
    if (!isLoadingMore && !booksLoading) return null;
    
    // Only show loader if we're loading more pages (not the first page)
    if (page > 1 || isLoadingMore) {
      return (
        <View style={styles.footerLoader}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      );
    }
    
    return null;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      
      {/* Back Button - Overlapping the image */}
      <View style={styles.headerAbsolute}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Books Grid */}
      <FlatList
        data={allBooks}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.3}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerAbsolute: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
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
  heroSection: {
    width: '100%',
    height: 400,
    position: 'relative',
    marginBottom: 20,
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  categoryTitleContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },
  categoryName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  descriptionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#FFFFFF',
  },
  booksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  booksTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  booksCount: {
    fontSize: 14,
  },
  listContent: {
    paddingBottom: 20,
  },
  row: {
    paddingHorizontal: 20,
    gap: 16,
    marginBottom: 16,
  },
  bookCard: {
    width: BOOK_CARD_WIDTH,
    marginBottom: 4,
  },
  bookCover: {
    width: '100%',
    height: BOOK_CARD_HEIGHT,
    borderRadius: 12,
    marginBottom: 8,
  },
  bookCoverPlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookInfo: {
    gap: 4,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  bookAuthor: {
    fontSize: 12,
    lineHeight: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useBookCollection } from '@/hooks/use-api';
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

export default function CollectionBooksScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t, language } = useI18n();

  const { data: collectionData, isLoading, error } = useBookCollection(
    id || '',
    language
  );

  if (isLoading) {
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

  if (error || !collectionData) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.headerAbsolute}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <ThemedText style={{ color: colors.error }}>{t('collection.failedToLoad')}</ThemedText>
        </View>
      </View>
    );
  }

  const { collection, books } = collectionData;

  const renderHeader = () => (
    <View>
      {/* Collection Hero Section - Full resolution image */}
      <View style={styles.heroSection}>
        {collection.bookCollection.imageUrl && (
          <Image
            source={{ uri: collection.bookCollection.imageUrl }}
            style={styles.collectionImage}
            resizeMode="cover"
          />
        )}
        {/* Collection Title - No overlay */}
        <View style={styles.collectionTitleContainer}>
          <ThemedText type="title" style={styles.collectionName}>
            {collection.title}
          </ThemedText>
        </View>
        {/* Collection Description - Overlapping the image */}
        {collection.description && (
          <View style={styles.descriptionOverlay}>
            <ThemedText style={styles.description}>
              {collection.description}
            </ThemedText>
          </View>
        )}
      </View>

      {/* Books Header */}
      <View style={styles.booksHeader}>
        <ThemedText type="subtitle" style={[styles.booksTitle, { color: colors.text }]}>
          {t('collection.books')}
        </ThemedText>
        <ThemedText style={[styles.booksCount, { color: colors.textSecondary }]}>
          {t('collection.booksCount', { count: books.length })}
        </ThemedText>
      </View>
    </View>
  );

  const renderBookItem = ({ item }: { item: any }) => {
    const translation = item.translations?.[0];
    const coverUrl = translation?.coverUrl || item.coverUrl;
    const title = translation?.title || item.title;
    const bookId = item.bookId || item.id;

    return (
      <TouchableOpacity
        style={styles.bookCard}
        onPress={() => router.push(`/book/${bookId}` as any)}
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
          {item.book?.authors && item.book.authors.length > 0 && (
            <ThemedText
              style={[styles.bookAuthor, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {item.book.authors[0].name}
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
        data={books}
        renderItem={renderBookItem}
        keyExtractor={(item) => item.bookId}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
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
  collectionImage: {
    width: '100%',
    height: '100%',
  },
  collectionTitleContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
  },
  collectionName: {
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
});

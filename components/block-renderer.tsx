import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import {
  useAuthorsByIds,
  useBookCollection,
  useBookCollectionsByIds,
  useCategoriesByIds
} from '@/hooks/use-api';
import { Block } from '@/utils/api';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { BookCarousel } from './book-carousel';
import { CategoryCarousel } from './category-carousel';
import { CategoryGrid } from './category-grid';
import { CategorySmallCarousel } from './category-small-carousel';
import { CollectionCarousel } from './collection-carousel';
import { ThemedText } from './themed-text';

interface BlockRendererProps {
  block: Block;
  language?: string;
}

export function BlockRenderer({ block, language = 'en' }: BlockRendererProps) {
  const { colors } = useTheme();
  const { t } = useI18n();
  
  // Handle singleBookCollection
  const singleCollectionId = block.data.singleBookCollectionId;
  
  // Handle multiBookCollection
  const multiCollectionIds = block.data.multiBookCollectionIds || [];
  
  // Handle multiCategory
  const multiCategoryIds = block.data.multiCategoryIds || [];

  // Fetch single book collection
  const { data: singleCollectionData, isLoading: singleLoading, error: singleError } = useBookCollection(
    singleCollectionId || '',
    language,
    {
      enabled: !!singleCollectionId && block.type === 'singleBookCollection',
    }
  );

  // Fetch multiple book collections
  const { data: multiCollections, isLoading: collectionsLoading, error: collectionsError } = useBookCollectionsByIds(
    multiCollectionIds,
    language,
    {
      enabled: multiCollectionIds.length > 0 && block.type === 'multiBookCollection',
    }
  );

  // Fetch multiple categories
  const { data: categories, isLoading: categoriesLoading, error: categoriesError } = useCategoriesByIds(
    multiCategoryIds,
    language,
    {
      enabled: multiCategoryIds.length > 0 && block.type === 'multiCategory',
    }
  );

  // Extract all unique author IDs from books (for single collection)
  const authorIds = useMemo(() => {
    if (!singleCollectionData?.books) return [];
    const ids = new Set<string>();
    singleCollectionData.books.forEach((book) => {
      book.book.authors.forEach((author) => {
        ids.add(author.id);
      });
    });
    return Array.from(ids);
  }, [singleCollectionData?.books]);

  // Fetch author details
  const { data: authors } = useAuthorsByIds(authorIds, language, {
    enabled: authorIds.length > 0,
  });

  // Create a map of author ID to author details for quick lookup
  const authorMap = useMemo(() => {
    if (!authors) return new Map();
    return new Map(authors.map((author) => [author.authorId, author]));
  }, [authors]);

  const localizedTitle = block.metadata.titles[language as keyof typeof block.metadata.titles];
  const isLoading = singleLoading || collectionsLoading || categoriesLoading;
  const error = singleError || collectionsError || categoriesError;

  // Loading state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText type="subtitle">
            {localizedTitle?.title || 'Loading...'}
          </ThemedText>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <ThemedText type="subtitle">
            {localizedTitle?.title || 'Error'}
          </ThemedText>
        </View>
        <View style={styles.errorContainer}>
          <ThemedText style={{ color: colors.error }}>
            Failed to load content
          </ThemedText>
        </View>
      </View>
    );
  }

  const handleBookPress = (book: any) => {
    router.push({
      pathname: '/book/[id]',
      params: { id: book.bookId }
    });
  };

  const handleCollectionPress = (collection: any) => {
    router.push(`/collection/${collection.id}` as any);
  };

  const handleCategoryPress = (category: any) => {
    router.push(`/category/${category.id}` as any);
  };

  // Render singleBookCollection
  if (block.type === 'singleBookCollection' && singleCollectionData?.books) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <ThemedText type="subtitle" style={styles.title}>
              {localizedTitle?.title || 'Collection'}
            </ThemedText>
            {localizedTitle?.subTitle && (
              <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                {localizedTitle.subTitle}
              </ThemedText>
            )}
          </View>
        </View>
        <BookCarousel 
          books={singleCollectionData.books} 
          authors={authorMap}
          onBookPress={handleBookPress} 
        />
      </View>
    );
  }

  // Render multiBookCollection
  if (block.type === 'multiBookCollection' && multiCollections && multiCollections.length > 0) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <ThemedText type="subtitle" style={styles.title}>
              {localizedTitle?.title || 'Collections'}
            </ThemedText>
            {localizedTitle?.subTitle && (
              <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                {localizedTitle.subTitle}
              </ThemedText>
            )}
          </View>
        </View>
        <CollectionCarousel 
          collections={multiCollections} 
          onCollectionPress={handleCollectionPress}
        />
      </View>
    );
  }

  // Render multiCategory
  if (block.type === 'multiCategory' && categories && categories.length > 0) {
    // Handle different view types
    if (block.viewType === 'small-carousel') {
      return (
        <View style={styles.container}>
          {localizedTitle?.title && (
            <View style={styles.header}>
              <View>
                <ThemedText type="subtitle" style={styles.title}>
                  {localizedTitle.title}
                </ThemedText>
                {localizedTitle?.subTitle && (
                  <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                    {localizedTitle.subTitle}
                  </ThemedText>
                )}
              </View>
            </View>
          )}
          <CategorySmallCarousel 
            categories={categories}
            onCategoryPress={handleCategoryPress}
          />
        </View>
      );
    }

    if (block.viewType === 'grid') {
      return (
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <ThemedText type="subtitle" style={styles.title}>
                {localizedTitle?.title || 'Categories'}
              </ThemedText>
              {localizedTitle?.subTitle && (
                <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                  {localizedTitle.subTitle}
                </ThemedText>
              )}
            </View>
            <TouchableOpacity onPress={() => router.push('/categories' as any)}>
              <ThemedText style={[styles.viewAllText, { color: colors.primary }]}>
                {t('common.viewAll')}
              </ThemedText>
            </TouchableOpacity>
          </View>
          <CategoryGrid 
            categories={categories}
            onCategoryPress={handleCategoryPress}
          />
        </View>
      );
    }

    // Default carousel view
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <ThemedText type="subtitle" style={styles.title}>
              {localizedTitle?.title || 'Categories'}
            </ThemedText>
            {localizedTitle?.subTitle && (
              <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
                {localizedTitle.subTitle}
              </ThemedText>
            )}
          </View>
          <TouchableOpacity onPress={() => router.push('/categories' as any)}>
            <ThemedText style={[styles.viewAllText, { color: colors.primary }]}>
              {t('common.viewAll')}
            </ThemedText>
          </TouchableOpacity>
        </View>
        <CategoryCarousel 
          categories={categories}
          onCategoryPress={handleCategoryPress}
        />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
});

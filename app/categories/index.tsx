import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useCategories } from '@/hooks/use-api';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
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
const CARD_WIDTH = (width - 60) / 2; // 2 columns with padding

export default function CategoriesScreen() {
  const { colors } = useTheme();
  const { t, language } = useI18n();
  const [page, setPage] = React.useState(1);
  const [allCategories, setAllCategories] = React.useState<any[]>([]);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const { data: categoriesData, isLoading, error } = useCategories(page, language, 20);

  // Accumulate categories when new data arrives
  React.useEffect(() => {
    if (categoriesData?.categories) {
      if (page === 1) {
        setAllCategories(categoriesData.categories);
      } else {
        setAllCategories(prev => {
          const newCategories = categoriesData.categories.filter(
            newCat => !prev.some(existingCat => existingCat.categoryId === newCat.categoryId)
          );
          return [...prev, ...newCategories];
        });
      }
      setIsLoadingMore(false);
    }
  }, [categoriesData, page]);

  const handleLoadMore = () => {
    if (categoriesData && allCategories.length < categoriesData.total && !isLoadingMore && !isLoading) {
      setIsLoadingMore(true);
      setPage(prev => prev + 1);
    }
  };

  if (isLoading && page === 1) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="title" style={styles.headerTitle}>
            {t('category.categories')}
          </ThemedText>
          <View style={styles.backButton} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <ThemedText type="title" style={styles.headerTitle}>
            {t('category.categories')}
          </ThemedText>
          <View style={styles.backButton} />
        </View>
        <View style={styles.errorContainer}>
          <ThemedText style={{ color: colors.error }}>{t('category.failedToLoad')}</ThemedText>
        </View>
      </View>
    );
  }

  const renderCategoryItem = ({ item }: { item: any }) => {
    return (
      <TouchableOpacity
        style={styles.categoryCard}
        onPress={() => router.push(`/category/${item.categoryId}` as any)}
        activeOpacity={0.8}
      >
        {item.category.categoryImage ? (
          <>
            <Image
              source={{ uri: item.category.categoryImage }}
              style={styles.categoryImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.8)']}
              style={styles.overlay}
            >
              <ThemedText
                numberOfLines={2}
                style={styles.categoryName}
              >
                {item.name}
              </ThemedText>
            </LinearGradient>
          </>
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: colors.surface }]}>
            <ThemedText style={[styles.placeholderText, { color: colors.text }]}>
              {item.name}
            </ThemedText>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="grid-outline" size={64} color={colors.textSecondary} />
      <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
        {t('errors.notFound')}
      </ThemedText>
    </View>
  );

  const renderFooter = () => {
    if (!isLoadingMore && !isLoading) return null;
    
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
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          {t('category.categories')}
        </ThemedText>
        <View style={styles.backButton} />
      </View>

      {/* Categories Grid */}
      <FlatList
        data={allCategories}
        renderItem={renderCategoryItem}
        keyExtractor={(item) => item.categoryId}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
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
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  row: {
    gap: 16,
    marginBottom: 16,
  },
  categoryCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    borderRadius: 16,
    overflow: 'hidden',
  },
  categoryImage: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    justifyContent: 'flex-end',
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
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

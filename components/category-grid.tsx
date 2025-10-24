import { useTheme } from '@/contexts/theme-context';
import { Category } from '@/utils/api';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import { ThemedText } from './themed-text';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const CARD_MARGIN = 12;
const CARD_WIDTH = (width - (CARD_MARGIN * (COLUMN_COUNT + 1) + 40)) / COLUMN_COUNT;

interface CategoryGridProps {
  categories: Category[];
  onCategoryPress?: (category: Category) => void;
}

interface CategoryCardProps {
  category: Category;
  onPress?: (category: Category) => void;
}

function CategoryCard({ category, onPress }: CategoryCardProps) {
  const { colors } = useTheme();
  const [imageAspectRatio, setImageAspectRatio] = useState(1.3);
  
  const translation = category.translations.find(t => t.language === 'en') 
    || category.translations[0];

  useEffect(() => {
    if (category.categoryImage) {
      Image.getSize(
        category.categoryImage,
        (width, height) => {
          setImageAspectRatio(width / height);
        },
        (error) => {
          console.log('Error getting image size:', error);
          setImageAspectRatio(1.3); // fallback
        }
      );
    }
  }, [category.categoryImage]);

  return (
    <TouchableOpacity
      style={[styles.categoryCard, { aspectRatio: imageAspectRatio }]}
      onPress={() => onPress?.(category)}
      activeOpacity={0.8}
    >
      {category.categoryImage ? (
        <>
          <Image
            source={{ uri: category.categoryImage }}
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
              {translation?.name || category.name}
            </ThemedText>
          </LinearGradient>
        </>
      ) : (
        <View style={[styles.placeholderImage, { backgroundColor: colors.card }]}>
          <ThemedText style={styles.placeholderText}>
            {translation?.name || category.name}
          </ThemedText>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function CategoryGrid({ categories, onCategoryPress }: CategoryGridProps) {
  const renderCategory = ({ item: category }: { item: Category }) => {
    return <CategoryCard category={category} onPress={onCategoryPress} />;
  };

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        renderItem={renderCategory}
        keyExtractor={(item) => item.id}
        numColumns={COLUMN_COUNT}
        scrollEnabled={false}
        contentContainerStyle={styles.gridContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  gridContent: {
    gap: CARD_MARGIN,
  },
  categoryCard: {
    width: CARD_WIDTH,
    marginHorizontal: CARD_MARGIN / 2,
    marginBottom: CARD_MARGIN,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.20,
    shadowRadius: 2.5,
  },
  categoryImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '60%',
    justifyContent: 'flex-end',
    padding: 14,
  },
  categoryName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'left',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

import { useTheme } from '@/contexts/theme-context';
import { Category } from '@/utils/api';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';
import { ThemedText } from './themed-text';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const CARD_MARGIN = 12;
const CARD_WIDTH = (width - (CARD_MARGIN * 3 + 40)) / COLUMN_COUNT;

interface CategoryCarouselProps {
  categories: Category[];
  onCategoryPress?: (category: Category) => void;
}

export function CategoryCarousel({ categories, onCategoryPress }: CategoryCarouselProps) {
  const { colors } = useTheme();

  const renderCategory = ({ item: category }: { item: Category }) => {
    const translation = category.translations.find(t => t.language === 'en') 
      || category.translations[0];

    const [imageAspectRatio, setImageAspectRatio] = useState(1);

    // Get image dimensions to calculate aspect ratio
    if (category.categoryImage) {
      Image.getSize(category.categoryImage, (width, height) => {
        setImageAspectRatio(width / height);
      });
    }

    return (
      <TouchableOpacity
        style={styles.categoryCard}
        onPress={() => onCategoryPress?.(category)}
        activeOpacity={0.8}
      >
        <View style={[styles.categoryContainer, { backgroundColor: colors.surface, aspectRatio: imageAspectRatio }]}>
          {category.categoryImage ? (
            <Image
              source={{ uri: category.categoryImage }}
              style={styles.categoryImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.placeholderImage, { backgroundColor: colors.card }]}>
              <ThemedText style={styles.placeholderText}>
                {category.name}
              </ThemedText>
            </View>
          )}
          {/* Overlay */}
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
        </View>
      </TouchableOpacity>
    );
  };

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.gridContainer}>
        {categories.map((category) => (
          <View key={category.id}>
            {renderCategory({ item: category })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_MARGIN,
  },
  categoryCard: {
    width: CARD_WIDTH,
  },
  categoryContainer: {
    width: CARD_WIDTH,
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
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
    padding: 14,
  },
  categoryName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

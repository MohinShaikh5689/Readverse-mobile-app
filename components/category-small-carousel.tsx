import { useTheme } from '@/contexts/theme-context';
import { Category } from '@/utils/api';
import React from 'react';
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { SvgUri } from 'react-native-svg';
import { ThemedText } from './themed-text';

const { width } = Dimensions.get('window');

interface CategorySmallCarouselProps {
  categories: Category[];
  onCategoryPress?: (category: Category) => void;
}

export function CategorySmallCarousel({ categories, onCategoryPress }: CategorySmallCarouselProps) {
  const { colors } = useTheme();

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      style={styles.container}
    >
      <View style={styles.chipsWrapper}>
        {categories.map((category) => {
          const translation = category.translations.find(t => t.language === 'en') 
            || category.translations[0];

          return (
            <TouchableOpacity
              key={category.id}
              style={[styles.categoryChip, { backgroundColor: colors.card }]}
              onPress={() => onCategoryPress?.(category)}
              activeOpacity={0.7}
            >
              {category.categorySVG && (
                <View style={styles.iconContainer}>
                  <SvgUri 
                    uri={category.categorySVG} 
                    width={24} 
                    height={24}
                  />
                </View>
              )}
              <ThemedText
                numberOfLines={1}
                style={styles.categoryName}
              >
                {translation?.name || category.name}
              </ThemedText>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 8,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    maxHeight: 100, // Limit to 2 rows
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
  },
  iconContainer: {
    marginRight: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
  },
});

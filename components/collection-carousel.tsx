import { useTheme } from '@/contexts/theme-context';
import { BookCollectionSummary } from '@/utils/api';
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
const CARD_WIDTH = width - 40; // Full width with padding

interface CollectionCarouselProps {
  collections: BookCollectionSummary[];
  onCollectionPress?: (collection: BookCollectionSummary) => void;
}

export function CollectionCarousel({ collections, onCollectionPress }: CollectionCarouselProps) {
  const { colors } = useTheme();

  const renderCollection = ({ item: collection }: { item: BookCollectionSummary }) => {
    const translation = collection.translatedBookCollection.find(t => t.language === 'en') 
      || collection.translatedBookCollection[0];

    const [imageAspectRatio, setImageAspectRatio] = useState(1);

    // Get image dimensions to calculate aspect ratio
    if (collection.imageUrl) {
      Image.getSize(collection.imageUrl, (width, height) => {
        setImageAspectRatio(width / height);
      });
    }

    return (
      <TouchableOpacity
        onPress={() => onCollectionPress?.(collection)}
        activeOpacity={0.9}
        style={styles.collectionCard}
      >
        {collection.imageUrl ? (
          <View style={[styles.imageContainer, { aspectRatio: imageAspectRatio }]}>
            <Image
              source={{ uri: collection.imageUrl }}
              style={styles.collectionImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.75)']}
              style={styles.imageOverlay}
            >
              <ThemedText
                numberOfLines={2}
                style={styles.collectionTitle}
              >
                {translation?.title || collection.title}
              </ThemedText>
            </LinearGradient>
          </View>
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: colors.surface }]}>
            <ThemedText style={styles.placeholderText}>
              {translation?.title || collection.title}
            </ThemedText>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (!collections || collections.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      {collections.map((collection) => (
        <React.Fragment key={collection.id}>
          {renderCollection({ item: collection })}
        </React.Fragment>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    gap: 16,
  },
  collectionCard: {
    width: '100%',
  },
  imageContainer: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  collectionImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    justifyContent: 'flex-end',
    padding: 16,
  },
  collectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  placeholderImage: {
    width: '100%',
    aspectRatio: 1.5,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
});

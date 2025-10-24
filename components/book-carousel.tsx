import { useTheme } from '@/contexts/theme-context';
import { AuthorDetails, Book } from '@/utils/api';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from './themed-text';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.4;
const CARD_HEIGHT = CARD_WIDTH * 1.5;
const CARD_MARGIN = 12;

interface BookCarouselProps {
  books: Book[];
  authors?: Map<string, AuthorDetails>;
  onBookPress?: (book: Book) => void;
}

export function BookCarousel({ books, authors, onBookPress }: BookCarouselProps) {
  const { colors } = useTheme();

  const getAuthorName = (book: Book): string => {
    if (!authors || book.book.authors.length === 0) {
      return '';
    }
    
    const firstAuthorId = book.book.authors[0].id;
    const author = authors.get(firstAuthorId);
    
    if (author) {
      if (book.book.authors.length > 1) {
        return `${author.name} +${book.book.authors.length - 1}`;
      }
      return author.name;
    }
    
    return `${book.book.authors.length} author${book.book.authors.length > 1 ? 's' : ''}`;
  };

  const renderBook = ({ item: book }: { item: Book }) => {
    const authorName = getAuthorName(book);
    
    return (
      <TouchableOpacity
        style={styles.bookCard}
        onPress={() => onBookPress?.(book)}
        activeOpacity={0.8}
      >
        <View style={[styles.bookCover, { backgroundColor: colors.surface }]}>
          {book.coverUrl ? (
            <Image
              source={{ uri: book.coverUrl }}
              style={styles.coverImage}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.placeholderCover, { backgroundColor: colors.card }]}>
              <Ionicons name="book" size={48} color={colors.textSecondary} />
            </View>
          )}
        </View>
        <View style={styles.bookInfo}>
          <ThemedText
            numberOfLines={2}
            style={styles.bookTitle}
          >
            {book.title}
          </ThemedText>
          {authorName && (
            <ThemedText
              numberOfLines={1}
              style={[styles.bookAuthor, { color: colors.textSecondary }]}
            >
              {authorName}
            </ThemedText>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (!books || books.length === 0) {
    return null;
  }

  return (
    <FlatList
      data={books}
      renderItem={renderBook}
      keyExtractor={(item) => item.bookId}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      snapToInterval={CARD_WIDTH + CARD_MARGIN * 2}
      decelerationRate="fast"
      bounces={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  bookCard: {
    width: CARD_WIDTH,
    marginHorizontal: CARD_MARGIN,
  },
  bookCover: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholderCover: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookInfo: {
    marginTop: 12,
    paddingHorizontal: 4,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    lineHeight: 18,
  },
  bookAuthor: {
    fontSize: 12,
  },
});

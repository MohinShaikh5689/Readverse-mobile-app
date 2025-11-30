import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/contexts/theme-context";
import { useReaderContext } from "@/hooks/manga.hook";
import { useMangaChapters, useMangaDetails } from "@/hooks/use-api";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Dimensions, Image, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from "react-native";

const { width } = Dimensions.get('window');
const COVER_WIDTH = width * 0.5;
const COVER_HEIGHT = COVER_WIDTH * 1.5;

export default function MangaDetailsPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const decodedId = id ? decodeURIComponent(id) : "";
  const [isDescriptionExpanded, setIsDescriptionExpanded] = React.useState(false);

  const descriptionRef = React.useRef<View>(null);
  const chaptersRef = React.useRef<View>(null);
  const genreRef = React.useRef<View>(null);
  const scrollViewRef = React.useRef<ScrollView>(null);

  // Get reader context to maintain global state
  const { setMangaId, setMangaDetails, setChapterList, setLastReadChapterUrl } = useReaderContext();

  console.log("Decoded ID:", decodedId);

  const { data: mangaData, isLoading: mangaLoading, isError: mangaError } = useMangaDetails(decodedId);
  const { data: chaptersData, isLoading: chaptersLoading, isError: chaptersError } = useMangaChapters(decodedId);
  console.log(mangaData);
  console.log(chaptersData);

  // Update global state when data is loaded
  React.useEffect(() => {
    if (mangaData && decodedId) {
      setMangaId(decodedId);
      setMangaDetails(mangaData);
    }
  }, [mangaData, decodedId, setMangaId, setMangaDetails]);

  React.useEffect(() => {
    if (chaptersData?.chapters) {
      setChapterList(chaptersData.chapters);
    }
  }, [chaptersData, setChapterList]);


  const handleBackPress = () => {
    router.back();
  };

  const handleChapterPress = (chapterUrl: string) => {
    // Save the last read chapter URL in context
    setLastReadChapterUrl(chapterUrl);
    router.push({
      pathname: '/manga/read/[id]',
      params: { id: encodeURIComponent(chapterUrl) },
    });
  };

  if (mangaLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (mangaError || !mangaData) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <ThemedText style={[styles.errorText, { color: colors.error }]}>
            Failed to load manga details
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  const chapters = chaptersData?.chapters || [];
  const mangaTitle = mangaData.title || "Unknown Manga";

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView ref={scrollViewRef} showsVerticalScrollIndicator={false}>
        {/* Cover Image */}
        <View style={styles.coverContainer}>
          <View style={[styles.coverWrapper, { backgroundColor: colors.surface }]}>
            {mangaData.coverImage ? (
              <Image
                source={{ uri: mangaData.coverImage }}
                style={styles.cover}
                resizeMode="cover"
              />
            ) : (
              <View style={[styles.coverPlaceholder, { backgroundColor: colors.surface }]}>
                <Ionicons name="book-outline" size={48} color={colors.textSecondary} />
              </View>
            )}
          </View>
        </View>

        {/* Manga Info */}
        <View style={styles.content}>
          <ThemedText type="title" style={styles.title}>
            {mangaTitle}
          </ThemedText>

          {/* Authors */}
          {mangaData.authors && mangaData.authors.length > 0 && (
            <ThemedText style={[styles.author, { color: colors.primary }]}>
              {mangaData.authors.join(', ')}
            </ThemedText>
          )}

          {/* Meta Info */}
          <View style={styles.metaRow}>
            {mangaData.rating && (
              <View style={[styles.metaChip, { backgroundColor: colors.surface }]}>
                <Ionicons name="star" size={16} color="#FFD700" />
                <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
                  {mangaData.rating.score} / 10
                </ThemedText>
              </View>
            )}
            {chapters.length > 0 && (
              <View style={[styles.metaChip, { backgroundColor: colors.surface }]}>
                <Ionicons name="list-outline" size={16} color={colors.textSecondary} />
                <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
                  {chapters.length} Chapters
                </ThemedText>
              </View>
            )}
          </View>

          {/* Description Section */}
          {mangaData.description && (
            <View ref={descriptionRef} style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Description
              </ThemedText>
              <ThemedText style={[styles.description, { color: colors.textSecondary }]}>
                {isDescriptionExpanded
                  ? mangaData.description
                  : mangaData.description.length > 180
                  ? `${mangaData.description.substring(0, 180)}...`
                  : mangaData.description}
              </ThemedText>
              {mangaData.description.length > 180 && (
                <TouchableOpacity
                  onPress={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
                  style={styles.readMoreButton}
                >
                  <ThemedText style={[styles.readMoreText, { color: colors.primary }]}>
                    {isDescriptionExpanded ? 'See Less' : 'See More'} →
                  </ThemedText>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Genre Section */}
          {mangaData.genres && mangaData.genres.length > 0 && (
            <View ref={genreRef} style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Genre
              </ThemedText>
              <View style={styles.genreContainer}>
                {mangaData.genres.map((genre, index) => (
                  <View key={index} style={[styles.genreChip, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Ionicons name="book-outline" size={16} color={colors.text} />
                    <ThemedText style={[styles.genreText, { color: colors.text }]}>
                      {genre}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Chapters Section */}
          <View ref={chaptersRef} style={styles.section}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Chapters {chapters.length > 0 ? `(${chapters.length})` : ''}
            </ThemedText>

            {chaptersLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : chaptersError ? (
              <ThemedText style={[styles.errorText, { color: colors.error }]}>
                Failed to load chapters
              </ThemedText>
            ) : chapters.length > 0 ? (
              <ScrollView
                style={styles.chaptersScrollContainer}
                nestedScrollEnabled={true}
              >
                <View style={styles.chaptersList}>
                  {chapters.map((chapter, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[styles.chapterItem, { backgroundColor: colors.surface }]}
                      onPress={() => handleChapterPress(chapter.url)}
                    >
                      <View style={styles.chapterInfo}>
                        <ThemedText style={[styles.chapterTitle, { color: colors.text }]} numberOfLines={2}>
                          {chapter.title}
                        </ThemedText>
                        {chapter.number !== null && (
                          <ThemedText style={[styles.chapterNumber, { color: colors.textSecondary }]}>
                            Chapter {chapter.number}
                          </ThemedText>
                        )}
                      </View>
                      <Ionicons name="chevron-forward" size={20} color={colors.primary} />
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            ) : (
              <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
                No chapters available
              </ThemedText>
            )}
          </View>

          {/* Publication Info */}
          {mangaData.publication && (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Publication Info
              </ThemedText>
              <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
                {mangaData.publication.status && (
                  <View style={styles.infoRow}>
                    <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                      Status:
                    </ThemedText>
                    <ThemedText style={[styles.infoValue, { color: colors.text }]}>
                      {mangaData.publication.status}
                    </ThemedText>
                  </View>
                )}
                {mangaData.publication.years && (
                  <View style={styles.infoRow}>
                    <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                      Years:
                    </ThemedText>
                    <ThemedText style={[styles.infoValue, { color: colors.text }]}>
                      {mangaData.publication.years}
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Additional Details */}
          {(mangaData.readingDirection || mangaData.publishers) && (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Details
              </ThemedText>
              <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
                {mangaData.readingDirection && (
                  <View style={styles.infoRow}>
                    <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                      Reading Direction:
                    </ThemedText>
                    <ThemedText style={[styles.infoValue, { color: colors.text }]}>
                      {mangaData.readingDirection}
                    </ThemedText>
                  </View>
                )}
                {mangaData.publishers && mangaData.publishers.length > 0 && (
                  <View style={styles.infoRow}>
                    <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                      Publishers:
                    </ThemedText>
                    <ThemedText style={[styles.infoValue, { color: colors.text }]}>
                      {mangaData.publishers.join(', ')}
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>
    </SafeAreaView>
  );
}

import React from 'react';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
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
    gap: 16,
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  chaptersList: {
    gap: 12,
  },
  chaptersScrollContainer: {
    maxHeight: 400,
    borderRadius: 8,
  },
  chapterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  chapterInfo: {
    flex: 1,
    marginRight: 12,
  },
  chapterTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  chapterNumber: {
    fontSize: 12,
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
  genreContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
  infoCard: {
    padding: 16,
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 13,
    flex: 1,
    textAlign: 'right',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
  bottomSpacing: {
    height: 40,
  },
});
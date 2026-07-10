import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/contexts/theme-context";
import { useReaderContext } from "@/hooks/manga.hook";
import { useMangaInfo } from "@/hooks/use-api";
import { MangaSource } from "@/utils/api";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, Dimensions, Image, Modal, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from "react-native";

const { width } = Dimensions.get('window');
const COVER_WIDTH = width * 0.5;
const COVER_HEIGHT = COVER_WIDTH * 1.5;
const CHAPTERS_PER_PAGE = 50;

export default function MangaDetailsPage() {
  const { id, source } = useLocalSearchParams<{ id: string; source: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const decodedId = id ? decodeURIComponent(id) : "";
  const mangaSource = (source as MangaSource) || 'mangapill';
  const [isDescriptionExpanded, setIsDescriptionExpanded] = React.useState(false);
  const [selectedChapterPage, setSelectedChapterPage] = React.useState(0);
  const [isChapterRangeOpen, setIsChapterRangeOpen] = React.useState(false);

  const descriptionRef = React.useRef<View>(null);
  const chaptersRef = React.useRef<View>(null);
  const genreRef = React.useRef<View>(null);
  const scrollViewRef = React.useRef<ScrollView>(null);

  // Get reader context to maintain global state
  const { setMangaId, setSource, setMangaDetails, setChapterList, setLastReadChapterUrl } = useReaderContext();

  const { data: mangaData, isLoading: mangaLoading, isError: mangaError } = useMangaInfo(mangaSource, decodedId);

  // Chapters are sorted oldest-first, so the last page holds the newest chapters -
  // default there so opening a long-running series doesn't land on chapter 1.
  React.useEffect(() => {
    const totalChapters = mangaData?.chapters?.length ?? 0;
    const totalPages = totalChapters > CHAPTERS_PER_PAGE ? Math.ceil(totalChapters / CHAPTERS_PER_PAGE) : 1;
    setSelectedChapterPage(totalPages - 1);
  }, [decodedId, mangaSource, mangaData?.chapters?.length]);

  // Update global state when data is loaded
  React.useEffect(() => {
    if (mangaData && decodedId) {
      setMangaId(decodedId);
      setSource(mangaSource);
      setMangaDetails(mangaData);
      setChapterList(mangaData.chapters);
    }
  }, [mangaData, decodedId, mangaSource, setMangaId, setSource, setMangaDetails, setChapterList]);


  const handleBackPress = () => {
    router.back();
  };

  const handleChapterPress = (chapterId: string) => {
    // Save the last read chapter id in context
    setLastReadChapterUrl(chapterId);
    router.push({
      pathname: '/manga/read/[id]',
      params: { id: encodeURIComponent(chapterId), source: mangaSource },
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

  const chapters = mangaData?.chapters || [];
  const mangaTitle = mangaData.title || "Unknown Manga";

  const isPaginated = chapters.length > CHAPTERS_PER_PAGE;
  const totalChapterPages = isPaginated ? Math.ceil(chapters.length / CHAPTERS_PER_PAGE) : 1;
  const chapterPageRanges = isPaginated
    ? Array.from({ length: totalChapterPages }, (_, pageIndex) => {
        const start = pageIndex * CHAPTERS_PER_PAGE;
        const end = Math.min(start + CHAPTERS_PER_PAGE, chapters.length);
        const rangeChapters = chapters.slice(start, end);
        const first = rangeChapters[0];
        const last = rangeChapters[rangeChapters.length - 1];
        const label = first?.number && last?.number
          ? `${first.number} - ${last.number}`
          : `${start + 1} - ${end}`;
        return { start, end, label };
      })
    : [];
  const activeChapterPage = Math.min(selectedChapterPage, Math.max(totalChapterPages - 1, 0));
  const visibleChapters = isPaginated
    ? chapters.slice(chapterPageRanges[activeChapterPage].start, chapterPageRanges[activeChapterPage].end)
    : chapters;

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
            {mangaData.image ? (
              <Image
                source={{ uri: mangaData.image }}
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
            {mangaData.status && (
              <View style={[styles.metaChip, { backgroundColor: colors.surface }]}>
                <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                <ThemedText style={[styles.metaText, { color: colors.textSecondary }]}>
                  {mangaData.status}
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
            <View style={styles.chaptersSectionHeader}>
              <ThemedText type="subtitle" style={[styles.sectionTitle, styles.chaptersSectionTitle]}>
                Chapters {chapters.length > 0 ? `(${chapters.length})` : ''}
              </ThemedText>
              {isPaginated && (
                <TouchableOpacity
                  style={[styles.chapterRangeTrigger, { backgroundColor: colors.surface, borderColor: colors.border }]}
                  onPress={() => setIsChapterRangeOpen(true)}
                  activeOpacity={0.7}
                >
                  <ThemedText style={[styles.chapterRangeTriggerText, { color: colors.text }]}>
                    {chapterPageRanges[activeChapterPage]?.label}
                  </ThemedText>
                  <Ionicons name="chevron-down" size={14} color={colors.textSecondary} />
                </TouchableOpacity>
              )}
            </View>

            {chapters.length > 0 ? (
              <ScrollView
                style={styles.chaptersScrollContainer}
                nestedScrollEnabled={true}
              >
                <View style={styles.chaptersList}>
                  {visibleChapters.map((chapter, index) => (
                    <TouchableOpacity
                      key={chapter.id || index}
                      style={[styles.chapterItem, { backgroundColor: colors.surface }]}
                      onPress={() => handleChapterPress(chapter.id)}
                    >
                      <View style={styles.chapterInfo}>
                        <ThemedText style={[styles.chapterTitle, { color: colors.text }]} numberOfLines={2}>
                          {chapter.title}
                        </ThemedText>
                        {chapter.date && (
                          <ThemedText style={[styles.chapterNumber, { color: colors.textSecondary }]}>
                            {chapter.date}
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

          {/* Chapter Range Picker */}
          {isPaginated && (
            <Modal
              visible={isChapterRangeOpen}
              transparent
              animationType="fade"
              onRequestClose={() => setIsChapterRangeOpen(false)}
            >
              <TouchableOpacity
                style={styles.modalOverlay}
                activeOpacity={1}
                onPress={() => setIsChapterRangeOpen(false)}
              >
                <View style={[styles.chapterRangeModal, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <ThemedText type="subtitle" style={[styles.chapterRangeModalTitle, { color: colors.text }]}>
                    Select Chapter Range
                  </ThemedText>
                  <ScrollView style={styles.chapterRangeModalList}>
                    {chapterPageRanges.map((range, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.chapterRangeOption,
                          { borderBottomColor: colors.border },
                          index === activeChapterPage && { backgroundColor: colors.surface },
                        ]}
                        onPress={() => {
                          setSelectedChapterPage(index);
                          setIsChapterRangeOpen(false);
                        }}
                      >
                        <ThemedText style={[styles.chapterRangeOptionText, { color: colors.text }]}>
                          {range.label}
                        </ThemedText>
                        {index === activeChapterPage && (
                          <Ionicons name="checkmark" size={18} color={colors.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </TouchableOpacity>
            </Modal>
          )}

          {/* Publication Info */}
          {(mangaData.type || mangaData.year) && (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Publication Info
              </ThemedText>
              <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
                {mangaData.type && (
                  <View style={styles.infoRow}>
                    <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                      Type:
                    </ThemedText>
                    <ThemedText style={[styles.infoValue, { color: colors.text }]}>
                      {mangaData.type}
                    </ThemedText>
                  </View>
                )}
                {mangaData.year && (
                  <View style={styles.infoRow}>
                    <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                      Year:
                    </ThemedText>
                    <ThemedText style={[styles.infoValue, { color: colors.text }]}>
                      {mangaData.year}
                    </ThemedText>
                  </View>
                )}
              </View>
            </View>
          )}

          {/* Additional Details */}
          {mangaData.artists && mangaData.artists.length > 0 && (
            <View style={styles.section}>
              <ThemedText type="subtitle" style={styles.sectionTitle}>
                Details
              </ThemedText>
              <View style={[styles.infoCard, { backgroundColor: colors.surface }]}>
                <View style={styles.infoRow}>
                  <ThemedText style={[styles.infoLabel, { color: colors.textSecondary }]}>
                    Artists:
                  </ThemedText>
                  <ThemedText style={[styles.infoValue, { color: colors.text }]}>
                    {mangaData.artists.join(', ')}
                  </ThemedText>
                </View>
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
  chaptersSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  chaptersSectionTitle: {
    marginBottom: 0,
    flexShrink: 1,
  },
  chapterRangeTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  chapterRangeTriggerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  chapterRangeModal: {
    width: '100%',
    maxHeight: '70%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  chapterRangeModalTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  chapterRangeModalList: {
    maxHeight: 360,
  },
  chapterRangeOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
  },
  chapterRangeOptionText: {
    fontSize: 15,
    fontWeight: '500',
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
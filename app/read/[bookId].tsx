import { MarkdownRenderer } from '@/components/markdown-renderer';
import { ThemedText } from '@/components/themed-text';
import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { useBookSummaries } from '@/hooks/use-api';
import { useBookProgressManager } from '@/hooks/use-progress';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Audio } from 'expo-av';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

export default function ReadingScreen() {
  const { bookId, part } = useLocalSearchParams<{ bookId: string; part?: string }>();
  const { colors } = useTheme();
  const { language } = useI18n();
  const [currentPartIndex, setCurrentPartIndex] = useState(0);
  const [fontSize, setFontSize] = useState(16);
  const [lineHeight, setLineHeight] = useState(1.8);
  const [showSettings, setShowSettings] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioPosition, setAudioPosition] = useState(0);
  const scrollViewRef = React.useRef<ScrollView>(null);
  console.log('bookId:', bookId, 'part:', part);

  const { data: summaries, isLoading, error } = useBookSummaries(bookId || '', language);
  
  // Progress tracking
  const { progress, updateProgress } = useBookProgressManager(bookId || '');

  console.log('Summaries:', summaries);

  // Find the current part based on URL parameter or default to first
  useEffect(() => {
    if (summaries && part) {
      // Try to find by id first (if part is an id string)
      let partIndex = summaries.findIndex(s => s.id === part);
      
      // If not found by id, try to parse as order number
      if (partIndex === -1) {
        const partOrder = parseInt(part, 10);
        if (!isNaN(partOrder)) {
          partIndex = summaries.findIndex(s => s.order === partOrder);
        }
      }
      
      if (partIndex !== -1) {
        setCurrentPartIndex(partIndex);
      }
    } else if (summaries && progress) {
      // If no part parameter, start from last read chapter
      const lastChapter = progress.lastChapter; // Use 1-based chapter number
      // Find the summary with matching order
      const partIndex = summaries.findIndex(s => s.order === lastChapter);
      if (partIndex !== -1) {
        setCurrentPartIndex(partIndex);
      } else if (lastChapter > 0 && lastChapter <= summaries.length) {
        // Fallback: use lastChapter - 1 as index if order field doesn't match
        setCurrentPartIndex(lastChapter - 1);
      }
    }
  }, [summaries, part, progress]);

  const currentSummary = useMemo(() => {
    return summaries?.[currentPartIndex];
  }, [summaries, currentPartIndex]);

  const currentTranslation = useMemo(() => {
    if (!currentSummary?.translatedSummary) return null;
    
    // translatedSummary is now an array, find the translation matching current language
    return currentSummary.translatedSummary.find(t => t.language === language) 
      || currentSummary.translatedSummary[0];
  }, [currentSummary, language]);

  // Clean up audio when component unmounts or part changes
  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  // Stop audio when changing parts
  useEffect(() => {
    if (sound) {
      sound.stopAsync();
      setIsPlaying(false);
      setAudioPosition(0);
      setAudioDuration(0);
    }
  }, [currentPartIndex]);

  const handlePlayAudio = async () => {
    try {
      const audioUrl = currentTranslation?.audioUrl;
      
      if (!audioUrl) {
        return;
      }

      // If already playing, pause it
      if (isPlaying && sound) {
        await sound.pauseAsync();
        setIsPlaying(false);
        return;
      }

      // If paused, resume
      if (sound && !isPlaying) {
        await sound.playAsync();
        setIsPlaying(true);
        return;
      }

      // Load new audio
      setIsLoadingAudio(true);
      
      // Configure audio mode
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: true,
      });

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );

      setSound(newSound);
      setIsPlaying(true);
      setIsLoadingAudio(false);
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsLoadingAudio(false);
      setIsPlaying(false);
    }
  };

  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      setAudioPosition(status.positionMillis);
      setAudioDuration(status.durationMillis || 0);
      
      if (status.didJustFinish) {
        setIsPlaying(false);
        setAudioPosition(0);
      }
    }
  };

  const handleSeekAudio = async (value: number) => {
    if (sound) {
      await sound.setPositionAsync(value);
      setAudioPosition(value);
    }
  };

  const handleSkipForward = async () => {
    if (sound && audioPosition + 10000 < audioDuration) {
      await sound.setPositionAsync(audioPosition + 10000);
    }
  };

  const handleSkipBackward = async () => {
    if (sound) {
      await sound.setPositionAsync(Math.max(0, audioPosition - 10000));
    }
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleNextPart = () => {
    if (summaries && currentPartIndex < summaries.length - 1) {
      const nextIndex = currentPartIndex + 1;
      const nextSummary = summaries[nextIndex];
      setCurrentPartIndex(nextIndex);
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      
      // Update URL with order number
      router.setParams({ part: nextSummary.order.toString() });
      
      // Update progress using order field
      const isLastChapter = nextIndex === summaries.length - 1;
      updateProgress(nextSummary.order, isLastChapter).catch(err => {
        console.error('Failed to update progress:', err);
      });
    }
  };

  const handlePreviousPart = () => {
    if (currentPartIndex > 0) {
      const prevIndex = currentPartIndex - 1;
      const prevSummary = summaries?.[prevIndex];
      setCurrentPartIndex(prevIndex);
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      
      // Update URL with order number
      if (prevSummary) {
        router.setParams({ part: prevSummary.order.toString() });
      }
      
      // Update progress using order field (and going back means not completed)
      if (prevSummary) {
        updateProgress(prevSummary.order, false).catch(err => {
          console.error('Failed to update progress:', err);
        });
      }
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !summaries || summaries.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="book-outline" size={64} color={colors.textSecondary} />
          <ThemedText style={[styles.errorText, { color: colors.textSecondary }]}>
            {error ? 'Failed to load book content' : 'No content available'}
          </ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <ThemedText style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
            Part {currentPartIndex + 1} of {summaries.length}
          </ThemedText>
        </View>
        <View style={styles.headerRight}>
          {/* Audio Player Button */}
          {currentTranslation?.audioUrl && (
            <TouchableOpacity 
              onPress={handlePlayAudio} 
              style={styles.audioButton}
              disabled={isLoadingAudio}
            >
              {isLoadingAudio ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Ionicons 
                  name={isPlaying ? "pause" : "play"} 
                  size={24} 
                  color={colors.primary} 
                />
              )}
            </TouchableOpacity>
          )}
          {/* Settings Button */}
          <TouchableOpacity 
            onPress={() => setShowSettings(!showSettings)} 
            style={styles.settingsButton}
          >
            <Ionicons name="options-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Audio Player Panel */}
      {sound && (
        <View style={[styles.audioPlayerPanel, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          {/* Audio Controls */}
          <View style={styles.audioControlsRow}>
            <TouchableOpacity onPress={handleSkipBackward} style={styles.audioControlButton}>
              <Ionicons name="play-back" size={28} color={colors.text} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              onPress={handlePlayAudio} 
              style={[styles.playPauseButton, { backgroundColor: colors.primary }]}
            >
              {isLoadingAudio ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Ionicons 
                  name={isPlaying ? "pause" : "play"} 
                  size={32} 
                  color="#FFFFFF" 
                />
              )}
            </TouchableOpacity>
            
            <TouchableOpacity onPress={handleSkipForward} style={styles.audioControlButton}>
              <Ionicons name="play-forward" size={28} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Progress Bar */}
          <View style={styles.audioProgressContainer}>
            <ThemedText style={[styles.audioTimeText, { color: colors.textSecondary }]}>
              {formatTime(audioPosition)}
            </ThemedText>
            <Slider
              style={styles.audioSlider}
              minimumValue={0}
              maximumValue={audioDuration || 1}
              value={audioPosition}
              onSlidingComplete={handleSeekAudio}
              minimumTrackTintColor={colors.primary}
              maximumTrackTintColor={colors.border}
              thumbTintColor={colors.primary}
            />
            <ThemedText style={[styles.audioTimeText, { color: colors.textSecondary }]}>
              {formatTime(audioDuration)}
            </ThemedText>
          </View>
        </View>
      )}

      {/* Reading Settings Panel */}
      {showSettings && (
        <View style={[styles.settingsPanel, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          {/* Font Size Control */}
          <View style={styles.settingRow}>
            <ThemedText style={[styles.settingLabel, { color: colors.textSecondary }]}>
              Font Size
            </ThemedText>
            <View style={styles.settingControls}>
              <TouchableOpacity
                onPress={() => setFontSize(Math.max(12, fontSize - 2))}
                style={[styles.controlButton, { backgroundColor: colors.background }]}
              >
                <Ionicons name="remove" size={20} color={colors.text} />
              </TouchableOpacity>
              <ThemedText style={[styles.settingValue, { color: colors.text }]}>
                {fontSize}px
              </ThemedText>
              <TouchableOpacity
                onPress={() => setFontSize(Math.min(24, fontSize + 2))}
                style={[styles.controlButton, { backgroundColor: colors.background }]}
              >
                <Ionicons name="add" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Line Height Control */}
          <View style={styles.settingRow}>
            <ThemedText style={[styles.settingLabel, { color: colors.textSecondary }]}>
              Line Spacing
            </ThemedText>
            <View style={styles.settingControls}>
              <TouchableOpacity
                onPress={() => setLineHeight(Math.max(1.4, lineHeight - 0.2))}
                style={[styles.controlButton, { backgroundColor: colors.background }]}
              >
                <Ionicons name="remove" size={20} color={colors.text} />
              </TouchableOpacity>
              <ThemedText style={[styles.settingValue, { color: colors.text }]}>
                {lineHeight.toFixed(1)}
              </ThemedText>
              <TouchableOpacity
                onPress={() => setLineHeight(Math.min(2.4, lineHeight + 0.2))}
                style={[styles.controlButton, { backgroundColor: colors.background }]}
              >
                <Ionicons name="add" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Quick Presets */}
          <View style={styles.presetsRow}>
            <TouchableOpacity
              onPress={() => {
                setFontSize(14);
                setLineHeight(1.6);
              }}
              style={[styles.presetButton, { backgroundColor: colors.background }]}
            >
              <ThemedText style={[styles.presetText, { color: colors.text }]}>Compact</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setFontSize(16);
                setLineHeight(1.8);
              }}
              style={[styles.presetButton, { backgroundColor: colors.background }]}
            >
              <ThemedText style={[styles.presetText, { color: colors.text }]}>Default</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setFontSize(18);
                setLineHeight(2.0);
              }}
              style={[styles.presetButton, { backgroundColor: colors.background }]}
            >
              <ThemedText style={[styles.presetText, { color: colors.text }]}>Comfortable</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Content */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Part Title */}
        <View style={styles.partHeader}>
          <View style={[styles.partBadge, { backgroundColor: colors.primary + '20' }]}>
            <ThemedText style={[styles.partBadgeText, { color: colors.primary }]}>
              Part {currentSummary?.order || currentPartIndex + 1}
            </ThemedText>
          </View>
          <ThemedText type="title" style={[styles.partTitle, { color: colors.text }]}>
            {currentTranslation?.title || currentSummary?.title}
          </ThemedText>
        </View>

        {/* Markdown Content */}
        {currentTranslation?.content && (
          <View style={styles.markdownContainer}>
            <MarkdownRenderer
              content={
                currentTranslation.content + 
                (currentTranslation.keyTakeaways && currentTranslation.keyTakeaways.length > 0 
                  ? `\n\n## Key Takeaways\n\nHere's what stayed with us.\n\n${currentTranslation.keyTakeaways.map((takeaway, index) => `${index + 1}. ${takeaway}`).join('\n\n')}`
                  : '')
              }
              style={{
                body: {
                  color: colors.text,
                },
                heading1: {
                  color: colors.text,
                  fontSize: fontSize + 12,
                  fontWeight: '700',
                  marginTop: 24,
                  marginBottom: 16,
                },
                heading2: {
                  color: colors.text,
                  fontSize: fontSize + 8,
                  fontWeight: '700',
                  marginTop: 20,
                  marginBottom: 12,
                },
                heading3: {
                  color: colors.text,
                  fontSize: fontSize + 4,
                  fontWeight: '600',
                  marginTop: 16,
                  marginBottom: 10,
                },
                paragraph: {
                  color: colors.text,
                  fontSize: fontSize,
                  lineHeight: fontSize * lineHeight,
                  marginBottom: 16,
                },
                strong: {
                  color: colors.text,
                  fontWeight: '700',
                },
                em: {
                  color: colors.text,
                  fontStyle: 'italic',
                },
                blockquote: {
                  backgroundColor: colors.surface,
                  borderLeftColor: colors.primary,
                  borderLeftWidth: 4,
                  paddingLeft: 16,
                  paddingVertical: 12,
                  marginVertical: 16,
                },
                listItem: {
                  color: colors.text,
                  fontSize: fontSize,
                  lineHeight: fontSize * lineHeight,
                  marginBottom: 8,
                },
              }}
            />
          </View>
        )}

        {/* Navigation Buttons */}
        <View style={styles.navigationContainer}>
          {currentPartIndex > 0 ? (
            <TouchableOpacity
              style={[styles.navButton, styles.prevButton, { 
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
              }]}
              onPress={handlePreviousPart}
            >
              <Ionicons name="chevron-back" size={20} color={colors.text} />
              <ThemedText style={[styles.navButtonText, { color: colors.text }]}>
                Previous
              </ThemedText>
            </TouchableOpacity>
          ) : (
            <View style={styles.navButtonSpacer} />
          )}
          
          {currentPartIndex < summaries.length - 1 ? (
            <TouchableOpacity
              style={[styles.navButton, styles.nextButton, { backgroundColor: colors.primary }]}
              onPress={handleNextPart}
            >
              <ThemedText style={[styles.navButtonText, { color: '#FFFFFF' }]}>
                Continue
              </ThemedText>
              <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.navButton, styles.finishButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                // Mark as completed when finishing the last chapter using order field
                const currentSummary = summaries[currentPartIndex];
                if (currentSummary) {
                  updateProgress(currentSummary.order, true).catch(err => {
                    console.error('Failed to mark book as completed:', err);
                  });
                }
                router.back();
              }}
            >
              <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
              <ThemedText style={[styles.navButtonText, { color: '#FFFFFF' }]}>
                Complete
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>

        {/* Reading Stats */}
        <View style={[styles.statsContainer, { backgroundColor: colors.surface }]}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={18} color={colors.textSecondary} />
            <ThemedText style={[styles.statText, { color: colors.textSecondary }]}>
              {Math.ceil((currentTranslation?.content?.length || 0) / 1500)} min read
            </ThemedText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="pie-chart-outline" size={18} color={colors.textSecondary} />
            <ThemedText style={[styles.statText, { color: colors.textSecondary }]}>
              {Math.round(((currentPartIndex + 1) / summaries.length) * 100)}% Complete
            </ThemedText>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Progress Indicator */}
      <View style={[styles.progressBar, { backgroundColor: colors.surface }]}>
        <View 
          style={[
            styles.progressFill, 
            { 
              backgroundColor: colors.primary,
              width: `${((currentPartIndex + 1) / summaries.length) * 100}%`
            }
          ]} 
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  audioButton: {
    padding: 8,
  },
  settingsButton: {
    padding: 8,
  },
  audioPlayerPanel: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  audioControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    marginBottom: 16,
  },
  audioControlButton: {
    padding: 8,
  },
  playPauseButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  audioProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  audioSlider: {
    flex: 1,
    height: 40,
  },
  audioTimeText: {
    fontSize: 12,
    fontWeight: '500',
    minWidth: 40,
  },
  settingsPanel: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  settingControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  controlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingValue: {
    fontSize: 15,
    fontWeight: '600',
    minWidth: 50,
    textAlign: 'center',
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  presetButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  presetText: {
    fontSize: 13,
    fontWeight: '600',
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
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  partHeader: {
    marginBottom: 24,
  },
  partBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 12,
  },
  partBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  partTitle: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 36,
  },
  markdownContainer: {
    marginBottom: 24,
  },
  takeawaysContainer: {
    paddingVertical: 20,
    borderRadius: 12,
    marginBottom: 32,
  },
  takeawaysHeader: {
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  takeawaysTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  takeawaysSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  takeawayItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  takeawayContent: {
    flexDirection: 'row',
    flex: 1,
    gap: 16,
    paddingRight: 16,
  },
  takeawayNumber: {
    fontSize: 16,
    fontWeight: '500',
    minWidth: 16,
  },
  takeawayNumberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  copyButton: {
    padding: 4,
  },
  takeawayBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 10,
    marginRight: 12,
  },
  takeawayText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 24,
  },
  navigationContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  navButtonSpacer: {
    flex: 1,
  },
  prevButton: {},
  nextButton: {},
  finishButton: {},
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 24,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statDivider: {
    width: 1,
    height: 20,
    backgroundColor: 'rgba(0,0,0,0.1)',
    marginHorizontal: 16,
  },
  statText: {
    fontSize: 13,
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 32,
  },
  progressBar: {
    height: 3,
    width: '100%',
  },
  progressFill: {
    height: '100%',
  },
});

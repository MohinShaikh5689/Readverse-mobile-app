import { useReaderContext } from '@/hooks/manga.hook';
import { useMangaPages } from '@/hooks/use-api';
import { MangaSource } from '@/utils/api';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

export default function ReadMangaPage() {
  const { id, source } = useLocalSearchParams<{ id: string; source: string }>();
  const decodedChapterId = id ? decodeURIComponent(id) : '';

  // Get global state from reader context
  const { chapterList, source: contextSource, setLastReadChapterUrl } = useReaderContext();
  const mangaSource = (source as MangaSource) || contextSource || 'mangapill';

  const router = useRouter();
  const { data: pages, isLoading, isError } = useMangaPages(mangaSource, decodedChapterId);

  // Find current chapter index and navigation options
  const currentChapterIndex = React.useMemo(() => {
    if (!chapterList || !decodedChapterId) return -1;
    return chapterList.findIndex(chapter => chapter.id === decodedChapterId);
  }, [chapterList, decodedChapterId]);

  // Chapters are normalized oldest-first (see normalizeChapters in hooks/use-api.ts),
  // so moving to a higher chapter number means moving to a higher array index.
  const nextChapterIndex = currentChapterIndex + 1;
  const previousChapterIndex = currentChapterIndex - 1;

  const chapterListLength = chapterList?.length ?? 0;
  const hasNextChapter = currentChapterIndex >= 0 && nextChapterIndex >= 0 && nextChapterIndex < chapterListLength;
  const hasPreviousChapter = currentChapterIndex >= 0 && previousChapterIndex >= 0 && previousChapterIndex < chapterListLength;

  const handleNextChapter = () => {
    if (hasNextChapter && chapterList) {
      const nextChapter = chapterList[nextChapterIndex];
      setLastReadChapterUrl(nextChapter.id);
      router.push({
        pathname: '/manga/read/[id]',
        params: { id: encodeURIComponent(nextChapter.id), source: mangaSource },
      });
    }
  };

  const handlePreviousChapter = () => {
    if (hasPreviousChapter && chapterList) {
      const previousChapter = chapterList[previousChapterIndex];
      setLastReadChapterUrl(previousChapter.id);
      router.push({
        pathname: '/manga/read/[id]',
        params: { id: encodeURIComponent(previousChapter.id), source: mangaSource },
      });
    }
  };

  const currentChapterTitle = React.useMemo(() => {
    if (currentChapterIndex >= 0 && chapterList) {
      return chapterList[currentChapterIndex].title;
    }
    return 'Unknown Chapter';
  }, [currentChapterIndex, chapterList]);



  // Generate HTML with all images
  const generateHTML = (pages: string[]) => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=5.0, user-scalable=yes">
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }
    
    html, body {
      background-color: #000;
      overflow-x: hidden;
      height: 100%;
      width: 100%;
      position: relative;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
    
    .page-container {
      position: relative;
      width: 100%;
      margin-bottom: 4px;
      background: #000;
      overflow: hidden;
    }
    
    .page-image {
      width: 100%;
      height: auto;
      display: block;
      image-rendering: -webkit-optimize-contrast;
      image-rendering: crisp-edges;
      user-select: none;
      -webkit-user-select: none;
      pointer-events: none;
    }
    
    .page-number {
      position: absolute;
      bottom: 16px;
      right: 16px;
      background: rgba(0, 0, 0, 0.7);
      color: white;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: bold;
      z-index: 10;
      pointer-events: none;
    }
    
    .page-image.loading {
      min-height: 100vh;
      background: #111;
    }
  </style>
</head>
<body>
  ${pages.map((url, index) => `
    <div class="page-container" id="page-${index}">
      <img 
        src="${url}" 
        alt="Page ${index + 1}"
        class="page-image loading"
        onload="this.classList.remove('loading')"
        onerror="this.style.display='none'"
        draggable="false"
      />
      <div class="page-number">${index + 1}</div>
    </div>
  `).join('')}
  
  <script>
    // Simple logging
    let loadedImages = 0;
    const images = document.querySelectorAll('.page-image');
    
    images.forEach((img, index) => {
      img.addEventListener('load', () => {
        loadedImages++;
        console.log('Loaded image ' + loadedImages + '/' + images.length);
      });
      
      img.addEventListener('error', () => {
        console.error('Failed to load image ' + (index + 1));
      });
    });
  </script>
</body>
</html>
    `;
  };

  if (isLoading) {
    return (
      <SafeAreaProvider  style={styles.container}>
        <StatusBar hidden />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#9B81E5" />
          <Text style={styles.loadingText}>Loading manga...</Text>
        </View>
      </SafeAreaProvider >
    );
  }

  if (isError || !pages) {
    return (
      <SafeAreaProvider  style={styles.container}>
        <StatusBar hidden />
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
          <Text style={styles.errorText}>Failed to load manga pages</Text>
        </View>
      </SafeAreaProvider >
    );
  }

  if (pages.length === 0) {
    return (
      <SafeAreaProvider  style={styles.container}>
        <StatusBar hidden />
        <View style={styles.centerContainer}>
          <Ionicons name="book-outline" size={64} color="#666" />
          <Text style={styles.errorText}>No pages found</Text>
        </View>
      </SafeAreaProvider >
    );
  }

  return (
    <SafeAreaProvider  style={styles.container}>
      <StatusBar hidden />
      
      {/* Top Controls */}
      <View style={styles.topControls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        
        <View style={styles.chapterInfo}>
          <Text style={styles.chapterTitle} numberOfLines={1}>
            {currentChapterTitle}
          </Text>
        </View>
      </View>

      <WebView
        key={`${mangaSource}:${decodedChapterId}`}
        source={{ html: generateHTML(pages) }}
        style={styles.webview}
        showsVerticalScrollIndicator={false}
        scrollEnabled={true}
        bounces={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scalesPageToFit={true}
        setBuiltInZoomControls={true}
        setDisplayZoomControls={false}
        allowsInlineMediaPlayback={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.webviewLoading}>
            <ActivityIndicator size="large" color="#9B81E5" />
            <Text style={styles.loadingText}>Rendering pages...</Text>
          </View>
        )}
      />

      {/* Bottom Navigation Controls */}
      {(hasPreviousChapter || hasNextChapter) && (
        <View style={styles.bottomControls}>
          <TouchableOpacity
            style={[styles.navButton, !hasPreviousChapter && styles.navButtonDisabled]}
            onPress={handlePreviousChapter}
            disabled={!hasPreviousChapter}
          >
            <Ionicons name="chevron-back" size={24} color={hasPreviousChapter ? "white" : "#666"} />
            <Text style={[styles.navButtonText, !hasPreviousChapter && styles.navButtonTextDisabled]}>
              Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, !hasNextChapter && styles.navButtonDisabled]}
            onPress={handleNextChapter}
            disabled={!hasNextChapter}
          >
            <Text style={[styles.navButtonText, !hasNextChapter && styles.navButtonTextDisabled]}>
              Next
            </Text>
            <Ionicons name="chevron-forward" size={24} color={hasNextChapter ? "white" : "#666"} />
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaProvider >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  webview: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  webviewLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    gap: 16,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 12,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 16,
    textAlign: 'center',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 10,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 8,
  },
  chapterInfo: {
    flex: 1,
    marginLeft: 12,
    alignItems: 'flex-end',
  },
  chapterTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  pageInfo: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  pageInfoText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    zIndex: 10,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(155, 129, 229, 0.2)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    gap: 8,
  },
  navButtonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  navButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  navButtonTextDisabled: {
    color: '#666',
  },
});
import { useMangaPages } from '@/hooks/use-api';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

export default function ReadMangaPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: pagesData, isLoading, isError } = useMangaPages(id);


  const pages = pagesData?.pages.map(page => page.imageUrl) || [];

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
    
    // Enable pinch zoom and prevent unwanted behaviors
    let isZooming = false;
    
    document.addEventListener('gesturestart', function(e) {
      isZooming = true;
    });
    
    document.addEventListener('gestureend', function(e) {
      isZooming = false;
    });
    
    document.addEventListener('gesturechange', function(e) {
      e.preventDefault();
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

  if (isError || !pagesData) {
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

  if (pagesData.length === 0) {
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
        
        <View style={styles.pageInfo}>
          <Text style={styles.pageInfoText}>
            {pagesData.length} pages
          </Text>
        </View>
      </View>

      <WebView
        source={{ html: generateHTML(pages) }}
        style={styles.webview}
        showsVerticalScrollIndicator={false}
        scrollEnabled={true}
        bounces={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        scalesPageToFit={true}
        pinchGestureEnabled={true}
        allowsInlineMediaPlayback={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.webviewLoading}>
            <ActivityIndicator size="large" color="#9B81E5" />
            <Text style={styles.loadingText}>Rendering pages...</Text>
          </View>
        )}
      />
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
  pageInfo: {
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
  },
  pageInfoText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
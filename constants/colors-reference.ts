/**
 * Theme Colors Reference
 * 
 * This file documents the color system used throughout the app.
 * Import { useTheme } from '@/contexts/theme-context' to access these colors.
 */

export const THEME_COLORS_REFERENCE = {
  light: {
    primary: '#007AFF',        // iOS blue - buttons, links, accents
    background: '#FFFFFF',     // Main background
    surface: '#F2F2F7',        // Cards, elevated surfaces
    card: '#FFFFFF',           // Card backgrounds
    text: '#000000',           // Primary text
    textSecondary: '#8E8E93',  // Secondary text, labels
    border: '#C6C6C8',         // Borders, dividers
    error: '#FF3B30',          // Error states
    success: '#34C759',        // Success states
    shadow: '#000000',         // Shadow color
    overlay: 'rgba(0, 0, 0, 0.4)', // Modal overlays
  },
  
  dark: {
    primary: '#0A84FF',        // Brighter blue for dark mode
    background: '#000000',     // True black background
    surface: '#1C1C1E',        // Elevated surfaces
    card: '#2C2C2E',           // Card backgrounds
    text: '#FFFFFF',           // Primary text
    textSecondary: '#8E8E93',  // Secondary text (same in both modes)
    border: '#38383A',         // Borders, dividers
    error: '#FF453A',          // Brighter error for visibility
    success: '#32D74B',        // Brighter success for visibility
    shadow: '#FFFFFF',         // Shadow color
    overlay: 'rgba(0, 0, 0, 0.7)', // Darker overlay
  },
};

/**
 * Usage Examples:
 * 
 * 1. Basic usage with theme hook:
 * ```tsx
 * import { useTheme } from '@/contexts/theme-context';
 * 
 * function MyComponent() {
 *   const { colors } = useTheme();
 *   return (
 *     <View style={{ backgroundColor: colors.background }}>
 *       <Text style={{ color: colors.text }}>Hello</Text>
 *     </View>
 *   );
 * }
 * ```
 * 
 * 2. Using themed components:
 * ```tsx
 * import { ThemedView } from '@/components/themed-view';
 * import { ThemedText } from '@/components/themed-text';
 * 
 * function SimpleComponent() {
 *   return (
 *     <ThemedView>
 *       <ThemedText>Automatically themed!</ThemedText>
 *     </ThemedView>
 *   );
 * }
 * ```
 * 
 * 3. Accessing active theme:
 * ```tsx
 * const { activeTheme, colors } = useTheme();
 * const isDark = activeTheme === 'dark';
 * ```
 * 
 * 4. Changing theme mode:
 * ```tsx
 * const { setThemeMode } = useTheme();
 * setThemeMode('dark');  // 'light' | 'dark' | 'auto'
 * ```
 */


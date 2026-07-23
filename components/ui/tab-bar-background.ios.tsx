import { BlurView } from 'expo-blur';
import { StyleSheet } from 'react-native';
import { useTheme } from '@/contexts/theme-context';

export default function TabBarBackground() {
  const { activeTheme } = useTheme();

  return (
    <BlurView
      tint={activeTheme === 'dark' ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'}
      intensity={100}
      style={StyleSheet.absoluteFill}
    />
  );
}

export function useBottomTabOverflow() {
  return 0;
}

import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/contexts/theme-context';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  const { colors, activeTheme } = useTheme();
  const backgroundColor = 
    activeTheme === 'dark' 
      ? (darkColor || colors.background)
      : (lightColor || colors.background);

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}

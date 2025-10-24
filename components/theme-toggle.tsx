import { useTheme } from '@/contexts/theme-context';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

type ThemeMode = 'light' | 'dark' | 'auto';

export function ThemeToggle() {
  const { themeMode, setThemeMode, colors } = useTheme();

  const options: { mode: ThemeMode; icon: string; label: string }[] = [
    { mode: 'light', icon: 'sunny', label: 'Light' },
    { mode: 'dark', icon: 'moon', label: 'Dark' },
    { mode: 'auto', icon: 'phone-portrait', label: 'Auto' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.mode}
          style={[
            styles.option,
            themeMode === option.mode && {
              backgroundColor: colors.primary,
            },
          ]}
          onPress={() => setThemeMode(option.mode)}
          activeOpacity={0.7}
        >
          <Ionicons
            name={option.icon as any}
            size={20}
            color={themeMode === option.mode ? '#FFFFFF' : colors.text}
          />
          <Text
            style={[
              styles.label,
              {
                color: themeMode === option.mode ? '#FFFFFF' : colors.text,
              },
            ]}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});

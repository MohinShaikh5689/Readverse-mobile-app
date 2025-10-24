import { useI18n } from '@/contexts/i18n-context';
import { useTheme } from '@/contexts/theme-context';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Modal,
    StyleSheet,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from './themed-text';

const LANGUAGES = [
  { code: 'en', name: 'EN', fullName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'HI', fullName: 'हिंदी', flag: '🇮🇳' },
  { code: 'ar', name: 'AR', fullName: 'العربية', flag: '🇸🇦' },
  { code: 'id', name: 'ID', fullName: 'Bahasa', flag: '🇮🇩' },
] as const;

export function LanguageDropdown() {
  const { language, setLanguage } = useI18n();
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const currentLanguage = LANGUAGES.find(lang => lang.code === language) || LANGUAGES[0];

  const handleLanguageSelect = async (langCode: 'en' | 'hi' | 'ar' | 'id') => {
    await setLanguage(langCode);
    setIsOpen(false);
  };

  return (
    <View style={styles.container}>
      {/* Trigger Button */}
      <TouchableOpacity
        style={styles.trigger}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.7}
      >
        <ThemedText style={styles.flag}>{currentLanguage.flag}</ThemedText>
        <ThemedText style={[styles.languageCode, { color: colors.text }]}>
          {currentLanguage.name}
        </ThemedText>
        <Ionicons 
          name={isOpen ? "chevron-up" : "chevron-down"} 
          size={14} 
          color={colors.textSecondary} 
        />
      </TouchableOpacity>

      {/* Dropdown Menu */}
      {isOpen && (
        <Modal
          visible={isOpen}
          transparent
          animationType="none"
          onRequestClose={() => setIsOpen(false)}
        >
          <TouchableOpacity
            style={styles.overlay}
            activeOpacity={1}
            onPress={() => setIsOpen(false)}
          >
            <View style={styles.dropdownWrapper}>
              <View style={[styles.dropdown, { 
                backgroundColor: colors.card,
                borderColor: colors.border,
              }]}>
                {LANGUAGES.map((lang) => (
                  <TouchableOpacity
                    key={lang.code}
                    style={[
                      styles.dropdownItem,
                      { borderBottomColor: colors.border },
                      language === lang.code && { backgroundColor: colors.surface },
                    ]}
                    onPress={() => handleLanguageSelect(lang.code)}
                    activeOpacity={0.7}
                  >
                    <ThemedText style={styles.dropdownFlag}>{lang.flag}</ThemedText>
                    <ThemedText style={[styles.dropdownText, { color: colors.text }]}>
                      {lang.fullName}
                    </ThemedText>
                    {language === lang.code && (
                      <Ionicons name="checkmark" size={18} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
  flag: {
    fontSize: 18,
  },
  languageCode: {
    fontSize: 13,
    fontWeight: '600',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  dropdownWrapper: {
    position: 'absolute',
    top: 60,
    left: 70,
    zIndex: 1000,
  },
  dropdown: {
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    minWidth: 160,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
  },
  dropdownFlag: {
    fontSize: 20,
  },
  dropdownText: {
    fontSize: 15,
    flex: 1,
    fontWeight: '500',
  },
});

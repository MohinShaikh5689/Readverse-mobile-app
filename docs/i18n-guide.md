# ReadVerse Multilingual Implementation Guide

## Overview
ReadVerse now supports 4 languages:
- English (en) 🇬🇧
- Hindi (hi) 🇮🇳
- Arabic (ar) 🇸🇦 - RTL Support
- Bahasa Indonesia (id) 🇮🇩

## Setup Complete ✅

### 1. Translation Files Created
- `/locales/en.json` - English translations
- `/locales/hi.json` - Hindi translations
- `/locales/ar.json` - Arabic translations
- `/locales/id.json` - Indonesian translations

### 2. I18n Context Created
- `/contexts/i18n-context.tsx`
- Provides `useI18n()` hook
- Handles language switching and RTL support
- Stores language preference in AsyncStorage

### 3. Components Created
- `/components/language-selector.tsx` - Modal for language selection

### 4. Root Layout Updated
- `I18nProvider` wrapped around the app in `_layout.tsx`

## How to Use

### 1. Using Translations in Components

```tsx
import { useI18n } from '@/contexts/i18n-context';

function MyComponent() {
  const { t, language, isRTL } = useI18n();
  
  return (
    <View>
      <Text>{t('common.back')}</Text>
      <Text>{t('book.startReading')}</Text>
      
      {/* With parameters */}
      <Text>{t('reading.partOf', { current: 1, total: 5 })}</Text>
      {/* Output: "Part 1 of 5" or "भाग 1 का 5" */}
      
      <Text>{t('category.booksCount', { count: 10 })}</Text>
      {/* Output: "10 books" or "10 पुस्तकें" */}
    </View>
  );
}
```

### 2. Adding Language Selector to Settings/Account Page

```tsx
import { LanguageSelector } from '@/components/language-selector';
import { useState } from 'react';

function AccountScreen() {
  const [showLanguageSelector, setShowLanguageSelector] = useState(false);
  const { t, language } = useI18n();
  
  return (
    <View>
      <TouchableOpacity onPress={() => setShowLanguageSelector(true)}>
        <Text>{t('settings.language')}</Text>
        <Text>{t(`languages.${language}`)}</Text>
      </TouchableOpacity>
      
      <LanguageSelector 
        visible={showLanguageSelector}
        onClose={() => setShowLanguageSelector(false)}
      />
    </View>
  );
}
```

### 3. RTL Support

The app automatically handles RTL layout for Arabic:
- Text direction changes
- Layout direction flips
- User needs to restart app after switching to/from Arabic

```tsx
const { isRTL } = useI18n();

<View style={{ flexDirection: isRTL ? 'row-reverse' : 'row' }}>
  {/* Content */}
</View>
```

### 4. API Integration

Update API calls to use selected language:

```tsx
const { language } = useI18n();

// Fetch data in user's language
const { data } = useBookCollection(collectionId, language);
const { data: categories } = useCategories(page, language);
```

## Translation Keys Available

### Common
- `common.back`, `common.loading`, `common.error`
- `common.viewAll`, `common.search`, `common.filter`

### Authentication
- `auth.signIn`, `auth.signUp`, `auth.email`, `auth.password`

### Navigation
- `tabs.home`, `tabs.explore`, `tabs.library`, `tabs.account`

### Book Related
- `book.aboutBook`, `book.startReading`, `book.keyParts`
- `book.moreLikeThis`, `book.seeMore`, `book.seeLess`

### Reading
- `reading.keyTakeaways`, `reading.fontSize`, `reading.lineSpacing`
- `reading.previous`, `reading.continue`, `reading.complete`

### Categories & Collections
- `category.categories`, `category.books`, `category.booksCount`
- `collection.collections`, `collection.noBooksFound`

### Settings
- `settings.language`, `settings.theme`, `settings.notifications`

## Adding New Translations

1. Add the key to all 4 language files:

```json
// en.json
{
  "book": {
    "newFeature": "New Feature Text"
  }
}

// hi.json
{
  "book": {
    "newFeature": "नया फ़ीचर टेक्स्ट"
  }
}

// ar.json
{
  "book": {
    "newFeature": "نص الميزة الجديدة"
  }
}

// id.json
{
  "book": {
    "newFeature": "Teks Fitur Baru"
  }
}
```

2. Use in component:
```tsx
const { t } = useI18n();
<Text>{t('book.newFeature')}</Text>
```

## Next Steps

1. **Add Language Selector to Account/Settings Page**
   - Import and use `<LanguageSelector />` component
   - Add a button/row to open it

2. **Update All Hardcoded Strings**
   - Replace all hardcoded English text with `t()` calls
   - Start with high-visibility pages (home, categories, book details)

3. **Update API Calls**
   - Pass `language` parameter to all API hooks
   - Ensure backend returns content in selected language

4. **Test RTL Layout**
   - Test Arabic thoroughly
   - Adjust any layout issues with `isRTL` flag

5. **Add More Translations**
   - Expand translation files as new features are added
   - Keep all 4 language files in sync

## Example: Converting Existing Component

### Before:
```tsx
<ThemedText type="title">Categories</ThemedText>
<ThemedText>10 books</ThemedText>
<TouchableOpacity>
  <Text>View All</Text>
</TouchableOpacity>
```

### After:
```tsx
import { useI18n } from '@/contexts/i18n-context';

const { t, language } = useI18n();

<ThemedText type="title">{t('category.categories')}</ThemedText>
<ThemedText>{t('category.booksCount', { count: 10 })}</ThemedText>
<TouchableOpacity>
  <Text>{t('common.viewAll')}</Text>
</TouchableOpacity>

// Update API call
const { data } = useCategories(page, language);
```

## Important Notes

- **AsyncStorage**: Language preference is persisted
- **RTL**: Arabic requires app restart to apply layout changes
- **Fallback**: If translation missing, falls back to English
- **Parameters**: Use `{{key}}` in JSON for dynamic values
- **Type Safety**: TypeScript enforces correct language codes

---

**Status**: ✅ Infrastructure Complete
**Next**: Integrate language selector and convert existing components

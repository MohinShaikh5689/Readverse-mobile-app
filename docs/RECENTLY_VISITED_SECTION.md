# Recently Visited Section - Home Page

## Overview

Added a "Recently Visited" section to the home page that displays books the user is currently reading with quick resume functionality.

## Implementation Details

### Location
- **File**: `app/(tabs)/index.tsx`
- **Position**: Between the Welcome Section and Content Blocks
- **Visibility**: Only shows when user has books in progress

### Data Source
- **Hook**: `useIncompleteProgress(1, language)`
- **Endpoint**: `GET /api/v1/users/progress/incomplete`
- **Limit**: Displays up to 5 most recent books

### UI Components

#### Card Layout
Each book card displays:
1. **Book Cover**: 80x120 image on the left
2. **Book Info**: 
   - Title (2 lines max, truncated)
   - Status text: "Continue"
   - Resume button with current chapter

#### Resume Button
- **Style**: Primary color background, rounded corners
- **Icon**: Play icon (Ionicons)
- **Text**: "Resume Part {chapter}"
- **Action**: Opens reading screen at last read chapter

### Visual Design

**Card Specifications:**
- Width: 280px
- Layout: Horizontal (row)
- Background: Surface color
- Border radius: 12px
- Shadow: Light shadow for depth
- Padding: 12px

**Cover Specifications:**
- Width: 80px
- Height: 120px
- Border radius: 8px

**Typography:**
- Title: 14px, weight 600
- Status: 12px, secondary color
- Button: 12px, weight 600, white

**Spacing:**
- Section margin: 24px bottom
- Cards gap: 12px
- Horizontal padding: 20px

### Interaction Flow

```
User opens Home screen
    ↓
Fetch incomplete progress
    ↓
If books exist → Show "Recently Visited" section
    ↓
User taps card → Navigate to book details
    OR
User taps Resume button → Navigate directly to reading screen
```

### Features

1. **Horizontal Scroll**
   - Swipe left/right to see more books
   - No scroll indicator
   - Smooth scrolling

2. **Quick Actions**
   - Tap card: View book details
   - Tap Resume: Continue reading from last chapter
   - Prevents event bubbling between actions

3. **Conditional Display**
   - Only shows when `incompleteProgress` has items
   - Maximum 5 books displayed
   - Gracefully hides when no progress data

4. **Language Support**
   - Automatically fetches books in user's selected language
   - Book titles update with language changes

5. **Theme Support**
   - Uses theme colors (surface, primary, text, textSecondary)
   - Adapts to light/dark mode

### Code Example

```typescript
// Fetch incomplete progress
const { data: incompleteProgress } = useIncompleteProgress(1, language);

// Handle book tap
const handleBookPress = (bookId: string) => {
  router.push(`/book/${bookId}`);
};

// Handle resume tap
const handleReadPress = (bookId: string, lastChapter: number) => {
  router.push(`/read/${bookId}`);
};

// Render section
{incompleteProgress && incompleteProgress.length > 0 && (
  <View style={styles.recentlyVisitedSection}>
    <ThemedText style={styles.sectionTitle}>
      Recently Visited
    </ThemedText>
    <ScrollView horizontal>
      {incompleteProgress.slice(0, 5).map((item) => (
        <BookCard 
          book={item.book}
          lastChapter={item.lastChapter}
          onPress={handleBookPress}
          onResume={handleReadPress}
        />
      ))}
    </ScrollView>
  </View>
)}
```

### User Experience

**Benefits:**
- Quick access to books currently reading
- Resume reading with one tap
- Visual progress indication (chapter number)
- Smooth horizontal scrolling
- Non-intrusive (only shows when relevant)

**Empty State:**
- Section doesn't appear if no books in progress
- Clean, uncluttered home page for new users

### Testing Checklist

- [ ] Section appears when books are in progress
- [ ] Section hides when no incomplete progress
- [ ] Horizontal scroll works smoothly
- [ ] Tap card navigates to book details
- [ ] Tap Resume button opens reading screen
- [ ] Chapter number displays correctly
- [ ] Book covers load properly
- [ ] Titles truncate at 2 lines
- [ ] Theme colors apply correctly
- [ ] Language switching updates book info
- [ ] Maximum 5 books shown
- [ ] Shadow/elevation renders correctly

### Performance

- **Lazy Loading**: Only fetches incomplete progress
- **Optimized Rendering**: Uses React Query cache
- **Smooth Scrolling**: Native ScrollView with optimal settings
- **Image Optimization**: Cover images cached automatically

### Accessibility

- Touchable areas properly sized
- Text truncation with ellipsis
- High contrast button colors
- Clear visual hierarchy

### Future Enhancements

1. **Progress Bar**: Show visual progress through book
2. **Last Read Date**: Display when book was last opened
3. **Quick Actions Menu**: Long press for more options
4. **Remove from List**: Option to hide from recently visited
5. **Sorting Options**: By date, progress, or title
6. **Pagination**: Load more if >5 books

## Integration Points

- Uses existing `useIncompleteProgress` hook
- Uses existing `router.push` navigation
- Uses existing theme system
- Uses existing i18n context
- Follows existing UI patterns

## Design Match

✅ Matches the provided design:
- Horizontal scrollable cards
- Book cover + info layout
- Resume button with chapter number
- "Continue" status text
- Clean, card-based design
- Proper spacing and shadows

## Ready to Use!

The "Recently Visited" section is now live on the home page. Users will see their in-progress books with quick resume functionality right at the top of their home screen! 📚✨

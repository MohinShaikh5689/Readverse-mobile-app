# Bookmark Functionality

## Overview
Users can bookmark books to save them for later reading. Bookmarks are synced with the backend API and persist across sessions.

## Features
- ✅ Add/Remove bookmarks
- ✅ Visual bookmark indicator (filled/outline icon)
- ✅ Loading state during bookmark operations
- ✅ Automatic cache invalidation
- ✅ Backend synchronization

## Implementation

### 1. Bookmark Service (`services/bookmark-service.ts`)

#### API Endpoints

**Add Bookmark**
```http
POST /api/v1/users/bookmarks
Authorization: Bearer {token}
Content-Type: application/json

{
  "bookId": "qfIm3DsyUqRe7G9V7fen"
}
```

**Remove Bookmark**
```http
DELETE /api/v1/users/bookmarks
Authorization: Bearer {token}
Content-Type: application/json

{
  "bookId": "hIB6PfyaFdnPy7TiFbCb"
}
```

**Get All Bookmarks**
```http
GET /api/v1/users/bookmarks
Authorization: Bearer {token}
```

#### Functions

**`addBookmark(bookId: string)`**
- Adds a book to user's bookmarks
- Returns the created bookmark object
- Throws error if operation fails

**`removeBookmark(bookId: string)`**
- Removes a book from user's bookmarks
- Returns void on success
- Throws error if operation fails

**`getBookmarks()`**
- Retrieves all user bookmarks
- Returns `{ bookmarks: Bookmark[], total: number }`
- Throws error if operation fails

**`isBookBookmarked(bookId: string)`**
- Checks if a specific book is bookmarked
- Returns boolean
- Returns false on error (non-blocking)

**`toggleBookmark(bookId: string, isCurrentlyBookmarked: boolean)`**
- Toggles bookmark status
- Adds if not bookmarked, removes if bookmarked
- Returns new bookmark status

### 2. Bookmark Hooks (`hooks/use-bookmarks.ts`)

#### Available Hooks

**`useBookmarks()`**
- Fetches all user bookmarks
- Uses React Query for caching
- Returns `{ data, isLoading, error }`

**`useIsBookmarked(bookId: string)`**
- Checks if specific book is bookmarked
- Returns `{ data: boolean, isLoading, error }`
- Automatically enabled when bookId is provided

**`useAddBookmark()`**
- Mutation hook for adding bookmarks
- Invalidates cache on success
- Returns `{ mutate, mutateAsync, isPending, error }`

**`useRemoveBookmark()`**
- Mutation hook for removing bookmarks
- Invalidates cache on success
- Returns `{ mutate, mutateAsync, isPending, error }`

**`useBookmarkToggle(bookId: string)`** ⭐ **Recommended**
- Combined hook for toggle functionality
- Handles both add and remove operations
- Returns:
  ```typescript
  {
    isBookmarked: boolean,
    isLoading: boolean,
    toggleBookmark: () => Promise<void>
  }
  ```

### 3. UI Integration (`app/book/[id].tsx`)

#### Bookmark Button
Located in the header next to the back button:

```tsx
const { isBookmarked, isLoading, toggleBookmark } = useBookmarkToggle(bookId);

<TouchableOpacity 
  onPress={toggleBookmark} 
  disabled={isLoading}
>
  {isLoading ? (
    <ActivityIndicator />
  ) : (
    <Ionicons 
      name={isBookmarked ? "bookmark" : "bookmark-outline"} 
      color={isBookmarked ? colors.primary : colors.text} 
    />
  )}
</TouchableOpacity>
```

#### Visual States
1. **Not Bookmarked** - Outline icon, default text color
2. **Bookmarked** - Filled icon, primary color
3. **Loading** - Activity indicator while saving

## Data Flow

### Adding a Bookmark
```
User taps bookmark icon (outline)
         ↓
toggleBookmark() called
         ↓
isBookmarked === false
         ↓
addBookmark(bookId) API call
         ↓
POST /api/v1/users/bookmarks
         ↓
Backend creates bookmark
         ↓
Returns bookmark object
         ↓
React Query cache invalidated
         ↓
UI updates to filled icon
```

### Removing a Bookmark
```
User taps bookmark icon (filled)
         ↓
toggleBookmark() called
         ↓
isBookmarked === true
         ↓
removeBookmark(bookId) API call
         ↓
DELETE /api/v1/users/bookmarks/{bookId}
         ↓
Backend deletes bookmark
         ↓
React Query cache invalidated
         ↓
UI updates to outline icon
```

## Usage Examples

### Basic Usage
```tsx
import { useBookmarkToggle } from '@/hooks/use-bookmarks';

function BookCard({ bookId }) {
  const { isBookmarked, isLoading, toggleBookmark } = useBookmarkToggle(bookId);
  
  return (
    <TouchableOpacity onPress={toggleBookmark}>
      <Ionicons 
        name={isBookmarked ? "bookmark" : "bookmark-outline"}
        size={24}
      />
    </TouchableOpacity>
  );
}
```

### With Loading State
```tsx
const { isBookmarked, isLoading, toggleBookmark } = useBookmarkToggle(bookId);

<TouchableOpacity 
  onPress={toggleBookmark}
  disabled={isLoading}
>
  {isLoading ? (
    <ActivityIndicator size="small" />
  ) : (
    <Ionicons name={isBookmarked ? "bookmark" : "bookmark-outline"} />
  )}
</TouchableOpacity>
```

### Manual Control
```tsx
import { useAddBookmark, useRemoveBookmark } from '@/hooks/use-bookmarks';

function BookActions({ bookId, isBookmarked }) {
  const addMutation = useAddBookmark();
  const removeMutation = useRemoveBookmark();
  
  const handleBookmark = () => {
    if (isBookmarked) {
      removeMutation.mutate(bookId);
    } else {
      addMutation.mutate(bookId);
    }
  };
  
  return <Button onPress={handleBookmark}>Bookmark</Button>;
}
```

### Get All Bookmarks
```tsx
import { useBookmarks } from '@/hooks/use-bookmarks';

function BookmarksList() {
  const { data, isLoading, error } = useBookmarks();
  
  if (isLoading) return <Loading />;
  if (error) return <Error />;
  
  return (
    <View>
      {data.bookmarks.map(bookmark => (
        <BookCard key={bookmark.id} bookId={bookmark.bookId} />
      ))}
    </View>
  );
}
```

## Error Handling

### API Errors
```typescript
try {
  await addBookmark(bookId);
} catch (error) {
  console.error('Failed to bookmark:', error);
  // Show user-friendly error message
  Alert.alert('Error', 'Failed to bookmark. Please try again.');
}
```

### Network Errors
- Bookmarks are cached by React Query
- Failed requests can be retried
- UI remains responsive during errors

### Authentication Errors
- Returns 401 if token is invalid/missing
- User should be redirected to login
- Bookmark state preserved until next attempt

## Caching Strategy

### React Query Cache Keys
- `['bookmarks']` - All user bookmarks
- `['bookmark', bookId]` - Specific book bookmark status

### Cache Invalidation
Automatically invalidated after:
- Adding a bookmark
- Removing a bookmark
- User signs in/out

### Optimistic Updates (Future Enhancement)
Could implement optimistic UI updates:
```typescript
const addMutation = useAddBookmark({
  onMutate: async (bookId) => {
    // Cancel outgoing queries
    await queryClient.cancelQueries(['bookmark', bookId]);
    
    // Optimistically update UI
    queryClient.setQueryData(['bookmark', bookId], true);
  },
  onError: (error, bookId, context) => {
    // Rollback on error
    queryClient.setQueryData(['bookmark', bookId], false);
  }
});
```

## Backend Requirements

Your backend must implement these endpoints:

### POST /api/v1/users/bookmarks
```typescript
// Request
{
  bookId: string
}

// Response (201 Created)
{
  id: string,
  bookId: string,
  createdAt: string,
  updatedAt: string
}

// Error (400 Bad Request)
{
  error: "Book ID is required"
}

// Error (409 Conflict)
{
  error: "Book already bookmarked"
}
```

### DELETE /api/v1/users/bookmarks/:bookId
```typescript
// Response (204 No Content)
// No body

// Error (404 Not Found)
{
  error: "Bookmark not found"
}
```

### GET /api/v1/users/bookmarks
```typescript
// Response (200 OK)
{
  bookmarks: [
    {
      id: string,
      bookId: string,
      createdAt: string,
      updatedAt: string
    }
  ],
  total: number
}
```

## Testing

### Manual Testing

1. **Test Add Bookmark**
   ```bash
   # Open book details page
   # Tap bookmark icon (should be outline)
   # Icon should fill and change color
   # Check backend database for new bookmark record
   ```

2. **Test Remove Bookmark**
   ```bash
   # Tap filled bookmark icon
   # Icon should change to outline
   # Check backend database - bookmark should be deleted
   ```

3. **Test Persistence**
   ```bash
   # Bookmark a book
   # Close and reopen app
   # Navigate to book details
   # Bookmark should still be filled
   ```

4. **Test Loading State**
   ```bash
   # Slow down network in DevTools
   # Tap bookmark icon
   # Should show loading spinner
   # Should disable button during loading
   ```

### API Testing with curl

**Add Bookmark**
```bash
curl -X POST http://localhost:3000/api/v1/users/bookmarks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"bookId":"qfIm3DsyUqRe7G9V7fen"}'
```

**Remove Bookmark**
```bash
curl -X DELETE http://localhost:3000/api/v1/users/bookmarks/qfIm3DsyUqRe7G9V7fen \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Get Bookmarks**
```bash
curl http://localhost:3000/api/v1/users/bookmarks \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Future Enhancements

### 1. Bookmarks Page
Create a dedicated page showing all bookmarked books:
```tsx
// app/(tabs)/bookmarks.tsx
import { useBookmarks } from '@/hooks/use-bookmarks';

export default function BookmarksScreen() {
  const { data, isLoading } = useBookmarks();
  // Display bookmarked books in a grid/list
}
```

### 2. Offline Support
Store bookmarks locally with AsyncStorage:
```typescript
// Sync with backend when online
// Show bookmarks even when offline
```

### 3. Bookmark Collections
Allow users to organize bookmarks into collections:
```typescript
interface BookmarkCollection {
  id: string;
  name: string;
  bookmarks: Bookmark[];
}
```

### 4. Share Bookmarks
Allow users to share their bookmark collections:
```typescript
async function shareBookmarks(bookmarkIds: string[]) {
  // Generate shareable link
}
```

## Troubleshooting

### Bookmark Not Saving
**Check:**
1. User is authenticated (token available)
2. Backend API is running
3. `EXPO_PUBLIC_API` is set correctly
4. Network connectivity
5. Backend database is accessible

### Bookmark State Not Updating
**Check:**
1. React Query cache invalidation is working
2. Component is using the hook correctly
3. No console errors
4. Backend returns correct response

### Console Commands
```javascript
// Check bookmark status
import { isBookBookmarked } from '@/services/bookmark-service';
await isBookBookmarked('bookId');

// Add bookmark manually
import { addBookmark } from '@/services/bookmark-service';
await addBookmark('bookId');

// Get all bookmarks
import { getBookmarks } from '@/services/bookmark-service';
const bookmarks = await getBookmarks();
console.log(bookmarks);
```

## Files Reference

| File | Purpose |
|------|---------|
| `services/bookmark-service.ts` | Backend API communication |
| `hooks/use-bookmarks.ts` | React hooks for bookmark functionality |
| `app/book/[id].tsx` | Book details with bookmark button |
| `.env` | API URL configuration |

## Related Documentation
- [Backend User Sync](./AUTH_FLOW_WITH_BACKEND_SYNC.md)
- [API Integration](./API_INTEGRATION.md)
- [React Query Guide](https://tanstack.com/query/latest/docs/react/overview)

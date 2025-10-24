# Reading Progress Tracking Feature

## Overview

The reading progress tracking feature automatically tracks user progress as they read through books, including which chapter they're on and whether they've completed the book. The backend handles all the logic for creating and updating progress records.

## Architecture

### Services

**`services/progress-service.ts`**
- Handles all API communication for reading progress
- Functions:
  - `updateReadingProgress()`: Creates or updates progress (POST)
  - `getBookProgress()`: Gets progress for a specific book (GET)
  - `getAllProgress()`: Gets all progress records (GET)

### Hooks

**`hooks/use-progress.ts`**
- React Query hooks for progress management
- Functions:
  - `useBookProgress(bookId)`: Get progress for a specific book
  - `useAllProgress()`: Get all progress records
  - `useUpdateProgress()`: Mutation hook for updating progress
  - `useBookProgressManager(bookId)`: Convenience hook combining fetch & update

## API Integration

### Update/Create Progress

**Endpoint:** `POST /api/v1/users/progress`

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "bookId": "KNL6jmeGmRLESECKmKW7",
  "completed": false,
  "lastChapter": 1
}
```

**Response:**
```json
{
  "id": "uuid",
  "bookId": "KNL6jmeGmRLESECKmKW7",
  "userId": "uuid",
  "completed": false,
  "lastChapter": 1,
  "createdAt": "2025-10-12T00:00:00.000Z",
  "updatedAt": "2025-10-12T00:00:00.000Z"
}
```

### Get Book Progress

**Endpoint:** `GET /api/v1/users/progress/{bookId}`

**Response:** Same as update response, or 404 if no progress exists

### Get All Progress

**Endpoint:** `GET /api/v1/users/progress`

**Response:** Array of progress records

## Implementation in Reading Screen

### Automatic Progress Tracking

The reading screen (`app/read/[bookId].tsx`) automatically tracks progress:

1. **On Load**: Resumes from last read chapter
2. **On Navigation**: Updates progress when moving between chapters
3. **On Completion**: Marks book as completed when finishing last chapter

### Usage Example

```typescript
import { useBookProgressManager } from '@/hooks/use-progress';

function ReadingScreen() {
  const { bookId } = useLocalSearchParams();
  const { progress, updateProgress, isLoading, isUpdating } = useBookProgressManager(bookId);

  // Resume from last chapter
  useEffect(() => {
    if (progress) {
      setCurrentPartIndex(progress.lastChapter - 1); // Convert to 0-based
    }
  }, [progress]);

  // Update progress when navigating
  const handleNextChapter = () => {
    const nextChapter = currentPartIndex + 1;
    const isLastChapter = nextChapter === totalChapters - 1;
    
    updateProgress(nextChapter + 1, isLastChapter); // Convert to 1-based
  };

  // Mark as completed
  const handleComplete = () => {
    updateProgress(totalChapters, true);
  };
}
```

## Key Features

### 1. Automatic Backend Management
- No need to check if progress exists on frontend
- Backend creates new record or updates existing one
- Single endpoint for both create and update operations

### 2. Chapter Tracking
- Tracks current chapter (1-based indexing)
- Automatically resumes from last read position
- Updates on every chapter navigation

### 3. Completion Status
- Tracks whether book is completed
- Automatically set to true when reaching last chapter
- Can be manually set when user finishes reading

### 4. React Query Integration
- Automatic caching of progress data
- Optimistic updates for better UX
- Automatic cache invalidation on updates

## Data Flow

```
User reads chapter
    ↓
Navigate to next chapter
    ↓
updateProgress(chapterNumber, isCompleted)
    ↓
POST /api/v1/users/progress
    ↓
Backend creates/updates record
    ↓
React Query updates cache
    ↓
UI reflects new progress
```

## Testing

### Test Progress Update

```bash
curl -X 'POST' \
  'http://localhost:3000/api/v1/users/progress' \
  -H 'accept: */*' \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{
  "bookId": "YOUR_BOOK_ID",
  "completed": false,
  "lastChapter": 1
}'
```

### Test Get Progress

```bash
curl -X 'GET' \
  'http://localhost:3000/api/v1/users/progress/YOUR_BOOK_ID' \
  -H 'accept: */*' \
  -H 'Authorization: Bearer YOUR_TOKEN'
```

## Error Handling

All progress operations include error handling:

```typescript
updateProgress(chapter, completed).catch(err => {
  console.error('Failed to update progress:', err);
  // App continues to function normally
  // Progress update failure doesn't block reading
});
```

## TypeScript Interfaces

```typescript
interface ReadingProgress {
  id: string;
  bookId: string;
  userId: string;
  completed: boolean;
  lastChapter: number;  // 1-based chapter index
  createdAt: string;
  updatedAt: string;
}

interface UpdateProgressRequest {
  bookId: string;
  completed: boolean;
  lastChapter: number;  // 1-based chapter index
}
```

## Notes

- Chapter numbers are **1-based** in API (first chapter = 1)
- Chapter indices are **0-based** in frontend code (first chapter = 0)
- Always convert when passing between frontend and API
- Backend automatically handles create vs update logic
- Progress updates are non-blocking (won't interrupt reading if they fail)
- Progress is automatically saved as user reads, no manual save needed

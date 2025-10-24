# 🌐 ReadVerse API Integration Guide

## ✅ Setup Complete

Your ReadVerse app is now integrated with TanStack Query (React Query) for efficient data fetching and caching!

---

## 📋 What's Been Set Up

### 1. **Environment Configuration**
```env
EXPO_PUBLIC_API="http://localhost:3000/api/v1"
```

### 2. **API Client** (`utils/api.ts`)
- Type-safe API client with TypeScript interfaces
- Centralized fetch wrapper with error handling
- Endpoints:
  - `GET /pages/{slug}` - Get page by slug
  - `GET /pages/home` - Get home page
  - `GET /books/collections/{id}` - Get book collection
  - `GET /books/{id}` - Get book by ID

### 3. **React Query Hooks** (`hooks/use-api.ts`)
- `useHomePage()` - Fetch home page data
- `usePageBySlug(slug)` - Fetch any page by slug
- `useBookCollection(id)` - Fetch book collection
- `useBook(id)` - Fetch book details

### 4. **Query Provider** (`contexts/query-context.tsx`)
- Global QueryClient configuration
- 5-minute stale time for cached data
- 2 retry attempts on failure
- Already integrated in `app/_layout.tsx`

---

## 📊 API Response Structure

### Home Page Response
```typescript
{
  id: string;
  title: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
  blocks: [
    {
      id: string;
      pageId: string;
      type: "singleBookCollection" | string;
      viewType: "carousel" | "grid" | "list" | string;
      imageUrl: string | null;
      metadata: {
        titles: {
          ar: { title: string; subTitle: string; };
          en: { title: string; subTitle: string; };
          hi: { title: string; subTitle: string; };
          id: { title: string; subTitle: string; };
        };
      };
      order: number;
      data: {
        singleBookCollectionId?: string;
      };
    }
  ];
}
```

---

## 🚀 Usage Examples

### Basic Usage in Components

```tsx
import { useHomePage } from '@/hooks/use-api';

function HomeScreen() {
  const { data, isLoading, error, refetch } = useHomePage();

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <View>
      {data?.blocks.map((block) => (
        <BlockComponent key={block.id} block={block} />
      ))}
    </View>
  );
}
```

### With Localization

```tsx
const getLocalizedText = (metadata: any, locale: string = 'en') => {
  return metadata?.titles?.[locale] || metadata?.titles?.en;
};

// Usage
const { title, subTitle } = getLocalizedText(block.metadata, 'en');
```

### Fetch Book Collection

```tsx
function BookCollection({ collectionId }: { collectionId: string }) {
  const { data: books, isLoading } = useBookCollection(collectionId);

  // Render books...
}
```

### Custom Query Options

```tsx
const { data } = useHomePage({
  refetchInterval: 30000, // Refetch every 30 seconds
  refetchOnMount: true,
  onSuccess: (data) => {
    console.log('Data loaded:', data);
  },
  onError: (error) => {
    console.error('Failed to load:', error);
  },
});
```

---

## 🎯 Current Implementation

The **Home Screen** (`app/(tabs)/index.tsx`) now:
- ✅ Fetches home page data automatically
- ✅ Shows loading state with spinner
- ✅ Displays error state with icon and message
- ✅ Renders blocks dynamically with localized titles
- ✅ Shows placeholder book cards (ready for real data)
- ✅ Supports horizontal scrolling carousels

---

## 🔧 Available Query Features

### Loading States
```tsx
const { isLoading, isFetching, isRefetching } = useHomePage();
```

### Error Handling
```tsx
const { error, isError } = useHomePage();
```

### Manual Refetch
```tsx
const { refetch } = useHomePage();
// Later...
refetch();
```

### Optimistic Updates
```tsx
import { queryClient } from '@/contexts/query-context';
import { queryKeys } from '@/hooks/use-api';

// Invalidate cache to refetch
queryClient.invalidateQueries(queryKeys.pages.home());
```

---

## 📱 Testing Locally

1. **Start your backend API** on `http://localhost:3000`

2. **Ensure the endpoint works:**
   ```bash
   curl http://localhost:3000/api/v1/pages/home
   ```

3. **Run the app:**
   ```bash
   npx expo start
   ```

4. **For Android emulator:** Update `.env` to use `10.0.2.2` instead of `localhost`:
   ```env
   EXPO_PUBLIC_API="http://10.0.2.2:3000/api/v1"
   ```

5. **For iOS simulator:** `localhost` should work fine

6. **For physical device:** Use your computer's IP address:
   ```env
   EXPO_PUBLIC_API="http://192.168.x.x:3000/api/v1"
   ```

---

## 🎨 Next Steps

### 1. Create Book Components
Create components to render actual book data instead of placeholders:
```tsx
// components/book-card.tsx
interface BookCardProps {
  book: {
    id: string;
    title: string;
    author: string;
    coverUrl: string;
  };
}
```

### 2. Fetch Real Book Collections
Update the carousel to fetch real books:
```tsx
const { data: collection } = useBookCollection(
  block.data.singleBookCollectionId
);
```

### 3. Add Pull-to-Refresh
```tsx
import { RefreshControl } from 'react-native';

<ScrollView
  refreshControl={
    <RefreshControl
      refreshing={isRefetching}
      onRefresh={refetch}
    />
  }
>
```

### 4. Add Pagination
For large lists, implement pagination with `useInfiniteQuery`.

### 5. Implement Search
Create a search endpoint and use debounced queries.

---

## 🐛 Troubleshooting

### Network Request Failed
- Check if the API is running
- Verify the correct IP/URL in `.env`
- Ensure no CORS issues (if using web)

### Cache Not Updating
```tsx
// Force refetch
queryClient.invalidateQueries(queryKeys.pages.all);
```

### TypeScript Errors
- Ensure all types are properly imported from `utils/api.ts`
- Check that response structure matches the defined types

---

## 📚 Resources

- [TanStack Query Docs](https://tanstack.com/query/latest/docs/react/overview)
- [Expo Environment Variables](https://docs.expo.dev/guides/environment-variables/)
- [React Query Best Practices](https://tkdodo.eu/blog/practical-react-query)

---

Your app is now ready to fetch and display dynamic content from your API! 🎉

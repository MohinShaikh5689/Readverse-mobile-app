import { addBookmark, getBookmarks, isBookBookmarked, removeBookmark } from '@/services/bookmark-service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

/**
 * Hook to get all user bookmarks
 */
export function useBookmarks(page: number = 1, limit: number = 10, language: string = 'en') {
  return useQuery({
    queryKey: ['bookmarks', page, limit, language],
    queryFn: () => getBookmarks(page, limit, language),
  });
}

/**
 * Hook to check if a specific book is bookmarked
 */
export function useIsBookmarked(bookId: string) {
  return useQuery({
    queryKey: ['bookmark', bookId],
    queryFn: () => isBookBookmarked(bookId),
    enabled: !!bookId,
  });
}

/**
 * Hook to add a bookmark
 */
export function useAddBookmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: addBookmark,
    onSuccess: (data, bookId) => {
      // Invalidate and refetch bookmarks
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      queryClient.invalidateQueries({ queryKey: ['bookmark', bookId] });
    },
  });
}

/**
 * Hook to remove a bookmark
 */
export function useRemoveBookmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removeBookmark,
    onSuccess: (data, bookId) => {
      // Invalidate and refetch bookmarks
      queryClient.invalidateQueries({ queryKey: ['bookmarks'] });
      queryClient.invalidateQueries({ queryKey: ['bookmark', bookId] });
    },
  });
}

/**
 * Combined hook for bookmark toggle functionality
 */
export function useBookmarkToggle(bookId: string) {
  const { data: isBookmarked, isLoading } = useIsBookmarked(bookId);
  const addMutation = useAddBookmark();
  const removeMutation = useRemoveBookmark();

  const toggleBookmark = async () => {
    if (isBookmarked) {
      await removeMutation.mutateAsync(bookId);
    } else {
      await addMutation.mutateAsync(bookId);
    }
  };

  return {
    isBookmarked: isBookmarked ?? false,
    isLoading: isLoading || addMutation.isPending || removeMutation.isPending,
    toggleBookmark,
  };
}

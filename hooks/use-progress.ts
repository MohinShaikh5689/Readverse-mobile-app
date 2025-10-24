import { getAllProgress, getBookProgress, getCompletedProgress, getIncompleteProgress, updateReadingProgress } from '@/services/progress-service';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

/**
 * Hook to get reading progress for a specific book
 */
export function useBookProgress(bookId: string) {
  return useQuery({
    queryKey: ['progress', bookId],
    queryFn: () => getBookProgress(bookId),
    enabled: !!bookId,
  });
}

/**
 * Hook to get all reading progress
 */
export function useAllProgress() {
  return useQuery({
    queryKey: ['progress', 'all'],
    queryFn: getAllProgress,
  });
}

/**
 * Hook to get incomplete progress (continue reading)
 */
export function useIncompleteProgress(page: number = 1, language: string = 'en') {
  return useQuery({
    queryKey: ['progress', 'incomplete', page, language],
    queryFn: () => getIncompleteProgress(page, language),
  });
}

/**
 * Hook to get completed progress
 */
export function useCompletedProgress(page: number = 1, language: string = 'en') {
  return useQuery({
    queryKey: ['progress', 'completed', page, language],
    queryFn: () => getCompletedProgress(page, language),
  });
}

/**
 * Hook to update reading progress
 */
export function useUpdateProgress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateReadingProgress,
    onSuccess: (data, variables) => {
      // Invalidate and refetch progress queries
      queryClient.invalidateQueries({ queryKey: ['progress', variables.bookId] });
      queryClient.invalidateQueries({ queryKey: ['progress', 'all'] });
      
      // Optimistically update the cache
      queryClient.setQueryData(['progress', variables.bookId], data);
    },
  });
}

/**
 * Convenience hook that combines progress fetching and updating for a specific book
 */
export function useBookProgressManager(bookId: string) {
  const progressQuery = useBookProgress(bookId);
  const updateMutation = useUpdateProgress();

  const updateProgress = (lastChapter: number, completed: boolean = false) => {
    return updateMutation.mutateAsync({
      bookId,
      lastChapter,
      completed,
      type: 'book'
    });
  };

  return {
    progress: progressQuery.data,
    isLoading: progressQuery.isLoading,
    isUpdating: updateMutation.isPending,
    updateProgress,
    error: progressQuery.error || updateMutation.error,
  };
}

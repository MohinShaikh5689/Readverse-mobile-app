import { supabase } from '@/lib/supabase';

const API_BASE_URL = process.env.EXPO_PUBLIC_API || 'http://localhost:3000/api/v1';

export interface Bookmark {
  id?: string;
  bookId?: string;
  userId?: string;
  createdAt?: string;
  updatedAt?: string;
  book?: {
    id?: string;
    title?: string;
    translations?: Array<{
      bookId: string;
      title: string;
      coverUrl: string;
    }>;
  };
}

export interface BookmarksResponse {
  bookmarks: Bookmark[];
  page: number;
  limit: number;
  total: number;
}

/**
 * Get the current user's access token from Supabase
 */
async function getAccessToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

/**
 * Add a bookmark for a book
 * @param bookId - The ID of the book to bookmark
 * @returns The created bookmark
 */
export async function addBookmark(bookId: string): Promise<Bookmark> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/bookmarks`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ bookId }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to add bookmark: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error adding bookmark:', error);
    throw error;
  }
}

/**
 * Remove a bookmark for a book
 * @param bookId - The ID of the book to unbookmark
 */
export async function removeBookmark(bookId: string): Promise<void> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/bookmarks`, {
      method: 'DELETE',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ bookId }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to remove bookmark: ${response.status} ${errorText}`);
    }
  } catch (error) {
    console.error('Error removing bookmark:', error);
    throw error;
  }
}

/**
 * Get all bookmarks for the current user
 * @param page - Page number (default: 1)
 * @param limit - Number of items per page (default: 10)
 * @param language - Language code for translations (default: 'en')
 * @returns List of bookmarked books with pagination
 */
export async function getBookmarks(page: number = 1, limit: number = 10, language: string = 'en'): Promise<BookmarksResponse> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/bookmarks?page=${page}&limit=${limit}&language=${language}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get bookmarks: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting bookmarks:', error);
    throw error;
  }
}

/**
 * Check if a book is bookmarked
 * @param bookId - The ID of the book to check
 * @returns True if bookmarked, false otherwise
 */
export async function isBookBookmarked(bookId: string): Promise<boolean> {
  try {
    const token = await getAccessToken();

    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/bookmarks/${bookId}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to check bookmark status: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data; // Response is boolean
  } catch (error) {
    console.error('Error checking bookmark status:', error);
    return false;
  }
}

/**
 * Toggle bookmark status for a book
 * @param bookId - The ID of the book
 * @param isCurrentlyBookmarked - Current bookmark status
 * @returns New bookmark status
 */
export async function toggleBookmark(bookId: string, isCurrentlyBookmarked: boolean): Promise<boolean> {
  try {
    if (isCurrentlyBookmarked) {
      await removeBookmark(bookId);
      return false;
    } else {
      await addBookmark(bookId);
      return true;
    }
  } catch (error) {
    console.error('Error toggling bookmark:', error);
    throw error;
  }
}

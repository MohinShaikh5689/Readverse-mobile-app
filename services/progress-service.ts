import { supabase } from '@/lib/supabase';

const API_BASE_URL = process.env.EXPO_PUBLIC_API || 'http://localhost:3000/api/v1';

export interface ReadingProgress {
  id?: string;
  bookId?: string;
  userId?: string;
  completed: boolean;
  lastChapter: number;
  createdAt?: string;
  updatedAt?: string;
  book?: {
    translations: Array<{
      bookId: string;
      title: string;
      coverUrl: string;
    }>;
  };
}

export interface UpdateProgressRequest {
  bookId: string;
  completed: boolean;
  lastChapter: number;
  type: 'book';
}

/**
 * Get the current user's access token from Supabase
 */
async function getAccessToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

/**
 * Update or create user's reading progress for a book
 * Backend handles whether to create or update automatically
 * @param progressData - Progress data including bookId, completed status, and lastChapter
 * @returns The updated/created progress record
 */
export async function updateReadingProgress(progressData: UpdateProgressRequest): Promise<ReadingProgress> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/progress`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(progressData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update progress: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating progress:', error);
    throw error;
  }
}

/**
 * Get user's reading progress for a specific book
 * @param bookId - The ID of the book
 * @returns The progress record or null if not found
 */
export async function getBookProgress(bookId: string): Promise<ReadingProgress | null> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/progress/${bookId}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.status === 404) {
      // No progress found for this book
      return null;
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get progress: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting progress:', error);
    throw error;
  }
}

/**
 * Get all reading progress for the current user
 * @returns List of all progress records
 */
export async function getAllProgress(): Promise<ReadingProgress[]> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/progress`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get all progress: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting all progress:', error);
    throw error;
  }
}

/**
 * Get incomplete reading progress (continue reading)
 * @param page - Page number for pagination
 * @param language - Language code (e.g., 'en', 'hi')
 * @returns List of incomplete progress records with book details
 */
export async function getIncompleteProgress(page: number = 1, language: string = 'en'): Promise<ReadingProgress[]> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/progress/incomplete?page=${page}&language=${language}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get incomplete progress: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting incomplete progress:', error);
    throw error;
  }
}

/**
 * Get completed reading progress
 * @param page - Page number for pagination
 * @param language - Language code (e.g., 'en', 'hi')
 * @returns List of completed progress records with book details
 */
export async function getCompletedProgress(page: number = 1, language: string = 'en'): Promise<ReadingProgress[]> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users/progress/completed?page=${page}&language=${language}`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get completed progress: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error getting completed progress:', error);
    throw error;
  }
}

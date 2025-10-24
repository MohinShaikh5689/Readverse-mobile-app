import { supabase } from '@/lib/supabase';

const API_BASE_URL = process.env.EXPO_PUBLIC_API || 'http://localhost:3000/api/v1';

export interface CreateUserData {
  name: string;
  email: string;
  gender?: string;
  profilePicture?: string;
  dob?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  gender?: string;
  profilePicture?: string;
  dob?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Get the current user's access token from Supabase
 */
async function getAccessToken(): Promise<string | null> {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
}

/**
 * Check if user exists in the backend
 * @returns User profile if exists, null if not found
 * @throws Error if request fails for reasons other than 404
 */
export async function checkUserExists(): Promise<UserProfile | null> {
  try {
    const token = await getAccessToken();
    console.log('Access token for checking user existence:', token);
    if (!token) {
      throw new Error('No authentication token available');
    }
    console.log(`${API_BASE_URL}/users/me`);
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'GET',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
      },
    });

    if (response.status === 404) {
      // User not found - this is expected for new users
      return null;
    }

    if (!response.ok) {
      throw new Error(`Failed to check user: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error checking user existence:', error);
    throw error;
  }
}

/**
 * Create a new user in the backend
 * @param userData - User data to create
 * @returns Created user profile
 */
export async function createUser(userData: CreateUserData): Promise<UserProfile> {
  try {
    const token = await getAccessToken();
    
    if (!token) {
      throw new Error('No authentication token available');
    }

    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: {
        'accept': '*/*',
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create user: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

/**
 * Create a timeout promise that rejects after specified milliseconds
 */
function withTimeout<T>(promise: Promise<T>, timeoutMs: number = 5000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
    ),
  ]);
}

/**
 * Sync user with backend - check if exists, create if not
 * This should be called after successful authentication
 * @param skipOnTokenRefresh - If true, skip full sync on TOKEN_REFRESHED to avoid blocking
 */
export async function syncUserWithBackend(skipOnTokenRefresh: boolean = false): Promise<UserProfile> {
  try {
    // First check if user exists with timeout
    let existingUser: UserProfile | null = null;
    
    try {
      existingUser = await withTimeout(checkUserExists(), 5000);
      console.log('Existing user:', existingUser);
    } catch (error) {
      console.warn('Failed to check user existence:', error);
      // On TOKEN_REFRESHED, don't block if check fails
      if (skipOnTokenRefresh) {
        console.log('Skipping user sync due to timeout on TOKEN_REFRESHED');
        return {} as UserProfile; // Return empty object to allow app to continue
      }
      // On initial load, still try to create user
      throw error;
    }
    
    if (existingUser) {
      console.log('User already exists in backend:', existingUser.email);
      return existingUser;
    }

    // User doesn't exist, get their info from Supabase
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      throw new Error('No authenticated user found');
    }

    // Extract user info from Supabase user metadata
    const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User';
    const email = user.email || '';
    const profilePicture = user.user_metadata?.avatar_url || user.user_metadata?.picture;
    
    // Create user data - only include optional fields if they exist
    const userData: CreateUserData = {
      name,
      email,
    };

    // Add optional fields if available
    if (profilePicture) {
      userData.profilePicture = profilePicture;
    }
    
    if (user.user_metadata?.gender) {
      userData.gender = user.user_metadata.gender;
    }
    
    if (user.user_metadata?.dob || user.user_metadata?.birth_date) {
      userData.dob = user.user_metadata.dob || user.user_metadata.birth_date;
    }

    console.log('Creating new user in backend:', userData);
    
    // Create the user with timeout
    const newUser = await withTimeout(createUser(userData), 5000);
    console.log('User created successfully:', newUser.email);
    
    return newUser;
  } catch (error) {
    console.error('Error syncing user with backend:', error);
    // Don't throw on TOKEN_REFRESHED - just log and continue
    if (skipOnTokenRefresh) {
      return {} as UserProfile;
    }
    throw error;
  }
}

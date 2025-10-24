import { User } from '@supabase/supabase-js';

/**
 * Extract user display name from Supabase user object
 * Prioritizes Google OAuth metadata, then email username
 */
export function getUserDisplayName(user: User | null): string {
  if (!user) return 'Guest';
  
  // Check Google OAuth metadata
  if (user.user_metadata?.full_name) {
    return user.user_metadata.full_name;
  }
  
  if (user.user_metadata?.name) {
    return user.user_metadata.name;
  }
  
  // Fallback to email username
  if (user.email) {
    return user.email.split('@')[0];
  }
  
  return 'Guest';
}

/**
 * Extract user avatar URL from Supabase user object
 * Returns Google OAuth profile picture if available
 */
export function getUserAvatarUrl(user: User | null): string | null {
  if (!user) return null;
  
  // Check Google OAuth metadata
  if (user.user_metadata?.avatar_url) {
    return user.user_metadata.avatar_url;
  }
  
  if (user.user_metadata?.picture) {
    return user.user_metadata.picture;
  }
  
  return null;
}

/**
 * Get user's first name for personalized greetings
 */
export function getUserFirstName(user: User | null): string {
  const fullName = getUserDisplayName(user);
  
  if (fullName === 'Guest') {
    return 'Guest';
  }
  
  // Extract first name from full name
  return fullName.split(' ')[0];
}

/**
 * Check if user signed in with Google OAuth
 */
export function isGoogleUser(user: User | null): boolean {
  if (!user) return false;
  
  // Check if user has Google provider metadata
  return !!(
    user.user_metadata?.avatar_url || 
    user.user_metadata?.picture ||
    user.app_metadata?.provider === 'google'
  );
}

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Profile } from '../types/database';
import { SAMPLE_PROFILE, SAMPLE_DIRECTORY_PROFILES } from './mockData';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.startsWith('http') && 
  !supabaseUrl.includes('placeholder')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

// Local storage key for offline / preview fallback
const LOCAL_PROFILES_KEY = 'caliber_profiles';

function buildDefaultLocalProfiles(): Record<string, Profile> {
  const initial: Record<string, Profile> = {};
  SAMPLE_DIRECTORY_PROFILES.forEach((p) => {
    initial[p.username.toLowerCase()] = p;
  });
  return initial;
}

export function getLocalProfiles(): Record<string, Profile> {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILES_KEY);
    if (!raw) {
      const initial = buildDefaultLocalProfiles();
      localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Record<string, Profile>;
    // Ensure sample directory profiles are present if missing
    let changed = false;
    SAMPLE_DIRECTORY_PROFILES.forEach((p) => {
      const key = p.username.toLowerCase();
      if (!parsed[key]) {
        parsed[key] = p;
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return buildDefaultLocalProfiles();
  }
}

export function saveLocalProfile(profile: Profile): void {
  try {
    const profiles = getLocalProfiles();
    profiles[profile.username.toLowerCase()] = profile;
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(profiles));
  } catch (err) {
    console.error('Failed to save to local storage', err);
  }
}

/**
 * Fetch profile by username (Public view)
 */
export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const cleanUsername = username.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', cleanUsername)
      .maybeSingle();

    if (error) {
      console.warn('Supabase fetch error, checking local store:', error.message);
    } else if (data) {
      return data as Profile;
    }
  }

  // Fallback to local storage (or sample data)
  const localProfiles = getLocalProfiles();
  if (localProfiles[cleanUsername]) {
    return localProfiles[cleanUsername];
  }
  if (cleanUsername === 'rohankulkarni' || cleanUsername === 'alexchen') {
    return SAMPLE_PROFILE;
  }
  return null;
}

/**
 * Fetch profile for currently logged in user
 */
export async function getCurrentUserProfile(userId: string): Promise<Profile | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Error fetching current user profile:', error.message);
    } else if (data) {
      return data as Profile;
    }
  }

  // Check local store
  const localProfiles = getLocalProfiles();
  const match = Object.values(localProfiles).find(p => p.id === userId);
  return match || null;
}

/**
 * Upsert / Save user profile
 */
export async function upsertUserProfile(profile: Profile): Promise<{ success: boolean; error?: string }> {
  // Always update local store for instant offline responsiveness
  saveLocalProfile(profile);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: profile.id,
        username: profile.username.trim().toLowerCase(),
        full_name: profile.full_name,
        role: profile.role,
        headline: profile.headline || '',
        bio: profile.bio || '',
        location: profile.location || '',
        avatar_url: profile.avatar_url || '',
        contact_email: profile.contact_email || '',
        website_url: profile.website_url || '',
        github_url: profile.github_url || '',
        linkedin_url: profile.linkedin_url || '',
        intro_video_url: profile.intro_video_url || '',
        skills: profile.skills || [], // text[] in Postgres
        experiences: profile.experiences || [], // jsonb
        education: profile.education || [], // jsonb
        projects: profile.projects || [], // jsonb
        profile_strength_score: profile.profile_strength_score || 0,
        credits_remaining: profile.credits_remaining ?? 2,
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

    if (error) {
      return { success: false, error: error.message };
    }
  }

  return { success: true };
}

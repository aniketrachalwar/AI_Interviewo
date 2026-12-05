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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Normalizes a profile row from Supabase/local storage so nullable DB columns
 * never cause runtime errors (e.g. Google OAuth rows created with null username).
 */
export function normalizeProfile(raw: Partial<Profile> & { id: string }): Profile {
  return {
    id: raw.id,
    username: typeof raw.username === 'string' ? raw.username.trim().toLowerCase() : '',
    full_name: typeof raw.full_name === 'string' ? raw.full_name : '',
    role: raw.role === 'employer' ? 'employer' : 'candidate',
    headline: typeof raw.headline === 'string' ? raw.headline : '',
    bio: typeof raw.bio === 'string' ? raw.bio : '',
    location: typeof raw.location === 'string' ? raw.location : '',
    avatar_url: typeof raw.avatar_url === 'string' ? raw.avatar_url : '',
    contact_email: typeof raw.contact_email === 'string' ? raw.contact_email : '',
    website_url: typeof raw.website_url === 'string' ? raw.website_url : '',
    github_url: typeof raw.github_url === 'string' ? raw.github_url : '',
    linkedin_url: typeof raw.linkedin_url === 'string' ? raw.linkedin_url : '',
    intro_video_url: typeof raw.intro_video_url === 'string' ? raw.intro_video_url : '',
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    experiences: Array.isArray(raw.experiences) ? raw.experiences : [],
    education: Array.isArray(raw.education) ? raw.education : [],
    projects: Array.isArray(raw.projects) ? raw.projects : [],
    profile_strength_score: typeof raw.profile_strength_score === 'number' ? raw.profile_strength_score : 0,
    credits_remaining: typeof raw.credits_remaining === 'number' ? raw.credits_remaining : 2,
    created_at: raw.created_at,
    updated_at: raw.updated_at
  };
}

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
    // Ensure sample directory profiles are present and migrate legacy sample video URLs
    let changed = false;
    SAMPLE_DIRECTORY_PROFILES.forEach((p) => {
      const key = p.username.toLowerCase();
      if (!parsed[key]) {
        parsed[key] = p;
        changed = true;
      } else if (
        parsed[key].id?.startsWith('sample-') &&
        (parsed[key].intro_video_url === '/videos/interview-guide.mp4' ||
          parsed[key].intro_video_url?.includes('dQw4w9WgXcQ'))
      ) {
        parsed[key].intro_video_url = p.intro_video_url;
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
    const key = (profile.username || profile.id || '').trim().toLowerCase();
    if (!key) return;
    const profiles = getLocalProfiles();
    profiles[key] = normalizeProfile(profile);
    localStorage.setItem(LOCAL_PROFILES_KEY, JSON.stringify(profiles));
  } catch (err) {
    console.error('Failed to save to local storage', err);
  }
}

export function getLocalProfileByEmail(email: string): Profile | null {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return null;
  const localProfiles = getLocalProfiles();
  const match = Object.values(localProfiles).find(
    (p) => (p.contact_email || '').trim().toLowerCase() === cleanEmail
  );
  return match ? normalizeProfile(match) : null;
}

/**
 * Fetch profile by username (Public view), with UUID fallback for legacy/incomplete rows
 */
export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const raw = (username || '').trim();
  const cleanUsername = raw.toLowerCase();
  if (!cleanUsername) return null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', cleanUsername)
      .maybeSingle();

    if (error) {
      console.warn('Supabase fetch error, checking local store:', error.message);
    } else if (data) {
      return normalizeProfile(data as Partial<Profile> & { id: string });
    }

    // Fallback: allow opening a profile by UUID if its username was not set yet
    if (UUID_REGEX.test(raw)) {
      const { data: byId, error: byIdError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', raw)
        .maybeSingle();

      if (!byIdError && byId) {
        return normalizeProfile(byId as Partial<Profile> & { id: string });
      }
    }
  }

  // Fallback to local storage (or sample data)
  const localProfiles = getLocalProfiles();
  if (localProfiles[cleanUsername]) {
    return normalizeProfile(localProfiles[cleanUsername]);
  }
  const byIdLocal = Object.values(localProfiles).find((p) => p.id === raw);
  if (byIdLocal) {
    return normalizeProfile(byIdLocal);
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
  if (!userId) return null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      console.warn('Error fetching current user profile:', error.message);
    } else if (data) {
      return normalizeProfile(data as Partial<Profile> & { id: string });
    }
  }

  // Check local store
  const localProfiles = getLocalProfiles();
  const match = Object.values(localProfiles).find((p) => p.id === userId);
  return match ? normalizeProfile(match) : null;
}

/**
 * Upsert / Save user profile
 */
export async function upsertUserProfile(profile: Profile): Promise<{ success: boolean; error?: string }> {
  const safeUsername = (profile.username || `user_${profile.id.slice(0, 6)}`).trim().toLowerCase();
  const normalized = normalizeProfile({ ...profile, username: safeUsername });

  // Always update local store for instant offline responsiveness
  saveLocalProfile(normalized);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: normalized.id,
        username: normalized.username,
        full_name: normalized.full_name,
        role: normalized.role,
        headline: normalized.headline,
        bio: normalized.bio,
        location: normalized.location,
        avatar_url: normalized.avatar_url,
        contact_email: normalized.contact_email,
        website_url: normalized.website_url,
        github_url: normalized.github_url,
        linkedin_url: normalized.linkedin_url,
        intro_video_url: normalized.intro_video_url,
        skills: normalized.skills, // text[] in Postgres
        experiences: normalized.experiences, // jsonb
        education: normalized.education, // jsonb
        projects: normalized.projects, // jsonb
        profile_strength_score: normalized.profile_strength_score,
        credits_remaining: normalized.credits_remaining,
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

    if (error) {
      return { success: false, error: error.message };
    }
  }

  return { success: true };
}

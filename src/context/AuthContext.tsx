import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, getCurrentUserProfile, upsertUserProfile, getProfileByUsername, saveLocalProfile } from '../lib/supabaseClient';
import { Profile, UserRole } from '../types/database';
import { SAMPLE_PROFILE } from '../lib/mockData';
import { calculateProfileScore } from '../lib/scoreCalculator';
import { generateInitialsAvatar } from '../lib/avatarHelper';

interface AuthUser {
  id: string;
  email?: string;
  role: UserRole;
  username: string;
  full_name: string;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isConfigured: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (params: { email: string; password: string; role: UserRole; fullName: string; username: string }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ success: boolean; error?: string }>;
  syncProfileMetrics: (metrics: { credits_remaining?: number; profile_strength_score?: number }) => void;
  refreshProfile: () => Promise<void>;
  switchToDemoCandidate: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_SESSION_KEY = 'caliber_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize session
  useEffect(() => {
    async function initAuth() {
      try {
        if (isSupabaseConfigured && supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const dbProfile = await getCurrentUserProfile(session.user.id);
            const userRole = (dbProfile?.role || (session.user.user_metadata?.role as UserRole) || 'candidate');
            const username = dbProfile?.username || session.user.user_metadata?.username || `user_${session.user.id.slice(0, 6)}`;
            const fullName = dbProfile?.full_name || session.user.user_metadata?.full_name || 'Member';

            setUser({
              id: session.user.id,
              email: session.user.email,
              role: userRole,
              username,
              full_name: fullName
            });

            if (dbProfile) {
              setProfile(dbProfile);
            }
          }

          // Listen for auth state changes
          supabase.auth.onAuthStateChange(async (event, currentSession) => {
            if (currentSession?.user) {
              const dbProfile = await getCurrentUserProfile(currentSession.user.id);
              setUser({
                id: currentSession.user.id,
                email: currentSession.user.email,
                role: (dbProfile?.role || currentSession.user.user_metadata?.role || 'candidate') as UserRole,
                username: dbProfile?.username || currentSession.user.user_metadata?.username || `user_${currentSession.user.id.slice(0, 6)}`,
                full_name: dbProfile?.full_name || currentSession.user.user_metadata?.full_name || 'Member'
              });
              if (dbProfile) setProfile(dbProfile);
            } else if (event === 'SIGNED_OUT') {
              setUser(null);
              setProfile(null);
            }
          });
        } else {
          // Local demo session check
          const localSession = localStorage.getItem(LOCAL_SESSION_KEY);
          if (localSession) {
            const parsed = JSON.parse(localSession) as AuthUser;
            setUser(parsed);
            const p = await getCurrentUserProfile(parsed.id) || await getProfileByUsername(parsed.username);
            if (p) {
              setProfile(p);
            } else {
              setProfile(SAMPLE_PROFILE);
            }
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { success: false, error: error.message };

        if (data.user) {
          const dbProfile = await getCurrentUserProfile(data.user.id);
          const role = (dbProfile?.role || data.user.user_metadata?.role || 'candidate') as UserRole;
          const username = dbProfile?.username || data.user.user_metadata?.username || `user_${data.user.id.slice(0, 6)}`;
          const fullName = dbProfile?.full_name || data.user.user_metadata?.full_name || 'Member';

          const authUser: AuthUser = {
            id: data.user.id,
            email: data.user.email,
            role,
            username,
            full_name: fullName
          };
          setUser(authUser);
          if (dbProfile) setProfile(dbProfile);
          return { success: true };
        }
      }

      // Offline / Demo fallback
      const demoUser: AuthUser = {
        id: 'local-user-' + Date.now(),
        email,
        role: 'candidate',
        username: email.split('@')[0].replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase(),
        full_name: email.split('@')[0]
      };
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(demoUser));
      setUser(demoUser);

      // Create initial local profile
      const newProfile: Profile = {
        id: demoUser.id,
        username: demoUser.username,
        full_name: demoUser.full_name,
        role: 'candidate',
        headline: 'Aspiring Software Professional',
        bio: '',
        location: '',
        avatar_url: generateInitialsAvatar(demoUser.full_name),
        contact_email: email,
        website_url: '',
        github_url: '',
        linkedin_url: '',
        intro_video_url: '',
        skills: ['React', 'JavaScript'],
        experiences: [],
        education: [],
        projects: [],
        profile_strength_score: 15,
        credits_remaining: 2
      };
      await upsertUserProfile(newProfile);
      setProfile(newProfile);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async ({
    email,
    password,
    role,
    fullName,
    username
  }: {
    email: string;
    password: string;
    role: UserRole;
    fullName: string;
    username: string;
  }) => {
    setIsLoading(true);
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_');

    try {
      if (isSupabaseConfigured && supabase) {
        // Check if username taken
        const existing = await getProfileByUsername(cleanUsername);
        if (existing) {
          return { success: false, error: `Username @${cleanUsername} is already taken. Please choose another.` };
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role,
              full_name: fullName.trim(),
              username: cleanUsername
            }
          }
        });

        if (error) return { success: false, error: error.message };

        if (data.user) {
          const newProfile: Profile = {
            id: data.user.id,
            username: cleanUsername,
            full_name: fullName.trim(),
            role,
            headline: '',
            bio: '',
            location: '',
            avatar_url: generateInitialsAvatar(fullName),
            contact_email: email,
            website_url: '',
            github_url: '',
            linkedin_url: '',
            intro_video_url: '',
            skills: [],
            experiences: [],
            education: [],
            projects: [],
            profile_strength_score: 0,
            credits_remaining: 2
          };

          await upsertUserProfile(newProfile);
          setProfile(newProfile);

          const authUser: AuthUser = {
            id: data.user.id,
            email: data.user.email,
            role,
            username: cleanUsername,
            full_name: fullName.trim()
          };
          setUser(authUser);
          return { success: true };
        }
      }

      // Offline / Demo fallback signup
      const mockId = 'usr_' + Math.random().toString(36).substring(2, 9);
      const authUser: AuthUser = {
        id: mockId,
        email,
        role,
        username: cleanUsername,
        full_name: fullName.trim()
      };
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(authUser));
      setUser(authUser);

      const initialProfile: Profile = {
        id: mockId,
        username: cleanUsername,
        full_name: fullName.trim(),
        role,
        headline: role === 'candidate' ? 'Software Engineer' : 'Hiring Manager',
        bio: 'Building clarity, presence, and verified readiness on Caliber.',
        location: '',
        avatar_url: generateInitialsAvatar(fullName),
        contact_email: email,
        website_url: '',
        github_url: '',
        linkedin_url: '',
        intro_video_url: '',
        skills: role === 'candidate' ? ['Problem Solving', 'Communication'] : ['Talent Evaluation', 'Hiring'],
        experiences: [],
        education: [],
        projects: [],
        profile_strength_score: 10,
        credits_remaining: 2
      };

      await upsertUserProfile(initialProfile);
      setProfile(initialProfile);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed' };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'Google sign-in is currently unavailable. Please sign in with email.' };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
    if (error) return { success: false, error: error.message };
    return { success: true };
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
      localStorage.removeItem(LOCAL_SESSION_KEY);
      setUser(null);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user && !profile) {
      return { success: false, error: 'User is not authenticated' };
    }

    const current = profile || SAMPLE_PROFILE;
    const merged: Profile = {
      ...current,
      ...updates,
      id: user?.id || current.id,
      updated_at: new Date().toISOString()
    };

    // Recalculate score while preserving any earned AI Coach score
    const existingPhase1 = calculateProfileScore(current, 0).phase1Total;
    const preservedInterviewScore = Math.max(
      0,
      Math.min(45, (current.profile_strength_score || 0) - existingPhase1)
    );
    const scoreBreakdown = calculateProfileScore(merged, preservedInterviewScore);
    merged.profile_strength_score = Math.max(
      updates.profile_strength_score ?? 0,
      scoreBreakdown.total
    );

    const res = await upsertUserProfile(merged);
    if (res.success) {
      setProfile(merged);
    }
    return res;
  };

  const syncProfileMetrics = (metrics: { credits_remaining?: number; profile_strength_score?: number }) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        ...metrics,
        updated_at: new Date().toISOString()
      };
      saveLocalProfile(next);
      return next;
    });
  };

  const refreshProfile = async () => {
    if (!user) return;
    const p = await getCurrentUserProfile(user.id);
    if (p) setProfile(p);
  };

  const switchToDemoCandidate = () => {
    const demoUser: AuthUser = {
      id: SAMPLE_PROFILE.id,
      email: SAMPLE_PROFILE.contact_email,
      role: 'candidate',
      username: SAMPLE_PROFILE.username,
      full_name: SAMPLE_PROFILE.full_name
    };
    localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    setProfile(SAMPLE_PROFILE);
    saveLocalProfile(SAMPLE_PROFILE);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoading,
        isAuthenticated: Boolean(user),
        isConfigured: isSupabaseConfigured,
        login,
        signup,
        loginWithGoogle,
        logout,
        updateProfile,
        syncProfileMetrics,
        refreshProfile,
        switchToDemoCandidate
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

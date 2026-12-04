import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  supabase,
  isSupabaseConfigured,
  getCurrentUserProfile,
  upsertUserProfile,
  getProfileByUsername,
  getLocalProfileByEmail,
  saveLocalProfile,
  normalizeProfile
} from '../lib/supabaseClient';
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

export interface AuthActionResult {
  success: boolean;
  error?: string;
  code?: 'email_not_confirmed' | 'invalid_credentials' | 'already_exists';
  requiresEmailConfirmation?: boolean;
  message?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isConfigured: boolean;
  authError: string | null;
  clearAuthError: () => void;
  isPasswordRecovery: boolean;
  clearPasswordRecovery: () => void;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  signup: (params: {
    email: string;
    password: string;
    role: UserRole;
    fullName: string;
    username: string;
  }) => Promise<AuthActionResult>;
  loginWithGoogle: (redirectPath?: string) => Promise<AuthActionResult>;
  resendConfirmationEmail: (email: string) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ success: boolean; error?: string }>;
  syncProfileMetrics: (metrics: { credits_remaining?: number; profile_strength_score?: number }) => void;
  refreshProfile: () => Promise<void>;
  switchToDemoCandidate: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_SESSION_KEY = 'caliber_session';
const OAUTH_REDIRECT_KEY = 'caliber_oauth_redirect';

function parseOAuthErrorFromUrl(): string | null {
  const searchParams = new URLSearchParams(window.location.search);
  const hashRaw = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
  const hashParams = new URLSearchParams(hashRaw);

  const error = searchParams.get('error') || hashParams.get('error');
  const description = searchParams.get('error_description') || hashParams.get('error_description');

  if (!error && !description) return null;

  // Clean OAuth error parameters from URL so refreshes don't replay stale errors
  window.history.replaceState({}, document.title, window.location.pathname);

  if (description) {
    return decodeURIComponent(description.replace(/\+/g, ' '));
  }
  if (error === 'access_denied') {
    return 'Google sign-in was cancelled.';
  }
  return `Authentication failed (${error}). Please try again.`;
}

function buildFallbackUsername(rawSource: string, userId: string): string {
  const base = rawSource
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 18);
  if (base.length >= 2) {
    return base;
  }
  return `user_${userId.slice(0, 6)}`;
}

function toAuthUser(supaUser: SupabaseUser, hydrated?: Profile | null): AuthUser {
  const meta = supaUser.user_metadata || {};
  const role: UserRole =
    hydrated?.role === 'employer' || meta.role === 'employer' ? 'employer' : 'candidate';
  const username =
    hydrated?.username ||
    (typeof meta.username === 'string' && meta.username.trim()) ||
    `user_${supaUser.id.slice(0, 6)}`;
  const fullName =
    hydrated?.full_name ||
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    supaUser.email?.split('@')[0] ||
    'Member';

  return {
    id: supaUser.id,
    email: supaUser.email,
    role,
    username,
    full_name: fullName
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);

  const inFlightHydrations = useRef<Map<string, Promise<Profile>>>(new Map());
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const clearPasswordRecovery = useCallback(() => setIsPasswordRecovery(false), []);

  /**
   * Loads the user's profile from Supabase, or creates/repairs it if missing
   * or incomplete (for example, Google OAuth users whose DB trigger left username null).
   */
  const ensureUserProfile = useCallback(async (supaUser: SupabaseUser): Promise<Profile> => {
    const pending = inFlightHydrations.current.get(supaUser.id);
    if (pending) return pending;

    const task = (async (): Promise<Profile> => {
      const meta = supaUser.user_metadata || {};
      const existing = await getCurrentUserProfile(supaUser.id);

      const resolvedFullName = (
        existing?.full_name ||
        (typeof meta.full_name === 'string' ? meta.full_name : '') ||
        (typeof meta.name === 'string' ? meta.name : '') ||
        supaUser.email?.split('@')[0] ||
        'Member'
      ).trim();

      const resolvedRole: UserRole =
        existing?.role === 'employer' || meta.role === 'employer' ? 'employer' : 'candidate';

      const oauthAvatar =
        (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
        (typeof meta.picture === 'string' && meta.picture) ||
        '';

      const resolvedAvatar =
        existing?.avatar_url || oauthAvatar || generateInitialsAvatar(resolvedFullName);

      const resolvedEmail = existing?.contact_email || supaUser.email || '';

      if (existing && existing.username) {
        const needsBackfill =
          (!existing.avatar_url && Boolean(oauthAvatar)) ||
          (!existing.contact_email && Boolean(supaUser.email)) ||
          (!existing.full_name && Boolean(resolvedFullName));

        const hydrated = normalizeProfile({
          ...existing,
          full_name: resolvedFullName,
          role: resolvedRole,
          avatar_url: resolvedAvatar,
          contact_email: resolvedEmail
        });

        if (needsBackfill) {
          await upsertUserProfile(hydrated);
        } else {
          saveLocalProfile(hydrated);
        }
        return hydrated;
      }

      // Profile row does not exist yet or was created without a username (e.g. Google OAuth trigger)
      const sourceHandle =
        (typeof meta.username === 'string' && meta.username) ||
        supaUser.email?.split('@')[0] ||
        resolvedFullName;
      const baseUsername = buildFallbackUsername(sourceHandle, supaUser.id);

      let chosenUsername = baseUsername;
      const taken = await getProfileByUsername(baseUsername);
      if (taken && taken.id !== supaUser.id) {
        chosenUsername = `${baseUsername}_${supaUser.id.slice(0, 4)}`;
      }

      const hydrated = normalizeProfile({
        ...(existing || {}),
        id: supaUser.id,
        username: chosenUsername,
        full_name: resolvedFullName,
        role: resolvedRole,
        avatar_url: resolvedAvatar,
        contact_email: resolvedEmail,
        credits_remaining: existing?.credits_remaining ?? 2,
        profile_strength_score: existing?.profile_strength_score ?? 0
      });

      const saveRes = await upsertUserProfile(hydrated);
      if (
        !saveRes.success &&
        saveRes.error &&
        (saveRes.error.includes('23505') ||
          saveRes.error.toLowerCase().includes('unique') ||
          saveRes.error.toLowerCase().includes('duplicate'))
      ) {
        const fallbackProfile = {
          ...hydrated,
          username: `${baseUsername.slice(0, 14)}_${supaUser.id.slice(0, 6)}`
        };
        await upsertUserProfile(fallbackProfile);
        return fallbackProfile;
      }

      return hydrated;
    })();

    inFlightHydrations.current.set(supaUser.id, task);
    try {
      return await task;
    } finally {
      inFlightHydrations.current.delete(supaUser.id);
    }
  }, []);

  const applyAuthenticatedUser = useCallback(
    async (supaUser: SupabaseUser) => {
      // Set basic user immediately so UI knows a session exists
      if (isMountedRef.current) {
        setUser((prev) => (prev?.id === supaUser.id ? prev : toAuthUser(supaUser)));
      }
      const hydrated = await ensureUserProfile(supaUser);
      if (isMountedRef.current) {
        setProfile(hydrated);
        setUser(toAuthUser(supaUser, hydrated));
      }
      return hydrated;
    },
    [ensureUserProfile]
  );

  // Initialize session and subscribe to auth state changes
  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;

    async function initAuth() {
      try {
        const urlError = parseOAuthErrorFromUrl();
        if (urlError) {
          sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
          if (isMountedRef.current) {
            setAuthError(urlError);
            if (window.location.pathname !== '/login') {
              navigate('/login', { replace: true });
            }
          }
        }

        if (isSupabaseConfigured && supabase) {
          const {
            data: { session },
            error: sessionError
          } = await supabase.auth.getSession();

          if (sessionError) {
            console.warn('Auth session check error:', sessionError.message);
          }

          if (session?.user && isMountedRef.current) {
            await applyAuthenticatedUser(session.user);
            const pendingRedirect = sessionStorage.getItem(OAUTH_REDIRECT_KEY);
            if (pendingRedirect) {
              sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
              if (window.location.pathname !== pendingRedirect) {
                navigate(pendingRedirect, { replace: true });
              }
            }
          }

          // Keep onAuthStateChange callback synchronous (defer async DB queries with setTimeout)
          // to avoid @supabase/supabase-js v2 auth lock deadlocks.
          const { data } = supabase.auth.onAuthStateChange((event, currentSession) => {
            if (!isMountedRef.current) return;

            if (event === 'PASSWORD_RECOVERY') {
              setIsPasswordRecovery(true);
            }

            if (currentSession?.user) {
              const supaUser = currentSession.user;
              setUser((prev) => (prev?.id === supaUser.id ? prev : toAuthUser(supaUser)));

              window.setTimeout(() => {
                if (!isMountedRef.current) return;
                void applyAuthenticatedUser(supaUser).then(() => {
                  if (!isMountedRef.current) return;
                  if (event === 'SIGNED_IN') {
                    const pendingRedirect = sessionStorage.getItem(OAUTH_REDIRECT_KEY);
                    if (pendingRedirect) {
                      sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
                      if (window.location.pathname !== pendingRedirect) {
                        navigate(pendingRedirect, { replace: true });
                      }
                    }
                  }
                });
              }, 0);
            } else if (event === 'SIGNED_OUT') {
              localStorage.removeItem(LOCAL_SESSION_KEY);
              setUser(null);
              setProfile(null);
              setIsPasswordRecovery(false);
            }
          });
          subscription = data.subscription;
        } else {
          // Local demo session check
          const localSession = localStorage.getItem(LOCAL_SESSION_KEY);
          if (localSession) {
            const parsed = JSON.parse(localSession) as AuthUser;
            setUser(parsed);
            const p =
              (await getCurrentUserProfile(parsed.id)) ||
              (await getProfileByUsername(parsed.username));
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
        if (isMountedRef.current) {
          setIsLoading(false);
        }
      }
    }

    initAuth();

    return () => {
      subscription?.unsubscribe();
    };
  }, [applyAuthenticatedUser, navigate]);

  const login = async (email: string, password: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim().toLowerCase();
    setAuthError(null);

    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password
        });

        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('email not confirmed')) {
            return {
              success: false,
              code: 'email_not_confirmed',
              error:
                'Your email address has not been confirmed yet. Check your inbox for the verification link, or resend it below.'
            };
          }
          if (msg.includes('invalid login credentials')) {
            return {
              success: false,
              code: 'invalid_credentials',
              error:
                'Incorrect email or password. If you originally registered with Google, please use "Continue with Google" below.'
            };
          }
          return { success: false, error: error.message };
        }

        if (!data.user || !data.session) {
          return { success: false, error: 'Unable to sign in. Please try again.' };
        }

        await applyAuthenticatedUser(data.user);
        return { success: true };
      }

      // Offline / Demo fallback (only when Supabase is not configured)
      const existingLocal = getLocalProfileByEmail(cleanEmail);
      if (existingLocal) {
        const authUser: AuthUser = {
          id: existingLocal.id,
          email: cleanEmail,
          role: existingLocal.role,
          username: existingLocal.username,
          full_name: existingLocal.full_name
        };
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(authUser));
        setUser(authUser);
        setProfile(existingLocal);
        return { success: true };
      }

      const username = buildFallbackUsername(cleanEmail.split('@')[0], String(Date.now()));
      const demoUser: AuthUser = {
        id: 'local-user-' + Date.now(),
        email: cleanEmail,
        role: 'candidate',
        username,
        full_name: cleanEmail.split('@')[0]
      };
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(demoUser));
      setUser(demoUser);

      const newProfile = normalizeProfile({
        id: demoUser.id,
        username: demoUser.username,
        full_name: demoUser.full_name,
        role: 'candidate',
        headline: 'Aspiring Software Professional',
        avatar_url: generateInitialsAvatar(demoUser.full_name),
        contact_email: cleanEmail,
        skills: ['React', 'JavaScript'],
        profile_strength_score: 15,
        credits_remaining: 2
      });
      await upsertUserProfile(newProfile);
      setProfile(newProfile);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login failed' };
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
  }): Promise<AuthActionResult> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanUsername = username
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');

    if (cleanUsername.length < 2) {
      return {
        success: false,
        error: 'Dossier handle must be at least 2 characters (letters, numbers, _ or -).'
      };
    }

    setAuthError(null);

    try {
      if (isSupabaseConfigured && supabase) {
        const existing = await getProfileByUsername(cleanUsername);
        if (existing) {
          return {
            success: false,
            error: `Username @${cleanUsername} is already taken. Please choose another.`
          };
        }

        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              role,
              full_name: cleanName,
              username: cleanUsername
            }
          }
        });

        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('already registered')) {
            return {
              success: false,
              code: 'already_exists',
              error: 'An account with this email already exists. Please sign in instead.'
            };
          }
          return { success: false, error: error.message };
        }

        // Supabase returns a user with empty identities when email already exists and confirmation is enabled
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          return {
            success: false,
            code: 'already_exists',
            error: 'An account with this email already exists. Please sign in instead.'
          };
        }

        // Email confirmation enabled: no session is issued until user clicks the link in their inbox
        if (data.user && !data.session) {
          return {
            success: true,
            requiresEmailConfirmation: true,
            message: `We sent a confirmation link to ${cleanEmail}. Please verify your email, then sign in.`
          };
        }

        if (data.user && data.session) {
          const newProfile = normalizeProfile({
            id: data.user.id,
            username: cleanUsername,
            full_name: cleanName,
            role,
            avatar_url: generateInitialsAvatar(cleanName),
            contact_email: cleanEmail,
            profile_strength_score: 0,
            credits_remaining: 2
          });

          const upsertRes = await upsertUserProfile(newProfile);
          if (!upsertRes.success) {
            return {
              success: false,
              error: upsertRes.error || 'Account created, but could not initialize your profile.'
            };
          }

          setProfile(newProfile);
          setUser(toAuthUser(data.user, newProfile));
          return { success: true };
        }

        return { success: false, error: 'Registration could not be completed. Please try again.' };
      }

      // Offline / Demo fallback signup
      const existingLocal = await getProfileByUsername(cleanUsername);
      if (existingLocal) {
        return {
          success: false,
          error: `Username @${cleanUsername} is already taken. Please choose another.`
        };
      }

      const mockId = 'usr_' + Math.random().toString(36).substring(2, 9);
      const authUser: AuthUser = {
        id: mockId,
        email: cleanEmail,
        role,
        username: cleanUsername,
        full_name: cleanName
      };
      localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(authUser));
      setUser(authUser);

      const initialProfile = normalizeProfile({
        id: mockId,
        username: cleanUsername,
        full_name: cleanName,
        role,
        headline: role === 'candidate' ? 'Software Engineer' : 'Hiring Manager',
        bio: 'Building clarity, presence, and verified readiness on AI Interviewo.',
        avatar_url: generateInitialsAvatar(cleanName),
        contact_email: cleanEmail,
        skills: role === 'candidate' ? ['Problem Solving', 'Communication'] : ['Talent Evaluation', 'Hiring'],
        profile_strength_score: 10,
        credits_remaining: 2
      });

      await upsertUserProfile(initialProfile);
      setProfile(initialProfile);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed' };
    }
  };

  const loginWithGoogle = async (redirectPath?: string): Promise<AuthActionResult> => {
    setAuthError(null);
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Google sign-in is currently unavailable. Please sign in with email.'
      };
    }

    const targetPath = redirectPath && redirectPath.startsWith('/') ? redirectPath : '/builder';
    sessionStorage.setItem(OAUTH_REDIRECT_KEY, targetPath);

    try {
      // Preflight OAuth endpoint so misconfigured providers (e.g. missing Google OAuth secret)
      // surface cleanly in the UI instead of navigating to a raw Supabase JSON error page.
      const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '');
      if (supabaseUrl) {
        try {
          const probe = await fetch(`${supabaseUrl}/auth/v1/authorize?provider=google`, {
            method: 'GET',
            redirect: 'manual'
          });
          if (probe.type !== 'opaqueredirect' && !probe.ok) {
            const errBody = (await probe.json().catch(() => null)) as
              | { msg?: string; error_description?: string }
              | null;
            const rawMsg = errBody?.msg || errBody?.error_description || '';
            sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
            if (
              rawMsg.toLowerCase().includes('missing oauth secret') ||
              rawMsg.toLowerCase().includes('unsupported provider')
            ) {
              return {
                success: false,
                error:
                  'Google sign-in is not configured on the Supabase project yet (missing Google OAuth Client ID/Secret). Please sign in with email & password, or add your Google credentials in Supabase Dashboard → Authentication → Providers → Google.'
              };
            }
            if (rawMsg) {
              return { success: false, error: rawMsg };
            }
          }
        } catch {
          // Proceed to normal OAuth redirect if preflight fails due to browser network policy
        }
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });

      if (error) {
        sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
        return { success: false, error: error.message };
      }

      if (!data?.url) {
        sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
        return { success: false, error: 'Could not start Google sign-in. Please try again.' };
      }

      return { success: true };
    } catch (err: any) {
      sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
      return { success: false, error: err.message || 'Google sign-in failed.' };
    }
  };

  const resendConfirmationEmail = async (email: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { success: false, error: 'Please enter your email address first.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'Email verification is not active in offline preview mode.' };
    }

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: cleanEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/login`
      }
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return {
      success: true,
      message: `Verification email resent to ${cleanEmail}. Please check your inbox and spam folder.`
    };
  };

  const sendPasswordReset = async (email: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      return { success: false, error: 'Please enter your email address.' };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'Password reset is unavailable in offline preview mode.' };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/login`
    });

    if (error) {
      return { success: false, error: error.message };
    }
    return {
      success: true,
      message: `If an account exists for ${cleanEmail}, a password reset link has been sent.`
    };
  };

  const updatePassword = async (newPassword: string): Promise<AuthActionResult> => {
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, error: 'Password update is unavailable in offline preview mode.' };
    }
    if (newPassword.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { success: false, error: error.message };
    }
    setIsPasswordRecovery(false);
    return { success: true, message: 'Your password has been updated.' };
  };

  const logout = async () => {
    sessionStorage.removeItem(OAUTH_REDIRECT_KEY);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!user && !profile) {
      return { success: false, error: 'User is not authenticated' };
    }

    const current = profile || SAMPLE_PROFILE;
    const merged = normalizeProfile({
      ...current,
      ...updates,
      id: user?.id || current.id,
      username: (updates.username ?? current.username) || user?.username || `user_${(user?.id || current.id).slice(0, 6)}`,
      updated_at: new Date().toISOString()
    });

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
      setUser((prev) =>
        prev
          ? {
              ...prev,
              username: merged.username,
              full_name: merged.full_name || prev.full_name,
              role: merged.role
            }
          : prev
      );
    }
    return res;
  };

  const syncProfileMetrics = (metrics: { credits_remaining?: number; profile_strength_score?: number }) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next = normalizeProfile({
        ...prev,
        ...metrics,
        updated_at: new Date().toISOString()
      });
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
        authError,
        clearAuthError,
        isPasswordRecovery,
        clearPasswordRecovery,
        login,
        signup,
        loginWithGoogle,
        resendConfirmationEmail,
        sendPasswordReset,
        updatePassword,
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

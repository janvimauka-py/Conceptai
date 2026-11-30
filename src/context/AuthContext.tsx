import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types/progress';
import {
  supabase,
  isSupabaseConfigured,
  saveLocalGuestProfile,
} from '../services/supabaseClient';
import {
  DEFAULT_USER_PREFERENCES,
  clearActiveSessionOnly,
  deleteAllDataForUser,
  getActiveLocalSessionProfile,
  getUserProfileCache,
  hasReturningUserHistory,
  loginLocalAccount,
  markReturningUser,
  pullUserSnapshotFromVault,
  registerLocalAccount,
  saveLocalAccountProfile,
  setActiveLocalSessionEmail,
} from '../services/userPersistenceService';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isGuest: boolean;
  lastSavedAt: string | null;
  justRegistered: boolean;
  clearJustRegistered: () => void;
  defaultAuthMode: 'signup' | 'login';
  signIn: (email: string, password?: string) => Promise<{ error?: string }>;
  signUp: (
    email: string,
    password?: string,
    displayName?: string,
    phone?: string,
    avatarUrl?: string
  ) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  deleteAccount: () => Promise<{ error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [justRegistered, setJustRegistered] = useState(false);
  const [defaultAuthMode, setDefaultAuthMode] = useState<'signup' | 'login'>(() =>
    hasReturningUserHistory() ? 'login' : 'signup'
  );

  const hydrateSupabaseProfile = async (
    uid: string,
    email: string,
    fallbackMeta?: { display_name?: string; phone?: string; avatar_url?: string }
  ): Promise<UserProfile> => {
    const cached = getUserProfileCache(uid);
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', uid)
          .single();

        if (profile) {
          const resolved: UserProfile = {
            id: uid,
            email: profile.email || email,
            displayName:
              profile.display_name ||
              cached?.displayName ||
              fallbackMeta?.display_name ||
              email.split('@')[0] ||
              'Learner',
            phone: profile.phone || cached?.phone || fallbackMeta?.phone || '',
            avatarUrl: profile.avatar_url || cached?.avatarUrl || fallbackMeta?.avatar_url || '',
            preferredStyle: profile.preferred_style || cached?.preferredStyle || 'cartoon',
            preferredLevel: profile.preferred_level || cached?.preferredLevel || 'simple',
            preferences: {
              ...DEFAULT_USER_PREFERENCES,
              ...(profile.preferences_json || cached?.preferences || {}),
            },
            isGuest: false,
          };
          saveLocalAccountProfile(resolved);
          return resolved;
        }
      } catch {
        // Fallback to cached user profile
      }
    }

    return {
      id: uid,
      email,
      displayName:
        cached?.displayName || fallbackMeta?.display_name || email.split('@')[0] || 'Learner',
      phone: cached?.phone || fallbackMeta?.phone || '',
      avatarUrl: cached?.avatarUrl || fallbackMeta?.avatar_url || '',
      preferredStyle: cached?.preferredStyle || 'cartoon',
      preferredLevel: cached?.preferredLevel || 'simple',
      preferences: { ...DEFAULT_USER_PREFERENCES, ...(cached?.preferences || {}) },
      isGuest: false,
    };
  };

  useEffect(() => {
    let mounted = true;
    async function initAuth() {
      try {
        if (isSupabaseConfigured && supabase) {
          const {
            data: { session },
          } = await supabase.auth.getSession();
          if (session?.user) {
            const hydrated = await hydrateSupabaseProfile(
              session.user.id,
              session.user.email || '',
              session.user.user_metadata
            );
            markReturningUser();
            if (mounted) {
              setUser(hydrated);
              setLoading(false);
            }
            return;
          }
        }
      } catch (err) {
        console.warn('Supabase session lookup error, falling back:', err);
      }

      const activeLocal = getActiveLocalSessionProfile();
      if (activeLocal) {
        markReturningUser();
        if (mounted) setUser(activeLocal);
      } else {
        if (mounted) setUser(null);
      }
      if (mounted) setLoading(false);
    }

    initAuth();

    let unsubscribe: (() => void) | undefined;
    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (!mounted) return;
        if (event === 'SIGNED_OUT') {
          clearActiveSessionOnly();
          setUser(null);
        } else if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
          const hydrated = await hydrateSupabaseProfile(
            session.user.id,
            session.user.email || '',
            session.user.user_metadata
          );
          markReturningUser();
          if (mounted) setUser(hydrated);
        }
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    }

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const signIn = async (email: string, password?: string): Promise<{ error?: string }> => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password?.trim()) {
      return { error: 'Please enter both email and password.' };
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) return { error: error.message };
        if (data.user) {
          const hydrated = await hydrateSupabaseProfile(
            data.user.id,
            data.user.email || cleanEmail,
            data.user.user_metadata
          );
          markReturningUser();
          setJustRegistered(false);
          setUser(hydrated);
        }
        return {};
      } catch (err: any) {
        return { error: err.message || 'Sign in failed' };
      }
    }

    try {
      const res = await fetch('/api/user-vault/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, password }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.profile) {
          setActiveLocalSessionEmail(cleanEmail, json.profile);
          await pullUserSnapshotFromVault(json.profile.id);
          markReturningUser();
          setJustRegistered(false);
          setUser(json.profile);
          return {};
        }
      } else if (res.status === 400 || res.status === 401) {
        const err = await res.json().catch(() => ({}));
        return { error: err.error || 'Incorrect email or password.' };
      }
    } catch {
      // Fall back to local registry if backend unreachable
    }

    const res = loginLocalAccount(cleanEmail, password);
    if (res.error || !res.profile) {
      return { error: res.error || 'Unable to sign in' };
    }
    markReturningUser();
    setJustRegistered(false);
    setUser(res.profile);
    return {};
  };

  const signUp = async (
    email: string,
    password?: string,
    displayName?: string,
    phone?: string,
    avatarUrl?: string
  ): Promise<{ error?: string }> => {
    const cleanEmail = email.trim();
    const cleanName = (displayName || '').trim();
    if (!cleanName) {
      return { error: 'Please enter your full name.' };
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { error: 'Please enter a valid email address.' };
    }
    if (!password || password.length < 6) {
      return { error: 'Password must be at least 6 characters long.' };
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              display_name: cleanName,
              phone: phone || '',
              avatar_url: avatarUrl || '',
            },
          },
        });
        if (error) return { error: error.message };
        if (data.user) {
          const newProfile: UserProfile = {
            id: data.user.id,
            email: data.user.email || cleanEmail,
            displayName: cleanName,
            phone: phone || '',
            avatarUrl: avatarUrl || '',
            preferredStyle: 'cartoon',
            preferredLevel: 'simple',
            preferences: { ...DEFAULT_USER_PREFERENCES },
            isGuest: false,
          };
          await supabase.from('profiles').upsert({
            id: newProfile.id,
            email: newProfile.email,
            display_name: newProfile.displayName,
            phone: newProfile.phone,
            avatar_url: newProfile.avatarUrl,
            preferred_style: newProfile.preferredStyle,
            preferred_level: newProfile.preferredLevel,
            preferences_json: newProfile.preferences,
            updated_at: new Date().toISOString(),
          });
          saveLocalAccountProfile(newProfile);
          setActiveLocalSessionEmail(newProfile.email, newProfile);
          markReturningUser();
          setJustRegistered(true);
          setUser(newProfile);
        }
        return {};
      } catch (err: any) {
        return { error: err.message || 'Sign up failed' };
      }
    }

    try {
      const res = await fetch('/api/user-vault/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          displayName: cleanName,
          phone,
          avatarUrl,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.profile) {
          setActiveLocalSessionEmail(cleanEmail, json.profile);
          markReturningUser();
          setJustRegistered(true);
          setUser(json.profile);
          return {};
        }
      } else if (res.status === 409 || res.status === 400) {
        const err = await res.json().catch(() => ({}));
        return { error: err.error || 'Account already exists. Please Log In.' };
      }
    } catch {
      // Fall back to local registry if backend unreachable
    }

    const res = registerLocalAccount({
      email: cleanEmail,
      password,
      displayName: cleanName,
      phone,
      avatarUrl,
    });
    if (res.error || !res.profile) {
      return { error: res.error || 'Registration failed' };
    }
    markReturningUser();
    setJustRegistered(true);
    setUser(res.profile);
    return {};
  };

  // Clear active session ONLY — never delete any saved user information, require Login next
  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    markReturningUser();
    clearActiveSessionOnly();
    setJustRegistered(false);
    setDefaultAuthMode('login');
    setUser(null);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated: UserProfile = {
      ...user,
      ...updates,
      preferences: updates.preferences
        ? { ...DEFAULT_USER_PREFERENCES, ...(user.preferences || {}), ...updates.preferences }
        : user.preferences || { ...DEFAULT_USER_PREFERENCES },
    };
    setUser(updated);
    setLastSavedAt(new Date().toISOString());

    if (user.isGuest) {
      saveLocalGuestProfile(updated);
    } else {
      saveLocalAccountProfile(updated);
      try {
        await fetch(`/api/user-vault/profile/${encodeURIComponent(updated.id)}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updated),
        });
      } catch {
        // Offline cache already persisted
      }
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.from('profiles').upsert({
            id: updated.id,
            email: updated.email,
            display_name: updated.displayName,
            phone: updated.phone || '',
            avatar_url: updated.avatarUrl || '',
            preferred_style: updated.preferredStyle,
            preferred_level: updated.preferredLevel,
            preferences_json: updated.preferences,
            updated_at: new Date().toISOString(),
          });
        } catch (err) {
          console.warn('Supabase profile upsert fallback to local user cache:', err);
        }
      }
    }
  };

  const deleteAccount = async (): Promise<{ error?: string }> => {
    if (!user) return {};
    const targetId = user.id;
    const targetEmail = user.email;

    if (!user.isGuest && isSupabaseConfigured && supabase) {
      try {
        await supabase.from('ai_chat_history').delete().eq('user_id', targetId);
        await supabase.from('twin_simulations').delete().eq('user_id', targetId);
        await supabase.from('puzzle_attempts').delete().eq('user_id', targetId);
        await supabase.from('daily_challenges').delete().eq('user_id', targetId);
        await supabase.from('user_goals').delete().eq('user_id', targetId);
        await supabase.from('saved_explanations').delete().eq('user_id', targetId);
        await supabase.from('profiles').delete().eq('id', targetId);
        try {
          await supabase.rpc('delete_user_account');
        } catch {
          // RPC optional if not yet migrated in SQL editor
        }
        await supabase.auth.signOut().catch(() => undefined);
      } catch (err: any) {
        return { error: err?.message || 'Error removing cloud account records' };
      }
    }

    try {
      await fetch(`/api/user-vault/account/${encodeURIComponent(targetId)}`, {
        method: 'DELETE',
      });
    } catch {
      // Ignore if backend unreachable
    }

    deleteAllDataForUser(targetId, user.isGuest ? undefined : targetEmail);
    clearActiveSessionOnly();
    setJustRegistered(false);
    setDefaultAuthMode(hasReturningUserHistory() ? 'login' : 'signup');
    setUser(null);
    return {};
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isGuest: Boolean(user?.isGuest),
        lastSavedAt,
        justRegistered,
        clearJustRegistered: () => setJustRegistered(false),
        defaultAuthMode,
        signIn,
        signUp,
        signOut,
        updateProfile,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

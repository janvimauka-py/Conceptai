import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types/progress';
import { supabase, isSupabaseConfigured, getLocalGuestProfile, saveLocalGuestProfile } from '../services/supabaseClient';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isGuest: boolean;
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
  continueAsGuest: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initAuth() {
      try {
        if (isSupabaseConfigured && supabase) {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            // fetch profile
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            setUser({
              id: session.user.id,
              email: session.user.email || '',
              displayName: profile?.display_name || session.user.email?.split('@')[0] || 'Learner',
              phone: profile?.phone || '',
              avatarUrl: profile?.avatar_url || '',
              preferredStyle: profile?.preferred_style || 'cartoon',
              preferredLevel: profile?.preferred_level || 'simple',
              isGuest: false,
            });
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.warn('Supabase session lookup error, using guest fallback:', err);
      }

      // Default to guest profile
      const guest = getLocalGuestProfile();
      setUser(guest);
      setLoading(false);
    }

    initAuth();
  }, []);

  const signIn = async (email: string, password?: string): Promise<{ error?: string }> => {
    if (isSupabaseConfigured && supabase && password) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { error: error.message };
        if (data.user) {
          setUser({
            id: data.user.id,
            email: data.user.email || '',
            displayName: data.user.email?.split('@')[0] || 'Learner',
            preferredStyle: 'cartoon',
            preferredLevel: 'simple',
            isGuest: false,
          });
        }
        return {};
      } catch (err: any) {
        return { error: err.message || 'Sign in failed' };
      }
    }

    // Local simulated auth if no Supabase credentials configured
    const localUser: UserProfile = {
      id: 'user-' + Date.now(),
      email,
      displayName: email.split('@')[0] || 'Explorer',
      preferredStyle: 'cartoon',
      preferredLevel: 'simple',
      isGuest: false,
    };
    localStorage.setItem('conceptai_user_session', JSON.stringify(localUser));
    setUser(localUser);
    return {};
  };

  const signUp = async (
    email: string,
    password?: string,
    displayName?: string,
    phone?: string,
    avatarUrl?: string
  ): Promise<{ error?: string }> => {
    if (isSupabaseConfigured && supabase && password) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName || email.split('@')[0],
              phone: phone || '',
              avatar_url: avatarUrl || '',
            },
          },
        });
        if (error) return { error: error.message };
        if (data.user) {
          setUser({
            id: data.user.id,
            email: data.user.email || '',
            displayName: displayName || data.user.email?.split('@')[0] || 'Learner',
            phone: phone || '',
            avatarUrl: avatarUrl || '',
            preferredStyle: 'cartoon',
            preferredLevel: 'simple',
            isGuest: false,
          });
        }
        return {};
      } catch (err: any) {
        return { error: err.message || 'Sign up failed' };
      }
    }

    const localUser: UserProfile = {
      id: 'user-' + Date.now(),
      email,
      displayName: displayName || email.split('@')[0] || 'Explorer',
      phone: phone || '',
      avatarUrl: avatarUrl || '',
      preferredStyle: 'cartoon',
      preferredLevel: 'simple',
      isGuest: false,
    };
    localStorage.setItem('conceptai_user_session', JSON.stringify(localUser));
    setUser(localUser);
    return {};
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('conceptai_user_session');
    const guest = getLocalGuestProfile();
    setUser(guest);
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    if (user.isGuest) {
      saveLocalGuestProfile(updates);
    } else if (isSupabaseConfigured && supabase) {
      await supabase
        .from('profiles')
        .update({
          display_name: updated.displayName,
          preferred_style: updated.preferredStyle,
          preferred_level: updated.preferredLevel,
        })
        .eq('id', user.id);
    }
  };

  const continueAsGuest = () => {
    const guest = getLocalGuestProfile();
    setUser(guest);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isGuest: Boolean(user?.isGuest),
        signIn,
        signUp,
        signOut,
        updateProfile,
        continueAsGuest,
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

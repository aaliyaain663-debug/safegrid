import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  getCurrentProfile,
  isDemoMode,
  registerCitizen,
  signInWithEmail,
  signOut as serviceSignOut,
  updateProfile as serviceUpdateProfile,
} from '../services/safegridService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await getCurrentProfile();
      setUser(profile);
      setAuthError('');
      return profile;
    } catch (err) {
      setAuthError(err.message || 'Unable to verify session.');
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const profile = await getCurrentProfile();
        if (mounted) setUser(profile);
      } catch (err) {
        if (mounted) setAuthError(err.message || 'Session error');
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    if (!isSupabaseConfigured) {
      return () => {
        mounted = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT') {
        if (mounted) setUser(null);
        return;
      }
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') {
        try {
          const profile = await getCurrentProfile();
          if (mounted) setUser(profile);
        } catch {
          // Keep current state safely
        }
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (credentials) => {
    const profile = await signInWithEmail(credentials);
    setUser(profile);
    return profile;
  }, []);

  const signUp = useCallback(async (payload) => {
    const result = await registerCitizen(payload);
    if (!result?.requiresEmailConfirmation) {
      setUser(result);
    }
    return result;
  }, []);

  const signOut = useCallback(async () => {
    await serviceSignOut();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!user) throw new Error('Not authenticated');
      const updated = await serviceUpdateProfile(user.id, updates);
      setUser(updated);
      return updated;
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        isDemoMode,
        isAuthenticated: Boolean(user),
        isResponder: user?.role === 'responder',
        isCitizen: user?.role === 'citizen',
        signIn,
        signUp,
        signOut,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

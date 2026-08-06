import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { getSupabaseClient } from '../../lib/supabase.js';

export type AuthStatus =
  'initializing' | 'unauthenticated' | 'authenticating' | 'authenticated' | 'error';

interface AuthContextValue {
  status: AuthStatus;
  session: Session | null;
  error: string | null;
  signInAnonymously: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<AuthStatus>('initializing');
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setStatus('error');
      setError('Supabase client is not configured.');
      return;
    }

    let mounted = true;

    // Initial session load
    client.auth.getSession().then(({ data, error: sessionError }) => {
      if (!mounted) return;
      if (sessionError) {
        setStatus('error');
        setError(sessionError.message);
      } else if (data.session) {
        setSession(data.session);
        setStatus('authenticated');
      } else {
        setStatus('unauthenticated');
      }
    });

    // Subscribe to auth state changes
    const { data: subscriptionData } = client.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      if (newSession) {
        setStatus('authenticated');
        setError(null);
      } else {
        // If we explicitly sign out or session expires, we might want to set to unauthenticated,
        // but if we were just 'authenticating' and failed, we don't overwrite the error state here.
        // For simplicity, we just set to unauthenticated if no session.
        if (status !== 'error') {
          setStatus('unauthenticated');
        }
      }
    });

    return () => {
      mounted = false;
      subscriptionData.subscription.unsubscribe();
    };
  }, []);

  const signInAnonymously = async () => {
    if (status === 'authenticating' || status === 'authenticated') return;
    setStatus('authenticating');
    setError(null);

    const client = getSupabaseClient();
    if (!client) {
      setStatus('error');
      setError('Supabase client is not configured.');
      return;
    }

    try {
      const { error: signInError } = await client.auth.signInAnonymously();
      if (signInError) {
        setStatus('error');
        setError(signInError.message);
      }
      // On success, the onAuthStateChange listener will update the status to 'authenticated'
    } catch (err) {
      setStatus('error');
      setError(err instanceof Error ? err.message : 'An unknown error occurred during sign in.');
    }
  };

  return (
    <AuthContext.Provider value={{ status, session, error, signInAnonymously }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

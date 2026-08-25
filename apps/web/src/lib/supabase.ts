import { createClient, SupabaseClient, Session } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export function isSupabaseClientConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey && supabaseUrl.trim().length > 0);
}

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseClientConfigured()) {
    return null;
  }

  if (!supabaseInstance) {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  return supabaseInstance;
}

/**
 * Ensures an active anonymous session exists, refreshing if expired or signing in anonymously if needed.
 * Returns the JWT access token or null with an error message if unconfigured/failed.
 */
export async function getOrCreateAnonymousSession(): Promise<{
  session: Session | null;
  accessToken: string | null;
  userId: string | null;
  error: string | null;
}> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      session: null,
      accessToken: null,
      userId: null,
      error:
        'Supabase client is not configured. Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY.',
    };
  }

  try {
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError) {
      console.warn('Supabase getSession returned error:', sessionError.message);
    }

    const currentSession = sessionData?.session ?? null;

    if (currentSession?.access_token) {
      const expiresAt = currentSession.expires_at; // in seconds
      const isExpired = expiresAt ? expiresAt * 1000 < Date.now() + 60000 : false;

      if (!isExpired) {
        return {
          session: currentSession,
          accessToken: currentSession.access_token,
          userId: currentSession.user.id,
          error: null,
        };
      }

      // Session is expired or expiring soon, attempt refresh
      const { data: refreshData, error: refreshError } = await client.auth.refreshSession();
      if (!refreshError && refreshData.session?.access_token) {
        return {
          session: refreshData.session,
          accessToken: refreshData.session.access_token,
          userId: refreshData.session.user.id,
          error: null,
        };
      }
      console.warn('Supabase refreshSession failed, falling back to signInAnonymously:', refreshError?.message);
    }

    // Sign in anonymously
    const { data: signInData, error: signInError } = await client.auth.signInAnonymously();
    if (signInError || !signInData.session) {
      return {
        session: null,
        accessToken: null,
        userId: null,
        error: signInError?.message || 'Failed to initialize anonymous session.',
      };
    }

    return {
      session: signInData.session,
      accessToken: signInData.session.access_token,
      userId: signInData.session.user.id,
      error: null,
    };
  } catch (err) {
    return {
      session: null,
      accessToken: null,
      userId: null,
      error: err instanceof Error ? err.message : 'Unknown session error',
    };
  }
}

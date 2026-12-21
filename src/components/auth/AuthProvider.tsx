'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { AuthenticatedSession } from '@/lib/auth-session';

interface AuthContextValue {
  session: AuthenticatedSession;
  loading: boolean;
  refreshSession: () => Promise<void>;
  logout: (redirectTo?: string) => Promise<void>;
}

const DEFAULT_SESSION: AuthenticatedSession = {
  authenticated: false,
  role: null,
  userId: null,
  displayName: null,
  email: null,
  dashboardHref: null,
  registrationStatus: null,
};

const AuthContext = createContext<AuthContextValue>({
  session: DEFAULT_SESSION,
  loading: true,
  refreshSession: async () => {},
  logout: async () => {},
});

const AUTH_CHANNEL_NAME = 'bhatiya_auth_sync';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [session, setSession] = useState<AuthenticatedSession>(DEFAULT_SESSION);
  const [loading, setLoading] = useState(true);

  const broadcastAuthChange = useCallback((type: 'LOGIN' | 'LOGOUT') => {
    if (typeof window === 'undefined') return;
    try {
      if ('BroadcastChannel' in window) {
        const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
        channel.postMessage({ type, ts: Date.now() });
        channel.close();
      }
    } catch {
      // Ignore BroadcastChannel errors
    }
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (!res.ok) {
        setSession(DEFAULT_SESSION);
        return;
      }
      const data = await res.json();
      setSession({
        authenticated: Boolean(data.authenticated),
        role: data.role || null,
        userId: data.userId || null,
        displayName: data.displayName || null,
        email: data.email || null,
        dashboardHref: data.dashboardHref || null,
        registrationStatus: data.registrationStatus || null,
      });
    } catch {
      setSession(DEFAULT_SESSION);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(
    async (redirectTo = '/') => {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch {
        // Ignore network errors on logout
      }
      setSession(DEFAULT_SESSION);
      broadcastAuthChange('LOGOUT');
      router.replace(redirectTo);
      router.refresh();
    },
    [broadcastAuthChange, router]
  );

  useEffect(() => {
    void refreshSession();
  }, [refreshSession, pathname]);

  useEffect(() => {
    const handleAuthEvent = () => {
      void refreshSession();
      broadcastAuthChange('LOGIN');
    };
    window.addEventListener('bhatiya-auth-changed', handleAuthEvent);

    let channel: BroadcastChannel | null = null;
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event.data?.type === 'LOGOUT') {
          setSession(DEFAULT_SESSION);
          router.refresh();
        } else {
          void refreshSession();
        }
      };
    }

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshSession();
    });

    return () => {
      window.removeEventListener('bhatiya-auth-changed', handleAuthEvent);
      channel?.close();
      subscription.unsubscribe();
    };
  }, [broadcastAuthChange, refreshSession, router]);

  return (
    <AuthContext.Provider value={{ session, loading, refreshSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthSession() {
  return useContext(AuthContext);
}

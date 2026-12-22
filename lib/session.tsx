'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { isLive, store } from './data';
import { liveSignIn, liveSignOut } from './data/supabase';

export type Session = { role: 'owner' | 'driver'; driverId?: string; name: string };
const KEY = 'fc.session.v1';

type Ctx = {
  session: Session | null;
  ready: boolean;
  loginOwner: () => void;
  loginDriver: (driverId: string, name: string) => void;
  loginLive: (email: string, password: string) => Promise<Session>;
  logout: () => void;
};
const C = createContext<Ctx>(null as unknown as Ctx);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSession(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  const put = useCallback((s: Session | null) => {
    setSession(s);
    try {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    } catch {}
  }, []);

  const value: Ctx = {
    session,
    ready,
    loginOwner: () => put({ role: 'owner', name: 'Andrew' }),
    loginDriver: (driverId, name) => put({ role: 'driver', driverId, name }),
    loginLive: async (email, password) => {
      const s = await liveSignIn(email, password);
      put(s);
      return s;
    },
    logout: () => {
      if (isLive) liveSignOut().catch(() => {});
      put(null);
    },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}

export const useSession = () => useContext(C);

export function resetDemo() {
  store.resetDemo?.();
  if (typeof window !== 'undefined') window.location.href = '/';
}

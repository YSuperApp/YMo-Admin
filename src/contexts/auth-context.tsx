import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';

import { currentSession, loginAdmin, logoutAdmin, type AdminSession } from '../services/admin-auth';

type AuthState = {
  session: AdminSession | null; checking: boolean; sessionError: string;
  login: (email: string, password: string, rememberMe: boolean) => Promise<AdminSession>;
  logout: () => Promise<void>; refresh: () => Promise<void>;
};
const AuthContext = createContext<AuthState | null>(null);
export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AdminSession | null>(null); const [checking, setChecking] = useState(true);
  const [sessionError, setSessionError] = useState(''); const generation = useRef(0); const mounted = useRef(true); const busy = useRef(false);
  const refresh = useCallback(async () => {
    if (busy.current) return;
    const version = generation.current;
    try {
      const current = await currentSession();
      if (mounted.current && version === generation.current) { setSession(current); setSessionError(''); }
    } catch (error) {
      if (mounted.current && version === generation.current) setSessionError(error instanceof Error ? error.message : 'Không thể kiểm tra phiên đăng nhập.');
    } finally { if (mounted.current && version === generation.current) setChecking(false); }
  }, []);
  useEffect(() => {
    mounted.current = true;
    const initialRefresh = setTimeout(() => { void refresh(); }, 0);
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') void refresh(); });
    function onFocus() { void refresh(); }
    if (Platform.OS === 'web') window.addEventListener('focus', onFocus);
    return () => { mounted.current = false; clearTimeout(initialRefresh); subscription.remove(); if (Platform.OS === 'web') window.removeEventListener('focus', onFocus); };
  }, [refresh]);
  const login = useCallback(async (email: string, password: string, remember: boolean) => {
    ++generation.current; busy.current = true; setSessionError('');
    try { const next = await loginAdmin(email, password, remember); if (mounted.current) setSession(next); return next; }
    finally { busy.current = false; if (mounted.current) setChecking(false); }
  }, []);
  const logout = useCallback(async () => {
    ++generation.current; busy.current = true;
    try { await logoutAdmin(); if (mounted.current) { setSession(null); setChecking(false); setSessionError(''); } }
    finally { busy.current = false; }
  }, []);
  const value = useMemo(() => ({session, checking, sessionError, login, logout, refresh}), [session, checking, sessionError, login, logout, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('AuthProvider is required.');
  return auth;
}

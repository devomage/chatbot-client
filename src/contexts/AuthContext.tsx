/* eslint-disable react-refresh/only-export-components -- context module exports provider + hook + getAuthHeaders */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

import { requestConversationTitle } from '../utils/requestConversationTitle';

const STORAGE_KEY = 'gov_chat_access_token';
const STORAGE_KEY_EXPIRES = 'gov_chat_access_token_expires_at';
const STORAGE_KEY_GOOGLE = 'gov_chat_google';
const REVALIDATE_BEFORE_MS = 2 * 60 * 1000; // revalidate 2 min before expiry

export interface AuthUser {
  email: string;
  name?: string;
  picture?: string;
  id?: string;
}

export interface ConversationListItem {
  id: string;
  title: string;
  [key: string]: unknown;
}

interface AuthContextValue {
  user: AuthUser | null;
  conversationList: ConversationListItem[];
  addConversation: (item: ConversationListItem, source?: string) => void;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  login: () => void;
  logout: () => void;
  handleGoogleSuccess: (credential: string) => void;
  getAuthHeaders: () => Record<string, string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token: string | null) {
  try {
    if (token) localStorage.setItem(STORAGE_KEY, token);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

function getStoredExpiresAt(): number | null {
  try {
    const s = localStorage.getItem(STORAGE_KEY_EXPIRES);
    return s ? Number(s) : null;
  } catch {
    return null;
  }
}

function setStoredExpiresAt(ms: number | null) {
  try {
    if (ms != null) localStorage.setItem(STORAGE_KEY_EXPIRES, String(ms));
    else localStorage.removeItem(STORAGE_KEY_EXPIRES);
  } catch {
    // ignore
  }
}

function setStoredGoogle(google: { picture?: string; name?: string } | null) {
  try {
    if (google != null && typeof google === 'object')
      localStorage.setItem(STORAGE_KEY_GOOGLE, JSON.stringify(google));
    else localStorage.removeItem(STORAGE_KEY_GOOGLE);
  } catch {
    // ignore
  }
}

export function getAuthHeaders(): Record<string, string> {
  const token = getStoredToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [conversationList, setConversationList] = useState<ConversationListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const authCheckInFlightRef = useRef(false);

  const fetchMe = useCallback(async (token: string) => {
    if (!token) {
      setUser(null);
      console.log('[conversationList] cleared (no token)');
      setConversationList([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // console.log('[API] GET /api/auth/me — token', token);
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      console.log(
        '%c[API]%c GET /api/auth/me',
        'color: green; font-weight: bold',
        'color: inherit',
        { ok: res.ok, status: res.status, data }
      );
      if (!res.ok) {
        setStoredToken(null);
        setStoredExpiresAt(null);
        setUser(null);
        //console.log('[conversationList] cleared (auth/me !ok)');
        setConversationList([]);
        if (res.status === 403) setError('Account is banned');
        return;
      }
      if (data?.success && data?.user) {
        const u = data.user as AuthUser;
        const g = data?.google;
        setUser({
          ...u,
          name: g?.name ?? u.name,
          picture: g?.picture ?? u.picture,
        });
        const list = Array.isArray(data.conversationList) ? data.conversationList : [];
        //console.log('[conversationList] set from auth/me', list);
        setConversationList(list);
        if (data?.google != null) setStoredGoogle(data.google);
      } else {
        setUser(null);
        //console.log('[conversationList] cleared (auth/me no user)');
        setConversationList([]);
      }
    } catch {
      setUser(null);
      setConversationList([]);
      setError('Cannot reach server. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    const hasToken = typeof token === 'string' && token.trim().length > 0;
    if (!hasToken) {
      if (token !== null) setStoredToken(null);
      setUser(null);
      setLoading(false);
      return;
    }
    // Dedupe: avoid double call from React Strict Mode (or effect re-run)
    if (authCheckInFlightRef.current) return;
    authCheckInFlightRef.current = true;
    fetchMe(token).finally(() => {
      authCheckInFlightRef.current = false;
    });
  }, [fetchMe]);

  useEffect(() => {
    const handleOnline = () => {
      const token = getStoredToken();
      if (typeof token === 'string' && token.trim().length > 0) fetchMe(token);
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [fetchMe]);

  useEffect(() => {
    const token = getStoredToken();
    const hasToken = typeof token === 'string' && token.trim().length > 0;
    const expiresAt = getStoredExpiresAt();
    if (!hasToken || !expiresAt) return;
    const now = Date.now();
    const msUntilRevalidate = expiresAt - now - REVALIDATE_BEFORE_MS;
    if (msUntilRevalidate <= 0) {
      if (authCheckInFlightRef.current) return;
      authCheckInFlightRef.current = true;
      fetchMe(token).finally(() => {
        authCheckInFlightRef.current = false;
      });
      return;
    }
    const t = setTimeout(() => {
      if (authCheckInFlightRef.current) return;
      authCheckInFlightRef.current = true;
      fetchMe(token).finally(() => {
        authCheckInFlightRef.current = false;
      });
    }, msUntilRevalidate);
    return () => clearTimeout(t);
  }, [fetchMe, user]);

  const handleGoogleSuccess = useCallback((credential: string) => {
    if (!credential) return;
    setError(null);
    fetch(`${API_BASE}/api/auth/google-id-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id_token: credential }),
    })
      .then((r) => r.json())
      .then((data) => {
        console.log(
          '%c[API]%c POST /api/auth/google-id-token',
          'color: green; font-weight: bold',
          'color: inherit',
          data
        );
        if (data?.success && data?.access_token) {
          setStoredToken(data.access_token);
          const expiresIn = data?.expires_in;
          if (typeof expiresIn === 'number' && expiresIn > 0) {
            setStoredExpiresAt(Date.now() + expiresIn * 1000);
          } else {
            setStoredExpiresAt(null);
          }
          const u = data.user;
          const g = data?.google ?? null;
          if (u) {
            setUser({
              ...u,
              name: g?.name ?? u.name,
              picture: g?.picture ?? u.picture,
            });
          } else {
            setUser(null);
          }
          const list = Array.isArray(data.conversationList) ? data.conversationList : [];
          // console.log('[conversationList] set from google-id-token', list);
          setConversationList(list);
          if (g != null) setStoredGoogle(g);
          setError(null);
        } else {
          setError(data?.error ?? 'Login failed');
        }
      })
      .catch((err) => {
        console.log(
          '%c[API]%c POST /api/auth/google-id-token',
          'color: green; font-weight: bold',
          'color: inherit',
          { error: err }
        );
        setError('Network error');
      });
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredToken();
    setStoredToken(null);
    setStoredExpiresAt(null);
    setStoredGoogle(null);
    setUser(null);
    // console.log('[conversationList] cleared (logout)');
    setConversationList([]);
    setError(null);
    if (token && API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        console.log(
          '%c[API]%c POST /api/auth/logout',
          'color: green; font-weight: bold',
          'color: inherit',
          { status: res.status, data }
        );
      } catch (e) {
        console.log(
          '%c[API]%c POST /api/auth/logout',
          'color: green; font-weight: bold',
          'color: inherit',
          { error: e }
        );
      }
    }
  }, []);

  const login = useCallback(() => {
    setAuthModalOpen(true);
  }, []);

  const getAuthHeadersCallback = useCallback(() => getAuthHeaders(), []);

  const clearError = useCallback(() => setError(null), []);

  const addConversation = useCallback((item: ConversationListItem, source?: string) => {
    console.log('[conversationList] add from:', source ?? '(unknown)', item);
    setConversationList((prev) => {
      const without = prev.filter((c) => c.id !== item.id);
      const next = [item, ...without];
      return next;
    });
    const needsTitle = (item.title == null || item.title === '') && API_BASE;
    if (needsTitle) {
      requestConversationTitle(item.id, {
        apiBase: API_BASE,
        getAuthHeaders: getAuthHeadersCallback,
        onText: (title) => {
          setConversationList((prev) =>
            prev.map((c) => (c.id === item.id ? { ...c, title } : c))
          );
        },
      });
    }
  }, [getAuthHeadersCallback]);

  const value = useMemo(
    () => ({
      user,
      conversationList,
      addConversation,
      loading,
      error,
      clearError,
      authModalOpen,
      setAuthModalOpen,
      login,
      logout,
      handleGoogleSuccess,
      getAuthHeaders: getAuthHeadersCallback,
    }),
    [
      user,
      conversationList,
      addConversation,
      loading,
      error,
      clearError,
      authModalOpen,
      login,
      logout,
      handleGoogleSuccess,
      getAuthHeadersCallback,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (value == null) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return value;
}

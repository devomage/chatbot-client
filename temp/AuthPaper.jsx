import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  darken,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Modal,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { GoogleLogin } from "@react-oauth/google";
import { green, grey, indigo, orange, purple, red } from "@mui/material/colors";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || "";

const STORAGE_KEY = "gov_chat_access_token";
const STORAGE_KEY_EXPIRES = "gov_chat_access_token_expires_at";
const STORAGE_KEY_GOOGLE = "gov_chat_google";
const REVALIDATE_BEFORE_MS = 2 * 60 * 1000; // revalidate 2 min before expiry

function GoogleProfile({ googleAuth }) {
  return (
    <Stack
      direction="row"
      spacing={1.2}
      sx={{
        alignItems: "center",
      }}
    >
      <Avatar src={googleAuth.picture} alt={googleAuth.name} />

      <Stack
        sx={{
          overflow: "hidden",
          // border: "2px solid",
          // borderColor: "white",
        }}
      >
        <Typography variant="body2" noWrap>
          {googleAuth.name}
        </Typography>
        <Typography variant="caption">Free</Typography>
      </Stack>

      <Box sx={{ flex: 1 }} />
      <Chip
        label="Upgrade"
        size="small"
        variant="outlined"
        onClick={(e) => e.stopPropagation()}
        sx={{
          position: "relative",
          zIndex: 10,
          bgcolor: grey[900],
          color: "white",
          borderColor: orange[500],
          "& .MuiChip-label": { typography: "caption" },
          "&:hover": {
            bgcolor: `${darken(green[900], 0.3)} !important`,
            borderColor: green[100],
          },
        }}
      />
    </Stack>
  );
}

function getStoredToken() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(token) {
  try {
    if (token) localStorage.setItem(STORAGE_KEY, token);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

function getStoredExpiresAt() {
  try {
    const s = localStorage.getItem(STORAGE_KEY_EXPIRES);
    return s ? Number(s) : null;
  } catch {
    return null;
  }
}

function setStoredExpiresAt(ms) {
  try {
    if (ms != null) localStorage.setItem(STORAGE_KEY_EXPIRES, String(ms));
    else localStorage.removeItem(STORAGE_KEY_EXPIRES);
  } catch {
    // ignore
  }
}

function getStoredGoogle() {
  try {
    const s = localStorage.getItem(STORAGE_KEY_GOOGLE);
    if (s == null || s === "") return null;
    const parsed = JSON.parse(s);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

function setStoredGoogle(google) {
  try {
    if (google != null && typeof google === "object")
      localStorage.setItem(STORAGE_KEY_GOOGLE, JSON.stringify(google));
    else localStorage.removeItem(STORAGE_KEY_GOOGLE);
  } catch {
    // ignore
  }
}

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function getAuthHeaders() {
  const token = getStoredToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [googleAuth, setGoogleAuth] = useState(null);
  const [conversationList, setConversationList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const revalidateTimerRef = useRef(null);

  const fetchMe = useCallback(async (token) => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      console.log("[auth/me] response:", {
        ok: res.ok,
        status: res.status,
        data,
      });
      if (!res.ok) {
        setStoredToken(null);
        setStoredExpiresAt(null);
        setUser(null);
        setGoogleAuth(null);
        setConversationList([]);
        if (res.status === 403) setError("Account is banned");
        return;
      }
      if (data?.success && data?.user) {
        setUser(data.user);
        const googleFromServer = data?.google ?? getStoredGoogle();
        setGoogleAuth(googleFromServer ?? null);
        if (data?.google != null) setStoredGoogle(data.google);
        setConversationList(
          Array.isArray(data.conversationList) ? data.conversationList : []
        );
      } else {
        setUser(null);
        setGoogleAuth(null);
        setConversationList([]);
      }
    } catch {
      setUser(null);
      setGoogleAuth(null);
      setConversationList([]);
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load: validate stored token
  useEffect(() => {
    const token = getStoredToken();
    fetchMe(token);
  }, [fetchMe]);

  // Revalidate when coming back online
  useEffect(() => {
    const handleOnline = () => {
      const token = getStoredToken();
      if (token) fetchMe(token);
    };
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [fetchMe]);

  // Timer: revalidate shortly before token expiry when we have expires_at from login
  useEffect(() => {
    const token = getStoredToken();
    const expiresAt = getStoredExpiresAt();
    if (!token || !expiresAt) return;
    const now = Date.now();
    const msUntilRevalidate = expiresAt - now - REVALIDATE_BEFORE_MS;
    if (msUntilRevalidate <= 0) {
      fetchMe(token);
      return;
    }
    revalidateTimerRef.current = setTimeout(
      () => fetchMe(token),
      msUntilRevalidate
    );
    return () => {
      if (revalidateTimerRef.current) clearTimeout(revalidateTimerRef.current);
    };
  }, [fetchMe, user]);

  const handleGoogleSuccess = useCallback((credential) => {
    if (!credential) return;
    setError(null);
    fetch(`${API_BASE}/api/auth/google-id-token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_token: credential }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.access_token) {
          console.log("[auth] Login success response:", data);
          setStoredToken(data.access_token);
          const expiresIn = data?.expires_in;
          if (typeof expiresIn === "number" && expiresIn > 0) {
            setStoredExpiresAt(Date.now() + expiresIn * 1000);
          } else {
            setStoredExpiresAt(null);
          }
          setUser(data.user ?? null);
          const googlePayload = data.google ?? null;
          setGoogleAuth(googlePayload);
          setStoredGoogle(googlePayload);
          setConversationList(
            Array.isArray(data.conversationList) ? data.conversationList : []
          );
          setError(null);
        } else {
          setError(data?.error ?? "Login failed");
        }
      })
      .catch(() => setError("Network error"));
  }, []);

  const logout = useCallback(async () => {
    const token = getStoredToken();
    setStoredToken(null);
    setStoredExpiresAt(null);
    setStoredGoogle(null);
    setUser(null);
    setGoogleAuth(null);
    setConversationList([]);
    setError(null);
    if (token) {
      try {
        await fetch(`${API_BASE}/api/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore
      }
    }
  }, []);

  const getAuthHeadersCallback = useCallback(() => {
    const token = getStoredToken();
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
  }, []);

  const addConversation = useCallback((conversation) => {
    if (!conversation || conversation.id == null) return;
    setConversationList((prev) => {
      const idx = prev.findIndex((c) => c?.id === conversation.id);
      const next = [...prev];
      if (idx >= 0) {
        next[idx] = { ...next[idx], ...conversation };
      } else {
        next.push(conversation);
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      google: googleAuth,
      googleAuth,
      conversationList,
      loading,
      error,
      handleGoogleSuccess,
      logout,
      getAuthHeaders: getAuthHeadersCallback,
      addConversation,
    }),
    [
      user,
      googleAuth,
      conversationList,
      loading,
      error,
      handleGoogleSuccess,
      logout,
      getAuthHeadersCallback,
      addConversation,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AuthPaper() {
  const { user, loading, error, handleGoogleSuccess, logout, googleAuth } =
    useAuth();
  const [open, setOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  const handleLogoutClick = () => {
    setLogoutConfirmOpen(true);
  };

  const handleLogoutConfirm = () => {
    setLogoutConfirmOpen(false);
    setOpen(false);
    logout();
  };

  const onGoogleSuccess = (res) => {
    if (res?.credential) handleGoogleSuccess(res.credential);
  };

  const onGoogleError = () => {
    // Optional: setError("Google sign-in failed");
  };

  return (
    <>
      <Paper
        elevation={2}
        onClick={() => setOpen(true)}
        sx={{
          cursor: "pointer",
          p: 1,
          // minWidth: 120,
          "&:hover": { bgcolor: grey[800] },
          bgcolor: grey[900],
          color: "white",
        }}
      >
        {loading ? (
          <Typography variant="body2" color="text.secondary">
            Loading…
          </Typography>
        ) : googleAuth ? (
          <GoogleProfile googleAuth={googleAuth} />
        ) : null}
      </Paper>

      <Modal open={open} onClose={() => setOpen(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 320,
            bgcolor: "background.paper",
            boxShadow: 24,
            p: 3,
            borderRadius: 1,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2 }}>
            Account
          </Typography>
          {error && (
            <Typography color="error" variant="body2" sx={{ mb: 2 }}>
              {error}
            </Typography>
          )}
          {user ? (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {user.email ?? user.id}
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                onClick={handleLogoutClick}
                fullWidth
              >
                Sign out
              </Button>
            </Box>
          ) : (
            <Box sx={{ display: "flex", justifyContent: "center" }}>
              <GoogleLogin
                onSuccess={onGoogleSuccess}
                onError={onGoogleError}
                useOneTap={false}
                width="280"
                theme="outline"
                size="large"
                text="continue_with"
                shape="rectangular"
              />
            </Box>
          )}
        </Box>
      </Modal>

      <Dialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        aria-labelledby="logout-dialog-title"
        aria-describedby="logout-dialog-description"
      >
        <DialogTitle id="logout-dialog-title">Sign out?</DialogTitle>
        <DialogContent>
          <DialogContentText id="logout-dialog-description">
            Are you sure you want to sign out?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogoutConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleLogoutConfirm} color="primary" autoFocus>
            Sign out
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

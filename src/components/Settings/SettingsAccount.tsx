import React, { useState, useEffect } from "react";
import { Box, Typography, Card, CardContent, IconButton } from "@mui/material";
import { grey } from "@mui/material/colors";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useAuth } from "../../contexts/AuthContext";

const SettingsAccount: React.FC = () => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(0);
  const [localStorageData, setLocalStorageData] = useState<Record<
    string,
    unknown
  > | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Set initial time and update every second for countdown
  useEffect(() => {
    setCurrentTime(Date.now()); // eslint-disable-line react-hooks/set-state-in-effect -- initial timestamp then interval
    const interval = setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Function to safely read localStorage data
  const getLocalStorageData = () => {
    try {
      return {
        authToken: localStorage.getItem("authToken"),
        authMethod: localStorage.getItem("authMethod"),
        userName: localStorage.getItem("userName"),
        googleJwt: localStorage.getItem("googleJwt"),
        // Add any other localStorage keys that might exist
        allKeys: Object.keys(localStorage),
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error("Error reading localStorage:", error);
      return {
        error: "Failed to read localStorage",
        timestamp: new Date().toISOString(),
      };
    }
  };

  // Load localStorage data on component mount and when refresh is triggered
  useEffect(() => {
    setLocalStorageData(getLocalStorageData()); // eslint-disable-line react-hooks/set-state-in-effect -- load from localStorage on mount/refresh
  }, [refreshKey]);

  // Refresh function
  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // User may have token fields (exp, iat, etc.) from backend; AuthUser type is minimal
  const u = user as Record<string, unknown> | null | undefined;
  const exp = typeof u?.exp === "number" ? u.exp : undefined;
  const iat = typeof u?.iat === "number" ? u.iat : undefined;

  const sessionInfo = {
    expiration: exp ? new Date(exp * 1000).toISOString() : null,
    timeLeft: exp ? Math.max(0, exp * 1000 - currentTime) : null,
    timeLeftFormatted: exp ? formatTimeLeft(exp * 1000 - currentTime) : null,
    isExpired: exp ? exp * 1000 < currentTime : null,
    tokenDetails: user
      ? {
          userId: u?.userId,
          email: user.email,
          name: user.name,
          method: u?.method,
          verified: u?.verified,
          accountId: u?.accountId,
          issuedAt: iat ? new Date(iat * 1000).toISOString() : null,
          expiresAt: exp ? new Date(exp * 1000).toISOString() : null,
          tokenAge: iat
            ? Math.floor((currentTime - iat * 1000) / 1000)
            : null,
        }
      : null,
  };

  // Current login data from auth context
  const loginData = {
    user: user || null,
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    url: window.location.href,
    sessionInfo,
    authState: {
      isLoggedIn: !!user,
      hasUser: !!user,
      userKeys: user ? Object.keys(user) : [],
    },
  };

  // React state data (what's currently in memory)
  const reactStateData = {
    timestamp: new Date().toISOString(),
    authContext: {
      isLoggedIn: !!user,
      user: user || null,
      userKeys: user ? Object.keys(user) : [],
      userValues: user ? Object.values(user) : [],
    },
    browserInfo: {
      userAgent: navigator.userAgent,
      url: window.location.href,
      referrer: document.referrer,
      language: navigator.language,
      platform: navigator.platform,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
    },
    storageInfo: {
      localStorageAvailable: typeof Storage !== "undefined",
      localStorageKeys:
        typeof Storage !== "undefined" ? Object.keys(localStorage) : [],
      localStorageSize:
        typeof Storage !== "undefined"
          ? JSON.stringify(localStorage).length
          : 0,
    },
  };

  // Helper function to format time left
  function formatTimeLeft(milliseconds: number) {
    if (milliseconds <= 0) return "Expired";

    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ${hours % 24}h ${minutes % 60}m`;
    if (hours > 0) return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
    if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
    return `${seconds}s`;
  }

  return (
    <Box sx={{ px: 3 }}>
      <Typography
        variant="h6"
        sx={{
          color: "white",
          mb: 2,
          fontWeight: 600,
        }}
      >
        Account Settings
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: grey[300],
          mb: 3,
        }}
      >
        Manage your account information, preferences, and security settings.
      </Typography>

      {/* Data Summary */}
      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
        }}
      >
        <CardContent>
          <Typography
            variant="subtitle1"
            sx={{
              color: "white",
              mb: 2,
              fontWeight: 600,
            }}
          >
            Session & Storage Data Summary
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: grey[300],
              mb: 1,
            }}
          >
            This section displays all session and storage data for debugging and
            monitoring purposes:
          </Typography>
          <Box sx={{ ml: 2 }}>
            <Typography variant="body2" sx={{ color: grey[300], mb: 0.5 }}>
              • <strong>Current Login Data:</strong> Real-time user session and
              authentication state
            </Typography>
            <Typography variant="body2" sx={{ color: grey[300], mb: 0.5 }}>
              • <strong>LocalStorage Data:</strong> All data stored in browser
              localStorage
            </Typography>
            <Typography variant="body2" sx={{ color: grey[300], mb: 0.5 }}>
              • <strong>React State Data:</strong> Current React state and
              browser information
            </Typography>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: grey[400],
              mt: 2,
              fontStyle: "italic",
            }}
          >
            Use the refresh buttons to update data in real-time. All timestamps
            are in UTC.
          </Typography>
        </CardContent>
      </Card>

      {/* Current Login Data */}
      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
        }}
      >
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                color: "white",
                fontWeight: 600,
              }}
            >
              Current Login Data
            </Typography>
            <IconButton
              onClick={handleRefresh}
              sx={{
                color: grey[300],
                "&:hover": {
                  color: "white",
                },
              }}
              size="small"
            >
              <RefreshIcon />
            </IconButton>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: grey[300],
              mb: 1,
            }}
          >
            Real-time user and session information
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color:
                exp && exp * 1000 > currentTime ? "#4caf50" : "#f44336",
              mb: 2,
              fontWeight: 600,
            }}
          >
            Session Time Left:{" "}
            {sessionInfo.timeLeftFormatted || "Not available"}
          </Typography>
          <Box
            sx={{
              backgroundColor: grey[900],
              borderRadius: 1,
              p: 2,
              overflow: "auto",
              maxHeight: 400,
            }}
          >
            <Box
              component="pre"
              sx={{
                fontSize: "0.8rem",
                lineHeight: 1.4,
                color: grey[300],
                margin: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {JSON.stringify(loginData, null, 2)}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* LocalStorage Data */}
      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
        }}
      >
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                color: "white",
                fontWeight: 600,
              }}
            >
              LocalStorage Data
            </Typography>
            <IconButton
              onClick={handleRefresh}
              sx={{
                color: grey[300],
                "&:hover": {
                  color: "white",
                },
              }}
              size="small"
            >
              <RefreshIcon />
            </IconButton>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: grey[300],
              mb: 2,
            }}
          >
            All data stored in browser localStorage for debugging and session
            management
          </Typography>
          <Box
            sx={{
              backgroundColor: grey[900],
              borderRadius: 1,
              p: 2,
              overflow: "auto",
              maxHeight: 400,
            }}
          >
            <Box
              component="pre"
              sx={{
                fontSize: "0.8rem",
                lineHeight: 1.4,
                color: grey[300],
                margin: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {JSON.stringify(localStorageData, null, 2)}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* React State Data */}
      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
        }}
      >
        <CardContent>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography
              variant="subtitle1"
              sx={{
                color: "white",
                fontWeight: 600,
              }}
            >
              React State Data
            </Typography>
            <IconButton
              onClick={handleRefresh}
              sx={{
                color: grey[300],
                "&:hover": {
                  color: "white",
                },
              }}
              size="small"
            >
              <RefreshIcon />
            </IconButton>
          </Box>
          <Typography
            variant="body2"
            sx={{
              color: grey[300],
              mb: 2,
            }}
          >
            Current React state, browser information, and memory data
          </Typography>
          <Box
            sx={{
              backgroundColor: grey[900],
              borderRadius: 1,
              p: 2,
              overflow: "auto",
              maxHeight: 400,
            }}
          >
            <Box
              component="pre"
              sx={{
                fontSize: "0.8rem",
                lineHeight: 1.4,
                color: grey[300],
                margin: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {JSON.stringify(reactStateData, null, 2)}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Profile Section */}
    </Box>
  );
};

export default SettingsAccount;

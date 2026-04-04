import React from "react";
import {
  Box,
  Typography,
  Switch,
  FormControlLabel,
  TextField,
  Button,
  Card,
  CardContent,
  Divider,
  Alert,
  Checkbox,
} from "@mui/material";
import { grey, orange } from "@mui/material/colors";
import {
  Settings as SettingsIcon,
  CloudSync,
  Computer,
} from "@mui/icons-material";
import { env } from "../../config/env";

const TOAST_ENABLED_KEY = "debug_toast_enabled";

const SettingsGeneral: React.FC = () => {
  const [autoSave, setAutoSave] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(true);
  const [language, setLanguage] = React.useState("en");
  const [toastEnabled, setToastEnabled] = React.useState(() => {
    const stored = localStorage.getItem(TOAST_ENABLED_KEY);
    return stored ? stored === "true" : false;
  });

  // Get current environment info
  const isProductionMode = env.environment === "production";
  const currentBackendUrl = env.apiBaseUrl;

  return (
    <Box sx={{ p: 3 }}>
      <Typography
        variant="h5"
        sx={{
          color: "white",
          fontWeight: 600,
          mb: 3,
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <SettingsIcon sx={{ color: "primary.main" }} />
        General Settings
      </Typography>

      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mb: 3,
        }}
      >
        <CardContent>
          <Typography
            variant="h6"
            sx={{ color: "white", mb: 2, fontWeight: 500 }}
          >
            Application Preferences
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={autoSave}
                  onChange={(e) => setAutoSave(e.target.checked)}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: "primary.main",
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      backgroundColor: "primary.main",
                    },
                  }}
                />
              }
              label={
                <Typography sx={{ color: "white" }}>
                  Auto-save conversations
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": {
                      color: "primary.main",
                    },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      backgroundColor: "primary.main",
                    },
                  }}
                />
              }
              label={<Typography sx={{ color: "white" }}>Dark mode</Typography>}
            />
          </Box>

          <Divider
            sx={{ backgroundColor: "rgba(255, 255, 255, 0.1)", my: 3 }}
          />

          <Box sx={{ mb: 2 }}>
            <TextField
              select
              fullWidth
              label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              SelectProps={{
                native: true,
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: grey[900],
                  color: "white",
                  "& fieldset": {
                    borderColor: grey[600],
                  },
                  "&:hover fieldset": {
                    borderColor: grey[500],
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "primary.main",
                  },
                },
                "& .MuiInputLabel-root": {
                  color: grey[400],
                  "&.Mui-focused": {
                    color: "primary.main",
                  },
                },
              }}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </TextField>
          </Box>

          <Button
            variant="contained"
            sx={{
              backgroundColor: "primary.main",
              color: "white",
              "&:hover": {
                backgroundColor: "primary.dark",
              },
            }}
          >
            Save Changes
          </Button>
        </CardContent>
      </Card>

      {/* Environment Configuration Card */}
      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <Computer sx={{ color: "primary.main" }} />
            <Typography variant="h6" sx={{ color: "white", fontWeight: 500 }}>
              Environment Configuration
            </Typography>
          </Box>

          <Typography variant="body2" sx={{ color: grey[400], mb: 3 }}>
            Current backend server configuration.
          </Typography>

          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                p: 2,
                backgroundColor: grey[900],
                borderRadius: 1,
                border: `2px solid ${
                  isProductionMode ? orange[500] : "primary.main"
                }`,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                {isProductionMode ? (
                  <CloudSync sx={{ color: orange[500] }} />
                ) : (
                  <Computer sx={{ color: "primary.main" }} />
                )}
                <Typography
                  variant="h6"
                  sx={{
                    color: isProductionMode ? orange[400] : "primary.light",
                    fontWeight: 600,
                  }}
                >
                  {isProductionMode ? "Production" : "Development"}
                </Typography>
              </Box>
              <Typography
                variant="caption"
                sx={{ color: grey[400], mt: 1, display: "block" }}
              >
                {isProductionMode
                  ? "Connected to internet backend"
                  : "Connected to localhost"}
              </Typography>
            </Box>
          </Box>

          <Divider
            sx={{ backgroundColor: "rgba(255, 255, 255, 0.1)", my: 2 }}
          />

          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" sx={{ color: grey[300], mb: 1 }}>
              Current Backend URL:
            </Typography>
            <Box
              sx={{
                p: 1.5,
                backgroundColor: grey[900],
                borderRadius: 1,
                border: `1px solid ${grey[700]}`,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: isProductionMode ? orange[400] : "primary.light",
                  fontFamily: "monospace",
                  fontSize: "0.85rem",
                }}
              >
                {currentBackendUrl}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", gap: 1, alignItems: "center", mb: 2 }}>
            {isProductionMode ? (
              <CloudSync sx={{ color: orange[500], fontSize: 20 }} />
            ) : (
              <Computer sx={{ color: "primary.main", fontSize: 20 }} />
            )}
            <Typography variant="body2" sx={{ color: grey[300] }}>
              Environment:{" "}
              <strong>{isProductionMode ? "Production" : "Development"}</strong>
            </Typography>
          </Box>

          <Alert
            severity="info"
            sx={{
              backgroundColor: "rgba(25, 118, 210, 0.1)",
              border: "1px solid rgba(25, 118, 210, 0.3)",
              color: "white",
              "& .MuiAlert-icon": {
                color: "primary.main",
              },
            }}
          >
            <Typography variant="caption">
              To change environments, edit{" "}
              <code
                style={{
                  backgroundColor: grey[800],
                  padding: "2px 4px",
                  borderRadius: "3px",
                }}
              >
                src/config/env.ts
              </code>{" "}
              and change the{" "}
              <code
                style={{
                  backgroundColor: grey[800],
                  padding: "2px 4px",
                  borderRadius: "3px",
                }}
              >
                FORCE_ENVIRONMENT
              </code>{" "}
              variable.
            </Typography>
          </Alert>
        </CardContent>
      </Card>

      {/* Debug Card */}
      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
          mt: 3,
        }}
      >
        <CardContent>
          <Typography
            variant="h6"
            sx={{ color: "white", mb: 2, fontWeight: 500 }}
          >
            Debug
          </Typography>

          <FormControlLabel
            control={
              <Checkbox
                checked={toastEnabled}
                onChange={(e) => {
                  const newValue = e.target.checked;
                  setToastEnabled(newValue);
                  localStorage.setItem(TOAST_ENABLED_KEY, String(newValue));
                }}
                sx={{
                  color: "primary.main",
                  "&.Mui-checked": {
                    color: "primary.main",
                  },
                }}
              />
            }
            label={
              <Typography sx={{ color: "white" }}>
                Enable toast notifications
              </Typography>
            }
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsGeneral;

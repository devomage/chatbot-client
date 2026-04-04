import React from "react";
import {
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Button,
  TextField,
} from "@mui/material";
import { grey } from "@mui/material/colors";
import { Security } from "@mui/icons-material";

const SettingsSecurity: React.FC = () => {
  const [twoFactorAuth, setTwoFactorAuth] = React.useState(false);
  const [sessionTimeout, setSessionTimeout] = React.useState(30);
  const [loginNotifications, setLoginNotifications] = React.useState(true);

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
        <Security sx={{ color: "primary.main" }} />
        Security Settings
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
            Authentication
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={twoFactorAuth}
                  onChange={(e) => setTwoFactorAuth(e.target.checked)}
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
                  Two-factor authentication
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={loginNotifications}
                  onChange={(e) => setLoginNotifications(e.target.checked)}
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
                  Login notifications
                </Typography>
              }
            />
          </Box>

          <Box sx={{ mt: 3 }}>
            <TextField
              label="Session Timeout (minutes)"
              type="number"
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(Number(e.target.value))}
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
            />
          </Box>
        </CardContent>
      </Card>

      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        <CardContent>
          <Typography
            variant="h6"
            sx={{ color: "white", mb: 2, fontWeight: 500 }}
          >
            Password Management
          </Typography>

          <Button
            variant="outlined"
            sx={{
              color: "primary.main",
              borderColor: "primary.main",
              "&:hover": {
                borderColor: "primary.dark",
                backgroundColor: "rgba(25, 118, 210, 0.1)",
              },
            }}
          >
            Change Password
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsSecurity;

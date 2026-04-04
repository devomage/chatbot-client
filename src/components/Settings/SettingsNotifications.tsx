import React from "react";
import {
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
} from "@mui/material";
import { grey } from "@mui/material/colors";
import { Notifications } from "@mui/icons-material";

const SettingsNotifications: React.FC = () => {
  const [emailNotifications, setEmailNotifications] = React.useState(true);
  const [pushNotifications, setPushNotifications] = React.useState(false);
  const [soundNotifications, setSoundNotifications] = React.useState(true);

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
        <Notifications sx={{ color: "primary.main" }} />
        Notification Settings
      </Typography>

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
            Notification Preferences
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={emailNotifications}
                  onChange={(e) => setEmailNotifications(e.target.checked)}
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
                  Email notifications
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={pushNotifications}
                  onChange={(e) => setPushNotifications(e.target.checked)}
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
                  Push notifications
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={soundNotifications}
                  onChange={(e) => setSoundNotifications(e.target.checked)}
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
                  Sound notifications
                </Typography>
              }
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsNotifications;

import React, { useState } from "react";
import {
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Slider,
  Button,
} from "@mui/material";
import { grey } from "@mui/material/colors";
import { Palette, Person } from "@mui/icons-material";
import { useAuth } from "../../contexts/AuthContext";
import NameChangeModal from "../Common/NameChangeModal";

const SettingsPersonalization: React.FC = () => {
  const [customTheme, setCustomTheme] = React.useState(false);
  const [fontSize, setFontSize] = React.useState(14);
  const [compactMode, setCompactMode] = React.useState(false);
  const [showNameChangeModal, setShowNameChangeModal] = useState(false);

  const { user } = useAuth();

  const handleNameSave = async (newName: string) => {
    setShowNameChangeModal(false);
    // TODO: call API to update display name when backend supports it
    void newName;
  };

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
        <Palette sx={{ color: "primary.main" }} />
        Personalization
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
            Appearance Settings
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={customTheme}
                  onChange={(e) => setCustomTheme(e.target.checked)}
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
                <Typography sx={{ color: "white" }}>Custom theme</Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={compactMode}
                  onChange={(e) => setCompactMode(e.target.checked)}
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
                <Typography sx={{ color: "white" }}>Compact mode</Typography>
              }
            />

            <Box>
              <Typography sx={{ color: "white", mb: 1 }}>
                Font Size: {fontSize}px
              </Typography>
              <Slider
                value={fontSize}
                onChange={(_, value) => setFontSize(Number(value))}
                min={12}
                max={20}
                step={1}
                sx={{
                  color: "primary.main",
                  "& .MuiSlider-thumb": {
                    backgroundColor: "primary.main",
                  },
                  "& .MuiSlider-track": {
                    backgroundColor: "primary.main",
                  },
                }}
              />
            </Box>
          </Box>
        </CardContent>
      </Card>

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
            Profile Settings
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Person sx={{ color: "primary.main" }} />
              <Box sx={{ flex: 1 }}>
                <Typography sx={{ color: "white", fontWeight: 500 }}>
                  Display Name
                </Typography>
                <Typography sx={{ color: grey[400], fontSize: "0.875rem" }}>
                  {user?.name || "No name set"}
                </Typography>
              </Box>
              <Button
                variant="outlined"
                onClick={() => setShowNameChangeModal(true)}
                sx={{
                  color: "primary.main",
                  borderColor: "primary.main",
                  "&:hover": {
                    borderColor: "primary.light",
                    backgroundColor: "rgba(25, 118, 210, 0.04)",
                  },
                }}
              >
                Change Name
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <NameChangeModal
        open={showNameChangeModal}
        currentName={user?.name || "New User"}
        onSave={handleNameSave}
        onClose={() => setShowNameChangeModal(false)}
      />
    </Box>
  );
};

export default SettingsPersonalization;

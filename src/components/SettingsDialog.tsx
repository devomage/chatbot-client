import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton as MuiIconButton,
  Box,
} from "@mui/material";
import {
  SettingsGeneral,
  SettingsNotifications,
  SettingsPersonalization,
  SettingsConnectedApps,
  SettingsSecurity,
  SettingsDataControls,
  SettingsModel,
  SettingsAccount as SettingsAccountComponent,
} from "./Settings";
import {
  Close,
  Settings as SettingsIcon,
  Notifications,
  Palette,
  Apps,
  Security,
  AccountCircle,
  DataUsage,
  Psychology,
} from "@mui/icons-material";
import { grey } from "@mui/material/colors";

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  initialSection?: string;
}

const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  onClose,
  initialSection = "general",
}) => {
  const [selectedItem, setSelectedItem] = useState(initialSection);

  const settingsItems = [
    {
      id: "general",
      label: "General",
      icon: <SettingsIcon sx={{ color: "white" }} />,
    },
    {
      id: "model",
      label: "Model",
      icon: <Psychology sx={{ color: "white" }} />,
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: <Notifications sx={{ color: "white" }} />,
    },
    {
      id: "personalization",
      label: "Personalization",
      icon: <Palette sx={{ color: "white" }} />,
    },
    {
      id: "connected-apps",
      label: "Connected apps",
      icon: <Apps sx={{ color: "white" }} />,
    },
    {
      id: "security",
      label: "Security",
      icon: <Security sx={{ color: "white" }} />,
    },
    {
      id: "data-controls",
      label: "Data controls",
      icon: <DataUsage sx={{ color: "white" }} />,
    },
    {
      id: "account",
      label: "Account",
      icon: <AccountCircle sx={{ color: "white" }} />,
    },
  ];

  const renderContent = () => {
    switch (selectedItem) {
      case "general":
        return <SettingsGeneral />;
      case "model":
        return <SettingsModel />;
      case "notifications":
        return <SettingsNotifications />;
      case "personalization":
        return <SettingsPersonalization />;
      case "connected-apps":
        return <SettingsConnectedApps />;
      case "security":
        return <SettingsSecurity />;
      case "data-controls":
        return <SettingsDataControls />;
      case "account":
        return <SettingsAccountComponent />;
      default:
        return <SettingsGeneral />;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          backgroundColor: grey[900],
          borderRadius: "12px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          height: 600,
          maxHeight: "80vh",
        },
      }}
      BackdropProps={{
        sx: {
          backgroundColor: "rgba(0, 0, 0, 0.5)",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          color: "white",
          fontSize: "1.1rem",
          fontWeight: 600,
          pb: 1,
        }}
      >
        Settings
        <MuiIconButton
          onClick={onClose}
          sx={{
            color: "white",
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.1)",
            },
          }}
        >
          <Close />
        </MuiIconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 0, display: "flex", height: 500 }}>
        {/* Left Sidebar */}
        <Box
          sx={{
            width: 250,
            backgroundColor: grey[800],
            borderRight: `1px solid ${grey[700]}`,
            p: 2,
            flexShrink: 0,
          }}
        >
          <List dense>
            {settingsItems.map((item) => (
              <ListItem
                key={item.id}
                onClick={() => setSelectedItem(item.id)}
                sx={{
                  borderRadius: "8px",
                  cursor: "pointer",
                  mb: 0.5,
                  backgroundColor:
                    selectedItem === item.id
                      ? "rgba(255, 255, 255, 0.1)"
                      : "transparent",
                  "&:hover": {
                    backgroundColor: "rgba(255, 255, 255, 0.05)",
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>{item.icon}</ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    sx: {
                      color: "white",
                      fontSize: "0.9rem",
                      fontWeight: selectedItem === item.id ? 600 : 400,
                    },
                  }}
                />
              </ListItem>
            ))}
          </List>
        </Box>

        {/* Right Content - Scrollable */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            "&::-webkit-scrollbar": {
              width: "8px",
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: grey[800],
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: grey[600],
              borderRadius: "4px",
            },
            "&::-webkit-scrollbar-thumb:hover": {
              backgroundColor: grey[500],
            },
          }}
        >
          {renderContent()}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default SettingsDialog;

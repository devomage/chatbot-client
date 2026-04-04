import React from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
} from "@mui/material";
import { grey } from "@mui/material/colors";
import { Apps, Add, Delete } from "@mui/icons-material";

const SettingsConnectedApps: React.FC = () => {
  const [connectedApps] = React.useState([
    { id: 1, name: "Google Drive", status: "Connected" },
    { id: 2, name: "Dropbox", status: "Connected" },
    { id: 3, name: "Slack", status: "Disconnected" },
  ]);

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
        <Apps sx={{ color: "primary.main" }} />
        Connected Apps
      </Typography>

      <Card
        sx={{
          backgroundColor: grey[800],
          border: "1px solid rgba(255, 255, 255, 0.1)",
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
            <Typography variant="h6" sx={{ color: "white", fontWeight: 500 }}>
              Connected Services
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Add />}
              sx={{
                color: "primary.main",
                borderColor: "primary.main",
                "&:hover": {
                  borderColor: "primary.dark",
                  backgroundColor: "rgba(25, 118, 210, 0.1)",
                },
              }}
            >
              Connect App
            </Button>
          </Box>

          <List>
            {connectedApps.map((app) => (
              <ListItem
                key={app.id}
                sx={{
                  borderBottom: `1px solid ${grey[700]}`,
                  "&:last-child": {
                    borderBottom: "none",
                  },
                }}
              >
                <ListItemText
                  primary={app.name}
                  secondary={app.status}
                  primaryTypographyProps={{
                    sx: { color: "white", fontWeight: 500 },
                  }}
                  secondaryTypographyProps={{
                    sx: { color: grey[400] },
                  }}
                />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    sx={{
                      color: grey[400],
                      "&:hover": {
                        color: "error.main",
                        backgroundColor: "rgba(244, 67, 54, 0.1)",
                      },
                    }}
                  >
                    <Delete />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsConnectedApps;

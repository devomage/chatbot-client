import React from "react";
import {
  Box,
  Typography,
  Switch,
  FormControlLabel,
  Card,
  CardContent,
  Button,
} from "@mui/material";
import { grey } from "@mui/material/colors";
import { DataUsage } from "@mui/icons-material";

const SettingsDataControls: React.FC = () => {
  const [dataCollection, setDataCollection] = React.useState(true);
  const [analytics, setAnalytics] = React.useState(false);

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
        <DataUsage sx={{ color: "primary.main" }} />
        Data Controls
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
            Data Collection
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={dataCollection}
                  onChange={(e) => setDataCollection(e.target.checked)}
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
                  Allow data collection for service improvement
                </Typography>
              }
            />

            <FormControlLabel
              control={
                <Switch
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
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
                <Typography sx={{ color: "white" }}>Usage analytics</Typography>
              }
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
            Data Management
          </Typography>

          <Box sx={{ display: "flex", gap: 2 }}>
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
              Export Data
            </Button>

            <Button
              variant="outlined"
              sx={{
                color: "error.main",
                borderColor: "error.main",
                "&:hover": {
                  borderColor: "error.dark",
                  backgroundColor: "rgba(244, 67, 54, 0.1)",
                },
              }}
            >
              Delete All Data
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsDataControls;

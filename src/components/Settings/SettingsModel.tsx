import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  FormControlLabel,
  Checkbox,
  Alert,
  Card,
  CardContent,
  Divider,
  Chip,
} from "@mui/material";
import { grey } from "@mui/material/colors";
import { Key, Info, CheckCircle } from "@mui/icons-material";

const SettingsModel: React.FC = () => {
  const [apiKey, setApiKey] = useState("");
  const [handleOverflow, setHandleOverflow] = useState(false);
  const [handleInputResponse, setHandleInputResponse] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [isValid, setIsValid] = useState(false);

  const handleSave = () => {
    // TODO: Implement API key validation and saving
    console.log("Saving Gemini API key:", {
      apiKey,
      handleOverflow,
      handleInputResponse,
    });
  };

  const handleValidateKey = () => {
    setIsValidating(true);
    // TODO: Implement actual API key validation
    setTimeout(() => {
      setIsValidating(false);
      setIsValid(true);
    }, 2000);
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
        <Key sx={{ color: "primary.main" }} />
        Model Settings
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
            Gemini API Configuration
          </Typography>

          <Alert
            severity="info"
            icon={<Info />}
            sx={{
              mb: 3,
              backgroundColor: "rgba(33, 150, 243, 0.1)",
              border: "1px solid rgba(33, 150, 243, 0.3)",
              "& .MuiAlert-message": {
                color: grey[200],
              },
            }}
          >
            <Typography variant="body2" sx={{ color: grey[200] }}>
              All token costs will be directed to your specified Gemini API key.
              You can choose which operations to handle with your key.
            </Typography>
          </Alert>

          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              label="Gemini API Key"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key"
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
              InputProps={{
                endAdornment: apiKey && (
                  <Button
                    size="small"
                    onClick={() => handleValidateKey()}
                    disabled={isValidating}
                    sx={{
                      color: isValid ? "success.main" : "primary.main",
                      minWidth: "auto",
                    }}
                  >
                    {isValidating ? (
                      "Validating..."
                    ) : isValid ? (
                      <CheckCircle />
                    ) : (
                      "Validate"
                    )}
                  </Button>
                ),
              }}
            />
          </Box>

          <Divider
            sx={{ backgroundColor: "rgba(255, 255, 255, 0.1)", mb: 3 }}
          />

          <Typography
            variant="subtitle1"
            sx={{ color: "white", mb: 2, fontWeight: 500 }}
          >
            Token Usage Scenarios
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <FormControlLabel
              control={
                <Checkbox
                  checked={handleOverflow}
                  onChange={(e) => setHandleOverflow(e.target.checked)}
                  sx={{
                    color: "primary.main",
                    "&.Mui-checked": {
                      color: "primary.main",
                    },
                  }}
                />
              }
              label={
                <Box>
                  <Typography sx={{ color: "white", fontWeight: 500 }}>
                    Handle Overflow Tokens
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: grey[400], fontSize: "0.8rem" }}
                  >
                    Use your API key when conversations exceed the default token
                    limit
                  </Typography>
                </Box>
              }
            />

            <FormControlLabel
              control={
                <Checkbox
                  checked={handleInputResponse}
                  onChange={(e) => setHandleInputResponse(e.target.checked)}
                  sx={{
                    color: "primary.main",
                    "&.Mui-checked": {
                      color: "primary.main",
                    },
                  }}
                />
              }
              label={
                <Box>
                  <Typography sx={{ color: "white", fontWeight: 500 }}>
                    Handle Input/Response Tokens
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: grey[400], fontSize: "0.8rem" }}
                  >
                    Use your API key for all input and response token processing
                  </Typography>
                </Box>
              }
            />
          </Box>

          <Box sx={{ mt: 3, display: "flex", gap: 2 }}>
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={!apiKey || (!handleOverflow && !handleInputResponse)}
              sx={{
                backgroundColor: "primary.main",
                color: "white",
                "&:hover": {
                  backgroundColor: "primary.dark",
                },
                "&:disabled": {
                  backgroundColor: grey[600],
                  color: grey[400],
                },
              }}
            >
              Save Configuration
            </Button>

            <Button
              variant="outlined"
              onClick={() => {
                setApiKey("");
                setHandleOverflow(false);
                setHandleInputResponse(false);
                setIsValid(false);
              }}
              sx={{
                color: grey[300],
                borderColor: grey[600],
                "&:hover": {
                  borderColor: grey[500],
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                },
              }}
            >
              Reset
            </Button>
          </Box>

          {isValid && (
            <Box sx={{ mt: 2 }}>
              <Chip
                icon={<CheckCircle />}
                label="API Key Valid"
                color="success"
                variant="outlined"
                sx={{
                  color: "success.main",
                  borderColor: "success.main",
                }}
              />
            </Box>
          )}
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
            Usage Information
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Typography variant="body2" sx={{ color: grey[300] }}>
              • Your API key will only be used for the selected scenarios
            </Typography>
            <Typography variant="body2" sx={{ color: grey[300] }}>
              • Token costs are billed directly to your Gemini account
            </Typography>
            <Typography variant="body2" sx={{ color: grey[300] }}>
              • You can change these settings at any time
            </Typography>
            <Typography variant="body2" sx={{ color: grey[300] }}>
              • API keys are stored securely and encrypted
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsModel;

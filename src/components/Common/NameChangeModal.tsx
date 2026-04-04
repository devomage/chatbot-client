import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import { grey } from "@mui/material/colors";

interface NameChangeModalProps {
  open: boolean;
  currentName: string;
  onSave: (newName: string) => void | Promise<void>;
  onClose?: () => void;
}

const NameChangeModal: React.FC<NameChangeModalProps> = ({
  open,
  currentName,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    if (open) setName(currentName); // eslint-disable-line react-hooks/set-state-in-effect -- sync input when modal opens
  }, [open, currentName]);

  const handleSave = async () => {
    const trimmed = name.trim();
    if (trimmed) {
      await onSave(trimmed);
    }
  };

  const handleClose = () => {
    onClose?.();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: {
          bgcolor: grey[800],
          border: "1px solid",
          borderColor: grey[700],
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ color: "white", fontWeight: 600 }}>
        Change display name
      </DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          label="Display name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          variant="outlined"
          sx={{
            mt: 1,
            "& .MuiOutlinedInput-root": {
              color: "white",
              "& fieldset": { borderColor: grey[600] },
            },
            "& .MuiInputLabel-root": { color: grey[400] },
          }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={handleClose} sx={{ color: grey[400] }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!name.trim()}
          sx={{
            bgcolor: "primary.main",
            color: "white",
            "&:hover": { bgcolor: "primary.dark" },
          }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NameChangeModal;

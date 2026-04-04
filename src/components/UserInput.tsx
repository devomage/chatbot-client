import { useState } from 'react';
import {
  Box,
  IconButton,
  InputAdornment,
  Link,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { blue, grey, orange } from '@mui/material/colors';
import AddIcon from '@mui/icons-material/Add';
import SendIcon from '@mui/icons-material/Send';
import { SITE_NAME } from '../config';
import { useApiBusy } from '../contexts/ApiBusyContext';

/** Terms/Privacy disclaimer for the bottom of the column. */
export function TermsPrivacyDisclaimer() {
  return (
    <Typography variant="caption" sx={{ color: grey[500], textAlign: 'center' }}>
      By messaging {SITE_NAME}, an AI chatbot, you agree to our{' '}
      <Link
        href="/terms"
        sx={{
          color: grey[500],
          textDecoration: 'none',
          borderBottom: '1px solid currentColor',
          '&:hover': { color: grey[400] },
        }}
      >
        Terms
      </Link>{' '}
      and have read our{' '}
      <Link
        href="/privacy"
        sx={{
          color: grey[500],
          textDecoration: 'none',
          borderBottom: '1px solid currentColor',
          '&:hover': { color: grey[400] },
        }}
      >
        Privacy Policy
      </Link>
      .
    </Typography>
  );
}

export function UserInput(props: {
  showAddButton?: boolean;
  onSubmit?: (text: string) => void;
  disabled?: boolean;
}) {
  const { showAddButton = true, onSubmit, disabled = false } = props;
  const { apiBusy } = useApiBusy();
  const [value, setValue] = useState('');

  const handleSubmit = () => {
    if (disabled) return;
    const trimmed = value.trim();
    if (!trimmed || apiBusy || !onSubmit) return;
    onSubmit(trimmed);
    setValue('');
  };

  return (
    <Box sx={{ width: '100%' }}>
      <TextField
        fullWidth
        multiline
        placeholder="Ask anything"
        variant="outlined"
        autoComplete="off"
        minRows={1}
        maxRows={8}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
          }
        }}
        disabled={disabled || apiBusy}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              {showAddButton ? (
                <Tooltip title="Add" arrow>
                  <Box component="span" sx={{ display: 'inline-flex' }}>
                    <IconButton
                      size="small"
                      edge="start"
                      aria-label="Add"
                      disabled={disabled}
                      sx={{ color: grey[50] }}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Tooltip>
              ) : (
                <Box sx={{ width: 36, height: 36, flexShrink: 0 }} aria-hidden />
              )}
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <Tooltip title="Submit" arrow>
                <Box component="span" sx={{ display: 'inline-flex' }}>
                  <IconButton
                    size="small"
                    edge="end"
                    aria-label="Submit"
                    onClick={handleSubmit}
                    disabled={disabled || apiBusy}
                    sx={{
                      bgcolor: 'primary.main',
                      color: grey[50],
                      '&:hover': { bgcolor: 'primary.dark' },
                    }}
                  >
                    <SendIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Tooltip>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 16,
            color: grey[50],
            bgcolor: 'grey.800',
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: blue[900],
              borderRadius: 16,
            },
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: orange[700],
            },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: blue[600],
            },
          },
          '& .MuiInputBase-input': {
            color: grey[50],
          },
          '& .MuiInputBase-input::placeholder': {
            color: grey[50],
            opacity: 1,
            textShadow: '0 0 1px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.2)',
          },
        }}
      />
      <Typography
        variant="caption"
        sx={{ display: 'block', mt: 1, color: grey[500], textAlign: 'center' }}
      >
        {SITE_NAME} can make mistakes. Check important info.
      </Typography>
    </Box>
  );
}

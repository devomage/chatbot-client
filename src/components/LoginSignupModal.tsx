import {
  Box,
  Button,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { grey } from '@mui/material/colors';
import { GoogleLogin } from '@react-oauth/google';
import Close from '@mui/icons-material/Close';
import Phone from '@mui/icons-material/Phone';
import { authModalConfig } from '../config/authModalConfig';
import { useAuth } from '../contexts/AuthContext';

const CONTINUE_OPTIONS = [
  { id: 'google' as const, label: 'Continue with Google', configKey: 'googleLoginEnabled' as const },
  { id: 'apple' as const, label: 'Continue with Apple', configKey: 'appleLoginEnabled' as const },
  { id: 'microsoft' as const, label: 'Continue with Microsoft', configKey: 'microsoftLoginEnabled' as const },
  { id: 'phone' as const, label: 'Continue with phone', configKey: 'phoneLoginEnabled' as const },
] as const;

function SocialIcon({ id }: { id: 'google' | 'apple' | 'microsoft' | 'phone' }) {
  if (id === 'phone') {
    return <Phone sx={{ fontSize: 20, color: 'white' }} />;
  }
  if (id === 'google') {
    return (
      <Typography component="span" sx={{ fontWeight: 700, fontSize: 16, color: 'white' }}>
        G
      </Typography>
    );
  }
  if (id === 'apple') {
    return (
      <Typography component="span" sx={{ fontSize: 18, color: 'white', lineHeight: 1 }}>
        
      </Typography>
    );
  }
  if (id === 'microsoft') {
    return (
      <Box
        sx={{
          width: 18,
          height: 18,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 0.5,
        }}
      >
        <Box sx={{ bgcolor: '#f25022', borderRadius: 0.5 }} />
        <Box sx={{ bgcolor: '#7fba00', borderRadius: 0.5 }} />
        <Box sx={{ bgcolor: '#00a4ef', borderRadius: 0.5 }} />
        <Box sx={{ bgcolor: '#ffb900', borderRadius: 0.5 }} />
      </Box>
    );
  }
  return null;
}

export function LoginSignupModal(props: { open: boolean; onClose: () => void }) {
  const { open, onClose } = props;
  const { handleGoogleSuccess, error } = useAuth();

  const onGoogleSuccess = (res: { credential?: string }) => {
    if (res?.credential) {
      handleGoogleSuccess(res.credential);
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        backdrop: { sx: { backdropFilter: 'blur(4px)' } },
        paper: {
          sx: {
            bgcolor: grey[900],
            borderRadius: 3,
            border: '1px solid',
            borderColor: grey[800],
            p: 0,
            overflow: 'hidden',
          },
        },
      }}
    >
      <DialogContent sx={{ p: 3, pt: 2 }}>
        <Stack spacing={2.5}>
          <Box sx={{ position: 'relative', pr: 5 }}>
            <Typography variant="h5" fontWeight={600} color="white">
              Log in or sign up.
            </Typography>
            <Typography variant="body2" color="white" sx={{ mt: 0.5, opacity: 0.9 }}>
              You'll get smarter responses and can upload files, images, and more.
            </Typography>
            {error && (
              <Typography variant="body2" color="error" sx={{ mt: 0.5 }}>
                {error}
              </Typography>
            )}
            {authModalConfig.showCloseButton && (
              <IconButton
                onClick={onClose}
                aria-label="Close"
                sx={{
                  position: 'absolute',
                  top: -8,
                  right: -8,
                  color: 'white',
                  '&:hover': { bgcolor: grey[800] },
                }}
              >
                <Close />
              </IconButton>
            )}
          </Box>

          <Stack spacing={1.5}>
            {authModalConfig.googleLoginEnabled && (
              <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                <GoogleLogin
                  onSuccess={onGoogleSuccess}
                  onError={() => {}}
                  useOneTap={false}
                  width="280"
                  theme="outline"
                  size="large"
                  text="continue_with"
                  shape="rectangular"
                />
              </Box>
            )}
            {CONTINUE_OPTIONS.filter(
              (o) => o.id !== 'google' && authModalConfig[o.configKey]
            ).map(({ id, label }) => (
              <Button
                key={id}
                fullWidth
                disableRipple
                startIcon={<SocialIcon id={id} />}
                onClick={() => {}}
                sx={{
                  bgcolor: grey[800],
                  color: 'white',
                  border: '1px solid',
                  borderColor: grey[700],
                  borderRadius: 2,
                  py: 1.5,
                  textTransform: 'none',
                  fontSize: '0.9375rem',
                  justifyContent: 'flex-start',
                  pl: 2,
                  '&:hover': {
                    bgcolor: grey[700],
                    borderColor: grey[600],
                  },
                }}
              >
                {label}
              </Button>
            ))}
          </Stack>

          {authModalConfig.emailLoginEnabled && (
            <>
              <Stack direction="row" alignItems="center" spacing={1.5} sx={{ py: 0.5 }}>
                <Divider sx={{ flex: 1, borderColor: grey[700] }} />
                <Typography variant="caption" color="white" sx={{ textTransform: 'uppercase', fontWeight: 600 }}>
                  Or
                </Typography>
                <Divider sx={{ flex: 1, borderColor: grey[700] }} />
              </Stack>

              <Stack spacing={1.5}>
                  <TextField
                    fullWidth
                    placeholder="Email address."
                    variant="outlined"
                    size="small"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        bgcolor: grey[800],
                        borderRadius: 2,
                        color: 'white',
                        '& fieldset': { borderColor: grey[700] },
                        '&:hover fieldset': { borderColor: grey[600] },
                      },
                      '& .MuiInputBase-input::placeholder': { color: grey[500], opacity: 1 },
                    }}
                  />
                  <Button
                    fullWidth
                    disableRipple
                    onClick={() => {}}
                    sx={{
                      bgcolor: 'white',
                      color: 'black',
                      borderRadius: 2,
                      py: 1.5,
                      textTransform: 'none',
                      fontSize: '0.9375rem',
                      fontWeight: 600,
                      '&:hover': { bgcolor: grey[200] },
                    }}
                  >
                    Continue
                  </Button>
                </Stack>
            </>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

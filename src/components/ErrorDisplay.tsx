import { Alert } from '@mui/material';

export function ErrorDisplay(props: {
  message: string | null;
  onDismiss?: () => void;
}) {
  const { message } = props;
  if (!message) return null;

  return (
    <Alert severity="error" sx={{ mb: 1 }}>
      {message}
    </Alert>
  );
}

import { Box, Stack, Typography } from '@mui/material';
import { grey } from '@mui/material/colors';

export function ConversationUser(props: { content: string; timestamp?: string | number | Date }) {
  const { content, timestamp } = props;
  const now = new Date();
  const displayTime = timestamp != null ? new Date(timestamp) : now;

  const longDate = displayTime.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const longTime = displayTime.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  const offsetMinutes = -displayTime.getTimezoneOffset();
  const offsetSign = offsetMinutes >= 0 ? '+' : '-';
  const absMinutes = Math.abs(offsetMinutes);
  const offsetHours = Math.floor(absMinutes / 60)
    .toString()
    .padStart(2, '0');
  const offsetMinsPart = (absMinutes % 60).toString().padStart(2, '0');
  const utcOffset = `UTC${offsetSign}${offsetHours}${offsetMinsPart}`;

  return (
    <Box
      sx={{
        alignSelf: 'flex-end',
        minWidth: '67%',
        maxWidth: '85%',
        px: 2,
        py: 1.5,
        borderRadius: 2,
        bgcolor: 'primary.dark',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          mb: 0.5,
          gap: 1,
        }}
      >
        <Typography variant="caption" sx={{ color: grey[400] }}>
          You
        </Typography>
        <Stack sx={{ display: 'flex', alignItems: 'flex-end' }}>
          <Typography variant="body2" color="white">
            {longDate}
          </Typography>
          <Typography variant="caption" color="white" sx={{ opacity: 0.8 }}>
            {longTime} · {utcOffset}
          </Typography>
        </Stack>
      </Box>
      <Typography variant="body2" sx={{ color: grey[50] }}>
        {content}
      </Typography>
    </Box>
  );
}

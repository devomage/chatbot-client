import { Box, Stack } from '@mui/material';
import { ConversationAssistant } from './ConversationAssistant';
import { ConversationUser } from './ConversationUser';

export function ConversationHistory(props: {
  messages: { role: 'user' | 'assistant'; content: string; timestamp?: string | number | Date }[];
}) {
  const { messages } = props;
  return (
    <Box sx={{ width: '100%', minHeight: 0 }}>
      <Stack spacing={2}>
        {messages.map((msg, i) =>
          msg.role === 'user' ? (
            <ConversationUser key={i} content={msg.content} timestamp={msg.timestamp} />
          ) : (
            <ConversationAssistant key={i} content={msg.content} />
          )
        )}
      </Stack>
    </Box>
  );
}

import { Box, Typography } from '@mui/material';
import { grey } from '@mui/material/colors';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';

export function ConversationAssistant(props: { content: string }) {
  const { content } = props;
  return (
    <Box
      sx={{
        alignSelf: 'stretch',
        width: '100%',
        px: 2,
        py: 1.5,
        borderRadius: 2,
        bgcolor: grey[700],
      }}
    >
      <Typography variant="caption" component="span" sx={{ color: grey[400], display: 'block', mb: 0.5 }}>
        Assistant
      </Typography>
      <Box
        sx={{
          color: grey[50],
          fontSize: '0.875rem',
          lineHeight: 1.5,
          '& p': { margin: 0 },
          '& p + p': { mt: 1 },
          '& ul, & ol': { pl: 2, my: 0.5 },
          '& pre': { overflow: 'auto', p: 1, borderRadius: 1, bgcolor: grey[800] },
          '& code': { fontSize: '0.8em' },
          '& pre code': { background: 'none', padding: 0 },
        }}
      >
        <ReactMarkdown rehypePlugins={[rehypeRaw]}>{content || '\u00a0'}</ReactMarkdown>
      </Box>
    </Box>
  );
}

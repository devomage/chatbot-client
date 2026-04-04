import {
  Box,
  Button,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Popover,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { grey, orange, red } from '@mui/material/colors';
import { useEffect, useState } from 'react';
import { useLocation, useMatch, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { ConversationListItem } from '../contexts/AuthContext';
import { LOGO_SRC } from '../config';
import { CloseSidebarButton } from './CloseSidebarButton';
import { UserProfile } from './UserProfile';
import { darken, lighten } from '@mui/system';
import { requestConversationTitle } from '../utils/requestConversationTitle';
import {
  Archive as ArchiveIcon,
  Apps as AppsIcon,
  Code as CodexIcon,
  Create as NewChatIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  ExpandMore as ExpandMoreIcon,
  GroupAdd as GroupAddIcon,
  Image as ImagesIcon,
  IosShare as ShareIcon,
  MoreVert as MoreVertIcon,
  PushPin as PushPinIcon,
  Search as SearchChatsIcon,
  Folder as ProjectsIcon,
} from '@mui/icons-material';

const SIDEBAR_CHATS_OPEN_KEY = 'gov_chat_sidebar_chats_open';
const API_BASE =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

function getStoredChatsOpen(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_CHATS_OPEN_KEY) === 'true';
  } catch {
    return false;
  }
}

const TOP_BUTTONS = [
  { id: 'new-chat', label: 'New chat', enabled: true, Icon: NewChatIcon },
  { id: 'search-chats', label: 'Search chats', enabled: false, Icon: SearchChatsIcon },
  { id: 'images', label: 'Images', enabled: false, Icon: ImagesIcon },
  { id: 'apps', label: 'Apps', enabled: false, Icon: AppsIcon },
  { id: 'codex', label: 'Codex', enabled: false, Icon: CodexIcon },
  { id: 'projects', label: 'Projects', enabled: false, Icon: ProjectsIcon },
];

function ConversationRow(props: {
  conv: ConversationListItem;
  isActive: boolean;
  onNavigate: () => void;
}) {
  const { conv, isActive, onNavigate } = props;
  const { getAuthHeaders } = useAuth();
  const [streamedTitle, setStreamedTitle] = useState<string | null>(null);
  const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
  const popoverOpen = Boolean(popoverAnchor);

  const needsTitleFetch =
    (conv.title == null || conv.title === '') && Boolean(API_BASE);

  useEffect(() => {
    if (!needsTitleFetch) return;
    requestConversationTitle(conv.id, {
      apiBase: API_BASE,
      getAuthHeaders,
      onText: setStreamedTitle,
    });
  }, [conv.id, needsTitleFetch, getAuthHeaders]);

  const displayTitle =
    conv.title != null && conv.title !== ''
      ? conv.title
      : streamedTitle ?? null;

  return (
    <Box
      onClick={onNavigate}
      sx={{
        pl: 3,
        pr: 0.5,
        py: 1,
        height: 36,
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        borderRadius: '8px',
        cursor: 'pointer',
        bgcolor: isActive ? grey[900] : 'transparent',
        '&:hover': {
          bgcolor: isActive ? darken(grey[900], 0.1) : lighten(grey[900], 0.05),
        },
        '& .row-action-btn': {
          opacity: 0,
        },
        '&:hover .row-action-btn': {
          opacity: 1,
        },
      }}
    >
      {displayTitle != null && displayTitle !== '' ? (
        <Typography variant="body2" color="white" noWrap sx={{ flex: 1, minWidth: 0 }}>
          {displayTitle}
        </Typography>
      ) : (
        <Skeleton
          variant="text"
          width="80%"
          height={20}
          sx={{ flex: 1, bgcolor: grey[700] }}
        />
      )}
      <IconButton
        className="row-action-btn"
        size="small"
        onClick={(e) => {
          e.stopPropagation();
          setPopoverAnchor(e.currentTarget);
        }}
        sx={{
          color: grey[400],
          flexShrink: 0,
          '&:hover': { color: 'white', bgcolor: 'rgba(255,255,255,0.08)' },
        }}
        aria-label="Conversation options"
        aria-expanded={popoverOpen}
        aria-haspopup="true"
      >
        <MoreVertIcon sx={{ fontSize: 18 }} />
      </IconButton>
      <Popover
        open={popoverOpen}
        anchorEl={popoverAnchor}
        onClose={() => setPopoverAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              minWidth: 200,
              bgcolor: grey[900],
              border: '1px solid',
              borderColor: grey[700],
              borderRadius: '12px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
            },
          },
        }}
      >
        <List dense disablePadding sx={{ py: 0.5 }}>
          <ListItemButton
            onClick={() => {
              setPopoverAnchor(null);
              // TODO: share conversation
            }}
            sx={{
              color: grey[200],
              borderRadius: 1,
              mx: 0.5,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.08)',
                color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' },
              },
              '& .MuiListItemIcon-root': { color: grey[400], minWidth: 36 },
            }}
          >
            <ListItemIcon>
              <ShareIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Share" />
          </ListItemButton>
          <ListItemButton
            onClick={() => {
              setPopoverAnchor(null);
              // TODO: start group chat
            }}
            sx={{
              color: grey[200],
              borderRadius: 1,
              mx: 0.5,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.08)',
                color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' },
              },
              '& .MuiListItemIcon-root': { color: grey[400], minWidth: 36 },
            }}
          >
            <ListItemIcon>
              <GroupAddIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Start a group chat" />
          </ListItemButton>
          <ListItemButton
            onClick={() => {
              setPopoverAnchor(null);
              // TODO: rename conversation
            }}
            sx={{
              color: grey[200],
              borderRadius: 1,
              mx: 0.5,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.08)',
                color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' },
              },
              '& .MuiListItemIcon-root': { color: grey[400], minWidth: 36 },
            }}
          >
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Rename" />
          </ListItemButton>
          <ListItemButton
            onClick={() => {
              setPopoverAnchor(null);
              // TODO: pin chat
            }}
            sx={{
              color: grey[200],
              borderRadius: 1,
              mx: 0.5,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.08)',
                color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' },
              },
              '& .MuiListItemIcon-root': { color: grey[400], minWidth: 36 },
            }}
          >
            <ListItemIcon>
              <PushPinIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Pin chat" />
          </ListItemButton>
          <ListItemButton
            onClick={() => {
              setPopoverAnchor(null);
              // TODO: archive conversation
            }}
            sx={{
              color: grey[200],
              borderRadius: 1,
              mx: 0.5,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.08)',
                color: 'white',
                '& .MuiListItemIcon-root': { color: 'white' },
              },
              '& .MuiListItemIcon-root': { color: grey[400], minWidth: 36 },
            }}
          >
            <ListItemIcon>
              <ArchiveIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Archive" />
          </ListItemButton>
          <ListItemButton
            onClick={() => {
              setPopoverAnchor(null);
              // TODO: delete conversation
            }}
            sx={{
              color: red[400],
              borderRadius: 1,
              mx: 0.5,
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.08)',
                color: red[300],
                '& .MuiListItemIcon-root': { color: red[300] },
              },
              '& .MuiListItemIcon-root': { color: red[400], minWidth: 36 },
            }}
          >
            <ListItemIcon>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Delete" />
          </ListItemButton>
        </List>
      </Popover>
    </Box>
  );
}

export function SidebarPanel(props: {
  onCloseClick?: () => void;
  onWelcomeRefresh?: () => void;
  logoSrc?: string;
}) {
  const { onCloseClick, onWelcomeRefresh, logoSrc = LOGO_SRC } = props;
  const { user, conversationList, login, logout } = useAuth();
  const [chatsOpen, setChatsOpen] = useState(getStoredChatsOpen);
  const navigate = useNavigate();
  const location = useLocation();
  const conversationMatch = useMatch('/c/:conversationId');
  const activeConversationId = conversationMatch?.params?.conversationId ?? null;

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_CHATS_OPEN_KEY, String(chatsOpen));
    } catch {
      // ignore
    }
  }, [chatsOpen]);

  const handleLogoClick = () => {
    if (location.pathname === '/') {
      onWelcomeRefresh?.();
    } else {
      navigate('/');
    }
  };

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          flexShrink: 0,
          position: 'sticky',
          top: 0,
          zIndex: 1,
          boxSizing: 'border-box',
          height: 52,
          borderBottom: '1px solid',
          borderColor: darken(grey[800], 0.1),
          bgcolor: darken(grey[900], 0.3),
          display: 'flex',
          alignItems: 'center',
          px: 2,
        }}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
          sx={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CloseSidebarButton
            logoSrc={logoSrc}
            href={location.pathname === '/' ? '/' : undefined}
            onClick={
              location.pathname === '/'
                ? (e) => {
                    e?.preventDefault?.();
                    handleLogoClick();
                  }
                : handleLogoClick
            }
            title={location.pathname === '/' ? '' : undefined}
            cursor="pointer"
          />
          <Box sx={{ flex: 1 }} />
          <CloseSidebarButton onClick={onCloseClick} />
        </Stack>
      </Box>

      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          overflow: 'auto',
          scrollbarColor: `${grey[700]} ${darken(grey[900], 0.3)}`,
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { width: 8 },
          '&::-webkit-scrollbar-track': { bgcolor: darken(grey[900], 0.3) },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: grey[700],
            borderRadius: 4,
            '&:hover': { bgcolor: grey[600] },
          },
        }}
      >
        <Stack spacing={0.2} sx={{ p: 1 }}>
          {TOP_BUTTONS.filter((b) => b.enabled).map(({ id, label, Icon }) => (
            <Box
              key={id}
              onClick={() => {
                if (id !== 'new-chat') return;
                if (location.pathname === '/') onWelcomeRefresh?.();
                else navigate('/');
              }}
              sx={{
                px: 2,
                py: 1,
                borderBottom: '1px solid',
                borderColor: 'divider',
                cursor: 'pointer',
                '&:hover': { bgcolor: lighten(grey[900], 0.05) },
                height: 36,
                display: 'flex',
                alignItems: 'center',
                borderRadius: '8px',
                gap: 1,
              }}
            >
              <Icon fontSize="small" sx={{ color: 'white' }} />
              <Typography variant="body2">{label}</Typography>
            </Box>
          ))}
          <Box
            onClick={() => setChatsOpen((o) => !o)}
            role="button"
            tabIndex={0}
            aria-expanded={chatsOpen}
            onKeyDown={(e) => e.key === 'Enter' && setChatsOpen((o) => !o)}
            sx={{
              px: 2,
              py: 1,
              height: 36,
              display: 'flex',
              alignItems: 'center',
              borderRadius: '8px',
              userSelect: 'none',
              cursor: 'pointer',
              '&:hover .YourChats-expandIcon': { opacity: 1 },
            }}
          >
            <Stack direction="row" alignItems="center" sx={{ color: grey[400] }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  letterSpacing: 0.5,
                  color: grey[400],
                  userSelect: 'none',
                }}
              >
                Your chats
              </Typography>
              <Box
                className="YourChats-expandIcon"
                component="span"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  p: 0.25,
                  opacity: 0,
                  transition: 'opacity 0.2s, transform 0.2s',
                  transform: chatsOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                }}
                aria-hidden
              >
                <ExpandMoreIcon sx={{ fontSize: 18, color: grey[400] }} />
              </Box>
            </Stack>
          </Box>
          {chatsOpen &&
            (conversationList.length === 0 ? (
              <Typography variant="body2" sx={{ pl: 3, pr: 2, py: 1, color: grey[500] }}>
                No chats found
              </Typography>
            ) : (
              conversationList.map((conv) => (
                <ConversationRow
                  key={conv.id}
                  conv={conv}
                  isActive={activeConversationId === conv.id}
                  onNavigate={() => navigate(`/c/${conv.id}`)}
                />
              ))
            ))}
        </Stack>
      </Box>

      <Box
        sx={{
          flexShrink: 0,
          boxSizing: 'border-box',
          height: 64,
          borderTop: '1px solid',
          borderColor: darken(grey[800], 0.1),
          bgcolor: darken(grey[900], 0.3),
          display: 'flex',
          alignItems: 'center',
          p: 1,
        }}
      >
        {user ? (
          <UserProfile user={user} onLogout={logout} />
        ) : (
          <Button
            fullWidth
            disableRipple
            onClick={login}
            sx={{
              color: 'white',
              borderColor: orange[700],
              '&:hover': { borderColor: orange[600], bgcolor: grey[800] },
            }}
          >
            Log in
          </Button>
        )}
      </Box>
    </Box>
  );
}

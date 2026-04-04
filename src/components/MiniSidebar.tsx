import { useState } from 'react';
import { Avatar, Box, Stack, Tooltip } from '@mui/material';
import { grey } from '@mui/material/colors';
import { darken } from '@mui/system';
import {
  Create as NewChatIcon,
  Image as ImagesIcon,
  Login as LoginIcon,
  MenuOpen as MenuOpenIcon,
  Search as SearchChatsIcon,
  WorkspacePremium as UpgradeIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { LOGO_SRC } from '../config';
import { CloseSidebarButton } from './CloseSidebarButton';

const TOP_BUTTONS = [
  { id: 'new-chat', label: 'New chat', enabled: true, Icon: NewChatIcon },
  { id: 'search-chats', label: 'Search chats', enabled: false, Icon: SearchChatsIcon },
  { id: 'images', label: 'Images', enabled: false, Icon: ImagesIcon },
];

function getInitials(name: string | undefined | null, email?: string | undefined | null): string {
  const source = (typeof name === 'string' && name.trim()) || (typeof email === 'string' && email.trim()) || '';
  if (!source) return '?';
  return source
    .split(/\s+/)
    .map((s) => s[0])
    .filter(Boolean)
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function MiniSidebar(props: {
  onOpenClick?: () => void;
  onWelcomeRefresh?: () => void;
  isUpgraded?: boolean;
  avatarSrc?: string;
  logoSrc?: string;
}) {
  const { onOpenClick, onWelcomeRefresh, isUpgraded = false, avatarSrc, logoSrc = LOGO_SRC } = props;
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarHover, setSidebarHover] = useState(false);
  const [buttonHover, setButtonHover] = useState(false);
  const [headerButtonHover, setHeaderButtonHover] = useState(false);
  const canOpenSidebar = !!user;
  const showHeaderIcon = (sidebarHover && !buttonHover) || headerButtonHover;

  const stripContent = (
    <Box
        onMouseEnter={() => canOpenSidebar && setSidebarHover(true)}
        onMouseLeave={() => canOpenSidebar && setSidebarHover(false)}
        onClick={canOpenSidebar ? onOpenClick : undefined}
        sx={{
          width: 52,
          minWidth: 52,
          flexShrink: 0,
          height: '100%',
          minHeight: 0,
          maxHeight: '100%',
          overflow: 'hidden',
          overflowX: 'hidden',
          bgcolor: grey[900],
          ...(canOpenSidebar && {
            borderRight: '1px solid',
            borderColor: darken(grey[800], 0.1),
          }),
          display: 'flex',
          flexDirection: 'column',
          cursor: canOpenSidebar && sidebarHover && !buttonHover ? 'ew-resize' : 'default',
        }}
      >
        <Box
          sx={{
            width: '100%',
            minWidth: 0,
            flex: 1,
            minHeight: 0,
            overflowX: 'hidden',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            // Firefox
            scrollbarColor: `${grey[700]} ${grey[900]}`,
            scrollbarWidth: 'thin',
            // WebKit
            '&::-webkit-scrollbar': { width: 8 },
            '&::-webkit-scrollbar-track': { bgcolor: grey[900] },
            '&::-webkit-scrollbar-thumb': {
              bgcolor: grey[700],
              borderRadius: 4,
              '&:hover': { bgcolor: grey[600] },
            },
          }}
        >
          {/* Sticky header */}
          <Box
            sx={{
              flexShrink: 0,
              position: 'sticky',
              top: 0,
              zIndex: 1,
              boxSizing: 'border-box',
              height: 52,
              //  borderBottom: '1px solid',
              borderColor: darken(grey[800], 0.1),
              bgcolor: grey[900],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              px: 0,
            }}
          >
            <Box
              onMouseEnter={() => {
                setButtonHover(true);
                setHeaderButtonHover(true);
              }}
              onMouseLeave={() => {
                setButtonHover(false);
                setHeaderButtonHover(false);
              }}
              sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {/* Logo: when logged in, interactive (hover/click/tooltip); when logged out, display only */}
              <CloseSidebarButton
                logoSrc={logoSrc}
                displayOnly={!canOpenSidebar}
                title={canOpenSidebar ? 'Open sidebar' : undefined}
                placement={canOpenSidebar ? 'right' : 'bottom'}
                showIcon={canOpenSidebar && showHeaderIcon}
                icon={
                  canOpenSidebar ? (
                    <MenuOpenIcon fontSize="small" />
                  ) : (
                    <NewChatIcon fontSize="small" />
                  )
                }
                cursor={canOpenSidebar ? 'ew-resize' : undefined}
                onClick={
                  canOpenSidebar
                    ? (e) => {
                        e?.stopPropagation();
                        onOpenClick?.();
                      }
                    : undefined
                }
              />
            </Box>
          </Box>

          {/* Top buttons from config – only enabled ones are shown; New chat hidden when logged out */}
          {user && (
          <Stack spacing={0.2} sx={{ flexShrink: 0, p: 1, minWidth: 0, overflow: 'hidden' }}>
            {TOP_BUTTONS.filter((b) => b.enabled).map(({ id, label, Icon }) => (
              <Box
                key={id}
                onMouseEnter={() => setButtonHover(true)}
                onMouseLeave={() => setButtonHover(false)}
                sx={{ display: 'flex', justifyContent: 'center' }}
              >
                <CloseSidebarButton
                  icon={<Icon fontSize="small" />}
                  title={label}
                  placement="right"
                  onClick={(e) => {
                    e?.stopPropagation();
                    if (id !== 'new-chat') return;
                    if (location.pathname === '/') onWelcomeRefresh?.();
                    else navigate('/');
                  }}
                />
              </Box>
            ))}
          </Stack>
          )}
        </Box>

        {/* Footer: upgrade (if not upgraded) + avatar – hidden when logged out */}
        {user && (
        <Box
          sx={{
            flexShrink: 0,
            bgcolor: grey[900],
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            py: 1,
            gap: 0.5,
          }}
        >
          {!isUpgraded && (
            <Box
              onMouseEnter={() => setButtonHover(true)}
              onMouseLeave={() => setButtonHover(false)}
              sx={{ display: 'flex', justifyContent: 'center' }}
            >
              <CloseSidebarButton
                icon={<UpgradeIcon fontSize="small" />}
                title="Upgrade subscription"
                placement="right"
                onClick={(e) => {
                  e?.stopPropagation();
                  console.log('Upgrade clicked');
                }}
              />
            </Box>
          )}
          <Box
            onMouseEnter={() => setButtonHover(true)}
            onMouseLeave={() => setButtonHover(false)}
            sx={{ display: 'flex', justifyContent: 'center' }}
          >
            {user ? (
              <CloseSidebarButton
                icon={
                  <Avatar
                    src={user.picture ?? avatarSrc ?? undefined}
                    sx={{
                      width: 24,
                      height: 24,
                      bgcolor: grey[700],
                      fontSize: '0.75rem',
                    }}
                  >
                    {getInitials(user.name, user.email)}
                  </Avatar>
                }
                title="Profile"
                placement="right"
                onClick={(e) => e?.stopPropagation()}
              />
            ) : (
              <CloseSidebarButton
                icon={<LoginIcon fontSize="small" />}
                title="Log in"
                placement="right"
                onClick={(e) => {
                  e?.stopPropagation();
                  login();
                }}
              />
            )}
          </Box>
        </Box>
        )}
      </Box>
  );

  return canOpenSidebar ? (
    <Tooltip
      title="Open sidebar"
      placement="right"
      arrow
      followCursor
      open={sidebarHover && !buttonHover}
    >
      {stripContent}
    </Tooltip>
  ) : (
    stripContent
  );
}

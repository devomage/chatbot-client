import {
  Avatar,
  Button,
  Chip,
  Dialog,
  DialogActions,
  Divider,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Popover,
  Stack,
  Typography,
} from '@mui/material';
import {
  AutoAwesome as UpgradeIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
  Schedule as PersonalizationIcon,
  Help as HelpIcon,
  HelpOutline as HelpCenterIcon,
  Edit as ReleaseNotesIcon,
  Description as TermsIcon,
  BugReport as BugReportIcon,
  Download as DownloadIcon,
  KeyboardCommandKey as ShortcutsIcon,
} from '@mui/icons-material';
import { grey } from '@mui/material/colors';
import { lighten } from '@mui/system';
import { useRef, useState } from 'react';
import type { AuthUser } from '../contexts/AuthContext';
import { useUpgradeModal } from '../contexts/UpgradeModalContext';
import { SITE_NAME } from '../config';
import SettingsDialog from './SettingsDialog';

const SIDEBAR_WIDTH = 260;
const POPOVER_INSET = 8;
const POPOVER_WIDTH = SIDEBAR_WIDTH - POPOVER_INSET * 2;
const HELP_SUBMENU_OVERLAP = 6;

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

const menuItems = [
  { id: 'upgrade', label: 'Upgrade plan', Icon: UpgradeIcon },
  { id: 'personalization', label: 'Personalization', Icon: PersonalizationIcon },
  { id: 'settings', label: 'Settings', Icon: SettingsIcon },
  { id: 'help', label: 'Help', Icon: HelpIcon, hasSubmenu: true },
  { id: 'logout', label: 'Log out', Icon: LogoutIcon },
];

const helpSubmenuItems = [
  { id: 'help-center', label: 'Help center', Icon: HelpCenterIcon },
  { id: 'release-notes', label: 'Release notes', Icon: ReleaseNotesIcon },
  { id: 'terms', label: 'Terms & policies', Icon: TermsIcon },
  { id: 'report-bug', label: 'Report Bug', Icon: BugReportIcon },
  { id: 'download-apps', label: 'Download apps', Icon: DownloadIcon },
  { id: 'shortcuts', label: 'Keyboard shortcuts', Icon: ShortcutsIcon },
];

export function UserProfile(props: { user: AuthUser; onLogout: () => void }) {
  const { user, onLogout } = props;
  const { selectedPlanId, openUpgradeModal } = useUpgradeModal();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [helpAnchorEl, setHelpAnchorEl] = useState<HTMLElement | null>(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [settingsInitialSection, setSettingsInitialSection] = useState<string>('general');
  const helpOpenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const helpCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = Boolean(anchorEl);
  const helpOpen = Boolean(helpAnchorEl);

  const handleLogoutClick = () => {
    handleClose();
    setLogoutModalOpen(true);
  };
  const handleLogoutConfirm = () => {
    setLogoutModalOpen(false);
    onLogout();
  };
  const handleLogoutCancel = () => {
    setLogoutModalOpen(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(e.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
    setHelpAnchorEl(null);
  };

  const handleHelpMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (helpCloseTimerRef.current) {
      clearTimeout(helpCloseTimerRef.current);
      helpCloseTimerRef.current = null;
    }
    const anchor = e.currentTarget;
    helpOpenTimerRef.current = setTimeout(() => setHelpAnchorEl(anchor), 0);
  };
  const handleHelpMouseLeave = () => {
    if (helpOpenTimerRef.current) {
      clearTimeout(helpOpenTimerRef.current);
      helpOpenTimerRef.current = null;
    }
    // Don't close here – only close when submenu loses hover or another item is hovered.
    // This avoids flash when the submenu opens (portal can cause spurious leave).
  };
  const handleSubmenuMouseEnter = () => {
    if (helpCloseTimerRef.current) {
      clearTimeout(helpCloseTimerRef.current);
      helpCloseTimerRef.current = null;
    }
  };
  const handleSubmenuMouseLeave = () => {
    helpCloseTimerRef.current = setTimeout(() => setHelpAnchorEl(null), 80);
  };
  const handleOtherItemMouseEnter = () => {
    if (helpCloseTimerRef.current) {
      clearTimeout(helpCloseTimerRef.current);
      helpCloseTimerRef.current = null;
    }
    setHelpAnchorEl(null);
  };

  const handleUpgradeClick = () => {
    handleClose();
    openUpgradeModal();
  };

  const handleSettingsClick = () => {
    handleClose();
    setSettingsInitialSection('general');
    setSettingsDialogOpen(true);
  };

  const handlePersonalizationClick = () => {
    handleClose();
    setSettingsInitialSection('personalization');
    setSettingsDialogOpen(true);
  };

  const visibleMenuItems = menuItems.filter(
    (item) => item.id !== 'upgrade' || selectedPlanId === 'free'
  );

  return (
    <>
      <Stack
        direction="row"
        spacing={1}
        alignItems="center"
        onClick={handleClick}
        sx={{
          width: '100%',
          px: 1,
          py: 0.5,
          borderRadius: '8px',
          cursor: 'pointer',
          bgcolor: open ? grey[800] : 'transparent',
          '&:hover': { bgcolor: lighten(grey[900], 0.05) },
        }}
      >
        <Avatar
          src={user.picture}
          sx={{
            width: 32,
            height: 32,
            bgcolor: grey[700],
            fontSize: '0.875rem',
          }}
        >
          {getInitials(user.name, user.email)}
        </Avatar>
        <Stack sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="caption"
            color="white"
            sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {user.name || user.email || 'User'}
          </Typography>
          <Typography variant="caption" sx={{ color: grey[400] }}>
            Free
          </Typography>
        </Stack>
        <Chip
          label="Upgrade"
          size="small"
          variant="outlined"
          onClick={(e) => {
            e.stopPropagation();
            console.log('Upgrade clicked');
          }}
          sx={{
            position: 'relative',
            zIndex: 10,
            bgcolor: grey[900],
            color: 'white',
            borderColor: grey[600],
            '& .MuiChip-label': { typography: 'caption' },
            '&:hover': { bgcolor: grey[800], borderColor: grey[500] },
          }}
        />
      </Stack>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        slotProps={{
          paper: {
            sx: {
              width: POPOVER_WIDTH,
              maxWidth: `calc(100vw - ${POPOVER_INSET * 2}px)`,
              mt: -1,
              mb: 1,
              ml: -1,
              borderRadius: 2,
              bgcolor: grey[800],
              border: '1px solid',
              borderColor: grey[700],
              boxShadow: 24,
              overflow: 'visible',
            },
          },
        }}
      >
        <Stack sx={{ py: 1, px: 1.5 }}>
          <MenuList dense disablePadding sx={{ py: 0 }}>
            <MenuItem
              onClick={() => {}}
              sx={{
                borderRadius: 1,
                py: 1,
                color: 'white',
                '&:hover': { bgcolor: grey[700] },
                '&.Mui-selected': { bgcolor: grey[700] },
                '&.Mui-selected:hover': { bgcolor: grey[600] },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                <Avatar
                  src={user.picture}
                  sx={{
                    width: 28,
                    height: 28,
                    bgcolor: grey[700],
                    fontSize: '0.8125rem',
                  }}
                >
                  {getInitials(user.name, user.email)}
                </Avatar>
              </ListItemIcon>
              <ListItemText
                primary={user.name || user.email || 'User'}
                secondary={user.email || undefined}
                primaryTypographyProps={{ variant: 'body2', noWrap: true }}
                secondaryTypographyProps={{
                  variant: 'caption',
                  sx: {
                    color: grey[400],
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  },
                }}
                sx={{ minWidth: 0, overflow: 'hidden' }}
              />
            </MenuItem>
          </MenuList>
          <Divider sx={{ borderColor: grey[700], my: 1 }} />
          <MenuList dense disablePadding sx={{ py: 0 }}>
            {visibleMenuItems.map(({ id, label, Icon, hasSubmenu }) => (
              <MenuItem
                key={id}
                onClick={() => {
                  if (id === 'help') return;
                  if (id === 'upgrade') {
                    handleUpgradeClick();
                    return;
                  }
                  if (id === 'settings') {
                    handleSettingsClick();
                    return;
                  }
                  if (id === 'personalization') {
                    handlePersonalizationClick();
                    return;
                  }
                  if (id === 'logout') handleLogoutClick();
                  else console.log(id, 'clicked');
                }}
                onMouseEnter={
                  id === 'help' ? handleHelpMouseEnter : handleOtherItemMouseEnter
                }
                onMouseLeave={id === 'help' ? handleHelpMouseLeave : undefined}
                sx={{
                  borderRadius: 1,
                  py: 1,
                  color: 'white',
                  '&:hover': { bgcolor: grey[700] },
                  '&.Mui-selected': { bgcolor: grey[700] },
                  '&.Mui-selected:hover': { bgcolor: grey[600] },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={label} primaryTypographyProps={{ variant: 'body2' }} />
                {hasSubmenu && (
                  <Typography variant="caption" sx={{ color: grey[400] }}>
                    ›
                  </Typography>
                )}
              </MenuItem>
            ))}
          </MenuList>
        </Stack>
      </Popover>
      <Popover
        open={helpOpen}
        anchorEl={helpAnchorEl}
        onClose={() => setHelpAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            onMouseEnter: handleSubmenuMouseEnter,
            onMouseLeave: handleSubmenuMouseLeave,
            sx: {
              ml: `${10 - HELP_SUBMENU_OVERLAP}px`,
              borderRadius: 2,
              bgcolor: grey[800],
              border: '1px solid',
              borderColor: grey[700],
              boxShadow: 24,
              overflow: 'hidden',
              minWidth: 180,
            },
          },
        }}
      >
        <Stack sx={{ py: 1, px: 1.5 }}>
          <MenuList dense disablePadding sx={{ py: 0 }}>
            {helpSubmenuItems.map(({ id, label, Icon }) => (
            <MenuItem
              key={id}
              onClick={() => {
                console.log(id, 'clicked');
              }}
              sx={{
                borderRadius: 1,
                py: 1,
                color: 'white',
                '&:hover': { bgcolor: grey[700] },
                '&.Mui-selected': { bgcolor: grey[700] },
                '&.Mui-selected:hover': { bgcolor: grey[600] },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                <Icon fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={label} primaryTypographyProps={{ variant: 'body2' }} />
            </MenuItem>
          ))}
          </MenuList>
        </Stack>
      </Popover>
      <Dialog
        open={logoutModalOpen}
        onClose={handleLogoutCancel}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              bgcolor: grey[800],
              border: '1px solid',
              borderColor: grey[700],
              p: 3,
              maxWidth: 400,
            },
          },
        }}
      >
        <Typography variant="h6" component="h2" color="white" fontWeight={600} sx={{ mb: 1 }}>
          Are you sure you want to log out?
        </Typography>
        <Typography variant="body2" color="white" sx={{ mb: 3 }}>
          Log out of {SITE_NAME} as {user.email || user.name || 'this account'}?
        </Typography>
        <DialogActions sx={{ flexDirection: 'column', gap: 1.5, px: 0, pb: 0 }}>
          <Button
            fullWidth
            variant="contained"
            onClick={handleLogoutConfirm}
            sx={{
              bgcolor: 'white',
              color: 'black',
              '&:hover': { bgcolor: grey[200] },
              borderRadius: 10,
              py: 1.25,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            Log out
          </Button>
          <Button
            fullWidth
            variant="outlined"
            onClick={handleLogoutCancel}
            sx={{
              borderColor: grey[600],
              color: 'white',
              '&:hover': { borderColor: grey[500], bgcolor: grey[700] },
              borderRadius: 10,
              py: 1.25,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            Cancel
          </Button>
        </DialogActions>
      </Dialog>
      <SettingsDialog
        key={settingsInitialSection}
        open={settingsDialogOpen}
        onClose={() => setSettingsDialogOpen(false)}
        initialSection={settingsInitialSection}
      />
    </>
  );
}

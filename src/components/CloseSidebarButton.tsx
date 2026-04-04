import type React from 'react';
import { Box, Tooltip } from '@mui/material';
import { grey } from '@mui/material/colors';
import { lighten } from '@mui/system';
import { MenuOpen as MenuOpenIcon } from '@mui/icons-material';

export function CloseSidebarButton(props: {
  onClick?: (e?: React.MouseEvent<HTMLElement>) => void;
  /** When set, render as <a href="..."> so the browser shows the URL in the status bar on hover. */
  href?: string;
  logoSrc?: string;
  title?: string;
  /** When true and icon is provided, show icon instead of logo (e.g. for minibar hover state). */
  showIcon?: boolean;
  icon?: React.ReactNode;
  placement?: 'bottom' | 'right';
  cursor?: string;
  disableHover?: boolean;
  /** When true, show link-style underline on hover (e.g. logo on home page). */
  linkStyleHover?: boolean;
  /** When true, render only the logo image with no hover, click, or tooltip (e.g. when not logged in). */
  displayOnly?: boolean;
}) {
  const {
    onClick,
    href,
    logoSrc,
    title,
    showIcon = false,
    icon,
    placement = 'bottom',
    cursor,
    disableHover = false,
    linkStyleHover = false,
    displayOnly = false,
  } = props;
  const showLogo = Boolean(logoSrc);
  const showIconContent = showIcon && icon && logoSrc; // hover state: show icon instead of logo
  const showIconOnly = Boolean(icon && !logoSrc); // icon-only button (no logo)

  if (displayOnly && showLogo) {
    return (
      <Box
        sx={{
          color: 'white',
          width: 36,
          height: 36,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          component="img"
          src={logoSrc}
          alt=""
          sx={{ width: 24, height: 24, display: 'block' }}
        />
      </Box>
    );
  }

  const tooltipTitle =
    title ??
    (showLogo ? 'Home' : showIconOnly ? '' : 'Close sidebar');

  const boxSx = {
    color: 'white',
    width: 36,
    height: 36,
    borderRadius: 2,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: cursor ?? (showLogo || showIconOnly ? 'pointer' : 'ew-resize'),
    textDecoration: 'none',
    '&:hover': {
      bgcolor: disableHover ? undefined : lighten(grey[900], 0.05),
      ...(linkStyleHover && {
        borderBottom: '1px solid currentColor',
        marginBottom: '-1px',
      }),
    },
  };

  const box = href ? (
    <Box
      component="a"
      href={href}
      onClick={onClick}
      sx={boxSx}
    >
      {showIconContent ? (
        icon
      ) : showLogo ? (
        <Box
          component="img"
          src={logoSrc}
          alt=""
          sx={{ width: 24, height: 24, display: 'block' }}
        />
      ) : showIconOnly ? (
        icon
      ) : (
        <MenuOpenIcon fontSize="small" />
      )}
    </Box>
  ) : (
    <Box
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      sx={boxSx}
    >
      {showIconContent ? (
        icon
      ) : showLogo ? (
        <Box
          component="img"
          src={logoSrc}
          alt=""
          sx={{ width: 24, height: 24, display: 'block' }}
        />
      ) : showIconOnly ? (
        icon
      ) : (
        <MenuOpenIcon fontSize="small" />
      )}
    </Box>
  );

  if (title === '') {
    return box;
  }

  return (
    <Tooltip title={tooltipTitle} placement={placement} arrow>
      {box}
    </Tooltip>
  );
}

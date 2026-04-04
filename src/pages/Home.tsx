import { useEffect, useMemo, useState } from 'react';
import { useWindowSize } from 'react-use';
import { Box, Stack, useTheme } from '@mui/material';
import { grey } from '@mui/material/colors';
import { darken } from '@mui/system';
import { useAuth } from '../contexts/AuthContext';
import { MiniSidebar } from '../components/MiniSidebar';
import { RightPanel } from '../components/RightPanel';
import { SidebarPanel } from '../components/SidebarPanel';
import { SITE_NAME } from '../config';

function getCurrentBreakpoint(width: number, values: Record<string, number>): string {
  const keys = (['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const).filter((k) => k in values);
  let current = keys[0];
  for (const key of keys) {
    if (width >= (values[key] ?? 0)) current = key;
  }
  return current;
}

export function Home() {
  const theme = useTheme();
  const { user } = useAuth();
  const { width } = useWindowSize();
  const breakpointValues = theme.breakpoints.values;
  const currentBreakpoint = useMemo(
    () => getCurrentBreakpoint(width, breakpointValues),
    [width, breakpointValues]
  );

  const [manuallyCollapsed, setManuallyCollapsed] = useState(false);
  const sidebarCollapsed = !user || manuallyCollapsed;
  const [welcomeKey, setWelcomeKey] = useState(0);

  useEffect(() => {
    document.title = SITE_NAME;
  }, []);

  return (
    <Stack
      key={`${currentBreakpoint}`}
      direction="row"
      sx={{
        display: 'flex',
        height: '100vh',
        overflow: 'hidden',
        color: 'white',
      }}
    >
      {['md', 'lg', 'xl', 'xxl'].includes(currentBreakpoint) &&
        (sidebarCollapsed ? (
          <MiniSidebar
            onOpenClick={() => setManuallyCollapsed(false)}
            onWelcomeRefresh={() => setWelcomeKey((k) => k + 1)}
          />
        ) : (
          <Box
            sx={{
              width: 260,
              flexShrink: 0,
              height: '100%',
              overflow: 'hidden',
              bgcolor: darken(grey[900], 0.3),
              borderRight: '1px solid',
              borderColor: darken(grey[800], 0.1),
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <SidebarPanel
              onCloseClick={() => setManuallyCollapsed(true)}
              onWelcomeRefresh={() => setWelcomeKey((k) => k + 1)}
            />
          </Box>
        ))}

      <Box
        sx={{
          flex: 1,
          height: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: grey[900],
        }}
      >
        <RightPanel welcomeKey={welcomeKey} />
      </Box>
    </Stack>
  );
}

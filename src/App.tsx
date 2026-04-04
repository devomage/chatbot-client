import { Box, createTheme, ThemeProvider } from '@mui/material'
import CssBaseline from '@mui/material/CssBaseline'
import { GoogleOAuthProvider } from '@react-oauth/google'
import { Routes, Route, useLocation } from 'react-router-dom'
import { ErrorDisplay } from './components/ErrorDisplay'
import { LoginSignupModal } from './components/LoginSignupModal'
import { ApiBusyProvider } from './contexts/ApiBusyContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { UpgradeModalProvider } from './contexts/UpgradeModalContext'
import { NotFound } from './components/NotFound'
import { Home } from './pages/Home'
import { ConversationPage } from './pages/ConversationPage'

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''

function AuthModalGate() {
  const { authModalOpen, setAuthModalOpen } = useAuth()
  return (
    <LoginSignupModal
      open={authModalOpen}
      onClose={() => setAuthModalOpen(false)}
    />
  )
}

function AuthErrorBanner() {
  const { error, clearError } = useAuth()
  const location = useLocation()
  if (!error) return null
  if (location.pathname === '/') return null
  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1400,
        p: 1.5,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        '& > *': { pointerEvents: 'auto', maxWidth: 600 },
      }}
    >
      <ErrorDisplay message={error} onDismiss={clearError} />
    </Box>
  )
}

// Breakpoints match target layout (e.g. 639 = sm threshold). MUI Container reads these
// from theme.breakpoints.values, so maxWidth="sm"|"md"|…|"xxl" uses these exact px values.
const theme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 639,
      md: 767,
      lg: 899,
      xl: 1283,
      // @ts-expect-error - xxl added via BreakpointOverrides in vite-env.d.ts
      xxl: 1539,
    },
  },
  components: {
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: 'black',
          '& .MuiTooltip-arrow': { color: 'black' },
        },
      },
    },
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GoogleOAuthProvider clientId={googleClientId}>
        <AuthProvider>
          <AuthErrorBanner />
          <ApiBusyProvider>
          <UpgradeModalProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/c/:conversationId" element={<ConversationPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <AuthModalGate />
          </UpgradeModalProvider>
          </ApiBusyProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </ThemeProvider>
  )
}

export default App

import { useTheme } from '@mui/material';
import {
  Box,
  Button,
  Chip,
  Container,
  IconButton,
  ListItemIcon,
  ListItemButton,
  ListItemText,
  List,
  Modal,
  Popover,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AllInclusive from '@mui/icons-material/AllInclusive';
import CardMembership from '@mui/icons-material/CardMembership';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import Description from '@mui/icons-material/Description';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HelpOutline from '@mui/icons-material/HelpOutline';
import KeyboardArrowDown from '@mui/icons-material/KeyboardArrowDown';
import OpenInNew from '@mui/icons-material/OpenInNew';
import Settings from '@mui/icons-material/Settings';
import Edit from '@mui/icons-material/Edit';
import WorkspacePremium from '@mui/icons-material/WorkspacePremium';
import { grey } from '@mui/material/colors';
import { darken, lighten } from '@mui/system';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMatch, useNavigate } from 'react-router-dom';
import { useWindowSize } from 'react-use';
import { ConversationHistory } from './ConversationHistory';
const EMPTY_CONVERSATION_MESSAGES: {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string | number | Date;
}[] = [];
import { useApiBusy } from '../contexts/ApiBusyContext';
import { useAuth } from '../contexts/AuthContext';
import { SITE_NAME } from '../config';
import { useUpgradeModal } from '../contexts/UpgradeModalContext';
import { getPlanById, SUBSCRIPTION_PLANS } from '../config/subscriptionPlans';
import { readSSE } from '../utils/sse';
import { ErrorDisplay } from './ErrorDisplay';
import { TermsPrivacyDisclaimer, UserInput } from './UserInput';

const API_BASE =
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';

const RANDOM_STRINGS = [
  'What are you working on?',
  "What's on the agenda today?",
  'Ready when you are.',
  "What's on your mind today?",
  'Where should we begin?',
];

function getCurrentBreakpoint(width: number, values: Record<string, number>): string {
  const keys = (['xs', 'sm', 'md', 'lg', 'xl', 'xxl'] as const).filter((k) => k in values);
  let current = keys[0];
  for (const key of keys) {
    if (width >= (values[key] ?? 0)) current = key;
  }
  return current;
}

export function RightPanel(props: { welcomeKey?: number }) {
  const { welcomeKey = 0 } = props;
  const theme = useTheme();
  const { width } = useWindowSize();
  const breakpointValues = theme.breakpoints.values;
  const currentBreakpoint = useMemo(
    () => getCurrentBreakpoint(width, breakpointValues),
    [width, breakpointValues]
  );

  const randomString = useMemo(
    () => RANDOM_STRINGS[welcomeKey % RANDOM_STRINGS.length],
    [welcomeKey]
  );
  const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
  const popoverOpen = Boolean(popoverAnchor);
  const [helpAnchor, setHelpAnchor] = useState<HTMLElement | null>(null);
  const helpOpen = Boolean(helpAnchor);
  const {
    selectedPlanId,
    upgradeModalOpen,
    openUpgradeModal,
    closeUpgradeModal,
  } = useUpgradeModal();
  const selectedPlan = getPlanById(selectedPlanId);
  const { apiBusy, setApiBusy } = useApiBusy();
  const { user, login, getAuthHeaders, addConversation, error: authError, clearError } = useAuth();
  const navigate = useNavigate();
  const conversationMatch = useMatch('/c/:conversationId');
  const conversationId = conversationMatch?.params?.conversationId ?? null;
  const [conversationMessages, setConversationMessages] = useState(
    () => EMPTY_CONVERSATION_MESSAGES
  );
  const [conversationLoading, setConversationLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const SCROLL_TO_BOTTOM_THRESHOLD = 50;

  const updateScrollToBottomVisibility = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollHeight, scrollTop, clientHeight } = el;
    const canScroll = scrollHeight > clientHeight;
    const atBottom = scrollHeight - scrollTop - clientHeight < SCROLL_TO_BOTTOM_THRESHOLD;
    setShowScrollToBottom(canScroll && !atBottom);
  }, []);

  const handleScrollContainerScroll = useCallback(() => {
    updateScrollToBottomVisibility();
  }, [updateScrollToBottomVisibility]);

  const scrollToBottom = useCallback(() => {
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
      setShowScrollToBottom(false);
    }
  }, []);

  useEffect(() => {
    if (!conversationId) return;
    const t = requestAnimationFrame(() => {
      updateScrollToBottomVisibility();
    });
    return () => cancelAnimationFrame(t);
  }, [conversationMessages, conversationId, updateScrollToBottomVisibility]);

  // When we land on the conversation page: POST get-conversation once. Skip duplicate run in React Strict Mode (dev double-invokes effects).
  const getConversationRef = useRef<{ conversationId: string; runAgain: boolean } | null>(null);
  useEffect(() => {
    if (!conversationId || !API_BASE) return;
    const id = conversationId;
    const prev = getConversationRef.current;
    if (prev?.conversationId === id && prev.runAgain) {
      getConversationRef.current = { conversationId: id, runAgain: false };
      return;
    }
    getConversationRef.current = { conversationId: id, runAgain: false };

    const headers = { 'Content-Type': 'application/json', ...getAuthHeaders() };
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading state for fetch started in this effect
    setConversationLoading(true);

    fetch(`${API_BASE}/api/get-conversation`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ conversationId: id }),
    })
      .then((res) => {
        const ct = res.headers.get('content-type') ?? '';
        if (!ct.includes('application/json')) return { res, data: null };
        return res.json().then((data: unknown) => ({ res, data }));
      })
      .then(({ res, data }) => {
        console.log('%c[API]%c POST /api/get-conversation', 'color: green; font-weight: bold', 'color: inherit', { ok: res.ok, status: res.status, data });
        if (!res.ok || data == null) {
          const payload = data != null ? ((data as { data?: { error?: string } })?.data ?? (data as { error?: string })) : null;
          const errorMessage = typeof payload?.error === 'string' ? payload.error : 'This conversation doesn\'t exist or you don\'t have access to it.';
          setSubmitError(errorMessage);
          setConversationMessages(EMPTY_CONVERSATION_MESSAGES);
          setConversationLoading(false);
          return;
        }
        // Support wrapped { data: { conversation, messages } } or flat { conversation, messages }; also check data.success for 404-style payload
        const payload = (data as { data?: { success?: boolean; error?: string; conversation?: unknown; messages?: unknown[] } })?.data ?? (data as { success?: boolean; error?: string; conversation?: unknown; messages?: unknown[] });
        if (payload?.success === false && payload?.error) {
          setSubmitError(typeof payload.error === 'string' ? payload.error : 'This conversation doesn\'t exist or you don\'t have access to it.');
          setConversationMessages(EMPTY_CONVERSATION_MESSAGES);
          setConversationLoading(false);
          return;
        }
        const messages = Array.isArray(payload?.messages) ? payload.messages : [];
        const mapped = messages.map((msg) => {
          const m = msg as { role?: string; content?: unknown; created_at?: string | number };
          const role = m.role === 'assistant' ? 'assistant' : 'user';
          const content = m.content != null ? String(m.content) : '';
          const timestamp = m.created_at;
          return { role, content, ...(timestamp != null && { timestamp }) };
        });
        setConversationMessages(mapped.length > 0 ? mapped : EMPTY_CONVERSATION_MESSAGES);
        setConversationLoading(false);
        // If only user message(s) and last is user (no assistant reply yet), fetch response via get-response SSE
        const lastMsg = mapped.length > 0 ? mapped[mapped.length - 1] : null;
        if (lastMsg?.role === 'user' && lastMsg.content.trim()) {
          setApiBusy(true);
          const streamHeaders = { ...headers, Accept: 'text/event-stream' };
          fetch(`${API_BASE}/api/get-response`, {
            method: 'POST',
            headers: streamHeaders,
            body: JSON.stringify({ conversationId: id }),
          })
            .then((res) => {
              const ct = res.headers.get('content-type') ?? '';
              if (!res.ok || !res.body || !ct.includes('text/event-stream')) {
                setSubmitError(res.ok ? 'Expected streaming response.' : `Request failed (${res.status}).`);
                setApiBusy(false);
                return;
              }
              return readSSE(res.body, (streamedText) => {
                setConversationMessages((prev) => {
                  const next = [...prev];
                  const last = next[next.length - 1];
                  if (last?.role === 'assistant') {
                    next[next.length - 1] = { ...last, content: streamedText };
                  } else {
                    next.push({ role: 'assistant' as const, content: streamedText });
                  }
                  return next;
                });
                requestAnimationFrame(() => {
                  requestAnimationFrame(() => {
                    const el = scrollContainerRef.current;
                    if (el) el.scrollTop = el.scrollHeight;
                  });
                });
              }).then(
                () => setApiBusy(false),
                () => {
                  setSubmitError('Something went wrong while streaming. Please try again.');
                  setConversationMessages((prev) => [
                    ...prev,
                    { role: 'assistant' as const, content: 'Sorry, something went wrong. Please try again.' },
                  ]);
                  setApiBusy(false);
                }
              );
            })
            .catch(() => {
              setSubmitError('Something went wrong while streaming. Please try again.');
              setConversationMessages((prev) => [
                ...prev,
                { role: 'assistant' as const, content: 'Sorry, something went wrong. Please try again.' },
              ]);
              setApiBusy(false);
            });
        }
      })
      .catch((err) => {
        console.log('%c[API]%c POST /api/get-conversation', 'color: green; font-weight: bold', 'color: inherit', { error: err });
        setConversationMessages(EMPTY_CONVERSATION_MESSAGES);
        setConversationLoading(false);
      });

    return () => {
      getConversationRef.current = { conversationId: id, runAgain: true };
    };
  }, [conversationId, getAuthHeaders, setApiBusy]);

  const handleAddPair = () => {
    setConversationMessages((prev) => [
      ...prev,
      { role: 'user' as const, content: '' },
      { role: 'assistant' as const, content: '' },
    ]);
  };

  const handlePopoverOpen = (e: React.MouseEvent<HTMLElement>) => {
    setPopoverAnchor(e.currentTarget);
  };
  const handlePopoverClose = () => {
    setPopoverAnchor(null);
  };
  const handleHelpOpen = (e: React.MouseEvent<HTMLElement>) => {
    setHelpAnchor(e.currentTarget);
  };
  const handleHelpClose = () => {
    setHelpAnchor(null);
  };

  const handlePlanRowClick = (planId: string) => {
    if (planId === selectedPlanId) {
      handlePopoverClose();
      return;
    }
    handlePopoverClose();
    openUpgradeModal();
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- plan id reserved for future upgrade flow
  const handleSelectPlanInModal = (_planId: string) => {
    // Only close the modal for now; plan selection stays until a real upgrade flow (e.g. payment) updates it
    closeUpgradeModal();
  };

  const handleUserSubmit = (text: string) => {
    if (!text.trim() || apiBusy || !API_BASE) return;
    setSubmitError(null);
    setApiBusy(true);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    };
    const body: { user_input: string; conversationId?: string } = {
      user_input: text.trim(),
    };
    if (conversationId) body.conversationId = conversationId;
    const isHome = !conversationId;

    type UserInputJsonResult = { res: Response; data: unknown; isStream: false };
    type UserInputStreamResult = { res: Response; body: ReadableStream<Uint8Array>; isStream: true };

    fetch(`${API_BASE}/api/user-input`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    })
      .then((res): Promise<UserInputJsonResult | UserInputStreamResult> => {
        const ct = res.headers.get('content-type') ?? '';
        const isStream = ct.includes('text/event-stream');
        if (isHome) {
          return res.json().then((data: unknown) => ({ res, data, isStream: false as const }));
        }
        if (!res.ok || !res.body) {
          return Promise.resolve({ res, data: null, isStream: false as const });
        }
        if (!isStream) {
          return res.json().then((data: unknown) => ({ res, data, isStream: false as const })).catch(() => ({ res, data: null, isStream: false as const }));
        }
        return Promise.resolve({ res, body: res.body, isStream: true as const });
      })
      .then((result) => {
        if (result.isStream) {
          setConversationMessages((prev) => {
            const last = prev[prev.length - 1];
            if (last?.role === 'user' && last.content === text.trim()) return prev;
            return [...prev, { role: 'user' as const, content: text.trim(), timestamp: Date.now() }];
          });
          console.log('%c[API]%c POST /api/user-input (SSE)', 'color: green; font-weight: bold', 'color: inherit', { ok: result.res.ok, status: result.res.status });
          if (!result.res.ok) {
            setSubmitError(result.res.status === 404 ? 'Endpoint not found (404).' : `Request failed (${result.res.status}).`);
            setApiBusy(false);
            return;
          }
          return readSSE(result.body, (streamedText) => {
            setConversationMessages((prev) => {
              const next = [...prev];
              const last = next[next.length - 1];
              if (last?.role === 'assistant') {
                next[next.length - 1] = { ...last, content: streamedText };
              } else {
                next.push({ role: 'assistant' as const, content: streamedText });
              }
              return next;
            });
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                const el = scrollContainerRef.current;
                if (el) el.scrollTop = el.scrollHeight;
              });
            });
          }).then(
            () => setApiBusy(false),
            (err) => {
              console.log('%c[API]%c POST /api/user-input (SSE)', 'color: green; font-weight: bold', 'color: inherit', { error: err });
              setSubmitError('Something went wrong while streaming. Please try again.');
              setConversationMessages((prev) => [
                ...prev,
                { role: 'assistant' as const, content: 'Sorry, something went wrong. Please try again.' },
              ]);
              setApiBusy(false);
            }
          );
        }
        const { res, data } = result;
        console.log('%c[API]%c POST /api/user-input', 'color: green; font-weight: bold', 'color: inherit', { ok: res.ok, status: res.status, data });
        // We were on the conversation page and expected SSE; if we got JSON instead, do not navigate (prevents loop)
        if (conversationId) {
          setApiBusy(false);
          return;
        }
        const payload = data != null && typeof data === 'object' && 'data' in data && data.data != null ? (data as { data: Record<string, unknown> }).data : (data as Record<string, unknown> | null);
        const convObj = payload?.conversation as { id?: string; title?: string | null } | undefined;
        const convId = convObj?.id ?? (payload?.conversationId as string | undefined) ?? (payload?.conversation_id as string | undefined);
        if (!res.ok) {
          setSubmitError(res.status === 404 ? 'Endpoint not found (404).' : `Request failed (${res.status}).`);
          setApiBusy(false);
          return;
        }
        // Conversation page: server may return { ok: true, data: null } for SSE stream; don't treat as error
        if (!convId) {
          if (conversationId && (data as { ok?: boolean; data?: unknown })?.ok === true && (data as { data?: unknown })?.data == null) {
            setApiBusy(false);
            return;
          }
          setSubmitError('Invalid response: no conversation id.');
          setApiBusy(false);
          return;
        }
        const isNewConversation = payload?.isNewConversation === true || payload?.conversation_was_new === true;
        if (isNewConversation) {
          const title =
            convObj?.title != null && convObj.title !== ''
              ? String(convObj.title)
              : '';
          const item = { id: convId, title };
          addConversation(item, 'user-input response (first message)');
        }
        navigate(`/c/${convId}`);
        setApiBusy(false);
      })
      .catch((err) => {
        console.log('%c[API]%c POST /api/user-input', 'color: green; font-weight: bold', 'color: inherit', { error: err });
        const msg = err instanceof SyntaxError
          ? 'Server returned an invalid response. The endpoint may not be available.'
          : 'Network or server error. Please try again.';
        setSubmitError(msg);
        setConversationMessages((prev) => [
          ...prev,
          {
            role: 'assistant' as const,
            content: 'Sorry, something went wrong. Please try again.',
          },
        ]);
        setApiBusy(false);
      });
  };

  const isConversationRoute = Boolean(conversationId);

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
      {/* Single full-height scroll container so the scrollbar runs top-to-bottom; header and input are sticky inside it */}
      <Box
        sx={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          ref={scrollContainerRef}
          onScroll={handleScrollContainerScroll}
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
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
        <Box
          component="main"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100%',
            flex: '1 0 auto',
          }}
        >
          <Box
            sx={{
              flexShrink: 0,
              position: 'sticky',
              top: 0,
              zIndex: 2,
              boxSizing: 'border-box',
              height: 52,
              ...(!['xl', 'xxl'].includes(currentBreakpoint) && {
                borderBottom: '1px solid',
                borderColor: darken(grey[800], 0.1),
              }),
              bgcolor:
                currentBreakpoint === 'xxl' || currentBreakpoint === 'xl'
                  ? 'transparent'
                  : grey[900],
              display: 'flex',
              alignItems: 'center',
              pl: 1,
              pr: 2,
              ...(!user && { justifyContent: 'flex-end' }),
            }}
          >
            {user ? (
              <>
                <Button
                  disableRipple
                  endIcon={<ExpandMoreIcon fontSize="small" />}
                  onClick={handlePopoverOpen}
                  aria-expanded={popoverOpen}
                  aria-haspopup="listbox"
                  aria-label="Plans"
                  sx={{
                    color: 'white',
                    minWidth: 0,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: 2,
                    textTransform: 'none',
                    typography: 'subtitle2',
                    fontWeight: 600,
                    '&:hover': { bgcolor: lighten(grey[900], 0.05) },
                  }}
                >
                  {SITE_NAME}
                </Button>
                <Popover
                  open={popoverOpen}
                  anchorEl={popoverAnchor}
                  onClose={handlePopoverClose}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                  slotProps={{
                    paper: {
                      sx: {
                        mt: 1.5,
                        minWidth: 220,
                        borderRadius: 2,
                        bgcolor: grey[900],
                        border: '1px solid',
                        borderColor: grey[800],
                        boxShadow: 24,
                      },
                    },
                  }}
                >
                  <Stack sx={{ py: 1, px: 1.5 }} direction="column" spacing={0}>
                    {SUBSCRIPTION_PLANS.map((plan) => {
                      const isSelected = plan.id === selectedPlanId;
                      const isPayg = plan.id === 'payg';
                      const PlanIcon = isPayg ? WorkspacePremium : AllInclusive;
                      return (
                        <Stack
                          key={plan.id}
                          direction="row"
                          spacing={1}
                          alignItems="center"
                          onClick={() => handlePlanRowClick(plan.id)}
                          sx={{
                            width: '100%',
                            px: 1,
                            py: 0.75,
                            borderRadius: '8px',
                            cursor: 'pointer',
                            '&:hover': { bgcolor: grey[800] },
                          }}
                        >
                          <Box sx={{ color: 'white', display: 'flex', flexShrink: 0 }}>
                            <PlanIcon sx={{ fontSize: 20 }} />
                          </Box>
                          <Stack sx={{ minWidth: 0, flex: 1 }}>
                            <Typography
                              variant="body2"
                              color="white"
                              sx={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {plan.name}
                            </Typography>
                            {plan.description && (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: grey[400],
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {plan.description}
                              </Typography>
                            )}
                          </Stack>
                          {isPayg && !isSelected ? (
                            <Chip
                              label="Upgrade"
                              size="small"
                              variant="outlined"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePlanRowClick(plan.id);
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
                          ) : isSelected ? (
                            <Box sx={{ color: 'white', flexShrink: 0 }}>
                              <Check fontSize="small" />
                            </Box>
                          ) : null}
                        </Stack>
                      );
                    })}
                  </Stack>
                </Popover>
                <Box sx={{ flex: 1 }} />
                {isConversationRoute && selectedPlan?.showAddButton !== false && (
                  <Tooltip title="Add message pair" placement="bottom" arrow>
                    <Box
                      onClick={handleAddPair}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddPair()}
                      aria-label="Add message pair"
                      sx={{
                        color: 'white',
                        width: 36,
                        height: 36,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        '&:hover': { bgcolor: lighten(grey[900], 0.05) },
                      }}
                    >
                      <AddIcon fontSize="small" />
                    </Box>
                  </Tooltip>
                )}
              </>
            ) : (
              <Stack direction="row" alignItems="center" spacing={1.5}>
                <Button
                  disableRipple
                  size="small"
                  onClick={login}
                  sx={{
                    bgcolor: 'white',
                    color: grey[800],
                    borderRadius: 6,
                    px: 1.5,
                    py: 0.5,
                    minHeight: 0,
                    textTransform: 'none',
                    typography: 'caption',
                    fontWeight: 600,
                    '&:hover': { bgcolor: grey[100] },
                  }}
                >
                  Log in
                </Button>
                <Button
                  disableRipple
                  size="small"
                  variant="outlined"
                  onClick={login}
                  sx={{
                    borderColor: grey[600],
                    color: 'white',
                    borderRadius: 6,
                    px: 1.5,
                    py: 0.5,
                    minHeight: 0,
                    textTransform: 'none',
                    typography: 'caption',
                    fontWeight: 600,
                    '&:hover': { borderColor: grey[500], bgcolor: grey[800] },
                  }}
                >
                  Sign up for free
                </Button>
                <Tooltip title="Help" placement="bottom" arrow>
                  <IconButton
                    onClick={handleHelpOpen}
                    aria-label="Help"
                    sx={{
                      color: 'white',
                      '&:hover': { bgcolor: grey[700] },
                    }}
                  >
                    <HelpOutline fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Stack>
            )}
            {!user && (
              <Popover
                open={helpOpen}
                anchorEl={helpAnchor}
                onClose={handleHelpClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                  paper: {
                    sx: {
                      mt: 1.5,
                      minWidth: 220,
                      borderRadius: 2,
                      bgcolor: grey[900],
                      border: '1px solid',
                      borderColor: grey[800],
                      boxShadow: 24,
                    },
                  },
                }}
              >
                <List dense sx={{ py: 0.5 }}>
                  <ListItemButton
                    onClick={handleHelpClose}
                    sx={{ borderRadius: 1, mx: 0.5, '&:hover': { bgcolor: grey[800] } }}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: 'white' }}>
                      <CardMembership fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="See plans and pricing"
                      primaryTypographyProps={{ variant: 'body2' }}
                      sx={{ color: 'white' }}
                    />
                  </ListItemButton>
                  <ListItemButton
                    onClick={handleHelpClose}
                    sx={{ borderRadius: 1, mx: 0.5, '&:hover': { bgcolor: grey[800] } }}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: 'white' }}>
                      <Settings fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Settings"
                      primaryTypographyProps={{ variant: 'body2' }}
                      sx={{ color: 'white' }}
                    />
                  </ListItemButton>
                  <ListItemButton
                    onClick={handleHelpClose}
                    sx={{ borderRadius: 1, mx: 0.5, '&:hover': { bgcolor: grey[800] } }}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: 'white' }}>
                      <HelpOutline fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Help center"
                      primaryTypographyProps={{ variant: 'body2' }}
                      sx={{ color: 'white' }}
                    />
                  </ListItemButton>
                  <ListItemButton
                    onClick={handleHelpClose}
                    sx={{
                      position: 'relative',
                      borderRadius: 1,
                      mx: 0.5,
                      '&:hover': { bgcolor: grey[800] },
                      '& .help-external-icon': { opacity: 0 },
                      '&:hover .help-external-icon': { opacity: 1 },
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: 'white' }}>
                      <Edit fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Release notes"
                      primaryTypographyProps={{ variant: 'body2' }}
                      sx={{ color: 'white' }}
                    />
                    <Box
                      className="help-external-icon"
                      sx={{
                        position: 'absolute',
                        right: 12,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'white',
                        transition: 'opacity 0.2s',
                      }}
                    >
                      <OpenInNew fontSize="small" />
                    </Box>
                  </ListItemButton>
                  <ListItemButton
                    onClick={handleHelpClose}
                    sx={{ borderRadius: 1, mx: 0.5, '&:hover': { bgcolor: grey[800] } }}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: 'white' }}>
                      <Description fontSize="small" />
                    </ListItemIcon>
                    <ListItemText
                      primary="Terms & policies"
                      primaryTypographyProps={{ variant: 'body2' }}
                      sx={{ color: 'white' }}
                    />
                  </ListItemButton>
                </List>
              </Popover>
            )}
          </Box>

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              ...(!isConversationRoute && { alignItems: 'center', minHeight: '50vh' }),
            }}
          >
            <Container
              maxWidth={currentBreakpoint === 'xl' || currentBreakpoint === 'xxl' ? 'md' : 'sm'}
              disableGutters={currentBreakpoint === 'md'}
              sx={{ py: 1, pb: 2 }}
            >
              <Stack spacing={0.2}>
                {isConversationRoute && conversationLoading && (
                  <Typography variant="body2" color="grey[400]" sx={{ textAlign: 'center', py: 2 }}>
                    Loading conversation…
                  </Typography>
                )}
                {isConversationRoute && !conversationLoading && (
                  <ConversationHistory messages={conversationMessages} />
                )}
                {!isConversationRoute && user && (
                  <Typography variant="h4" color="white" sx={{ textAlign: 'center' }}>
                    {randomString}
                  </Typography>
                )}
              </Stack>
            </Container>
          </Box>

          {(!isConversationRoute || !conversationLoading) && (
            <Box
              sx={{
                flexShrink: 0,
                position: 'sticky',
                bottom: 0,
                zIndex: 2,
                bgcolor: grey[900],
                pt: 1,
              }}
            >
              <Container
                maxWidth={currentBreakpoint === 'xl' || currentBreakpoint === 'xxl' ? 'md' : 'sm'}
                disableGutters={currentBreakpoint === 'md'}
              >
                <ErrorDisplay message={submitError} onDismiss={() => { setSubmitError(null); navigate('/'); }} />
                {authError && !isConversationRoute && (
                  <ErrorDisplay message={authError} onDismiss={clearError} />
                )}
                {!submitError && !(authError && !isConversationRoute) && (
                  <UserInput
                    showAddButton={selectedPlan?.showAddButton !== false}
                    onSubmit={handleUserSubmit}
                    disabled={!user}
                  />
                )}
              </Container>
            </Box>
          )}

          {!user && (
            <Box
              sx={{
                flexShrink: 0,
                position: 'sticky',
                bottom: 0,
                zIndex: 2,
                py: 1.5,
                px: 2,
                bgcolor: grey[900],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TermsPrivacyDisclaimer />
            </Box>
          )}
        </Box>
        </Box>
        {showScrollToBottom && isConversationRoute && (
          <Tooltip title="Scroll to bottom" placement="top">
            <IconButton
              onClick={scrollToBottom}
              aria-label="Scroll to bottom"
              sx={{
                position: 'absolute',
                left: '50%',
                bottom: 88,
                transform: 'translateX(-50%)',
                zIndex: 3,
                bgcolor: 'rgba(66, 66, 66, 0.85)',
                color: 'white',
                boxShadow: 2,
                border: '1px solid transparent',
                '&:hover': {
                  bgcolor: 'rgba(97, 97, 97, 0.9)',
                  borderColor: 'orange',
                },
              }}
            >
              <KeyboardArrowDown fontSize="medium" />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      <Modal
        open={upgradeModalOpen}
        onClose={closeUpgradeModal}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}
      >
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            maxWidth: 960,
            maxHeight: '90vh',
            overflowY: 'auto',
            bgcolor: grey[900],
            borderRadius: 3,
            border: '1px solid',
            borderColor: grey[800],
            boxShadow: 24,
            outline: 'none',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <Box
            sx={{
              position: 'sticky',
              top: 0,
              zIndex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 3,
              py: 2,
              bgcolor: grey[900],
              borderBottom: '1px solid',
              borderColor: grey[800],
            }}
          >
            <Typography variant="h5" fontWeight={700} color="white">
              Upgrade your plan
            </Typography>
            <IconButton
              onClick={closeUpgradeModal}
              aria-label="Close"
              sx={{ color: grey[400], '&:hover': { bgcolor: grey[800], color: 'white' } }}
            >
              <Close />
            </IconButton>
          </Box>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ p: 3, alignItems: 'stretch' }}
          >
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isCurrent = plan.id === selectedPlanId;
              const isPayg = plan.id === 'payg';
              return (
                <Box
                  key={plan.id}
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: grey[800],
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: grey[700],
                    p: 2.5,
                  }}
                >
                  <Typography variant="h6" fontWeight={700} color="white" sx={{ mb: 0.5 }}>
                    {plan.name}
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight={700}
                    color="white"
                    sx={{ mb: 0.5, lineHeight: 1.2 }}
                  >
                    {plan.priceLabel ?? plan.name}
                  </Typography>
                  {plan.description && (
                    <Typography variant="body2" sx={{ color: grey[400], mb: 2 }}>
                      {plan.description}
                    </Typography>
                  )}
                  <Button
                    variant={isCurrent ? 'outlined' : 'contained'}
                    disabled={isCurrent}
                    onClick={() => (isCurrent ? closeUpgradeModal() : handleSelectPlanInModal(plan.id))}
                    sx={{
                      mb: 2,
                      py: 1.25,
                      textTransform: 'none',
                      fontWeight: 600,
                      ...(isCurrent && {
                        bgcolor: grey[700],
                        borderColor: grey[600],
                        color: grey[400],
                        '&.Mui-disabled': { bgcolor: grey[800], borderColor: grey[700], color: grey[500] },
                      }),
                      ...(!isCurrent && isPayg && { bgcolor: 'white', color: grey[900], '&:hover': { bgcolor: grey[100] } }),
                    }}
                  >
                    {isCurrent ? 'Your current plan' : `Upgrade to ${plan.name}`}
                  </Button>
                  {plan.features && plan.features.length > 0 && (
                    <Stack component="ul" spacing={0.75} sx={{ m: 0, pl: 2.5, flex: 1 }}>
                      {plan.features.map((feature, i) => (
                        <Typography
                          key={i}
                          component="li"
                          variant="body2"
                          sx={{ color: grey[300] }}
                        >
                          {feature}
                        </Typography>
                      ))}
                    </Stack>
                  )}
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Modal>
    </Box>
  );
}

import { readSSE } from './sse';

/** Conversation ids for which we have already started a get-title request (one request per id max). */
const getTitleRequestedIds = new Set<string>();

export function requestConversationTitle(
  conversationId: string,
  options: {
    apiBase: string;
    getAuthHeaders: () => Record<string, string>;
    onText: (text: string) => void;
  }
): void {
  const { apiBase, getAuthHeaders, onText } = options;
  if (!apiBase || getTitleRequestedIds.has(conversationId)) return;
  getTitleRequestedIds.add(conversationId);

  const url = `${apiBase}/api/get-title`;
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders(),
    Accept: 'text/event-stream',
  };
  fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({ conversationId }),
  })
    .then((res) => {
      if (!res.ok || !res.body) return null;
      const ct = res.headers.get('content-type') ?? '';
      if (!ct.includes('text/event-stream')) return null;
      return readSSE(res.body, onText);
    })
    .catch(() => {
      getTitleRequestedIds.delete(conversationId);
    });
}

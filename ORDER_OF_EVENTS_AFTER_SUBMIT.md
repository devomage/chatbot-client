# Order of Events After User Input Submit

Step-by-step outline of what happens when the user submits a message in the chat UI.

---

## 1. User triggers submit

- **Where:** `UserInput.jsx`
- User either:
  - Clicks the Send button (`IconButton` with `SendIcon`), or
  - Presses Enter (without Shift) in the text field.
- **Handler:** `handleSend()` runs:
  - Guards: `message.trim()` must be non-empty and `disabled` must be false.
  - Calls `onSend({ includeResponse: includeResponse ?? false })`.

---

## 2. Page receives send request

- **Where:** `Home.jsx` (or `ConversationPage.jsx` on `/c/:id`)
- `onSend` is wired to the page’s `handleSend` (e.g. via `ChatCenterColumn` → `UserInput` with `onSend={handleSend}`).
- **Handler:** `handleSend(options = {})` runs.

---

## 3. Local state reset and UI prep

- **Where:** `Home.jsx` → `handleSend`
- Trim and capture `userMessage = message.trim()`; then:
  - Clear input: `setMessage("")`.
  - Clear response/streaming state: `responseRef.current = ""`, `setResponse("")`, `setError(null)`, `setBlockData(null)`, `setCachingMessage("")`, etc.
  - Reset validation/timing: `setValidatedSections`, `setInputReceivedData(null)`, `setInputValidation(null)`, `setFirstLlmDeltaMs(null)`, `setFirstVerifiedDeltaMs(null)`, `setVerifiedChunks(0)`, `setChunkTimestamps([])`, `setMaxDeltaCount`, `setSectionFoundCount`, `setSectionValidatedCount`, `setSectionFoundVerifiedCount`, `setUsage(null)`, `setSseEvents([])`.
  - Refs: `firstResponseChunkSeenRef.current = false`, `newConversationIdRef.current = null`.
  - Set streaming: `setIsStreaming(true)`.
  - Append user message to history: `setConversationHistory(prev => [...prev, { role: "user", content: userMessage }])`.
  - Create `AbortController`, store in `abortControllerRef.current`.

---

## 4. Build request and seed input validation

- **Where:** `Home.jsx` → `handleSend`
- Read JWT: `localStorage.getItem("gov_chat_access_token")`.
- Build `sent = new Date().toISOString()`.
- Choose URL by `endpointId`:
  - `v1/chat/completions` → `${API_BASE_URL}/api/openai/chat/completions`
  - Else → `${API_BASE_URL}/api/openai/responses`
- Build body: `{ sent, userInput: userMessage, model, includeResponse, validatorConfig }`.
- Cache sent payload: `setUserInputCache(prev => prev ?? { ...body, endpointId })`.
- Seed “pending” input validation so UI can show RTT-style timing: `setInputValidation({ pending: true, rttMs: 0, parsed: { clientSentTimestamp: sent }, data: { clientSentTimestamp: sent }, clientSentTimestamp: sent, receivedAt: null })`.

---

## 5. HTTP request to backend

- **Where:** `Home.jsx` → `handleSend`
- `fetch(chatApiUrl, { method: "POST", headers: { "Content-Type": "application/json", "x-api-key": API_KEY, ...(jwtToken && { Authorization: `Bearer ${jwtToken}` }) }, body: JSON.stringify(body), signal: abortController.signal })`.
- If response is not OK (e.g. 401/403): call `logout()` and throw.
- Response is expected to be a stream (e.g. `text/event-stream`).

---

## 6. Stream reading setup

- **Where:** `Home.jsx` → `handleSend`
- Get `reader = fetchResponse.body.getReader()` and `decoder = new TextDecoder()`.
- Initialize `buffer = ""` for incomplete lines.

---

## 7. SSE loop: read chunks and parse lines

- **Where:** `Home.jsx` → `handleSend`
- `while (true)`: `reader.read()` → decode with `decoder.decode(value, { stream: true })`, append to `buffer`.
- Split on `\n`; keep last incomplete segment in `buffer`.
- For each line:
  - `event: ` → set current `eventType`.
  - `data: ` → parse JSON; resolve event type from payload or `eventType`; extract `data` (possibly from `parsed.data`).
  - Push to UI event log: `setSseEvents(prev => [...prev, { type: resolvedType, data }])`.
  - Dispatch by `eventTypeLower` (see below).

---

## 8. SSE event handling (in order as events arrive)

- **Where:** same loop in `handleSend`; `switch (eventTypeLower)`.

| Event            | Action |
|------------------|--------|
| **sse_open**     | Compute RTT from `data.client.sent` to now; set `sseOpenReceivedAtRef`; `setInputReceivedData({ rtt, sseOpenReceivedAtMs, client, server })`; `setInputValidation(prev => ({ ...prev, rttMs, pending: false }))`. |
| **sse_close**    | `setIsStreaming(false)`; if `newConversationIdRef.current` is set, `navigate(\`/c/${conversationId}\`)`. |
| **error**        | `setError(data.message)`; `setIsStreaming(false)`. |
| **input_validated** / **validate_input** | Compute `validationElapsedMs` from `sseOpenReceivedAtRef`; update `setInputValidation` with `validationElapsedMs`, `validatedAtMs`, `receivedAt`; if `data.newConversation` and `data.conversation`, call `addConversation(data.conversation)` and set `newConversationIdRef.current = id`. |
| **block**        | `setBlockData(data)`; `setError(data.reason)`; `setIsStreaming(false)`. |
| **delta_first**  | Set first LLM delta time: `setFirstLlmDeltaMs(Date.now() - new Date(sent).getTime())` (only if not already set). |
| **response_chunk** | Append chunk timestamp; update `setVerifiedChunks`; on first chunk set `firstResponseChunkSeenRef.current = true` and `setFirstVerifiedDeltaMs(...)`; extract delta text from `data.rawChunk` or `data.chunk` (or OpenAI shape); append to `responseRef.current` and `setResponse(responseRef.current)`; clear `setCachingMessage("")`. |
| **response_complete** | Read usage from `data.response.usage` or `data.usage`; normalize to `input_tokens` / `output_tokens` / `total_tokens`; `setUsage(...)`. |
| **section_found** | Update `setMaxDeltaCount`, `setSectionFoundCount`, and optionally `setSectionFoundVerifiedCount`. |
| **section_validated** | `setSectionValidatedCount(prev => prev + 1)`. |
| **default**       | `console.log` unknown event. |

---

## 9. Stream end and cleanup

- **Where:** `Home.jsx` → `handleSend`
- When `reader.read()` returns `done: true`, exit the loop.
- `setIsStreaming(false)` (if not already set by `sse_close` or `error` or `block`).

---

## 10. Error path

- **Where:** `handleSend` `catch`
- If `err.name === "AbortError"`: `setIsStreaming(false)` and return (no error message).
- Otherwise: `setError(err.message)` and `setIsStreaming(false)`.

---

## 11. Post-stream UI updates (conversation history)

- **Where:** `Home.jsx` → `useEffect` depending on `[isStreaming, response]`
- When `!isStreaming` and `response` has content: update `conversationHistory` so the last assistant message is the final `response` (replace or append as needed).

---

## 12. Optional: navigation after new conversation

- **Where:** Handled inside **sse_close** (step 8).
- If the server created a new conversation and sent its id in **input_validated**, `newConversationIdRef.current` is set; when **sse_close** is received, the app navigates to `/c/${conversationId}`.

---

## File reference

| Step / concept      | Primary file(s)                    |
|---------------------|------------------------------------|
| Submit trigger      | `src/components/Layout/UserInput.jsx` |
| Page handler        | `src/pages/Home.jsx`, `src/pages/ConversationPage.jsx` |
| Wiring              | `src/components/Layout/ChatCenterColumn.jsx` (UserInput + onSend) |
| API base / env      | `Home.jsx`: `VITE_API_BASE_URL`, `VITE_API_KEY` |

---

## Summary flow (one line)

User clicks Send or Enter → `UserInput.handleSend` → `onSend` → `Home.handleSend` → reset state, add user message to history → POST to `/api/openai/chat/completions` or `/api/openai/responses` → read SSE stream → for each event: update validation, RTT, blocks, response text, usage, section counts → on `sse_close` (or error/block) stop streaming and optionally navigate to `/c/:id`.

# Client–server contract: submit message + conversation stream

This document describes how the **client** will behave and what it **expects from the server**. It is intended for the server team so both sides stay aligned.

---

## 1. Overall flow (client view)

1. **User submits a message** (from home or from a conversation page).
2. **Client POSTs the message** to the server. The server creates or reuses a conversation, stores the user message, and starts (or queues) the assistant response. The server **does not** return the assistant response in this request.
3. **Server responds with JSON**: the new (or existing) **conversation** record and the **user message** record.
4. **Client navigates** to the conversation route (`/c/:conversationId`) if not already there.
5. On the conversation page, the client **loads conversation state** (e.g. POST get-conversation) and **opens an SSE connection** to receive **live updates** (assistant response chunks) for that conversation.
6. **Assistant content arrives over SSE** (from the get-conversation stream), not from the submit response.

This keeps the input simple (submit → navigate), avoids losing the stream when navigating, and makes the conversation page the single place that owns the SSE connection.

---

## 2. Submit message (POST)

### Client sends

- **Method:** `POST`
- **URL:** To be agreed (e.g. `/api/openai/responses`, `/api/conversations/messages`, or a dedicated “submit message” endpoint).
- **Headers:** `Content-Type: application/json`, plus auth (e.g. `Authorization: Bearer <token>`).
- **Body:**
  ```json
  {
    "user_input": "<user's message text>",
    "conversation_id": "<optional; present when user is already in a conversation>"
  }
  ```
  - If the user is on the **home** page, the client sends **no** `conversation_id` (or omits it). The server should create a new conversation.
  - If the user is on **`/c/:conversationId`**, the client sends that id as `conversation_id`. The server should add the message to that conversation and start a new assistant response for it.

### Client expects (success)

- **Status:** `200` (or another success code you use).
- **Body:** JSON with at least:
  - **Conversation:** e.g. `conversation.id` so the client can navigate to `/c/:conversationId`.
  - **User message:** e.g. `user_message.id`, `user_message.content`, so the client can show the message if needed (or it will be loaded via get-conversation).

Example shape (server can vary field names):

```json
{
  "success": true,
  "conversation": {
    "id": "c9dd174e-e0a4-43d8-8bf0-558af4364a33"
  },
  "user_message": {
    "id": "2258f409-54d7-4894-ad36-b442d3c2b14c",
    "conversation_id": "c9dd174e-e0a4-43d8-8bf0-558af4364a33",
    "role": "user",
    "content": "tell me about chicago",
    "created_at": "2026-02-17T10:51:04.769Z"
  }
}
```

The client **does not** expect the assistant response or any stream in this response. It will get the assistant content via the conversation stream (SSE) described below.

### Client behavior after success

- If the client is **not** already on `/c/<conversation.id>`: it **navigates** to that route.
- If the client **is** already on that conversation: it stays; the existing SSE connection (or the one it opens) will deliver the new assistant response.
- The client clears the input and considers the submit “done” (e.g. it will not wait for the assistant in this request).

### Errors

- On non-success status or network error, the client will show an error (e.g. “Something went wrong”) and will **not** navigate. The server can return validation errors, rate limits, or auth errors in the response body; the client will treat them as “submit failed.”

---

## 3. Get conversation (initial load, JSON) – **only when conversation is new**

**Correct behavior:** The server determines whether a conversation is new and streams the response to **GET /api/get-conversation/stream**. The client must **only** call **POST /api/get-conversation** (this JSON endpoint) when the conversation is **new** (e.g. right after submit with `conversation_was_new: true`). It must **not** call this on every load of `/c/:conversationId`.

- **Method:** `POST`
- **URL:** e.g. `POST /api/get-conversation`
- **Headers:** `Content-Type: application/json`, plus auth (e.g. `Authorization: Bearer <token>`).
- **Body:** JSON, e.g. `{ "conversationId": "<id>" }`.
- **Response:** JSON with conversation metadata and **messages** (e.g. list of `user_input` / `response` or equivalent). The client maps these to `{ role, content }` for display.

**Client TODO:** Change RightPanel so that POST get-conversation is only called when the conversation is new (e.g. when we have just navigated after submit with `conversation_was_new: true`). On every other load of a conversation page, open only the stream (GET get-conversation/stream).

---

## 4. Conversation stream (SSE) – **new expectation**

The client will **prepare for incoming SSE** from the **conversation** (or “get-conversation”) side, **not** from the submit/responses endpoint.

### Purpose

- Deliver **live updates** for the conversation: e.g. assistant response chunks as they are generated, and optionally “response started” / “response done” events.
- One logical stream **per conversation** (or per in-progress response). The client will open this when it is on `/c/:conversationId` and will close it when leaving the page or switching conversation.

### What the client will do

- When the user is on **`/c/:conversationId`**, the client will open **one** SSE connection for that `conversationId`.
- **URL:** To be agreed. For example:
  - `GET /api/get-conversation/stream?conversationId=<id>`, or
  - `GET /api/conversations/<id>/stream`,
  - with `Accept: text/event-stream`.
- **Headers:** Same auth as other API calls (e.g. `Authorization: Bearer <token>`).
- The client will **log all SSE events** to the console (for debugging) and will **update the UI** when it receives assistant content (e.g. append or update the last assistant message).

### What the client expects from the stream

- **Format:** Standard SSE (e.g. `event:` and `data:` lines). The client already has a small parser that:
  - Logs every `event:` and `data:` to the console.
  - Tries to parse `data` as JSON and looks for content in fields such as `content`, `text`, or `choices[0].delta.content` (OpenAI-style). If not JSON, it treats the line as plain text.
- **Semantics:** The server can define event types (e.g. `response.created`, `chunk`, `response.done`, or a single `message` event). The client will log them and use any **content** in `data` to build the assistant message shown to the user.
- **Lifecycle:** When the user navigates away from the conversation or the conversation id changes, the client will **abort** the fetch used for the stream, so the server can treat the connection as closed.

The server can send whatever event types and payloads it needs; the client will log them and interpret “content” for display. If you define a clear event schema (e.g. `event: chunk`, `data: {"content": "..."}`), the client can be updated to match it exactly.

---

## 5. Summary table

| Step | Client action | Server expectation |
|------|----------------|--------------------|
| 1 | User types and submits | — |
| 2 | POST message (body: `user_input`, optional `conversation_id`) | Create/reuse conversation, store user message, start assistant; return JSON with `conversation` + `user_message`; **no** assistant body or stream in this response. |
| 3 | Receive 200 + JSON | — |
| 4 | Navigate to `/c/:conversationId` if not already there | — |
| 5 | On conversation page: **only when conversation is new** POST get-conversation (body: `{ conversationId }`) | Return conversation + messages. |
| 6 | On conversation page: GET stream URL with `Accept: text/event-stream` (always) | Server decides if conversation is new and streams; client logs all events and uses content to update UI. |

---

## 6. Notes for the server

- **Single source of truth:** The client treats “conversation” as the thing it loads and then “subscribes” to via SSE. The submit endpoint only creates/updates the conversation and the user message; it does not stream the reply.
- **Input governance:** All rules (rate limits, “can’t send while response in progress”, validation) can be enforced in the submit endpoint. The client simply submits and then follows the response (navigate or stay); it does not need to know streaming or conversation details beyond what’s in this contract.
- **Reconnection:** If the client reconnects to the same conversation (e.g. refresh), it will call POST get-conversation again and open a new SSE connection. The server can decide whether to support “resume” or “catch-up” for in-progress responses.

If the server uses different URL paths or field names, we can align by updating this doc and the client code accordingly.

/**
 * Parse Server-Sent Events from a ReadableStream, log each event to the console,
 * and call onData for each "data:" line (to accumulate the assistant message).
 */
export async function readSSE(
  body: ReadableStream<Uint8Array>,
  onData: (data: string) => void
): Promise<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      let eventType = '';
      for (const line of lines) {
        if (line.startsWith('event:')) {
          eventType = line.slice(6).trim();
          console.log('[SSE] event:', eventType);
        } else if (line.startsWith('data:')) {
          const data = line.slice(5).trim();
          if (data === '[DONE]') {
            console.log('[SSE] data: [DONE]');
            continue;
          }
          // console.log('[SSE] data:', data);
          try {
            const parsed = JSON.parse(data) as Record<string, unknown>;
            let content = '';

            // get-title wrapper: { done: true, title: "..." }
            if (parsed.done === true && typeof parsed.title === 'string') {
              fullText = parsed.title;
              onData(fullText);
              continue;
            }

            // Nested event format (e.g. get-title / OpenAI Responses API): { event: { type, delta?, text? } }
            const ev = parsed.event as Record<string, unknown> | undefined;
            if (ev && typeof ev === 'object') {
              const evType = ev.type as string | undefined;
              if (evType === 'response.output_text.delta' && typeof ev.delta === 'string') {
                content = ev.delta;
              } else if (evType === 'response.output_text.done' && typeof ev.text === 'string') {
                fullText = ev.text;
                onData(fullText);
                continue;
              }
            }

            // Flat format (user-input or legacy)
            if (!content) {
              const type = parsed.type as string | undefined;
              if (type === 'response.output_text.delta' && typeof parsed.delta === 'string') {
                content = parsed.delta;
              } else if (type === 'response.output_text.done' && typeof parsed.text === 'string') {
                fullText = parsed.text;
                onData(fullText);
                continue;
              } else {
                const choices = parsed.choices as { delta?: { content?: string } }[] | undefined;
                const deltaContent = choices?.[0]?.delta?.content;
                content =
                  typeof parsed.content === 'string'
                    ? parsed.content
                    : typeof parsed.text === 'string'
                      ? parsed.text
                      : typeof deltaContent === 'string'
                        ? deltaContent
                        : typeof (parsed as { delta?: { content?: string } }).delta?.content ===
                            'string'
                          ? ((parsed as { delta?: { content?: string } }).delta?.content ?? '')
                          : '';
              }
            }
            if (content) {
              fullText += content;
              onData(fullText);
            }
          } catch {
            if (data) {
              fullText += data;
              onData(fullText);
            }
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  return fullText;
}

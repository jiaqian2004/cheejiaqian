import { HISTORY_WINDOW } from './chatLimits'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

/** An error whose message is safe and friendly enough to show the visitor. */
export class ChatError extends Error {}

/**
 * Sends the conversation to /api/chat and streams the answer back.
 *
 * The server replies with plain text, written piece by piece. `response.body`
 * is a ReadableStream: each `reader.read()` resolves with the next piece as
 * soon as it arrives, which is what makes the typing effect.
 */
export async function streamChat(
  messages: ChatMessage[],
  onText: (chunk: string) => void,
  signal: AbortSignal,
  fallbackError: string,
): Promise<void> {
  let response: Response
  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Only the latest messages are needed — keeps requests small and cheap.
      body: JSON.stringify({ messages: messages.slice(-HISTORY_WINDOW) }),
      signal,
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new ChatError(fallbackError) // offline, DNS, etc.
  }

  if (!response.ok || !response.body) {
    const data = (await response.json().catch(() => null)) as { error?: string } | null
    throw new ChatError(data?.error ?? fallbackError)
  }

  const reader = response.body.getReader()
  // `stream: true` keeps a multi-byte character (e.g. 中文, emoji) that is
  // split across two chunks from turning into garbage.
  const decoder = new TextDecoder()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    onText(decoder.decode(value, { stream: true }))
  }
}

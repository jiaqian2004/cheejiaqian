import Anthropic from '@anthropic-ai/sdk'
import { HISTORY_WINDOW, MAX_MESSAGE_CHARS } from '../src/lib/chatLimits.js'
import { formatKnowledge, retrieve } from './_lib/knowledge.js'
import { buildSystemPrompt } from './_lib/prompt.js'
import { allowRequest, clientIp } from './_lib/rateLimit.js'

/**
 * POST /api/chat
 *
 * Request body:  { "messages": [{ "role": "user" | "assistant", "content": "..." }, ...] }
 * Success:       200, a plain-text stream of the answer (typing effect)
 * Failure:       4xx/5xx, JSON { "error": "<friendly message>" }
 */

const MODEL = 'claude-haiku-5-5'
// Hard cap on output per answer (thinking + text). Answers are meant to be
// 2–4 sentences, so this is a cost cap, not a limit we expect to hit.
const MAX_TOKENS = 600
const MAX_BODY_BYTES = 20_000
const MAX_ASSISTANT_CHARS = 4_000

const FALLBACK_CONTACT = 'You can reach Jia Qian directly through the Contact section of this site.'

// Created once per server instance. Reads ANTHROPIC_API_KEY from the env.
const client = new Anthropic()

// `vercel dev` sets VERCEL_ENV=development. Skipping the rate limit there lets
// the eval script fire every question in a row; production is always limited.
const IS_LOCAL_DEV = process.env.VERCEL_ENV === 'development'

export async function POST(request: Request): Promise<Response> {
  if (!IS_LOCAL_DEV && !allowRequest(clientIp(request))) {
    return errorResponse(429, `You've asked a lot of questions in a short time — please try again later. ${FALLBACK_CONTACT}`)
  }

  const messages = await parseMessages(request)
  if (typeof messages === 'string') return errorResponse(400, messages)

  const question = messages[messages.length - 1].content as string
  let system: Anthropic.TextBlockParam[]
  try {
    system = buildSystemPrompt(formatKnowledge(retrieve(question)))
  } catch (error) {
    // Our own setup problem (e.g. knowledge files missing): log the details,
    // show the visitor a friendly message instead of a raw 500.
    console.error('[chat] could not load knowledge', error)
    return errorResponse(500, `The chat is taking a break at the moment. ${FALLBACK_CONTACT}`)
  }

  let events: AsyncIterable<Anthropic.RawMessageStreamEvent>
  try {
    // `stream: true` makes the HTTP call now and throws on a 4xx/5xx, so API
    // errors are caught here — before we have sent the visitor any bytes.
    events = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      output_config: { effort: 'low' },
      system,
      messages,
      stream: true,
    })
  } catch (error) {
    return apiErrorResponse(error)
  }

  return new Response(streamAnswer(events), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

/**
 * Turns Claude's stream events into a stream of plain text for the browser.
 * Only `text_delta` events are forwarded; thinking deltas are skipped.
 */
function streamAnswer(events: AsyncIterable<Anthropic.RawMessageStreamEvent>): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()

  return new ReadableStream({
    async start(controller) {
      const send = (text: string) => controller.enqueue(encoder.encode(text))
      let stopReason: Anthropic.StopReason | null = null
      let usage: Record<string, unknown> = {}

      try {
        for await (const event of events) {
          if (event.type === 'message_start') {
            usage = { ...event.message.usage }
          } else if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            send(event.delta.text)
          } else if (event.type === 'message_delta') {
            stopReason = event.delta.stop_reason
            usage.output_tokens = event.usage.output_tokens
          }
        }

        if (stopReason === 'max_tokens') send('…')
        if (stopReason === 'refusal') send(`Sorry, I can't help with that one. ${FALLBACK_CONTACT}`)
      } catch (error) {
        // The connection broke mid-answer: end the text with a friendly note.
        console.error('[chat] stream failed', error)
        send(`\n\nSorry, I lost my train of thought. ${FALLBACK_CONTACT}`)
      } finally {
        // One log line per answer, visible in Vercel → Logs: tracks spend and cache hits.
        console.log(JSON.stringify({ event: 'chat_usage', model: MODEL, stopReason, usage }))
        controller.close()
      }
    },
  })
}

/** Validates the request body. Returns the messages to send, or an error message. */
async function parseMessages(request: Request): Promise<Anthropic.MessageParam[] | string> {
  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return 'Request is too large.'

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return 'Request body must be JSON.'
  }

  const list = (body as { messages?: unknown })?.messages
  if (!Array.isArray(list) || list.length === 0) return 'Send at least one message.'

  const messages: Anthropic.MessageParam[] = []
  for (const item of list) {
    const { role, content } = (item ?? {}) as { role?: unknown; content?: unknown }
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string' || !content.trim()) {
      return 'Each message needs a role ("user" or "assistant") and some text.'
    }
    const limit = role === 'user' ? MAX_MESSAGE_CHARS : MAX_ASSISTANT_CHARS
    if (content.length > limit) return `Messages can be at most ${limit} characters.`
    messages.push({ role, content: content.trim() })
  }

  if (messages[messages.length - 1].role !== 'user') return 'The last message must come from the visitor.'

  // Only the latest messages go to the model (cost control). The widget already
  // sends just this window, but a direct API caller might not. The window must
  // start with a user message, so drop a leading assistant message if any.
  const window = messages.slice(-HISTORY_WINDOW)
  if (window[0].role === 'assistant') window.shift()
  return window
}

/** Maps SDK errors to a status code + a friendly message (most specific first). */
function apiErrorResponse(error: unknown): Response {
  console.error('[chat] Claude API call failed', error)

  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.OverloadedError) {
    return errorResponse(503, `I'm a little busy right now — please try again in a minute. ${FALLBACK_CONTACT}`)
  }
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    // Our own setup problem (missing/invalid key, or credit used up): don't leak details.
    return errorResponse(500, `The chat is taking a break at the moment. ${FALLBACK_CONTACT}`)
  }
  return errorResponse(502, `Something went wrong on my side. ${FALLBACK_CONTACT}`)
}

function errorResponse(status: number, message: string): Response {
  return Response.json({ error: message }, { status })
}

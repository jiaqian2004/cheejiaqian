import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { siteContent } from '../content/siteContent'
import { useVisualViewport } from '../hooks/useVisualViewport'
import { ChatError, streamChat, type ChatMessage } from '../lib/chatClient'
import { OPEN_CHAT_EVENT } from '../lib/chatEvents'
import { MAX_MESSAGE_CHARS, MAX_USER_MESSAGES } from '../lib/chatLimits'
import ChatText from './ChatText'
import { IconClose, IconRefresh, IconSend } from './icons'
import './ChatWidget.css'

/**
 * idle     — chat open, nothing happening (also the launcher button)
 * thinking — question sent, waiting for the first words of the answer
 * typing   — the answer is streaming in
 */
type Status = 'idle' | 'thinking' | 'typing'

const AVATARS: Record<Status, string> = {
  idle: '/img/chat-idle.webp',
  thinking: '/img/chat-thinking.webp',
  typing: '/img/chat-typing.webp',
}

const COUNTER_FROM = Math.floor(MAX_MESSAGE_CHARS * 0.8)

export default function ChatWidget() {
  const text = siteContent.chat
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [status, setStatus] = useState<Status>('idle')
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  const busy = status !== 'idle'
  const limitReached = messages.filter((m) => m.role === 'user').length >= MAX_USER_MESSAGES

  const scrollToLatest = useCallback(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [])

  // Keep the newest message in view while the answer streams in.
  useEffect(scrollToLatest, [messages, status, error, scrollToLatest])

  // Phones: fit the panel to the visible area when the keyboard opens/closes.
  useVisualViewport(panelRef, open, scrollToLatest)

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // Other parts of the site can open the chat (see lib/chatEvents.ts).
  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_CHAT_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpen)
  }, [])

  // Stop a running request if the widget unmounts.
  useEffect(() => () => abortRef.current?.abort(), [])

  async function ask(question: string) {
    const q = question.trim()
    if (!q || busy || limitReached) return

    const history: ChatMessage[] = [...messages, { role: 'user', content: q }]
    setMessages(history)
    setInput('')
    setError(null)
    setStatus('thinking')

    const controller = new AbortController()
    abortRef.current = controller
    let answer = ''

    try {
      await streamChat(
        history,
        (chunk) => {
          answer += chunk
          setStatus('typing')
          setMessages([...history, { role: 'assistant', content: answer }])
        },
        controller.signal,
        text.errorMessage,
      )
      if (!answer) throw new ChatError(text.errorMessage)
    } catch (err) {
      if (controller.signal.aborted) return
      setError(err instanceof ChatError ? err.message : text.errorMessage)
      // Nothing came back: undo the question and put it back in the box,
      // so the visitor can simply press Send again.
      if (!answer) {
        setMessages(messages)
        setInput(q)
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null
        setStatus('idle')
      }
    }
  }

  function resetChat() {
    abortRef.current?.abort()
    abortRef.current = null
    setMessages([])
    setInput('')
    setError(null)
    setStatus('idle')
    inputRef.current?.focus()
  }

  function onInputKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends, Shift+Enter adds a new line. `isComposing` is true while a
    // Chinese/Japanese IME is still picking characters — Enter must not send then.
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      ask(input)
    }
  }

  if (!open) {
    return (
      <button type="button" className="chat-launcher" onClick={() => setOpen(true)} aria-label={text.launcherLabel}>
        <span className="chat-launcher-badge" aria-hidden="true">
          {text.launcherBadge}
        </span>
        <img className="chat-launcher-avatar" src={AVATARS.idle} alt="" width={64} height={64} />
      </button>
    )
  }

  return (
    <section ref={panelRef} className="chat-panel" role="dialog" aria-label={text.title}>
      <header className="chat-header">
        <img className={`chat-avatar chat-avatar--${status}`} src={AVATARS[status]} alt="" width={48} height={48} />
        <div className="chat-heading">
          <h2>{text.title}</h2>
          <p>{text.subtitle}</p>
        </div>
        <button type="button" className="chat-icon-btn" onClick={resetChat} aria-label={text.newChatLabel} title={text.newChatLabel}>
          <IconRefresh />
        </button>
        <button type="button" className="chat-icon-btn" onClick={() => setOpen(false)} aria-label={text.closeLabel} title={text.closeLabel}>
          <IconClose />
        </button>
      </header>

      <div className="chat-messages" ref={listRef} aria-live="polite">
        <div className="chat-bubble chat-bubble--assistant">
          <ChatText text={text.greeting} />
        </div>

        {messages.map((m, i) => (
          <div key={i} className={`chat-bubble chat-bubble--${m.role}`}>
            {m.role === 'assistant' ? <ChatText text={m.content} /> : m.content}
          </div>
        ))}

        {status === 'thinking' && (
          <div className="chat-bubble chat-bubble--assistant chat-dots" role="status" aria-label={text.thinkingLabel}>
            <span />
            <span />
            <span />
          </div>
        )}

        {messages.length === 0 && (
          <div className="chat-suggestions">
            {text.suggestedQuestions.map((q) => (
              <button key={q} type="button" className="chat-suggestion" onClick={() => ask(q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        {error && (
          <p className="chat-notice chat-notice--error" role="alert">
            {error}
          </p>
        )}
        {limitReached && !busy && <p className="chat-notice">{text.limitReachedMessage}</p>}
      </div>

      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault()
          ask(input)
        }}
      >
        <textarea
          ref={inputRef}
          className="chat-input"
          rows={1}
          value={input}
          maxLength={MAX_MESSAGE_CHARS}
          placeholder={text.placeholder}
          aria-label={text.placeholder}
          disabled={limitReached}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onInputKeyDown}
        />
        <button type="submit" className="chat-send" disabled={busy || limitReached || !input.trim()} aria-label={text.sendLabel}>
          <IconSend />
        </button>
      </form>

      <p className="chat-footer">
        {input.length >= COUNTER_FROM && (
          <span className="chat-counter">
            {input.length}/{MAX_MESSAGE_CHARS}
          </span>
        )}
        {text.disclaimer}
      </p>
    </section>
  )
}

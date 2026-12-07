import { Fragment, type ReactNode } from 'react'

/**
 * Renders the small subset of markdown the assistant uses: paragraphs,
 * "- " bullet lists, **bold** and plain URLs.
 *
 * Why not a markdown library + dangerouslySetInnerHTML? Model output is
 * untrusted text. Building React elements ourselves means any HTML in the
 * answer is shown as text, never executed — no XSS risk, no new dependency.
 */
export default function ChatText({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let bullets: string[] = []

  const flushBullets = () => {
    if (bullets.length === 0) return
    blocks.push(
      <ul key={blocks.length}>
        {bullets.map((item, i) => (
          <li key={i}>{renderInline(item)}</li>
        ))}
      </ul>,
    )
    bullets = []
  }

  for (const line of text.split('\n')) {
    const bullet = line.match(/^\s*[-*•]\s+(.*)$/)
    if (bullet) {
      bullets.push(bullet[1])
      continue
    }
    flushBullets()
    if (line.trim()) blocks.push(<p key={blocks.length}>{renderInline(line)}</p>)
  }
  flushBullets()

  return <>{blocks}</>
}

const INLINE = /(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g

function renderInline(line: string): ReactNode {
  return line.split(INLINE).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={i} href={part} target="_blank" rel="noreferrer">
          {part}
        </a>
      )
    }
    return <Fragment key={i}>{part}</Fragment>
  })
}

import type { ProjectLink } from '../content/siteContent'
import { openChat } from '../lib/chatEvents'
import { IconChat, IconGithub, IconPlay } from './icons'
import './ProjectLinks.css'

const LINK_ICONS: Record<ProjectLink['kind'], typeof IconGithub> = {
  demo: IconPlay,
  github: IconGithub,
  chat: IconChat,
}

interface ProjectLinksProps {
  links: ProjectLink[]
}

export default function ProjectLinks({ links }: ProjectLinksProps) {
  if (links.length === 0) return null

  return (
    <div className="project-links">
      {links.map((link) => {
        const Icon = LINK_ICONS[link.kind]
        // The live demo / video is the primary call to action, so it's the filled one.
        const className = `pill-btn${link.kind === 'github' ? '' : ' pill-btn--filled'}`

        // "Try it" opens the chat widget on this page instead of navigating.
        if (link.kind === 'chat') {
          return (
            <button key={link.label} type="button" className={className} onClick={openChat}>
              <Icon /> {link.label}
            </button>
          )
        }

        return (
          <a key={link.href} className={className} href={link.href} target="_blank" rel="noreferrer">
            <Icon /> {link.label}
          </a>
        )
      })}
    </div>
  )
}

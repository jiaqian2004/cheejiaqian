/**
 * Lets any part of the site open the chat widget without importing it.
 *
 * The widget listens for this browser event; a button elsewhere (e.g. the
 * "Try it" link on the chatbot project card) just dispatches it.
 */
export const OPEN_CHAT_EVENT = 'chat:open'

export function openChat() {
  window.dispatchEvent(new Event(OPEN_CHAT_EVENT))
}

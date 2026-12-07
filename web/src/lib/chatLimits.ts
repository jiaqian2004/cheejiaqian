/**
 * Limits shared by the chat widget (src/) and the /api/chat function (api/).
 * The server enforces the message size and history window itself, because
 * anyone can call the API directly and skip the browser. The real guard
 * against abuse is the per-IP rate limit in api/_lib/rateLimit.ts.
 */

/** Longest visitor message, in characters (checked by browser AND server). */
export const MAX_MESSAGE_CHARS = 500

/** How many of the latest messages (user + assistant) are sent to the model. */
export const HISTORY_WINDOW = 6

/**
 * Visitor questions per conversation before the widget asks for a new chat.
 * A UX limit only: the server never sees the whole conversation.
 */
export const MAX_USER_MESSAGES = 10

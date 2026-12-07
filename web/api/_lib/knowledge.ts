import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** One piece of knowledge the model can read. Today: one whole .md file. */
export interface KnowledgeChunk {
  source: string
  text: string
}

// vercel.json's `includeFiles` ships knowledge/** with the function, but the
// working directory differs between `vercel dev` and production (the project
// lives in the web/ sub-folder). So look relative to THIS file first
// (web/api/_lib → web/knowledge), and fall back to cwd-based guesses.
const here = path.dirname(fileURLToPath(import.meta.url))
const CANDIDATE_DIRS = [
  path.join(here, '..', '..', 'knowledge'),
  path.join(here, '..', 'knowledge'),
  path.join(process.cwd(), 'knowledge'),
  path.join(process.cwd(), 'web', 'knowledge'),
]

function findKnowledgeDir(): string {
  const dir = CANDIDATE_DIRS.find((candidate) => existsSync(candidate))
  if (!dir) throw new Error(`knowledge/ folder not found. Looked in: ${CANDIDATE_DIRS.join(', ')}`)
  return dir
}

// HTML comments are notes for the human editing the file (TODOs, hints).
// Stripping them means placeholders never reach the model.
const HTML_COMMENT = /<!--[\s\S]*?-->/g

let cache: KnowledgeChunk[] | null = null

/**
 * Reads every knowledge/*.md once per server instance ("cold start"), then
 * serves it from memory. Files are sorted so the text is byte-identical on
 * every request — prompt caching only hits when the prefix never changes.
 */
export function loadKnowledge(): KnowledgeChunk[] {
  if (cache) return cache
  const dir = findKnowledgeDir()
  cache = readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .sort()
    .map((file) => ({
      source: file,
      text: readFileSync(path.join(dir, file), 'utf8').replace(HTML_COMMENT, '').trim(),
    }))
    .filter((chunk) => chunk.text.length > 0)
  return cache
}

/**
 * Returns the chunks relevant to a question.
 *
 * v1 (full context): the whole knowledge base is small (a few thousand
 * tokens), so every chunk is returned and the question is not needed yet.
 *
 * Upgrade path to RAG: split files into smaller chunks in loadKnowledge(),
 * then rank them here (BM25 keyword scoring, or embeddings + cosine
 * similarity) and return the top N. chat.ts only calls retrieve(), so it does
 * not change.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- kept so the signature already fits RAG
export function retrieve(_question: string): KnowledgeChunk[] {
  return loadKnowledge()
}

/** Wraps each chunk in tags so the model can tell where knowledge starts and ends. */
export function formatKnowledge(chunks: KnowledgeChunk[]): string {
  return chunks.map((c) => `<document source="${c.source}">\n${c.text}\n</document>`).join('\n\n')
}

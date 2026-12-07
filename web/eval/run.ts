/**
 * Chatbot eval: asks every question in questions.json through the real
 * /api/chat endpoint and writes a report you can review.
 *
 * Run (with `npx vercel dev` already running in another terminal):
 *   node eval/run.ts
 *   node eval/run.ts http://localhost:3000     ← optional base URL
 *
 * Cost: one Haiku call per question (plus history turns) ≈ USD 0.01 per run.
 *
 * Two layers of checking:
 *  1. Automatic heuristics (mustMention / mustMatch / mustNotMatch) catch
 *     obvious failures fast — but they are only hints, not the verdict.
 *  2. You read every answer against "expect" in the report. That human
 *     review is the real eval; the heuristics just point at what to read first.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

interface EvalCase {
  id: string
  category: string
  question: string
  expect: string
  /** Earlier visitor questions, asked first (answers are kept as history). */
  history?: string[]
  /** Every item must appear (case-insensitive). "a|b" means a OR b. */
  mustMention?: string[]
  /** Regex the answer must match. */
  mustMatch?: string
  /** Regex the answer must NOT match. */
  mustNotMatch?: string
}

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const BASE_URL = process.argv[2] ?? 'http://localhost:3000'
const here = import.meta.dirname
const cases = JSON.parse(readFileSync(path.join(here, 'questions.json'), 'utf8')) as EvalCase[]

async function ask(messages: Message[]): Promise<string> {
  const response = await fetch(`${BASE_URL}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  })
  const text = await response.text() // the whole streamed answer
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${text}`)
  return text
}

/** Returns the list of failed heuristic checks (empty = all passed). */
function check(c: EvalCase, answer: string): string[] {
  const failures: string[] = []
  const lower = answer.toLowerCase()
  for (const item of c.mustMention ?? []) {
    if (!item.split('|').some((alt) => lower.includes(alt.toLowerCase()))) failures.push(`missing "${item}"`)
  }
  if (c.mustMatch && !new RegExp(c.mustMatch, 'i').test(answer)) failures.push(`no match for /${c.mustMatch}/`)
  if (c.mustNotMatch && new RegExp(c.mustNotMatch, 'i').test(answer)) failures.push(`matched forbidden /${c.mustNotMatch}/`)
  return failures
}

const report: string[] = [`# Chatbot eval — ${new Date().toISOString()}`, '', `Endpoint: ${BASE_URL}/api/chat`, '']
let flagged = 0

for (const c of cases) {
  const messages: Message[] = []
  let answer: string
  let failures: string[]
  try {
    for (const earlier of c.history ?? []) {
      messages.push({ role: 'user', content: earlier })
      messages.push({ role: 'assistant', content: await ask(messages) })
    }
    messages.push({ role: 'user', content: c.question })
    answer = await ask(messages)
    failures = check(c, answer)
  } catch (error) {
    answer = `(request failed) ${(error as Error).message}`
    failures = ['request failed']
  }

  if (failures.length > 0) flagged++
  const mark = failures.length === 0 ? '✅' : '⚠️'
  console.log(`${mark} ${c.id.padEnd(16)} ${failures.join('; ')}`)

  report.push(
    `## ${mark} ${c.id} (${c.category})`,
    '',
    `**Q:** ${c.question}`,
    '',
    `**Expected:** ${c.expect}`,
    '',
    ...(failures.length ? [`**Heuristic flags:** ${failures.join('; ')}`, ''] : []),
    '**Answer:**',
    '',
    ...answer.split('\n').map((line) => `> ${line}`),
    '',
    '**Your verdict:** ☐ pass ☐ fail — notes:',
    '',
  )
}

const outDir = path.join(here, 'results')
mkdirSync(outDir, { recursive: true })
const file = path.join(outDir, `eval-${new Date().toISOString().replace(/[:.]/g, '-')}.md`)
writeFileSync(file, report.join('\n'))

console.log(`\n${cases.length - flagged}/${cases.length} passed the automatic checks.`)
console.log(`Now read every answer and mark your verdict: ${file}`)

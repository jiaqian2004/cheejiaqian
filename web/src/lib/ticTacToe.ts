export type Player = 'X' | 'O'
export type Cell = Player | null
export type Board = Cell[]

export const EMPTY_BOARD: Board = Array(9).fill(null)

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8], // rows
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8], // columns
  [0, 4, 8],
  [2, 4, 6], // diagonals
] as const

/** The three cell indices that won the game, or null if nobody has won (yet). */
export function getWinningLine(board: Board): readonly number[] | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return line
  }
  return null
}

export function getWinner(board: Board): Player | null {
  const line = getWinningLine(board)
  return line ? board[line[0]] : null
}

export function isDraw(board: Board): boolean {
  return !getWinner(board) && board.every((cell) => cell !== null)
}

export function isGameOver(board: Board): boolean {
  return !!getWinner(board) || isDraw(board)
}

/**
 * Minimax, scored so the AI ('O') prefers to win sooner and lose later.
 * The board for a 3x3 game is tiny (at most 9! states), so this runs instantly
 * with no need for alpha-beta pruning or memoisation.
 */
function minimax(board: Board, depth: number, isAiTurn: boolean): number {
  const winner = getWinner(board)
  if (winner === 'O') return 10 - depth
  if (winner === 'X') return depth - 10
  if (board.every((cell) => cell !== null)) return 0

  const turn: Player = isAiTurn ? 'O' : 'X'
  let best = isAiTurn ? -Infinity : Infinity

  for (let i = 0; i < board.length; i++) {
    if (board[i]) continue
    board[i] = turn
    const score = minimax(board, depth + 1, !isAiTurn)
    board[i] = null
    best = isAiTurn ? Math.max(best, score) : Math.min(best, score)
  }

  return best
}

/** The AI's move (always plays 'O'); -1 if the board is already full. */
export function getBestMove(board: Board): number {
  let bestScore = -Infinity
  let bestMove = -1

  for (let i = 0; i < board.length; i++) {
    if (board[i]) continue
    board[i] = 'O'
    const score = minimax(board, 0, false)
    board[i] = null
    if (score > bestScore) {
      bestScore = score
      bestMove = i
    }
  }

  return bestMove
}

import { useEffect, useState } from 'react'
import { siteContent } from '../content/siteContent'
import {
  EMPTY_BOARD,
  getBestMove,
  getWinner,
  getWinningLine,
  isDraw,
  isGameOver,
  type Board,
} from '../lib/ticTacToe'
import './TicTacToe.css'

// Pause before the AI replies, so its move reads as a decision rather than an instant snap-back.
const AI_MOVE_DELAY_MS = 500

export default function TicTacToe() {
  const [board, setBoard] = useState<Board>(EMPTY_BOARD)
  const [isPlayerTurn, setIsPlayerTurn] = useState(true)

  const { play } = siteContent
  const winner = getWinner(board)
  const draw = isDraw(board)
  const gameOver = isGameOver(board)
  const winningLine = getWinningLine(board) ?? []
  // Not the player's turn, and the game is still going: the AI is "thinking"
  // (i.e. inside the setTimeout delay below) until it plays its move.
  const aiThinking = !isPlayerTurn && !gameOver

  // The AI's turn: wait a beat, then play its (unbeatable) move.
  useEffect(() => {
    if (!aiThinking) return

    const timer = setTimeout(() => {
      const move = getBestMove(board)
      if (move !== -1) {
        const next = [...board]
        next[move] = 'O'
        setBoard(next)
      }
      setIsPlayerTurn(true)
    }, AI_MOVE_DELAY_MS)

    return () => clearTimeout(timer)
    // `board` only changes via this effect or the player's click, both of which
    // correctly flip `isPlayerTurn`, so it's safe to key the effect on that turn flag.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiThinking])

  const handleCellClick = (index: number) => {
    if (!isPlayerTurn || aiThinking || gameOver || board[index]) return
    const next = [...board]
    next[index] = 'X'
    setBoard(next)
    setIsPlayerTurn(false)
  }

  const reset = () => {
    setBoard(EMPTY_BOARD)
    setIsPlayerTurn(true)
  }

  const statusMessage = (() => {
    if (winner === 'X') return play.winMessage
    if (winner === 'O') return play.loseMessage
    if (draw) return play.drawMessage
    if (aiThinking) return play.thinkingMessage
    return play.yourTurnMessage
  })()

  return (
    <div className="tic-tac-toe">
      <div className="ttt-players">
        <span className="ttt-player ttt-player--x">{play.playerLabel} (X)</span>
        <span className="ttt-player ttt-player--o">{play.aiLabel} (O)</span>
      </div>

      <p className={`ttt-status${gameOver ? ' ttt-status--over' : ''}`} aria-live="polite">
        {statusMessage}
      </p>

      <div className="ttt-board" role="grid" aria-label="Tic-tac-toe board">
        {board.map((cell, index) => (
          <button
            key={index}
            type="button"
            role="gridcell"
            className={[
              'ttt-cell',
              cell ? `ttt-cell--${cell.toLowerCase()}` : '',
              winningLine.includes(index) ? 'ttt-cell--win' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            onClick={() => handleCellClick(index)}
            disabled={!isPlayerTurn || aiThinking || gameOver || !!cell}
            aria-label={cell ? `Cell ${index + 1}, ${cell}` : `Cell ${index + 1}, empty`}
          >
            {cell}
          </button>
        ))}
      </div>

      {gameOver && (
        <button type="button" className="pill-btn pill-btn--filled ttt-reset" onClick={reset}>
          {play.resetLabel}
        </button>
      )}
    </div>
  )
}

// Checks every endgame drill by letting Stockfish play both sides from the drill's position.
// usage: node scripts/check-endgames.mjs
// mate / promote: the goal must be reached within 60 moves.
// draw: the game must be drawn by rule, or still be level (within 150 centipawns) after `holdMoves` (or 40) moves.
// drills.ts and drill.ts only use `import type`, so Node can load them directly.
import { Chess } from 'chess.js'
import { HOLD_MARGIN, judge } from '../src/endgames/drill.ts'
import { DRILLS } from '../src/endgames/drills.ts'
import { startEngine } from './sf.mjs'

const DEPTH = 16
const engine = startEngine()
let failures = 0

for (const drill of DRILLS) {
  let chess
  try {
    chess = new Chess(drill.fen)
  } catch (e) {
    failures++
    console.log(`FAIL ${drill.id}: bad fen (${e.message})`)
    continue
  }
  const player = chess.turn()
  // chess.js loads a position where the side that just moved is in check; Stockfish exits on it.
  const them = chess.board().flat().find((p) => p?.type === 'k' && p.color !== player)
  if (chess.isAttacked(them.square, player)) {
    failures++
    console.log(`FAIL ${drill.id}: the side that is not to move is in check`)
    continue
  }
  const limit = drill.goal === 'draw' ? (drill.holdMoves ?? 40) : 60
  let playerMoves = 0
  let promoted = null
  let result // [ok, text]

  while (!result) {
    const verdict = judge(drill, chess, player, playerMoves, promoted)
    if (verdict.outcome !== 'playing') {
      result = [verdict.outcome === 'success', verdict.reason]
    } else if (chess.turn() !== player && playerMoves >= limit) {
      if (drill.goal !== 'draw') {
        result = [false, `goal not reached within ${limit} moves`]
      } else {
        const [line] = await engine.analyse(chess.fen(), { depth: DEPTH })
        const level = line.mate === null && Math.abs(line.cp) <= (drill.holdMargin ?? HOLD_MARGIN)
        result = [level, `after ${limit} moves the computer's score is ${line.mate === null ? `${line.cp} cp` : `mate ${line.mate}`}`]
      }
    } else {
      const [line] = await engine.analyse(chess.fen(), { depth: DEPTH })
      const mine = chess.turn() === player
      const move = chess.move({ from: line.move.slice(0, 2), to: line.move.slice(2, 4), promotion: line.move[4] })
      if (mine) {
        playerMoves++
        promoted = move.promotion ? move.to : null
      }
    }
  }

  if (!result[0]) failures++
  console.log(`${result[0] ? 'ok  ' : 'FAIL'} ${drill.id} (${drill.goal}, ${playerMoves} moves): ${result[1]}`)
}

engine.quit()
console.log(`${DRILLS.length - failures} of ${DRILLS.length} drills pass`)
process.exit(failures ? 1 : 0)

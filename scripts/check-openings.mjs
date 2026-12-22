// Checks every opening line against Stockfish.
// usage: node scripts/check-openings.mjs
// Each line is replayed with chess.js; a move that gives up more than MAX_LOSS win% against the
// engine's best move (depth 16) fails. Fix the line, not the threshold.
import { Chess } from 'chess.js'
import { OPENINGS } from '../src/openings/openings.ts'
import { startEngine, winPct } from './sf.mjs'

const MAX_LOSS = 10
const DEPTH = 16

const engine = startEngine()
let failed = 0

for (const opening of OPENINGS) {
  const chess = new Chess()
  const problems = []
  let worst = 0
  // one analysis per position: the mover's best before the move, the opponent's best after it
  let before = (await engine.analyse(chess.fen(), { depth: DEPTH }))[0]
  for (const [i, { san }] of opening.line.entries()) {
    const label = `${Math.floor(i / 2) + 1}${i % 2 ? '...' : '.'}${san}`
    try {
      chess.move(san)
    } catch {
      problems.push(`${label} is not legal`)
      break
    }
    const after = (await engine.analyse(chess.fen(), { depth: DEPTH }))[0]
    if (!after) {
      problems.push(`${label} ends the game`)
      break
    }
    const loss = winPct(before) - (100 - winPct(after))
    worst = Math.max(worst, loss)
    if (loss > MAX_LOSS) problems.push(`${label} gives up ${loss.toFixed(1)}% (engine prefers ${before.move})`)
    before = after
  }
  if (problems.length) failed++
  const head = `${problems.length ? 'FAIL' : 'ok  '} ${opening.id.padEnd(16)} ${opening.line.length} plies, worst move gives up ${worst.toFixed(1)}%`
  console.log([head, ...problems.map((p) => `       ${p}`)].join('\n'))
}

engine.quit()
console.log(`${OPENINGS.length - failed} of ${OPENINGS.length} lines pass`)
process.exit(failed ? 1 : 0)

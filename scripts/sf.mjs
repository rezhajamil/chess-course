// Stockfish for Node scripts that check training content (lessons, drills, openings).
// Not used by the app: the browser talks to the same engine through src/engine.
import { spawn } from 'node:child_process'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const BIN = fileURLToPath(new URL('../node_modules/stockfish/bin/stockfish-19-lite-single.js', import.meta.url))

/** Chance (0..100) that the side with this score wins; same curve as src/review/classify.ts. */
export function winPct({ cp, mate }) {
  if (mate !== null) return mate > 0 ? 100 : 0
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * cp)) - 1)
}

export function startEngine() {
  const proc = spawn(process.execPath, [BIN], { stdio: ['pipe', 'pipe', 'ignore'] })
  let onLine = () => {}
  createInterface({ input: proc.stdout }).on('line', (line) => onLine(line.trim()))
  const say = (cmd) => proc.stdin.write(cmd + '\n')
  const until = (pick) => new Promise((resolve) => {
    onLine = (line) => {
      const value = pick(line)
      if (value !== undefined) resolve(value)
    }
  })
  const ready = (async () => {
    say('uci')
    await until((l) => (l === 'uciok' ? true : undefined))
  })()

  return {
    /**
     * Best lines for the side to move. Scores are from the side to move's point of view.
     * Returns [{ move, cp, mate, pv }] best first; empty when the position has no legal move.
     */
    async analyse(fen, { depth = 16, multipv = 1 } = {}) {
      await ready
      const lines = new Map()
      const done = until((l) => {
        if (l.startsWith('bestmove')) return true
        const m = l.match(/ multipv (\d+) score (cp|mate) (-?\d+).* pv (.+)$/)
        if (!m || / (upper|lower)bound /.test(l)) return undefined
        const n = Number(m[3])
        const pv = m[4].split(' ')
        lines.set(Number(m[1]), { move: pv[0], cp: m[2] === 'cp' ? n : null, mate: m[2] === 'mate' ? n : null, pv })
        return undefined
      })
      say(`setoption name MultiPV value ${multipv}`)
      say(`position fen ${fen}`)
      say(`go depth ${depth}`)
      await done
      return [...lines.keys()].sort((a, b) => a - b).map((k) => lines.get(k))
    },
    quit() {
      say('quit')
      proc.kill()
    },
  }
}

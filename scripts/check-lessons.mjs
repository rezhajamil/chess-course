// Checks lesson exercises against Stockfish.
// usage: node scripts/check-lessons.mjs src/lessons/content/ch1-pembukaan.ts [more chapter files]
// A chapter file must only use `import type`, so Node can load it directly.
// ERROR  = an accepted move is illegal or clearly weaker than the best move: fix the lesson.
// WARN   = a move the lesson does not accept is about as good as the accepted ones: accept it too
//          if it shows the same idea, otherwise change the position.
import { pathToFileURL } from 'node:url'
import { Chess } from 'chess.js'
import { startEngine, winPct } from './sf.mjs'

const MAX_LOSS = 8 // win% an accepted move may give up against the engine's best
const NEAR = 4     // win% within which an unaccepted move counts as "just as good"

const engine = startEngine()
let errors = 0
let warnings = 0

for (const file of process.argv.slice(2)) {
  const mod = await import(pathToFileURL(file).href)
  const chapter = Object.values(mod).find((v) => v && Array.isArray(v.lessons))
  if (!chapter) throw new Error(`${file}: no chapter export`)
  for (const lesson of chapter.lessons) {
    lesson.steps.forEach((step, i) => {
      const where = `${lesson.id} step ${i + 1}`
      for (const fen of step.fen ? [step.fen] : []) {
        try { new Chess(fen) } catch (e) { errors++; console.log(`ERROR ${where}: bad fen (${e.message})`) }
      }
    })
    for (const [i, step] of lesson.steps.entries()) {
      if (step.kind !== 'move') continue
      const where = `${lesson.id} step ${i + 1}`
      try { new Chess(step.fen) } catch { continue } // already reported above
      const top = await engine.analyse(step.fen, { depth: 16, multipv: 4 })
      const best = winPct(top[0])
      for (const uci of step.accept) {
        const c = new Chess(step.fen)
        try {
          c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] })
        } catch {
          errors++
          console.log(`ERROR ${where}: accepted move ${uci} is illegal`)
          continue
        }
        // after the move the score is the opponent's, so the mover keeps 100 - that
        const after = c.isCheckmate() ? 100 : c.isGameOver() ? 50 : 100 - winPct((await engine.analyse(c.fen(), { depth: 16 }))[0])
        if (best - after > MAX_LOSS) {
          errors++
          console.log(`ERROR ${where}: accepted ${uci} keeps ${after.toFixed(0)}% but best ${top[0].move} keeps ${best.toFixed(0)}%`)
        }
      }
      for (const line of top) {
        if (!step.accept.includes(line.move) && best - winPct(line) < NEAR) {
          warnings++
          console.log(`WARN  ${where}: ${line.move} (${winPct(line).toFixed(0)}%) is as good as the accepted moves (best ${best.toFixed(0)}%)`)
        }
      }
    }
  }
}

engine.quit()
console.log(`${errors} error(s), ${warnings} warning(s)`)
process.exit(errors ? 1 : 0)

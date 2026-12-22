import type { Engine } from '../types'
import { LEVELS, parseBestMove, parseInfo, sideToMove } from './uci'

type Info = NonNullable<ReturnType<typeof parseInfo>>

const defaultFactory = () => new Worker(import.meta.env.BASE_URL + 'stockfish/stockfish-19-lite-single.js')

// shortcut: no timeout — an engine that never answers holds the queue until dispose(); add one if that ever shows up.
export function createEngine(workerFactory: () => Worker = defaultFactory): Engine {
  let worker: Worker | null = null
  let ready: Promise<void> | null = null
  let queue: Promise<unknown> = Promise.resolve()
  let onLine: (line: string) => void = () => {}
  let fail: (err: Error) => void = () => {}
  let disposals = 0

  // Drops the worker so the next call starts a fresh one: after a crash its state is unknown.
  function stop(err: Error) {
    worker?.terminate()
    worker = null
    ready = null
    fail(err)
  }

  /** Resolves with the first non-undefined value `pick` returns for an engine line. */
  function waitFor<T>(pick: (line: string) => T | undefined): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      fail = reject
      onLine = (line) => {
        const value = pick(line)
        if (value !== undefined) resolve(value)
      }
    })
  }

  function start(): Promise<void> {
    if (!ready) {
      const w = (worker = workerFactory())
      w.onmessage = (ev) => String(ev.data).split('\n').forEach((line) => onLine(line.trim()))
      w.onerror = () => stop(new Error('engine: failed to load'))
      const say = (cmd: string, answer: string) => {
        const heard = waitFor((line) => (line === answer ? true : undefined))
        w.postMessage(cmd)
        return heard
      }
      ready = say('uci', 'uciok').then(() => say('isready', 'readyok')).then(() => {})
    }
    return ready
  }

  /** One search, queued behind any running one. Resolves with the engine's move. */
  function search(skill: number, fen: string, go: string, onInfo?: (line: string) => void): Promise<string> {
    const born = disposals
    const run = queue.then(async () => {
      // Searches still waiting in line at dispose() must not quietly start a new worker.
      if (born !== disposals) throw new Error('engine: disposed')
      await start()
      const done = waitFor((line) => {
        if (line.startsWith('bestmove')) return parseBestMove(line)
        onInfo?.(line)
      })
      for (const cmd of [`setoption name Skill Level value ${skill}`, `position fen ${fen}`, go]) worker!.postMessage(cmd)
      const move = await done
      if (!move) throw new Error('engine: no result')
      return move
    })
    queue = run.catch(() => {}) // a failed search must not block the next
    return run
  }

  return {
    bestMove: (fen, level) => search(LEVELS[level].skill, fen, `go movetime ${LEVELS[level].movetime}`),

    async analyse(fen, depth) {
      const seen: { info: Info | null } = { info: null }
      const bestMove = await search(20, fen, `go depth ${depth}`, (line) => {
        seen.info = parseInfo(line) ?? seen.info
      })
      const info = seen.info
      if (!info) throw new Error('engine: no result')
      const black = sideToMove(fen) === 'b'
      // `0 - n`, not `-n`: a level score must stay 0, not -0 (which prints as "-0.0").
      const white = (n: number | null) => (n === null || !black ? n : 0 - n)
      return {
        cp: white(info.cp),
        mate: white(info.mate),
        bestMove,
        pv: info.pv[0] === bestMove ? info.pv : [bestMove],
      }
    },

    dispose() {
      disposals++
      stop(new Error('engine: disposed'))
    },
  }
}

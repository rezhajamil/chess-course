import { describe, expect, it } from 'vitest'
import { createEngine } from './index'
import { LEVELS, parseBestMove, parseInfo, sideToMove } from './uci'

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
const BLACK = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1'

describe('parseInfo', () => {
  it('reads depth, score and line', () => {
    expect(parseInfo('info depth 14 seldepth 20 multipv 1 score cp 31 nodes 9 nps 5 time 1 pv e2e4 e7e5 g1f3'))
      .toEqual({ depth: 14, cp: 31, mate: null, pv: ['e2e4', 'e7e5', 'g1f3'] })
  })

  it('reads a mate score', () => {
    expect(parseInfo('info depth 9 seldepth 6 multipv 1 score mate -3 nodes 1 pv h7h8 g8h8'))
      .toEqual({ depth: 9, cp: null, mate: -3, pv: ['h7h8', 'g8h8'] })
  })

  // Copied from the real engine (stockfish-19-lite-single, `go depth 10` from the start position).
  it('reads a real engine line', () => {
    expect(parseInfo('info depth 10 seldepth 12 multipv 1 score cp 31 nodes 9492 nps 527333 hashfull 2 time 18 pv e2e4 c7c5 g1f3 b8c6 b1c3 e7e6 d2d4 c5d4 f3d4'))
      .toEqual({ depth: 10, cp: 31, mate: null, pv: ['e2e4', 'c7c5', 'g1f3', 'b8c6', 'b1c3', 'e7e6', 'd2d4', 'c5d4', 'f3d4'] })
  })

  it('ignores lines without both a score and a line', () => {
    expect(parseInfo('info depth 5 currmove e2e4 currmovenumber 1')).toBeNull()
    expect(parseInfo('info depth 0 score mate 0')).toBeNull()
    expect(parseInfo('info depth 5 pv e2e4')).toBeNull()
    expect(parseInfo('bestmove e2e4 ponder e7e5')).toBeNull()
    expect(parseInfo('info string Network replica 1: Local memory. score cp 1 pv e2e4')).toBeNull()
  })

  it('ignores bound-only scores', () => {
    expect(parseInfo('info depth 12 score cp 40 upperbound nodes 5 pv e2e4')).toBeNull()
    expect(parseInfo('info depth 12 score cp 40 lowerbound nodes 5 pv e2e4')).toBeNull()
  })
})

describe('parseBestMove', () => {
  it('returns the move', () => {
    expect(parseBestMove('bestmove e2e4 ponder c7c5')).toBe('e2e4') // real engine line
    expect(parseBestMove('bestmove e7e8q')).toBe('e7e8q')
  })

  it('returns null when there is no move', () => {
    expect(parseBestMove('bestmove (none)')).toBeNull()
    expect(parseBestMove('info depth 1 score cp 1 pv e2e4')).toBeNull()
  })
})

describe('sideToMove', () => {
  it('reads the side from the FEN', () => {
    expect(sideToMove(START)).toBe('w')
    expect(sideToMove(BLACK)).toBe('b')
  })
})

describe('LEVELS', () => {
  it('matches the plan table', () => {
    expect(LEVELS).toEqual({
      1: { skill: 0, movetime: 50 }, 2: { skill: 3, movetime: 100 },
      3: { skill: 6, movetime: 150 }, 4: { skill: 9, movetime: 250 },
      5: { skill: 12, movetime: 400 }, 6: { skill: 15, movetime: 600 },
      7: { skill: 18, movetime: 800 }, 8: { skill: 20, movetime: 1000 },
    })
  })
})

class FakeWorker {
  posted: string[] = []
  terminated = false
  auto = true // answer the handshake like the real engine
  onmessage: ((ev: MessageEvent) => void) | null = null
  onerror: ((ev: ErrorEvent) => void) | null = null

  postMessage(msg: string) {
    this.posted.push(msg)
    if (!this.auto) return
    if (msg === 'uci') queueMicrotask(() => this.emit('id name Fake', 'uciok'))
    if (msg === 'isready') queueMicrotask(() => this.emit('readyok'))
  }
  emit(...lines: string[]) {
    for (const data of lines) this.onmessage?.({ data } as MessageEvent)
  }
  fail() {
    this.onerror?.({} as ErrorEvent)
  }
  terminate() {
    this.terminated = true
  }
}

function setup() {
  const workers: FakeWorker[] = []
  const engine = createEngine(() => {
    const w = new FakeWorker()
    workers.push(w)
    return w as unknown as Worker
  })
  return { engine, workers }
}
const flush = () => new Promise((r) => setTimeout(r))
const goCount = (w: FakeWorker) => w.posted.filter((m) => m.startsWith('go ')).length

describe('createEngine', () => {
  it('starts the worker only on first use, and handshakes in order', async () => {
    const workers: FakeWorker[] = []
    const engine = createEngine(() => {
      const w = new FakeWorker()
      w.auto = false
      workers.push(w)
      return w as unknown as Worker
    })
    expect(workers).toHaveLength(0)

    const p = engine.bestMove(START, 1)
    await flush()
    const w = workers[0]
    expect(w.posted).toEqual(['uci'])
    w.emit('id name Fake', 'uciok')
    await flush()
    expect(w.posted).toEqual(['uci', 'isready'])
    w.emit('readyok')
    await flush()
    expect(w.posted).toEqual([
      'uci', 'isready', 'setoption name Skill Level value 0', `position fen ${START}`, 'go movetime 50',
    ])
    w.emit('bestmove e2e4 ponder e7e5')
    await expect(p).resolves.toBe('e2e4')

    // second search reuses the worker, no second handshake
    const p2 = engine.bestMove(BLACK, 8)
    await flush()
    expect(workers).toHaveLength(1)
    expect(w.posted.slice(5)).toEqual(['setoption name Skill Level value 20', `position fen ${BLACK}`, 'go movetime 1000'])
    w.emit('bestmove e7e5')
    await expect(p2).resolves.toBe('e7e5')
  })

  it('analyse reports White\'s point of view', async () => {
    const { engine, workers } = setup()
    const white = engine.analyse(START, 12)
    await flush()
    const w = workers[0]
    expect(w.posted.slice(2)).toEqual(['setoption name Skill Level value 20', `position fen ${START}`, 'go depth 12'])
    w.emit(
      'info depth 11 seldepth 12 multipv 1 score cp 10 nodes 1 pv d2d4 d7d5',
      'info depth 12 seldepth 14 multipv 1 score cp 31 nodes 2 pv e2e4 c7c5',
      'info depth 12 currmove e2e4 currmovenumber 1',
      'bestmove e2e4 ponder c7c5',
    )
    await expect(white).resolves.toEqual({ cp: 31, mate: null, bestMove: 'e2e4', pv: ['e2e4', 'c7c5'] })

    const black = engine.analyse(BLACK, 12)
    await flush()
    w.emit('info depth 12 score cp 50 nodes 2 pv e7e5 g1f3', 'bestmove e7e5')
    await expect(black).resolves.toEqual({ cp: -50, mate: null, bestMove: 'e7e5', pv: ['e7e5', 'g1f3'] })

    const mate = engine.analyse(BLACK, 12)
    await flush()
    w.emit('info depth 12 score mate 2 nodes 2 pv d8h4 g2g3 h4g3', 'bestmove d8h4')
    await expect(mate).resolves.toEqual({ cp: null, mate: -2, bestMove: 'd8h4', pv: ['d8h4', 'g2g3', 'h4g3'] })
  })

  it('a level score for Black stays 0, never -0', async () => {
    const { engine, workers } = setup()
    const p = engine.analyse(BLACK, 8)
    await flush()
    workers[0].emit('info depth 8 score cp 0 nodes 2 pv e7e5', 'bestmove e7e5')
    expect(Object.is((await p).cp, 0)).toBe(true)
  })

  it('rejects when the engine has no move', async () => {
    const { engine, workers } = setup()
    const a = engine.analyse(START, 8)
    await flush()
    workers[0].emit('info depth 0 score mate 0', 'bestmove (none)')
    await expect(a).rejects.toThrow('engine: no result')

    const b = engine.bestMove(START, 3)
    await flush()
    workers[0].emit('bestmove (none)')
    await expect(b).rejects.toThrow('engine: no result')
  })

  it('runs overlapping calls strictly one after the other', async () => {
    const { engine, workers } = setup()
    const first = engine.bestMove(START, 1)
    const second = engine.analyse(BLACK, 10)
    await flush()
    const w = workers[0]
    expect(goCount(w)).toBe(1)
    expect(w.posted).not.toContain(`position fen ${BLACK}`)

    w.emit('bestmove e2e4')
    await expect(first).resolves.toBe('e2e4')
    await flush()
    expect(goCount(w)).toBe(2)
    expect(w.posted.slice(-3)).toEqual(['setoption name Skill Level value 20', `position fen ${BLACK}`, 'go depth 10'])
    w.emit('info depth 10 score cp 20 nodes 2 pv e7e5', 'bestmove e7e5')
    await expect(second).resolves.toMatchObject({ cp: -20, bestMove: 'e7e5' })
  })

  it('a failed search does not block the next one', async () => {
    const { engine, workers } = setup()
    const bad = engine.bestMove(START, 1)
    const good = engine.bestMove(START, 1)
    await flush()
    workers[0].emit('bestmove (none)')
    await expect(bad).rejects.toThrow('engine: no result')
    await flush()
    expect(goCount(workers[0])).toBe(2)
    workers[0].emit('bestmove d2d4')
    await expect(good).resolves.toBe('d2d4')
  })

  it('rejects when the worker errors, then starts fresh on the next call', async () => {
    const { engine, workers } = setup()
    const p = engine.bestMove(START, 1)
    await flush()
    workers[0].fail()
    await expect(p).rejects.toThrow('engine: failed to load')
    expect(workers[0].terminated).toBe(true)

    const next = engine.bestMove(START, 1)
    await flush()
    expect(workers).toHaveLength(2)
    workers[1].emit('bestmove e2e4')
    await expect(next).resolves.toBe('e2e4')
  })

  it('rejects when the worker fails before the handshake finishes', async () => {
    const workers: FakeWorker[] = []
    const engine = createEngine(() => {
      const w = new FakeWorker()
      w.auto = false
      workers.push(w)
      return w as unknown as Worker
    })
    const p = engine.analyse(START, 8)
    await flush()
    workers[0].fail()
    await expect(p).rejects.toThrow('engine: failed to load')
  })

  it('dispose terminates the worker and rejects a search in flight', async () => {
    const { engine, workers } = setup()
    engine.dispose() // before any use: nothing to do
    expect(workers).toHaveLength(0)

    const p = engine.bestMove(START, 1)
    const waiting = engine.bestMove(START, 1)
    await flush()
    engine.dispose()
    expect(workers[0].terminated).toBe(true)
    await expect(p).rejects.toThrow('engine: disposed')
    await expect(waiting).rejects.toThrow('engine: disposed')
    expect(workers).toHaveLength(1) // the waiting search did not start a new worker

    // a call made after dispose starts fresh (React dev mode mounts, unmounts, mounts again)
    const again = engine.bestMove(START, 1)
    await flush()
    expect(workers).toHaveLength(2)
    workers[1].emit('bestmove e2e4')
    await expect(again).resolves.toBe('e2e4')
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GameRecord, Settings } from '../types'
import {
  DEFAULT_SETTINGS, MAX_GAMES, getGame, loadCurrent, loadGames, loadSettings,
  saveCurrent, saveGame, saveSettings,
} from './storage'

const game = (id: string, startedAt: number, moves: string[] = ['e2e4']): GameRecord => ({
  id, startedAt, playerColor: 'w', level: 3, moves, result: null, endReason: null,
})
const ids = () => loadGames().map((g) => g.id)

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('defaults', () => {
  it('returns defaults when nothing is stored', () => {
    expect(DEFAULT_SETTINGS).toEqual({ apiKey: '', lastLevel: 3, lastColor: 'w' })
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
    expect(loadCurrent()).toBeNull()
    expect(loadGames()).toEqual([])
    expect(getGame('nope')).toBeNull()
  })
})

describe('round-trips', () => {
  it('settings', () => {
    const s: Settings = { apiKey: 'test-key', lastLevel: 7, lastColor: 'random' }
    saveSettings(s)
    expect(loadSettings()).toEqual(s)
    expect(localStorage.getItem('chess.settings')).not.toBeNull()
  })

  it('current game, and null removes the key', () => {
    const g = game('a', 1, ['e2e4', 'e7e5'])
    saveCurrent(g)
    expect(loadCurrent()).toEqual(g)
    expect(localStorage.getItem('chess.current')).not.toBeNull()
    saveCurrent(null)
    expect(localStorage.getItem('chess.current')).toBeNull()
    expect(loadCurrent()).toBeNull()
  })

  it('finished game', () => {
    const g: GameRecord = { ...game('a', 1), result: 'white', endReason: 'checkmate' }
    saveGame(g)
    expect(loadGames()).toEqual([g])
    expect(getGame('a')).toEqual(g)
    expect(getGame('b')).toBeNull()
    expect(localStorage.getItem('chess.games')).not.toBeNull()
  })
})

describe('corrupt data never throws', () => {
  it('broken JSON in each key', () => {
    for (const key of ['chess.settings', 'chess.current', 'chess.games']) localStorage.setItem(key, '{oops')
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
    expect(loadCurrent()).toBeNull()
    expect(loadGames()).toEqual([])
    expect(getGame('a')).toBeNull()
  })

  it('wrong top-level shape', () => {
    localStorage.setItem('chess.settings', '[1,2]')
    localStorage.setItem('chess.current', '"hello"')
    localStorage.setItem('chess.games', '{"id":"a","moves":[]}')
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
    expect(loadCurrent()).toBeNull()
    expect(loadGames()).toEqual([])
  })

  it('current game missing id or moves array', () => {
    localStorage.setItem('chess.current', JSON.stringify({ id: 'a', moves: 'e2e4' }))
    expect(loadCurrent()).toBeNull()
    localStorage.setItem('chess.current', JSON.stringify({ moves: [] }))
    expect(loadCurrent()).toBeNull()
  })

  it('drops only the bad items from the games list', () => {
    localStorage.setItem('chess.games', JSON.stringify([
      game('good2', 2), null, 7, 'x', [], { id: 'nomoves' }, { moves: [] }, { id: 5, moves: [] }, game('good1', 1),
    ]))
    expect(ids()).toEqual(['good2', 'good1'])
    saveGame(game('new', 3))
    expect(ids()).toEqual(['new', 'good2', 'good1'])
  })

  it('a game with no usable start time sorts as oldest', () => {
    localStorage.setItem('chess.games', JSON.stringify([
      { id: 'nodate', moves: [] }, game('b', 2), { id: 'baddate', startedAt: 'yesterday', moves: [] }, game('c', 3),
    ]))
    expect(ids().slice(0, 2)).toEqual(['c', 'b'])
    expect(ids()).toHaveLength(4)
  })

  it('storage that cannot be read at all', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS)
    expect(loadCurrent()).toBeNull()
    expect(loadGames()).toEqual([])
    expect(getGame('a')).toBeNull()
  })
})

describe('settings merge', () => {
  it('fills missing fields from defaults', () => {
    localStorage.setItem('chess.settings', JSON.stringify({ lastLevel: 6 }))
    expect(loadSettings()).toEqual({ apiKey: '', lastLevel: 6, lastColor: 'w' })
  })

  it('replaces fields of the wrong type or range with defaults, keeps the good ones', () => {
    localStorage.setItem('chess.settings', JSON.stringify({ apiKey: 42, lastLevel: 99, lastColor: 'b' }))
    expect(loadSettings()).toEqual({ apiKey: '', lastLevel: 3, lastColor: 'b' })
    localStorage.setItem('chess.settings', JSON.stringify({ apiKey: 'k', lastLevel: 2.5, lastColor: 'green' }))
    expect(loadSettings()).toEqual({ apiKey: 'k', lastLevel: 3, lastColor: 'w' })
  })

  it('does not hand out the shared defaults object', () => {
    loadSettings().lastLevel = 8
    expect(DEFAULT_SETTINGS.lastLevel).toBe(3)
  })
})

describe('saveGame', () => {
  it('upsert replaces by id', () => {
    saveGame(game('a', 1))
    saveGame(game('b', 2))
    saveGame({ ...game('a', 1, ['d2d4', 'd7d5']), result: 'draw', endReason: 'stalemate' })
    expect(ids()).toEqual(['b', 'a'])
    expect(getGame('a')?.moves).toEqual(['d2d4', 'd7d5'])
    expect(getGame('a')?.result).toBe('draw')
  })

  it('orders newest first regardless of save order', () => {
    saveGame(game('mid', 20))
    saveGame(game('old', 10))
    saveGame(game('new', 30))
    expect(ids()).toEqual(['new', 'mid', 'old'])
  })

  it('caps at MAX_GAMES and keeps the newest', () => {
    expect(MAX_GAMES).toBe(100)
    for (let i = 1; i <= 105; i++) saveGame(game(`g${i}`, i))
    const all = ids()
    expect(all).toHaveLength(100)
    expect(all[0]).toBe('g105')
    expect(all[99]).toBe('g6')
    expect(getGame('g5')).toBeNull()
  })

  describe('when storage is full', () => {
    const quota = () => new DOMException('full', 'QuotaExceededError')
    /** setItem refuses chess.games payloads with more than `max` games. */
    const limitGames = (max: number) => {
      const real = Storage.prototype.setItem
      return vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
        if (key === 'chess.games' && JSON.parse(value).length > max) throw quota()
        real.call(this, key, value)
      })
    }

    it('drops the oldest games until it fits', () => {
      for (let i = 1; i <= 5; i++) saveGame(game(`g${i}`, i))
      limitGames(2)
      saveGame(game('g6', 6))
      expect(ids()).toEqual(['g6', 'g5'])
    })

    it('never drops the game being saved, even when it is the oldest', () => {
      for (let i = 1; i <= 5; i++) saveGame(game(`g${i}`, i))
      limitGames(2)
      saveGame(game('g1', 1, ['d2d4']))
      expect(ids()).toEqual(['g5', 'g1'])
      expect(getGame('g1')?.moves).toEqual(['d2d4'])
    })

    it('gives up with the error when even the single game does not fit, leaving the old list intact', () => {
      saveGame(game('g1', 1))
      saveGame(game('g2', 2))
      const spy = limitGames(0)
      expect(() => saveGame(game('g3', 3))).toThrow(/full/)
      expect(spy).toHaveBeenCalledTimes(3) // [g3,g2,g1], [g3,g2], [g3]
      expect(ids()).toEqual(['g2', 'g1'])
    })

    it('does not swallow other errors', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new DOMException('denied', 'SecurityError')
      })
      expect(() => saveGame(game('a', 1))).toThrow(/denied/)
    })
  })
})

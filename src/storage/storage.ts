import type { GameRecord, Settings } from '../types'

const KEY_SETTINGS = 'chess.settings'
const KEY_CURRENT = 'chess.current'
const KEY_GAMES = 'chess.games'

export const MAX_GAMES = 100
export const DEFAULT_SETTINGS: Settings = { apiKey: '', lastLevel: 3, lastColor: 'w' }

// Everything in localStorage is untrusted: unreadable, unparsable or wrong-shaped data reads as null.
function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function isRecord(v: unknown): v is GameRecord {
  return isObject(v) && typeof v.id === 'string' && Array.isArray(v.moves)
}

// startedAt comes from storage too, so a missing or non-numeric one sorts as oldest instead of breaking the sort.
const startedAt = (g: GameRecord) => Number(g.startedAt) || 0
const byNewest = (a: GameRecord, b: GameRecord) => startedAt(b) - startedAt(a)

export function loadSettings(): Settings {
  const s = read(KEY_SETTINGS)
  if (!isObject(s)) return { ...DEFAULT_SETTINGS }
  const { apiKey, lastLevel, lastColor } = s as Partial<Record<keyof Settings, unknown>>
  return {
    apiKey: typeof apiKey === 'string' ? apiKey : DEFAULT_SETTINGS.apiKey,
    lastLevel: Number.isInteger(lastLevel) && (lastLevel as number) >= 1 && (lastLevel as number) <= 8
      ? (lastLevel as Settings['lastLevel'])
      : DEFAULT_SETTINGS.lastLevel,
    lastColor: lastColor === 'w' || lastColor === 'b' || lastColor === 'random' ? lastColor : DEFAULT_SETTINGS.lastColor,
  }
}

export function saveSettings(s: Settings): void {
  localStorage.setItem(KEY_SETTINGS, JSON.stringify(s))
}

export function loadCurrent(): GameRecord | null {
  const g = read(KEY_CURRENT)
  return isRecord(g) ? g : null
}

export function saveCurrent(g: GameRecord | null): void {
  if (g === null) localStorage.removeItem(KEY_CURRENT)
  else localStorage.setItem(KEY_CURRENT, JSON.stringify(g))
}

export function loadGames(): GameRecord[] {
  const list = read(KEY_GAMES)
  return Array.isArray(list) ? list.filter(isRecord).sort(byNewest) : []
}

function isQuotaError(e: unknown): boolean {
  const name = isObject(e) ? e.name : null
  return name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED' // second one is Firefox
}

export function saveGame(g: GameRecord): void {
  // The game being saved is never the one dropped, by the cap or by the quota retry.
  const others = loadGames().filter((x) => x.id !== g.id).slice(0, MAX_GAMES - 1)
  for (;;) {
    try {
      localStorage.setItem(KEY_GAMES, JSON.stringify([g, ...others].sort(byNewest)))
      return
    } catch (e) {
      if (!isQuotaError(e) || others.length === 0) throw e
      others.pop() // oldest
    }
  }
}

export function getGame(id: string): GameRecord | null {
  return loadGames().find((g) => g.id === id) ?? null
}

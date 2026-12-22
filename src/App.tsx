import { useCallback, useEffect, useState } from 'react'
import { createEngine } from './engine'
import { newGame } from './game/game'
import { EndgamesScreen } from './endgames/EndgamesScreen'
import { LessonsScreen } from './lessons/LessonsScreen'
import { OpeningsScreen } from './openings/OpeningsScreen'
import { PuzzlesScreen } from './puzzles/PuzzlesScreen'
import { loadCurrent, loadGames, loadSettings, saveCurrent, saveGame, saveSettings } from './storage/storage'
import { loadProgress, saveProgress, type TrainingModule, type TrainingProgress } from './training/progress'
import { TrainingScreen } from './training/TrainingScreen'
import type { Color, Engine, GameRecord, Level, Settings } from './types'
import { HomeScreen } from './ui/HomeScreen'
import { NewGameScreen } from './ui/NewGameScreen'
import { PlayScreen } from './ui/PlayScreen'
import { ReviewScreen } from './ui/ReviewScreen'
import { SettingsScreen } from './ui/SettingsScreen'

type Screen = 'home' | 'new' | 'play' | 'review' | 'settings' | 'training' | TrainingModule

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [settingsFrom, setSettingsFrom] = useState<Screen>('home')
  const [settings, setSettings] = useState<Settings>(loadSettings)
  const [playing, setPlaying] = useState<GameRecord | null>(loadCurrent) // stays set after the game ends, for the result banner
  const [games, setGames] = useState<GameRecord[]>(loadGames)
  const [reviewing, setReviewing] = useState<GameRecord | null>(null)

  // One engine for the whole app, held in state rather than a ref so render never reads a ref.
  // Creating it is free (the worker starts on first use) and a disposed engine starts a fresh
  // worker when asked again, so React's dev double-mount is harmless.
  const [engine] = useState<Engine>(() => createEngine())
  useEffect(() => () => engine.dispose(), [engine])

  // Storage can refuse (full, or blocked in private browsing). The screen must keep working
  // from memory, so a failed save only raises a notice instead of throwing into the caller.
  const [saveFailed, setSaveFailed] = useState(false)
  const persist = useCallback((save: () => void) => {
    try {
      save()
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }, [])

  const start = (level: Level, color: Color | 'random') => {
    const next = { ...settings, lastLevel: level, lastColor: color }
    const game = newGame(color === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : color, level)
    setSettings(next)
    setPlaying(game)
    setScreen('play')
    persist(() => {
      saveSettings(next)
      saveCurrent(game)
    })
  }

  // Stable identity: PlayScreen re-asks the engine whenever this changes.
  const onChange = useCallback((g: GameRecord) => {
    setPlaying(g)
    persist(() => {
      if (g.result === null) return saveCurrent(g)
      saveGame(g)
      saveCurrent(null)
    })
    if (g.result !== null) setGames((list) => [g, ...list.filter((x) => x.id !== g.id)])
  }, [persist])

  const onUpdate = useCallback((g: GameRecord) => {
    persist(() => saveGame(g))
    setGames((list) => list.map((x) => (x.id === g.id ? g : x)))
    // A late reply for a game that is no longer open must not swap the screen back to it.
    setReviewing((open) => (open?.id === g.id ? g : open))
  }, [persist])

  const review = (g: GameRecord | null | undefined) => {
    if (!g) return
    setReviewing(g)
    setScreen('review')
  }
  const openSettings = () => {
    setSettingsFrom(screen)
    setScreen('settings')
  }
  const home = () => setScreen('home')

  const [training, setTraining] = useState<TrainingProgress>(loadProgress)
  // Each training screen owns one slice of the progress and hands back the whole new slice.
  const slice = <K extends TrainingModule>(key: K) => ({
    progress: training[key],
    onProgress: (value: TrainingProgress[K]) => {
      const next = { ...training, [key]: value }
      setTraining(next)
      persist(() => saveProgress(next))
    },
    onBack: () => setScreen('training'),
  })

  let body
  if (screen === 'training') {
    body = <TrainingScreen progress={training} onOpen={setScreen} onBack={home} />
  } else if (screen === 'puzzles') {
    body = <PuzzlesScreen {...slice('puzzles')} />
  } else if (screen === 'endgames') {
    body = <EndgamesScreen engine={engine} {...slice('endgames')} />
  } else if (screen === 'lessons') {
    body = <LessonsScreen {...slice('lessons')} />
  } else if (screen === 'openings') {
    body = <OpeningsScreen {...slice('openings')} />
  } else if (screen === 'new') {
    body = <NewGameScreen settings={settings} onStart={start} onBack={home} />
  } else if (screen === 'play' && playing) {
    body = (
      <PlayScreen
        key={playing.id}
        game={playing}
        engine={engine}
        onChange={onChange}
        onReview={() => review(playing)}
        onHome={home}
      />
    )
  } else if (screen === 'review' && reviewing) {
    body = (
      <ReviewScreen
        game={reviewing}
        engine={engine}
        apiKey={settings.apiKey}
        onUpdate={onUpdate}
        onHome={home}
        onSettings={openSettings}
      />
    )
  } else if (screen === 'settings') {
    body = (
      <SettingsScreen
        settings={settings}
        onSave={(s) => {
          setSettings(s)
          persist(() => saveSettings(s))
        }}
        onBack={() => setScreen(settingsFrom)}
      />
    )
  } else {
    body = (
      <HomeScreen
        current={playing?.result === null ? playing : null}
        games={games}
        onNew={() => setScreen('new')}
        onContinue={() => setScreen('play')}
        onOpen={(id) => review(games.find((g) => g.id === id))}
        onTraining={() => setScreen('training')}
        onSettings={openSettings}
      />
    )
  }

  return (
    <>
      {saveFailed && (
        <p className="notice" role="alert" data-testid="save-error">
          Permainan dan kemajuan latihan tidak bisa disimpan di perangkat ini. Kalau halaman ini ditutup, keduanya bisa hilang.
        </p>
      )}
      {body}
    </>
  )
}

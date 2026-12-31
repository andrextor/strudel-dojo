import { useEffect, useRef, useState } from 'preact/hooks'
import type { KeyState } from '../../components/music/instrument.tsx'
import { audioContext, type Engine, hushAll } from '../strudel/engine.ts'
import { formatNote } from '../theory/notes.ts'
import GameStage, { isHot, type Message, type RoundProps } from './GameStage.tsx'
import { type GameState, noteOf, resolve, startGame } from './game.ts'
import type { Scene, View } from './scene.ts'
import {
  BEATS_PER_BAR,
  buildChart,
  HIT_WINDOW,
  judgePress,
  LEAD_BEATS,
  type Song,
  type TimedNote,
} from './songs.ts'

interface Props extends RoundProps {
  engine: Engine
  song: Song
  guided: boolean
  onDone: (state: GameState, total: number) => void
}

const AHEAD = 0.15 // seconds of sound scheduled ahead of the clock
const REWIND = 1.5 // seconds given back after a pause
const FLASH_MS = 260
const OUTRO = 1.2

// A whole song on the beat. Guided: the notes fall on their keys. By ear: each phrase sounds
// first and comes back hidden, to be played from memory.
export default function SongRound({ engine, song, guided, onDone, ...round }: Props) {
  const [chart] = useState(() => buildChart(song, guided))
  const [game, setGame] = useState<GameState>(startGame)
  const [message, setMessage] = useState<Message | null>(null)
  const [flash, setFlash] = useState<ReadonlyMap<string, KeyState>>(new Map())
  const [paused, setPaused] = useState(false)

  const gameRef = useRef(game)
  const done = useRef(new Set<number>())
  const scene = useRef<Scene | null>(null)
  const start = useRef(audioContext().currentTime + 0.3)
  const pausedAt = useRef<number | null>(null)
  const next = useRef({ beat: 0, heard: 0, cue: 0, count: 0 })
  const finished = useRef(false)
  const flashTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const time = () => pausedAt.current ?? audioContext().currentTime - start.current
  const name = (midi: number) => formatNote(noteOf(midi), round.prefs.notation)

  const sound = (value: Record<string, unknown>, at: number, seconds: number) =>
    void engine.modules.webaudio.superdough(
      value,
      Math.max(audioContext().currentTime + 0.01, start.current + at),
      seconds,
    )

  const light = (states: [number, KeyState][]) => {
    clearTimeout(flashTimer.current)
    setFlash(new Map(states.map(([midi, state]) => [String(midi), state])))
    flashTimer.current = setTimeout(() => setFlash(new Map()), FLASH_MS)
  }

  function score(note: TimedNote, index: number, hit: boolean, perfect: boolean) {
    done.current.add(index)
    const before = gameRef.current
    const after = resolve(
      before,
      hit ? { hit, left: perfect ? 1 : 0.2 } : { hit: false, target: note.midi },
    )
    gameRef.current = after
    setGame(after)
    if (hit) scene.current?.hit(note.midi)
    else scene.current?.miss(note.midi)
    setMessage(
      hit
        ? {
            tone: 'good',
            title: perfect ? '¡Perfecto!' : '¡Bien!',
            detail: `+${after.score - before.score}`,
          }
        : { tone: 'bad', title: `Era ${name(note.midi)}` },
    )
  }

  function press(midi: number) {
    if (pausedAt.current !== null || finished.current) return
    sound({ note: midi, s: 'piano', clip: 1, release: 0.15 }, time(), 0.6)
    const judged = judgePress(chart.notes, done.current, time(), midi)
    const note = judged && chart.notes[judged.index]
    if (!judged || !note) return light([[midi, 'active']])
    score(note, judged.index, judged.hit, judged.perfect)
    light(
      judged.hit
        ? [[midi, 'correct']]
        : [
            [midi, 'wrong'],
            [note.midi, 'correct'],
          ],
    )
  }

  // Everything due before `now + AHEAD` goes to the audio clock, so a slow frame never shifts it.
  function schedule(now: number) {
    const due = now + AHEAD
    for (; next.current.beat * chart.beat < Math.min(due, chart.end); next.current.beat++) {
      const at = next.current.beat * chart.beat
      const inBar = next.current.beat % BEATS_PER_BAR
      if (next.current.beat < LEAD_BEATS) {
        sound({ s: 'hh', gain: 0.6 }, at, 0.1)
        continue
      }
      sound({ s: inBar % 2 === 0 ? 'bd' : 'sd', gain: inBar % 2 === 0 ? 0.5 : 0.22 }, at, 0.2)
      sound({ s: 'hh', gain: 0.16 }, at + chart.beat / 2, 0.1)
    }
    for (;;) {
      const note = chart.heard[next.current.heard]
      if (!note || note.at >= due) break
      sound({ note: note.midi, s: 'piano', clip: 1, release: 0.15 }, note.at, note.seconds)
      next.current.heard++
    }
  }

  function announce(now: number) {
    const count = LEAD_BEATS - Math.floor(now / chart.beat)
    if (now >= 0 && count > 0 && count !== next.current.count) {
      next.current.count = count
      setMessage({ tone: 'plain', title: String(count) })
    }
    const cue = chart.cues[next.current.cue]
    if (cue && now >= cue.at - (cue.kind === 'play' ? chart.beat / 2 : 0)) {
      next.current.cue++
      setMessage(
        cue.kind === 'listen'
          ? { tone: 'plain', title: 'Escucha…' }
          : { tone: 'plain', title: '¡Tu turno!' },
      )
    } else if (!cue && chart.cues.length === 0 && count <= 0 && next.current.count > 0) {
      next.current.count = 0
      setMessage(null)
    }
  }

  function frame(): View {
    const now = time()
    if (pausedAt.current === null && !finished.current) {
      schedule(now)
      announce(now)
      chart.notes.forEach((note, i) => {
        if (!done.current.has(i) && now - note.at > HIT_WINDOW) score(note, i, false, false)
      })
      if (now > chart.end + OUTRO) {
        finished.current = true
        onDone(gameRef.current, chart.notes.length)
      }
    }
    const lead = LEAD_BEATS * chart.beat
    return {
      notes: chart.notes.flatMap((note, i) => {
        const progress = 1 - (note.at - now) / lead
        return done.current.has(i) || progress < 0
          ? []
          : [{ midi: guided ? note.midi : null, progress }]
      }),
      scroll: (now / chart.beat) * 2,
      hot: isHot(gameRef.current.combo),
    }
  }

  function pause() {
    if (pausedAt.current !== null || finished.current) return
    pausedAt.current = time()
    setPaused(true)
  }

  function resume() {
    if (pausedAt.current === null) return
    start.current = audioContext().currentTime - Math.max(0, pausedAt.current - REWIND)
    pausedAt.current = null
    setPaused(false)
  }

  useEffect(() => {
    hushAll()
    return () => clearTimeout(flashTimer.current)
  }, [])

  const answered = game.hits + game.misses
  return (
    <GameStage
      {...round}
      octaves={1}
      game={game}
      subtitle={song.title}
      status={
        <p class="text-right">
          <span class="font-display text-lg font-bold tabular-nums">
            {answered}
            <span class="text-dojo-muted">/{chart.notes.length}</span>
          </span>
          <span class="block text-sm text-dojo-muted">notas</span>
        </p>
      }
      message={message}
      states={flash}
      pose={isHot(game.combo) ? 'ki' : message?.tone === 'bad' ? 'down' : 'guard'}
      scene={scene}
      frame={frame}
      paused={paused}
      onPause={pause}
      onResume={resume}
      onPress={press}
    />
  )
}

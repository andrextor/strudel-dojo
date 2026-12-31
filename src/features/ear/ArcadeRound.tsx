import { Heart, Repeat } from 'lucide-preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import type { KeyState } from '../../components/music/instrument.tsx'
import { buttonClass } from '../../components/ui/button.ts'
import { freshRng } from '../../lib/random.ts'
import { hushAll, playOnce } from '../strudel/engine.ts'
import { formatNote } from '../theory/notes.ts'
import GameStage, { isHot, type Message, type RoundProps } from './GameStage.tsx'
import {
  chromaOf,
  fallMs,
  type GameSettings,
  type GameState,
  isHit,
  levelOf,
  MAX_LIVES,
  newNoteAt,
  noteOf,
  pickTarget,
  RANGES,
  REFERENCE_MIDI,
  resolve,
  startGame,
} from './game.ts'
import type { Scene, View } from './scene.ts'

interface Falling {
  midi: number
  ms: number
  elapsed: number
}

interface Result {
  hit: boolean
  midi: number // where the note lands
  pressed: number | null
  message: Message
}

interface Props extends RoundProps {
  settings: GameSettings
  onAnswer: (hit: boolean) => void
  onDone: (state: GameState) => void
}

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
// `cut` silences the previous note: its tail would blur the one to recognize.
const play = (midi: number) => playOnce(`note("${midi}").s("piano").cut(1)`)

// Endless ear training: one note at a time, five lives, faster on every level.
export default function ArcadeRound({ settings, onAnswer, onDone, ...round }: Props) {
  const [game, setGame] = useState<GameState>(startGame)
  const [result, setResult] = useState<Result | null>(null)
  const [paused, setPaused] = useState(false)
  const [reference, setReference] = useState(false)
  const [canRepeat, setCanRepeat] = useState(false)

  // The loop runs across awaits and animation frames, so it reads the live values from refs.
  const gameRef = useRef(game)
  const falling = useRef<Falling | null>(null)
  const pausedRef = useRef(false)
  const run = useRef(0) // bumped by every step: an older one waking up from an await stops
  const previous = useRef<number | null>(null)
  const rng = useRef(freshRng())
  const scene = useRef<Scene | null>(null)
  const clock = useRef({ last: 0, scroll: 0 })

  const [low, high] = RANGES[settings.octaves]
  const name = (midi: number) => formatNote(noteOf(midi), round.prefs.notation)

  const setFalling = (note: Falling | null) => {
    falling.current = note
    setCanRepeat(note !== null)
  }

  async function nextNote(withReference: boolean) {
    const id = ++run.current
    const stale = () => run.current !== id || pausedRef.current
    setResult(null)
    if (withReference) {
      setReference(true)
      await play(REFERENCE_MIDI)
      await wait(1300)
      setReference(false)
      if (stale()) return
    }
    const level = levelOf(gameRef.current)
    const midi = pickTarget(settings, level, previous.current, rng.current)
    previous.current = midi
    await play(midi)
    if (!stale()) setFalling({ midi, ms: fallMs(level), elapsed: 0 })
  }

  async function settle(pressed: number | null) {
    const target = falling.current
    if (target === null || pausedRef.current) return
    const left = 1 - target.elapsed / target.ms
    const hit = pressed !== null && isHit(settings.octaves, target.midi, pressed)
    const before = gameRef.current
    const after = resolve(before, hit ? { hit, left } : { hit: false, target: target.midi })
    const level = levelOf(after)
    const added = newNoteAt(settings.notes, level)
    const leveledUp = level > levelOf(before)
    const midi = hit && pressed >= low && pressed <= high ? pressed : target.midi
    gameRef.current = after
    setGame(after)
    setFalling(null)
    if (hit) scene.current?.hit(midi)
    else scene.current?.miss(midi)
    const praise = left > 0.6 ? '¡Perfecto!' : left > 0.3 ? '¡Muy bien!' : '¡Por poco!'
    const correction =
      pressed === null
        ? `Era ${name(target.midi)}`
        : chromaOf(pressed) === chromaOf(target.midi)
          ? `Era ${name(target.midi)}, en otra octava`
          : `Era ${name(target.midi)}, no ${name(pressed)}`
    const points = `+${after.score - before.score}`
    const news = added === null ? 'más rápido' : `entra ${name(added)}`
    setResult({
      hit,
      midi,
      pressed,
      message: hit
        ? leveledUp
          ? { tone: 'good', title: `¡Nivel ${level}!`, detail: `${points} · ${news}` }
          : { tone: 'good', title: praise, detail: points }
        : { tone: 'bad', title: correction },
    })
    onAnswer(hit)

    const id = ++run.current
    const stale = () => run.current !== id || pausedRef.current
    if (hit) {
      void play(pressed)
      await wait(leveledUp ? 1900 : 850)
    } else {
      // The wrong note, then the right one: hearing both is what teaches the difference.
      if (pressed !== null) {
        void play(pressed)
        await wait(800)
        if (stale()) return
      }
      void play(target.midi)
      await wait(1600)
    }
    if (stale()) return
    if (after.lives === 0) onDone(after)
    else void nextNote(leveledUp)
  }

  // The fall is the clock: a note that reaches the keyboard has been missed.
  function frame(now: number): View {
    const dt = Math.min(100, now - clock.current.last)
    clock.current.last = now
    const note = falling.current
    if (!pausedRef.current) {
      clock.current.scroll += dt / 700
      if (note) {
        note.elapsed += dt
        if (note.elapsed >= note.ms) void settle(null)
      }
    }
    return {
      notes: note
        ? [{ midi: settings.guided ? note.midi : null, progress: note.elapsed / note.ms }]
        : [],
      scroll: clock.current.scroll,
      hot: isHot(gameRef.current.combo),
    }
  }

  function pause() {
    pausedRef.current = true
    setPaused(true)
  }

  function resume() {
    pausedRef.current = false
    setPaused(false)
    if (falling.current !== null) return
    if (gameRef.current.lives === 0) onDone(gameRef.current)
    else void nextNote(true)
  }

  const repeat = () => {
    if (falling.current && !pausedRef.current) void play(falling.current.midi)
  }

  useEffect(() => {
    void nextNote(true)
    return () => {
      run.current++
      hushAll()
    }
  }, [])

  const states = new Map<string, KeyState>()
  if (reference) states.set(String(REFERENCE_MIDI), 'active')
  if (result) {
    if (!result.hit && result.pressed !== null) states.set(String(result.pressed), 'wrong')
    states.set(String(result.midi), 'correct')
  }

  return (
    <GameStage
      {...round}
      octaves={settings.octaves}
      game={game}
      subtitle={`Nivel ${levelOf(game)}`}
      status={<Lives left={game.lives} />}
      message={
        result?.message ??
        (reference ? { tone: 'plain', title: `Este es ${name(REFERENCE_MIDI)}` } : null)
      }
      states={states}
      pose={result ? (result.hit ? 'cheer' : 'down') : isHot(game.combo) ? 'ki' : 'guard'}
      scene={scene}
      frame={frame}
      paused={paused}
      onPause={pause}
      onResume={resume}
      onPress={(midi) => void settle(midi)}
      onRepeat={repeat}
      actions={
        <button
          type="button"
          class={buttonClass('secondary')}
          disabled={!canRepeat || paused}
          onClick={repeat}
        >
          <Repeat size={18} aria-hidden="true" />
          Repetir la nota
        </button>
      }
    />
  )
}

function Lives({ left }: { left: number }) {
  return (
    <p class="flex gap-0.5 text-dojo-danger md:gap-1">
      <span class="sr-only">
        Vidas: {left} de {MAX_LIVES}
      </span>
      {Array.from({ length: MAX_LIVES }, (_, i) => (
        <Heart
          key={i}
          size={18}
          aria-hidden="true"
          fill={i < left ? 'currentColor' : 'none'}
          class={i < left ? '' : 'opacity-35'}
        />
      ))}
    </p>
  )
}

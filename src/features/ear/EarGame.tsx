import { Flame, Heart, LoaderCircle, Pause, Play, Repeat, Trophy } from 'lucide-preact'
import type { ComponentChildren } from 'preact'
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import type { KeyState } from '../../components/music/instrument.tsx'
import Keyboard, { keyColumn } from '../../components/music/Keyboard.tsx'
import { buttonClass } from '../../components/ui/button.ts'
import { freshRng } from '../../lib/random.ts'
import Apprentice from '../apprentice/Apprentice.tsx'
import type { Pose } from '../apprentice/mood.ts'
import type { BeltColor } from '../curriculum/belts.ts'
import { useMidi } from '../midi/use-midi.ts'
import { recordPractice } from '../progress/rules.ts'
import { localDate } from '../progress/streak.ts'
import type { Prefs, ProgressState } from '../progress/types.ts'
import { getEngine, hushAll, playOnce, preloadOnce, unlockAudio } from '../strudel/engine.ts'
import type { Notation } from '../theory/es.ts'
import { formatNote } from '../theory/notes.ts'
import {
  chromaOf,
  fallMs,
  type GameSettings,
  type GameState,
  HITS_PER_LEVEL,
  hardestNotes,
  isHit,
  levelOf,
  MAX_LIVES,
  multiplier,
  newNoteAt,
  noteOf,
  type Octaves,
  pickTarget,
  RANGES,
  REFERENCE_MIDI,
  recordKey,
  resolve,
  startGame,
} from './game.ts'

type Phase = 'setup' | 'loading' | 'playing' | 'over'

interface Orb {
  midi: number
  ms: number
}

interface Result {
  hit: boolean
  midi: number // where the note lands
  pressed: number | null
  points: number
  text: string
  levelUp: string | null
}

interface Props {
  prefs: Prefs
  best: Record<string, number>
  belt: BeltColor
  updateProgress: (change: (p: ProgressState) => ProgressState) => void
}

// Physical keys laid out like a piano octave, by position, so any keyboard language works.
const COMPUTER_KEYS = [
  'KeyA',
  'KeyW',
  'KeyS',
  'KeyE',
  'KeyD',
  'KeyF',
  'KeyT',
  'KeyG',
  'KeyY',
  'KeyH',
  'KeyU',
  'KeyJ',
  'KeyK',
]

const ORB_PX = 56
const STAGE_WIDTH: Record<Octaves, string> = { 1: 'max-w-md', 2: 'max-w-3xl', 3: 'max-w-5xl' }

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
// `cut` silences the previous note: its tail would blur the one to recognize.
const play = (midi: number) => playOnce(`note("${midi}").s("piano").cut(1)`)

export default function EarGame({ prefs, best, belt, updateProgress }: Props) {
  const [settings, setSettings] = useState<GameSettings>({
    octaves: 1,
    notes: 'naturals',
    guided: false,
  })
  const [phase, setPhase] = useState<Phase>('setup')
  const [error, setError] = useState<string | null>(null)
  const [game, setGame] = useState<GameState>(startGame)
  const [orb, setOrb] = useState<Orb | null>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [paused, setPaused] = useState(false)
  const [reference, setReference] = useState(false)
  const [newRecord, setNewRecord] = useState(false)

  // The game loop runs across awaits, so it reads the live values from refs.
  const gameRef = useRef(game)
  const orbRef = useRef<Orb | null>(null)
  const pausedRef = useRef(false)
  const run = useRef(0) // bumped by every step: an older one waking up from an await stops
  const previous = useRef<number | null>(null)
  const rng = useRef(freshRng())
  const animation = useRef<Animation | null>(null)
  const field = useRef<HTMLDivElement>(null)
  const orbEl = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)

  const [low, high] = RANGES[settings.octaves]
  const { notation } = prefs
  const name = (midi: number) => formatNote(noteOf(midi), notation)

  const showOrb = (next: Orb | null) => {
    orbRef.current = next
    setOrb(next)
  }

  async function nextNote(withReference: boolean) {
    const id = ++run.current
    const stale = () => run.current !== id || pausedRef.current
    setResult(null)
    if (withReference) {
      setReference(true)
      await play(REFERENCE_MIDI)
      await wait(1200)
      setReference(false)
      if (stale()) return
    }
    const level = levelOf(gameRef.current)
    const midi = pickTarget(settings, level, previous.current, rng.current)
    previous.current = midi
    await play(midi)
    if (stale()) return
    showOrb({ midi, ms: fallMs(level) })
  }

  async function settle(pressed: number | null) {
    const target = orbRef.current
    if (target === null || pausedRef.current) return
    const elapsed = Number(animation.current?.currentTime ?? 0)
    const left = 1 - elapsed / target.ms
    const hit = pressed !== null && isHit(settings.octaves, target.midi, pressed)
    const before = gameRef.current
    const after = resolve(before, hit ? { hit, left } : { hit: false, target: target.midi })
    const level = levelOf(after)
    const added = newNoteAt(settings.notes, level)
    const leveledUp = level > levelOf(before)
    gameRef.current = after
    setGame(after)
    showOrb(null)
    setResult({
      hit,
      midi: hit && pressed !== null && pressed >= low && pressed <= high ? pressed : target.midi,
      pressed,
      points: after.score - before.score,
      text: hit
        ? left > 0.6
          ? '¡Perfecto!'
          : left > 0.3
            ? '¡Muy bien!'
            : '¡Por poco!'
        : pressed === null
          ? `Se te fue: era ${name(target.midi)}.`
          : chromaOf(pressed) === chromaOf(target.midi)
            ? `Era ${name(target.midi)}, pero en otra octava.`
            : `Tocaste ${name(pressed)}. Era ${name(target.midi)}.`,
      levelUp: leveledUp
        ? `Nivel ${level}${added === null ? ': más rápido' : `: entra ${name(added)}`}`
        : null,
    })
    // Guided notes are read from the screen, so they say nothing about the ear.
    if (!settings.guided) {
      const now = new Date()
      updateProgress((p) => recordPractice(p, localDate(now), 'note-ear', hit, now))
    }

    const id = ++run.current
    const stale = () => run.current !== id || pausedRef.current
    if (hit) {
      void play(pressed)
      await wait(leveledUp ? 1800 : 800)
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
    if (after.lives === 0) finish()
    else void nextNote(leveledUp)
  }

  function finish() {
    run.current++
    const { score } = gameRef.current
    const key = recordKey(settings)
    const isRecord = score > (best[key] ?? 0)
    setNewRecord(isRecord)
    if (isRecord) {
      updateProgress((p) => ({
        ...p,
        earBest: { ...p.earBest, [key]: Math.max(score, p.earBest?.[key] ?? 0) },
      }))
    }
    setResult(null)
    setPhase('over')
  }

  async function start() {
    unlockAudio()
    const id = ++run.current
    setError(null)
    setPhase('loading')
    try {
      const engine = await getEngine()
      await engine.sounds
      if (!engine.modules.webaudio.getSound('piano')) throw new Error('piano not loaded')
      const all = Array.from({ length: high - low + 1 }, (_, i) => low + i)
      await preloadOnce(`note("[${all.join(',')}]").s("piano")`)
    } catch {
      if (run.current !== id) return
      setError('No se pudo cargar el piano. Revisa tu conexión y vuelve a intentarlo.')
      setPhase('setup')
      return
    }
    if (run.current !== id) return
    gameRef.current = startGame()
    setGame(gameRef.current)
    previous.current = null
    pausedRef.current = false
    setPaused(false)
    setPhase('playing')
    void nextNote(true)
  }

  function pause() {
    pausedRef.current = true
    setPaused(true)
    animation.current?.pause()
  }

  function resume() {
    pausedRef.current = false
    setPaused(false)
    if (orbRef.current !== null) animation.current?.play()
    else if (gameRef.current.lives === 0) finish()
    else void nextNote(true)
  }

  const repeat = () => {
    if (orbRef.current && !pausedRef.current) void play(orbRef.current.midi)
  }

  const live = useRef({ settle, pause, repeat })
  live.current = { settle, pause, repeat }

  // The fall is the clock: when the animation ends, the note has landed.
  useLayoutEffect(() => {
    if (orb === null || !orbEl.current || !field.current) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const fall = orbEl.current.animate(
      [
        { transform: `translateY(${-ORB_PX}px)` },
        { transform: `translateY(${field.current.clientHeight - ORB_PX}px)` },
      ],
      { duration: orb.ms, fill: 'forwards', easing: reduced ? 'steps(6)' : 'linear' },
    )
    fall.onfinish = () => void live.current.settle(null)
    animation.current = fall
    if (pausedRef.current) fall.pause()
    return () => {
      fall.cancel()
      animation.current = null
    }
  }, [orb])

  useEffect(() => {
    if (phase !== 'playing') return
    stage.current?.focus({ preventScroll: true })
    stage.current?.scrollIntoView({ block: 'nearest' })
    const onHide = () => {
      if (document.hidden) live.current.pause()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.code === 'KeyR') return live.current.repeat()
      const index = COMPUTER_KEYS.indexOf(e.code)
      if (settings.octaves === 1 && index >= 0) void live.current.settle(low + index)
    }
    document.addEventListener('visibilitychange', onHide)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      document.removeEventListener('keydown', onKey)
    }
  }, [phase])

  useEffect(
    () => () => {
      run.current++
      hushAll()
    },
    [],
  )

  const midiInput = useMidi(phase === 'playing' && prefs.midi, ([note]) => {
    if (note !== undefined) void settle(note)
  })

  if (phase === 'setup' || phase === 'loading') {
    return (
      <Setup
        settings={settings}
        onChange={setSettings}
        best={best[recordKey(settings)] ?? 0}
        loading={phase === 'loading'}
        error={error}
        onStart={() => void start()}
      />
    )
  }

  if (phase === 'over') {
    return (
      <GameOver
        game={game}
        best={best[recordKey(settings)] ?? 0}
        newRecord={newRecord}
        belt={belt}
        notation={notation}
        onAgain={() => void start()}
        onSetup={() => setPhase('setup')}
      />
    )
  }

  const states = new Map<string, KeyState>()
  if (reference) states.set(String(REFERENCE_MIDI), 'active')
  if (result) {
    if (!result.hit && result.pressed !== null) states.set(String(result.pressed), 'wrong')
    states.set(String(result.midi), 'correct')
  }
  const landing = result && keyColumn(low, high, result.midi)
  const guide = orb && settings.guided ? keyColumn(low, high, orb.midi) : null
  const pose: Pose = result ? (result.hit ? 'cheer' : 'down') : game.combo >= 5 ? 'ki' : 'guard'
  const times = multiplier(game.combo)

  return (
    <section
      ref={stage}
      tabIndex={-1}
      aria-label="Juego de oído"
      class={`mx-auto space-y-3 outline-none ${STAGE_WIDTH[settings.octaves]}`}
    >
      <div class="flex items-center justify-between gap-3">
        <div>
          <p class="font-display text-3xl font-extrabold tabular-nums">{game.score}</p>
          <p class="text-sm text-dojo-muted">Nivel {levelOf(game)}</p>
        </div>
        <p
          class={`flex items-center gap-1 font-display text-xl font-bold ${game.combo >= 5 ? 'text-dojo-torii' : 'text-dojo-muted'}`}
        >
          <Flame size={22} aria-hidden="true" />
          <span class="sr-only">Racha</span>
          {game.combo}
          {times > 1 && <span class="text-dojo-gold">×{times}</span>}
        </p>
        <p class="flex gap-1 text-dojo-danger">
          <span class="sr-only">
            Vidas: {game.lives} de {MAX_LIVES}
          </span>
          {Array.from({ length: MAX_LIVES }, (_, i) => (
            <Heart
              key={i}
              size={20}
              aria-hidden="true"
              fill={i < game.lives ? 'currentColor' : 'none'}
              class={i < game.lives ? '' : 'opacity-40'}
            />
          ))}
        </p>
      </div>

      <div class="touch-manipulation">
        <div
          ref={field}
          class={`relative h-64 overflow-hidden rounded-t-card border-b-4 bg-dojo-surface md:h-80 ${game.combo >= 5 ? 'border-dojo-torii shadow-glow-torii' : 'border-dojo-neon'}`}
        >
          <Lanes low={low} high={high} />
          <Apprentice belt={belt} pose={pose} class="absolute top-3 right-3 w-14 md:w-20" />

          {orb && (
            <div
              ref={orbEl}
              class="absolute inset-x-0 top-0 will-change-transform"
              style={{ height: `${ORB_PX}px`, transform: `translateY(${-ORB_PX}px)` }}
            >
              {guide ? (
                <div
                  class="absolute inset-y-0 rounded-control bg-dojo-neon shadow-glow-neon"
                  style={{ left: `${guide.left}%`, width: `${guide.width}%` }}
                />
              ) : (
                <>
                  <div class="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-transparent via-dojo-violet to-transparent" />
                  <div class="absolute inset-y-0 left-1/2 flex w-14 -translate-x-1/2 items-center justify-center rounded-full bg-dojo-violet font-display text-2xl font-extrabold text-dojo-ink">
                    ?
                  </div>
                </>
              )}
            </div>
          )}

          {landing && result && (
            <div
              key={game.hits + game.misses}
              class={`absolute inset-y-0 ${result.hit ? 'text-dojo-success' : 'text-dojo-danger'}`}
              style={{ left: `${landing.left}%`, width: `${landing.width}%` }}
              aria-hidden="true"
            >
              <div class="game-beam absolute inset-0 bg-linear-to-t from-current to-transparent" />
              {result.hit && (
                <div class="game-ring absolute bottom-0 left-1/2 -ml-10 size-20 rounded-full border-4 border-current" />
              )}
            </div>
          )}

          <div
            aria-live="polite"
            class="pointer-events-none absolute inset-x-0 top-1/3 px-4 text-center"
          >
            {result && (
              <>
                <p
                  class={`font-display text-2xl font-bold ${result.hit ? 'text-dojo-success' : 'text-dojo-danger'}`}
                >
                  {result.text}
                </p>
                {result.hit && <p class="text-xl font-bold text-dojo-gold">+{result.points}</p>}
                {result.levelUp && <p class="text-lg font-semibold">{result.levelUp}</p>}
              </>
            )}
            {reference && !paused && (
              <p class="text-lg font-semibold">
                Este es {name(REFERENCE_MIDI)}. Guárdalo en el oído.
              </p>
            )}
          </div>

          {paused && (
            <div class="absolute inset-0 flex items-center justify-center bg-dojo-ink/80">
              <button type="button" class={buttonClass('primary')} onClick={resume}>
                <Play size={18} aria-hidden="true" />
                Seguir jugando
              </button>
            </div>
          )}
        </div>
        <Keyboard
          mode="select-one"
          notation={notation}
          low={low}
          high={high}
          labels="name"
          states={states}
          onPick={(pick) => void settle(pick.midi)}
          label="Teclado: toca la nota que suena antes de que caiga"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          class={buttonClass('secondary')}
          disabled={!orb || paused}
          onClick={repeat}
        >
          <Repeat size={18} aria-hidden="true" />
          Repetir la nota
        </button>
        <button type="button" class={buttonClass('ghost')} disabled={paused} onClick={pause}>
          <Pause size={18} aria-hidden="true" />
          Pausar
        </button>
      </div>
      {settings.octaves === 1 && (
        <p class="hidden text-sm text-dojo-muted md:block">
          En el computador: A S D F G H J K son las teclas blancas, W E T Y U las negras y R repite
          la nota.
        </p>
      )}
      {(midiInput.status.state === 'denied' || midiInput.status.state === 'unsupported') && (
        <p class="text-sm text-dojo-warning">{midiInput.status.reason}</p>
      )}
    </section>
  )
}

function Lanes({ low, high }: { low: number; high: number }) {
  const octaves = (high - low) / 12
  const whites = octaves * 7 + 1
  return (
    <div class="absolute inset-0" aria-hidden="true">
      {Array.from({ length: whites - 1 }, (_, i) => (
        <span
          key={i}
          class={`absolute inset-y-0 w-px ${(i + 1) % 7 === 0 ? 'bg-dojo-border' : 'bg-dojo-hairline'}`}
          style={{ left: `${((i + 1) / whites) * 100}%` }}
        />
      ))}
    </div>
  )
}

interface SetupProps {
  settings: GameSettings
  onChange: (s: GameSettings) => void
  best: number
  loading: boolean
  error: string | null
  onStart: () => void
}

function Setup({ settings, onChange, best, loading, error, onStart }: SetupProps) {
  return (
    <section class="space-y-5 rounded-card bg-dojo-surface p-5 md:p-6">
      <div class="space-y-2">
        <h2 class="font-display text-2xl font-bold">Atrapa la nota</h2>
        <p class="text-dojo-muted">
          Suena una nota y empieza a caer. Reconócela y toca su tecla antes de que llegue al piano:
          mientras más rápido, más puntos. Cada {HITS_PER_LEVEL} aciertos subes de nivel.
        </p>
      </div>
      <Choices
        legend="Cómo cae"
        name="game-guided"
        value={settings.guided}
        options={[
          { value: false, label: 'De oído: no ves cuál es' },
          { value: true, label: 'Con guía: cae sobre su tecla' },
        ]}
        onChange={(guided) => onChange({ ...settings, guided })}
      />
      <Choices<Octaves>
        legend="Piano"
        name="game-octaves"
        value={settings.octaves}
        options={[
          { value: 1, label: '1 octava' },
          { value: 2, label: '2 octavas' },
          { value: 3, label: '3 octavas (pantalla grande)' },
        ]}
        onChange={(octaves) => onChange({ ...settings, octaves })}
      />
      <Choices<GameSettings['notes']>
        legend="Notas"
        name="game-notes"
        value={settings.notes}
        options={[
          { value: 'naturals', label: 'Naturales, de a poco' },
          { value: 'all', label: 'Con sostenidos' },
        ]}
        onChange={(notes) => onChange({ ...settings, notes })}
      />
      {error && (
        <p role="alert" class="text-dojo-danger">
          {error}
        </p>
      )}
      <div class="flex flex-wrap items-center gap-4">
        <button type="button" class={buttonClass('primary')} disabled={loading} onClick={onStart}>
          {loading ? (
            <LoaderCircle size={18} class="motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <Play size={18} aria-hidden="true" />
          )}
          {loading ? 'Afinando el piano…' : 'Jugar'}
        </button>
        {best > 0 && (
          <p class="flex items-center gap-2 font-semibold text-dojo-gold">
            <Trophy size={18} aria-hidden="true" />
            Tu récord: {best}
          </p>
        )}
      </div>
    </section>
  )
}

interface ChoicesProps<T> {
  legend: string
  name: string
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

function Choices<T>({ legend, name, value, options, onChange }: ChoicesProps<T>) {
  return (
    <fieldset class="space-y-2">
      <legend class="font-semibold">{legend}</legend>
      <div class="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={o.label}
            class={`flex min-h-11 cursor-pointer items-center rounded-full border-2 px-4 focus-within:outline-3 focus-within:outline-dojo-neon ${o.value === value ? 'border-dojo-neon text-dojo-neon' : 'border-dojo-hairline'}`}
          >
            <input
              type="radio"
              name={name}
              class="sr-only"
              checked={o.value === value}
              onChange={() => onChange(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

interface GameOverProps {
  game: GameState
  best: number
  newRecord: boolean
  belt: BeltColor
  notation: Notation
  onAgain: () => void
  onSetup: () => void
}

function GameOver({ game, best, newRecord, belt, notation, onAgain, onSetup }: GameOverProps) {
  const answered = game.hits + game.misses
  const hardest = hardestNotes(game).map((n) => formatNote(n, notation))
  const stats: [string, ComponentChildren][] = [
    ['Nivel', levelOf(game)],
    ['Aciertos', `${game.hits} de ${answered}`],
    ['Mejor racha', game.bestCombo],
    ['Récord', best],
  ]
  return (
    <section class="space-y-5 rounded-card bg-dojo-surface p-5 text-center md:p-6">
      <Apprentice belt={belt} pose={newRecord ? 'cheer' : 'bow'} class="mx-auto w-28" />
      <div role="status">
        <h2 class="font-display text-2xl font-bold">
          {newRecord ? '¡Nuevo récord!' : 'Fin de la partida'}
        </h2>
        <p class="font-display text-5xl font-extrabold text-dojo-gold tabular-nums">{game.score}</p>
      </div>
      <dl class="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt class="text-sm text-dojo-muted">{label}</dt>
            <dd class="text-xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {hardest.length > 0 && (
        <p class="text-dojo-muted">
          Las que más te costaron: <strong class="text-dojo-text">{hardest.join(', ')}</strong>.
        </p>
      )}
      <div class="flex flex-wrap justify-center gap-2">
        <button type="button" class={buttonClass('primary')} onClick={onAgain}>
          <Play size={18} aria-hidden="true" />
          Jugar otra vez
        </button>
        <button type="button" class={buttonClass('secondary')} onClick={onSetup}>
          Cambiar opciones
        </button>
      </div>
    </section>
  )
}

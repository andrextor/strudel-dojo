import { Ear, LoaderCircle, Music, Play, Star, Trophy } from 'lucide-preact'
import type { ComponentChildren } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import { buttonClass } from '../../components/ui/button.ts'
import Apprentice from '../apprentice/Apprentice.tsx'
import type { BeltColor } from '../curriculum/belts.ts'
import { recordPractice } from '../progress/rules.ts'
import { localDate } from '../progress/streak.ts'
import type { Prefs, ProgressState } from '../progress/types.ts'
import { type Engine, getEngine, preloadOnce, unlockAudio } from '../strudel/engine.ts'
import type { Notation } from '../theory/es.ts'
import { formatNote } from '../theory/notes.ts'
import ArcadeRound from './ArcadeRound.tsx'
import {
  type GameSettings,
  type GameState,
  HITS_PER_LEVEL,
  hardestNotes,
  levelOf,
  type Octaves,
  RANGES,
  recordKey,
} from './game.ts'
import SongRound from './SongRound.tsx'
import { createScene } from './scene.ts'
import { SONGS, type Song, songKey, starsFor } from './songs.ts'

type Mode = 'arcade' | 'song'
type Phase = 'setup' | 'loading' | 'playing' | 'over'

interface Finished {
  state: GameState
  total: number | null // notes in the song; null in the endless mode
  record: boolean
}

interface Props {
  prefs: Prefs
  best: Record<string, number>
  belt: BeltColor
  updateProgress: (change: (p: ProgressState) => ProgressState) => void
}

export default function EarGame({ prefs, best, belt, updateProgress }: Props) {
  const [mode, setMode] = useState<Mode>('arcade')
  const [settings, setSettings] = useState<GameSettings>({
    octaves: 1,
    notes: 'naturals',
    guided: false,
  })
  const [songId, setSongId] = useState(SONGS[0]?.id ?? '')
  const [phase, setPhase] = useState<Phase>('setup')
  const [error, setError] = useState<string | null>(null)
  const [finished, setFinished] = useState<Finished | null>(null)
  const [engine, setEngine] = useState<Engine | null>(null)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const song = SONGS.find((s) => s.id === songId)
  const key = mode === 'song' ? songKey(songId, settings.guided) : recordKey(settings)
  const record = best[key] ?? 0

  async function start() {
    unlockAudio()
    setError(null)
    setPhase('loading')
    try {
      const loaded = await getEngine()
      await loaded.sounds
      if (!loaded.modules.webaudio.getSound('piano')) throw new Error('piano not loaded')
      const [low, high] = RANGES[mode === 'song' ? 1 : settings.octaves]
      const keys = Array.from({ length: high - low + 1 }, (_, i) => low + i)
      await preloadOnce(`note("[${keys.join(',')}]").s("piano")`)
      if (mode === 'song') await preloadOnce('s("bd sd hh")')
      if (!mounted.current) return
      setEngine(loaded)
      setPhase('playing')
    } catch {
      if (!mounted.current) return
      setError('No se pudo cargar el piano. Revisa tu conexión y vuelve a intentarlo.')
      setPhase('setup')
    }
  }

  function finish(state: GameState, total: number | null) {
    const isRecord = state.score > record
    if (isRecord) {
      updateProgress((p) => ({
        ...p,
        earBest: { ...p.earBest, [key]: Math.max(state.score, p.earBest?.[key] ?? 0) },
      }))
    }
    setFinished({ state, total, record: isRecord })
    setPhase('over')
  }

  const round = { prefs, belt, onQuit: () => setPhase('setup') }

  if (phase === 'playing' && engine) {
    return mode === 'song' && song ? (
      <SongRound {...round} engine={engine} song={song} guided={settings.guided} onDone={finish} />
    ) : (
      <ArcadeRound
        {...round}
        settings={settings}
        onDone={(state) => finish(state, null)}
        onAnswer={(hit) => {
          // Guided notes are read from the screen, so they say nothing about the ear.
          if (settings.guided) return
          const now = new Date()
          updateProgress((p) => recordPractice(p, localDate(now), 'note-ear', hit, now))
        }}
      />
    )
  }

  if (phase === 'over' && finished) {
    return (
      <Results
        {...finished}
        best={record}
        belt={belt}
        notation={prefs.notation}
        onAgain={() => void start()}
        onSetup={() => setPhase('setup')}
      />
    )
  }

  return (
    <section class="night mx-auto max-w-4xl overflow-hidden rounded-card border border-dojo-border/40 bg-dojo-ink">
      <div class="relative">
        <Backdrop />
        <div class="absolute inset-x-0 bottom-5 px-4 text-center">
          <h2 class="game-text font-display text-3xl font-extrabold md:text-5xl">Atrapa la nota</h2>
          <p class="game-text mt-1 font-semibold">Escúchala, reconócela y tócala a tiempo.</p>
        </div>
      </div>

      <div class="space-y-6 p-5 md:p-8">
        <fieldset class="grid gap-3 sm:grid-cols-2">
          <legend class="sr-only">Modo de juego</legend>
          <ModeCard
            checked={mode === 'arcade'}
            onSelect={() => setMode('arcade')}
            icon={<Ear size={24} aria-hidden="true" />}
            title="Oído infinito"
            text={`Una nota a la vez y cinco vidas. Cada ${HITS_PER_LEVEL} aciertos subes de nivel.`}
          />
          <ModeCard
            checked={mode === 'song'}
            onSelect={() => setMode('song')}
            icon={<Music size={24} aria-hidden="true" />}
            title="Canciones"
            text="Toca una melodía completa al ritmo de la batería y gana hasta tres estrellas."
          />
        </fieldset>

        {mode === 'song' && (
          <fieldset class="grid gap-2 md:grid-cols-2">
            <legend class="mb-2 font-semibold">Canción</legend>
            {SONGS.map((s) => (
              <SongRow
                key={s.id}
                song={s}
                checked={s.id === songId}
                best={best[songKey(s.id, settings.guided)] ?? 0}
                onSelect={() => setSongId(s.id)}
              />
            ))}
          </fieldset>
        )}

        <div class="grid gap-6 md:grid-cols-3">
          <Choices
            legend="Cómo caen"
            name="game-guided"
            value={settings.guided}
            options={[
              { value: false, label: 'De oído' },
              { value: true, label: 'Con guía' },
            ]}
            onChange={(guided) => setSettings({ ...settings, guided })}
          />
          {mode === 'arcade' && (
            <>
              <Choices<Octaves>
                legend="Octavas"
                name="game-octaves"
                value={settings.octaves}
                options={[
                  { value: 1, label: '1' },
                  { value: 2, label: '2' },
                  { value: 3, label: '3' },
                ]}
                onChange={(octaves) => setSettings({ ...settings, octaves })}
              />
              <Choices<GameSettings['notes']>
                legend="Notas"
                name="game-notes"
                value={settings.notes}
                options={[
                  { value: 'naturals', label: 'Naturales' },
                  { value: 'all', label: 'Con ♯' },
                ]}
                onChange={(notes) => setSettings({ ...settings, notes })}
              />
            </>
          )}
          <p class="text-sm text-dojo-muted md:col-span-3">
            {settings.guided
              ? 'Cada nota cae sobre su tecla. Ideal para calentar.'
              : mode === 'song'
                ? 'Cada frase suena primero. Luego cae oculta y la repites de memoria.'
                : 'La nota cae oculta: solo tu oído sabe cuál es.'}
          </p>
        </div>

        {error && (
          <p role="alert" class="text-dojo-danger">
            {error}
          </p>
        )}
        <div class="flex flex-wrap items-center gap-4">
          <button
            type="button"
            class={buttonClass('primary', 'min-w-40')}
            disabled={phase === 'loading'}
            onClick={() => void start()}
          >
            {phase === 'loading' ? (
              <LoaderCircle size={18} class="motion-safe:animate-spin" aria-hidden="true" />
            ) : (
              <Play size={18} aria-hidden="true" />
            )}
            {phase === 'loading' ? 'Afinando el piano…' : 'Jugar'}
          </button>
          {record > 0 && (
            <p class="flex items-center gap-2 font-semibold text-dojo-gold">
              <Trophy size={18} aria-hidden="true" />
              Tu récord: {record}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

// The empty highway behind the title; still, so the menu costs nothing.
function Backdrop() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    if (!element) return
    const scene = createScene(element, ...RANGES[2])
    const observer = new ResizeObserver(() =>
      scene.render({ notes: [], scroll: 0.5, hot: false }, 0),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return <canvas ref={canvas} class="block h-52 w-full md:h-64" />
}

const CARD =
  'flex cursor-pointer items-center gap-4 rounded-control border-2 px-4 py-3 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-dojo-neon'
const cardClass = (checked: boolean) =>
  `${CARD} ${checked ? 'border-dojo-neon bg-dojo-raised' : 'border-dojo-raised bg-dojo-surface hover:border-dojo-border'}`

interface ModeCardProps {
  checked: boolean
  onSelect: () => void
  icon: ComponentChildren
  title: string
  text: string
}

function ModeCard({ checked, onSelect, icon, title, text }: ModeCardProps) {
  return (
    <label class={cardClass(checked)}>
      <input type="radio" name="game-mode" class="sr-only" checked={checked} onChange={onSelect} />
      <span class={checked ? 'text-dojo-neon' : 'text-dojo-muted'}>{icon}</span>
      <span>
        <span class="block text-lg font-bold">{title}</span>
        <span class="block text-sm text-dojo-muted">{text}</span>
      </span>
    </label>
  )
}

interface SongRowProps {
  song: Song
  checked: boolean
  best: number
  onSelect: () => void
}

function SongRow({ song, checked, best, onSelect }: SongRowProps) {
  return (
    <label class={cardClass(checked)}>
      <input type="radio" name="game-song" class="sr-only" checked={checked} onChange={onSelect} />
      <span class="min-w-0 flex-1">
        <span class="block font-semibold">{song.title}</span>
        <span class="block text-sm text-dojo-muted">
          {song.credit} · {song.bpm} bpm
        </span>
      </span>
      {best > 0 && (
        <span class="flex items-center gap-1.5 font-semibold text-dojo-gold tabular-nums">
          <Trophy size={16} aria-hidden="true" />
          <span class="sr-only">Récord: </span>
          {best}
        </span>
      )}
    </label>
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
    <fieldset>
      <legend class="mb-2 font-semibold">{legend}</legend>
      <div class="flex flex-wrap gap-2">
        {options.map((o) => (
          <label
            key={String(o.value)}
            class={`flex min-h-11 cursor-pointer items-center rounded-full border-2 px-4 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-dojo-neon ${o.value === value ? 'border-dojo-neon text-dojo-neon' : 'border-dojo-raised hover:border-dojo-border'}`}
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

interface ResultsProps extends Finished {
  best: number
  belt: BeltColor
  notation: Notation
  onAgain: () => void
  onSetup: () => void
}

function Results({ state, total, record, best, belt, notation, onAgain, onSetup }: ResultsProps) {
  const hardest = hardestNotes(state).map((n) => formatNote(n, notation))
  const stars = total === null ? null : starsFor(state, total)
  const title = record
    ? '¡Nuevo récord!'
    : stars === null
      ? 'Fin de la partida'
      : stars > 0
        ? '¡Canción completa!'
        : 'Otra vez y sale'
  const stats: [string, string | number][] = [
    ['Aciertos', `${state.hits} de ${total ?? state.hits + state.misses}`],
    ['Mejor racha', state.bestCombo],
    ...(total === null ? ([['Nivel', levelOf(state)]] satisfies [string, number][]) : []),
    ['Récord', best],
  ]
  return (
    <section class="night mx-auto max-w-2xl space-y-6 rounded-card border border-dojo-border/40 bg-dojo-ink p-6 text-center shadow-glow-torii md:p-10">
      <Apprentice
        belt={belt}
        pose={record || (stars ?? 0) > 1 ? 'cheer' : 'bow'}
        class="mx-auto w-28"
      />
      <div role="status" class="space-y-2">
        <h2 class="font-display text-2xl font-bold">{title}</h2>
        {stars !== null && (
          <p class="flex justify-center gap-2 text-dojo-gold">
            <span class="sr-only">{stars} de 3 estrellas</span>
            {[1, 2, 3].map((n) => (
              <Star
                key={n}
                size={40}
                aria-hidden="true"
                fill={n <= stars ? 'currentColor' : 'none'}
                class={n <= stars ? 'game-pop' : 'opacity-35'}
                style={{ animationDelay: `${n * 180}ms` }}
              />
            ))}
          </p>
        )}
        <p class="font-display text-6xl font-extrabold text-dojo-gold tabular-nums">
          {state.score}
        </p>
      </div>
      <dl
        class={`grid grid-cols-2 gap-4 ${stats.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}
      >
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt class="text-sm text-dojo-muted">{label}</dt>
            <dd class="text-xl font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {hardest.length > 0 && (
        <p class="text-dojo-muted">
          Para repasar: <strong class="text-dojo-text">{hardest.join(', ')}</strong>
        </p>
      )}
      <div class="flex flex-wrap justify-center gap-2">
        <button type="button" class={buttonClass('primary')} onClick={onAgain}>
          <Play size={18} aria-hidden="true" />
          Jugar otra vez
        </button>
        <button type="button" class={buttonClass('secondary')} onClick={onSetup}>
          Volver al menú
        </button>
      </div>
    </section>
  )
}

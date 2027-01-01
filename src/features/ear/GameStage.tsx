import { Flame, Pause, Play } from 'lucide-preact'
import type { ComponentChildren, RefObject } from 'preact'
import { useEffect, useRef, useState } from 'preact/hooks'
import type { States } from '../../components/music/instrument.tsx'
import Keyboard from '../../components/music/Keyboard.tsx'
import { buttonClass } from '../../components/ui/button.ts'
import Apprentice from '../apprentice/Apprentice.tsx'
import type { Pose } from '../apprentice/mood.ts'
import type { BeltColor } from '../curriculum/belts.ts'
import { useMidi } from '../midi/use-midi.ts'
import type { Prefs } from '../progress/types.ts'
import { type GameState, multiplier, type Octaves, RANGES } from './game.ts'
import { createScene, type Scene, type View } from './scene.ts'

export interface RoundProps {
  prefs: Prefs
  belt: BeltColor
  onQuit: () => void
}

export interface Message {
  tone: 'good' | 'bad' | 'plain'
  title: string
  detail?: string | undefined
}

interface Props extends RoundProps {
  octaves: Octaves
  game: GameState
  subtitle: string
  status: ComponentChildren // right side of the scoreboard: lives or song progress
  message: Message | null
  states: States
  pose: Pose
  scene: RefObject<Scene | null>
  frame: (now: number) => View // called on every animation frame
  paused: boolean
  onPause: () => void
  onResume: () => void
  onPress: (midi: number) => void
  onRepeat?: () => void
  actions?: ComponentChildren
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

// Capped by the screen height too, so the highway and the whole keyboard are always in view.
const MAX_WIDTH: Record<Octaves, string> = {
  1: 'min(36rem, 56svh)',
  2: 'min(56rem, 105svh)',
  3: '72rem',
}
const TONE = { good: 'text-dojo-success', bad: 'text-dojo-danger', plain: 'text-dojo-text' }
// Only where there is likely a real keyboard: on a touch screen the letters are noise.
const hasKeyboard = () => matchMedia('(hover: hover) and (pointer: fine)').matches
const HOT_COMBO = 5
export const isHot = (combo: number) => combo >= HOT_COMBO

// What both modes share: scoreboard, highway, keyboard, every kind of input and the pause.
export default function GameStage(props: Props) {
  const { octaves, game, paused, prefs, message, scene } = props
  const [low, high] = RANGES[octaves]
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef(props)
  live.current = props
  const [keyboard] = useState(hasKeyboard)
  const [shortcuts] = useState(() =>
    octaves === 1 && keyboard
      ? new Map(COMPUTER_KEYS.map((code, i) => [String(low + i), code.replace('Key', '')]))
      : undefined,
  )
  const times = multiplier(game.combo)
  const hot = isHot(game.combo)

  useEffect(() => {
    if (!canvas.current) return
    const drawn = createScene(canvas.current, low, high)
    scene.current = drawn
    let request = 0
    const loop = (now: number) => {
      drawn.render(live.current.frame(now), now)
      request = requestAnimationFrame(loop)
    }
    request = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(request)
  }, [])

  useEffect(() => {
    root.current?.focus({ preventScroll: true })
    root.current?.scrollIntoView({ block: 'center' })
    const onHide = () => {
      if (document.hidden) live.current.onPause()
    }
    const onKey = (e: KeyboardEvent) => {
      const space = e.code === 'Space'
      // In the pause menu, space still activates the button reached with Tab.
      if (space && e.target instanceof Element && e.target.closest('[data-pause-menu]')) return
      // Otherwise it must neither scroll the page nor press the last button or key clicked.
      if (space) {
        e.preventDefault()
        e.stopPropagation()
      }
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const { onPause, onResume, onRepeat, onPress } = live.current
      if (space || e.code === 'KeyP') return live.current.paused ? onResume() : onPause()
      if (e.code === 'KeyR') return onRepeat?.()
      const index = COMPUTER_KEYS.indexOf(e.code)
      if (octaves === 1 && index >= 0) onPress(low + index)
    }
    document.addEventListener('visibilitychange', onHide)
    // Capture: runs before the piano keys, which also answer to space when focused.
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [])

  const midi = useMidi(prefs.midi, (notes) => {
    for (const note of notes) props.onPress(note)
  })

  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-label="Juego de oído"
      class={`night mx-auto overflow-hidden rounded-card border border-dojo-border/40 bg-dojo-ink outline-none ${hot ? 'shadow-glow-torii' : 'shadow-glow-neon'}`}
      style={{ maxWidth: MAX_WIDTH[octaves] }}
    >
      <div class="grid grid-cols-3 items-center gap-2 px-4 py-3 md:px-6">
        <div>
          <p class="font-display text-2xl leading-tight font-extrabold tabular-nums md:text-3xl">
            <span class="sr-only">Puntos: </span>
            {game.score}
          </p>
          <p class="truncate text-sm text-dojo-muted">{props.subtitle}</p>
        </div>
        <p
          class={`flex items-center justify-center gap-1.5 font-display text-xl font-bold tabular-nums ${hot ? 'text-dojo-torii' : 'text-dojo-muted'}`}
        >
          <Flame size={20} aria-hidden="true" fill={hot ? 'currentColor' : 'none'} />
          <span class="sr-only">Racha: </span>
          {game.combo}
          {times > 1 && (
            <span class="rounded-full bg-dojo-gold px-2 text-sm leading-6 text-dojo-ink">
              ×{times}
            </span>
          )}
        </p>
        <div class="flex justify-end">{props.status}</div>
      </div>

      <div class="touch-manipulation">
        <div class="relative">
          <canvas ref={canvas} class="block h-[clamp(13rem,38svh,24rem)] w-full" />
          <Apprentice
            belt={props.belt}
            pose={props.pose}
            class="absolute top-2 right-3 w-12 md:top-4 md:right-6 md:w-20"
          />
          <div
            aria-live="polite"
            class="pointer-events-none absolute inset-x-0 top-[40%] px-4 text-center"
          >
            {message && (
              <p
                key={`${game.hits}-${game.misses}-${message.title}`}
                class={`game-pop inline-flex flex-wrap items-baseline justify-center gap-x-3 rounded-full bg-dojo-ink/85 px-5 py-2 font-display text-xl font-extrabold md:text-2xl ${TONE[message.tone]}`}
              >
                {message.title}
                {message.detail && (
                  <span class="font-sans text-lg font-bold text-dojo-gold">{message.detail}</span>
                )}
              </p>
            )}
          </div>
          {paused && (
            <div
              data-pause-menu
              class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-dojo-ink/85"
            >
              <p class="font-display text-2xl font-bold">En pausa</p>
              <button type="button" class={buttonClass('primary')} onClick={props.onResume}>
                <Play size={18} aria-hidden="true" />
                Seguir jugando
              </button>
              <button type="button" class={buttonClass('ghost')} onClick={props.onQuit}>
                Salir de la partida
              </button>
            </div>
          )}
        </div>
        <Keyboard
          mode="select-one"
          notation={prefs.notation}
          low={low}
          high={high}
          labels="name"
          states={props.states}
          shortcuts={shortcuts}
          onPick={(pick) => props.onPress(pick.midi)}
          label="Teclado del juego"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2 px-4 py-3 md:px-6">
        {props.actions}
        <button
          type="button"
          class={buttonClass('ghost')}
          disabled={paused}
          onClick={props.onPause}
        >
          <Pause size={18} aria-hidden="true" />
          Pausar
        </button>
        {keyboard && (
          <p class="ml-auto text-sm text-dojo-muted">
            {shortcuts && 'Toca con las letras · '}Espacio: pausa
          </p>
        )}
      </div>
      {(midi.status.state === 'denied' || midi.status.state === 'unsupported') && (
        <p class="px-4 pb-3 text-sm text-dojo-warning md:px-6">{midi.status.reason}</p>
      )}
    </section>
  )
}

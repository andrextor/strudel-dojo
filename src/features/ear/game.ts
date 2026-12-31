// Rules of the ear game: a hidden note sounds and falls, and its key must be pressed before it
// lands. Pure: the clock, the audio and the randomness come from outside.
import { Note, Scale } from 'tonal'
import type { Rng } from '../../lib/random.ts'
import { spellingsFor } from '../theory/instruments.ts'

export type Octaves = 1 | 2 | 3

export interface GameSettings {
  octaves: Octaves
  notes: 'naturals' | 'all'
  guided: boolean // the note falls over its key, so it is seen as well as heard
}

export interface GameState {
  score: number
  combo: number
  bestCombo: number
  lives: number
  hits: number
  misses: number
  missed: Record<number, number> // chroma → times missed
}

export const MAX_LIVES = 5
export const HITS_PER_LEVEL = 8
export const REFERENCE_MIDI = 60
const SLOWEST_MS = 6500
const FASTEST_MS = 2500

export const RANGES: Record<Octaves, [low: number, high: number]> = {
  1: [60, 72],
  2: [48, 72],
  3: [48, 84],
}

export const chromaOf = (midi: number): number => ((midi % 12) + 12) % 12

// Do, Mi and Sol first: they are the easiest to hear against Do. The rest join one per level.
const NATURALS = [1, 3, 5, 2, 4, 6, 7].map(
  (degree) => Note.chroma(Scale.get('C major').notes[degree - 1] ?? 'C') ?? 0,
)
const SHARPS = Array.from({ length: 12 }, (_, i) => i).filter((c) => !NATURALS.includes(c))

export const startGame = (): GameState => ({
  score: 0,
  combo: 0,
  bestCombo: 0,
  lives: MAX_LIVES,
  hits: 0,
  misses: 0,
  missed: {},
})

export const levelOf = (state: GameState): number => 1 + Math.floor(state.hits / HITS_PER_LEVEL)

export const multiplier = (combo: number): number => 1 + Math.min(3, Math.floor(combo / 5))

export const fallMs = (level: number): number =>
  Math.max(FASTEST_MS, Math.round(SLOWEST_MS * 0.92 ** (level - 1)))

export function poolFor(notes: GameSettings['notes'], level: number): number[] {
  return notes === 'all'
    ? [...NATURALS, ...SHARPS].slice(0, NATURALS.length + level)
    : NATURALS.slice(0, 2 + level)
}

export function newNoteAt(notes: GameSettings['notes'], level: number): number | null {
  const pool = poolFor(notes, level)
  return pool.length > poolFor(notes, level - 1).length ? (pool.at(-1) ?? null) : null
}

export function pickTarget(
  settings: GameSettings,
  level: number,
  previous: number | null,
  rng: Rng,
): number {
  const [low, high] = RANGES[settings.octaves]
  const pool = poolFor(settings.notes, level)
  const keys = Array.from({ length: high - low + 1 }, (_, i) => low + i)
  return rng.pick(keys.filter((midi) => midi !== previous && pool.includes(chromaOf(midi))))
}

// With one octave on screen any Do is Do (also on a MIDI keyboard); with more, the octave counts.
export const isHit = (octaves: Octaves, target: number, pressed: number): boolean =>
  octaves === 1 ? chromaOf(target) === chromaOf(pressed) : target === pressed

export type Outcome = { hit: true; left: number } | { hit: false; target: number }

// `left` is the part of the fall still to go: answering sooner is worth up to double.
export const pointsFor = (combo: number, left: number): number =>
  (50 + Math.round(50 * Math.min(1, Math.max(0, left)))) * multiplier(combo)

export function resolve(state: GameState, outcome: Outcome): GameState {
  if (!outcome.hit) {
    const chroma = chromaOf(outcome.target)
    return {
      ...state,
      combo: 0,
      lives: Math.max(0, state.lives - 1),
      misses: state.misses + 1,
      missed: { ...state.missed, [chroma]: (state.missed[chroma] ?? 0) + 1 },
    }
  }
  const combo = state.combo + 1
  const next = {
    ...state,
    score: state.score + pointsFor(combo, outcome.left),
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    hits: state.hits + 1,
  }
  const leveledUp = levelOf(next) > levelOf(state)
  return leveledUp ? { ...next, lives: Math.min(MAX_LIVES, next.lives + 1) } : next
}

export const noteOf = (midi: number): string => spellingsFor(midi)[0] ?? ''

export const hardestNotes = (state: GameState, count = 3): string[] =>
  Object.entries(state.missed)
    .sort(([, a], [, b]) => b - a)
    .slice(0, count)
    .map(([chroma]) => noteOf(Number(chroma)))

// One record per board: a guided or a one-octave score is not comparable with the others.
export const recordKey = (s: GameSettings): string =>
  `${s.octaves}:${s.notes}:${s.guided ? 'guided' : 'ear'}`

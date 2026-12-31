// Song mode: public-domain melodies, their note charts and the timing judge. Pure.
import { Note } from 'tonal'
import { type GameState, isHit, type Octaves } from './game.ts'

export interface Song {
  id: string
  title: string
  credit: string
  bpm: number
  phrases: string[] // "E4:1.5" is E4 for a beat and a half; without a number it lasts one beat
}

// Arranged inside C4–C5, so every song fits the one-octave board.
export const SONGS: Song[] = [
  {
    id: 'twinkle',
    title: 'Estrellita, ¿dónde estás?',
    credit: 'Tradicional francesa',
    bpm: 88,
    phrases: [
      'C4 C4 G4 G4 A4 A4 G4:2',
      'F4 F4 E4 E4 D4 D4 C4:2',
      'G4 G4 F4 F4 E4 E4 D4:2',
      'G4 G4 F4 F4 E4 E4 D4:2',
      'C4 C4 G4 G4 A4 A4 G4:2',
      'F4 F4 E4 E4 D4 D4 C4:2',
    ],
  },
  {
    id: 'ode',
    title: 'Himno a la alegría',
    credit: 'Ludwig van Beethoven',
    bpm: 96,
    phrases: [
      'E4 E4 F4 G4 G4 F4 E4 D4',
      'C4 C4 D4 E4 E4:1.5 D4:0.5 D4:2',
      'E4 E4 F4 G4 G4 F4 E4 D4',
      'C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2',
      'D4 D4 E4 C4 D4 E4:0.5 F4:0.5 E4 C4',
      'D4 E4:0.5 F4:0.5 E4 D4 C4 D4 G4:2',
      'E4 E4 F4 G4 G4 F4 E4 D4',
      'C4 C4 D4 E4 D4:1.5 C4:0.5 C4:2',
    ],
  },
  {
    id: 'bridge',
    title: 'El puente de Londres',
    credit: 'Tradicional inglesa',
    bpm: 100,
    phrases: [
      'G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2',
      'D4 E4 F4:2 E4 F4 G4:2',
      'G4:1.5 A4:0.5 G4 F4 E4 F4 G4:2',
      'D4:2 G4:2 E4 C4:3',
    ],
  },
  {
    id: 'jacques',
    title: 'Martinillo',
    credit: 'Tradicional francesa',
    bpm: 104,
    phrases: [
      'C4 D4 E4 C4 C4 D4 E4 C4',
      'E4 F4 G4:2 E4 F4 G4:2',
      'G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 E4 C4',
      'C4 G4 C4:2 C4 G4 C4:2',
    ],
  },
  {
    id: 'jingle',
    title: 'Jingle Bells',
    credit: 'James Lord Pierpont',
    bpm: 112,
    phrases: [
      'E4 E4 E4:2 E4 E4 E4:2',
      'E4 G4 C4:1.5 D4:0.5 E4:4',
      'F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5',
      'E4 D4 D4 E4 D4:2 G4:2',
      'E4 E4 E4:2 E4 E4 E4:2',
      'E4 G4 C4:1.5 D4:0.5 E4:4',
      'F4 F4 F4:1.5 F4:0.5 F4 E4 E4 E4:0.5 E4:0.5',
      'G4 G4 F4 D4 C4:4',
    ],
  },
]

export interface TimedNote {
  midi: number
  at: number // seconds from the start of the song
  seconds: number
}

export interface Chart {
  notes: TimedNote[] // the ones to play
  heard: TimedNote[] // by ear: each phrase sounds before it is played back
  cues: { at: number; kind: 'listen' | 'play' }[]
  beat: number // seconds
  end: number
}

export const BEATS_PER_BAR = 4
export const LEAD_BEATS = 4 // how long a note is on screen; also the count-in

export function parsePhrase(phrase: string): { midi: number; beats: number }[] {
  return phrase.split(' ').map((token) => {
    const [name = '', beats = '1'] = token.split(':')
    const midi = Note.midi(name)
    if (midi === null || midi === undefined || !(Number(beats) > 0)) {
      throw new Error(`Bad song token: ${token}`)
    }
    return { midi, beats: Number(beats) }
  })
}

export function buildChart(song: Song, guided: boolean): Chart {
  const beat = 60 / song.bpm
  const chart: Chart = { notes: [], heard: [], cues: [], beat, end: 0 }
  let cursor = LEAD_BEATS
  const lay = (phrase: string, into: TimedNote[]) => {
    for (const { midi, beats } of parsePhrase(phrase)) {
      into.push({ midi, at: cursor * beat, seconds: beats * beat })
      cursor += beats
    }
  }
  for (const phrase of song.phrases) {
    if (!guided) {
      chart.cues.push({ at: cursor * beat, kind: 'listen' })
      lay(phrase, chart.heard)
      chart.cues.push({ at: cursor * beat, kind: 'play' })
    }
    lay(phrase, chart.notes)
  }
  chart.end = cursor * beat
  return chart
}

export const HIT_WINDOW = 0.28 // seconds, each side
export const PERFECT_WINDOW = 0.1

export interface Judged {
  index: number
  hit: boolean
  perfect: boolean
}

// The note a key press answers: a matching one inside the window first, so quick notes are not
// mistaken for their neighbors; otherwise the closest, as a wrong key. Null when none is near.
export function judgePress(
  notes: readonly TimedNote[],
  done: ReadonlySet<number>,
  time: number,
  pressed: number,
  octaves: Octaves = 1,
): Judged | null {
  let best: (Judged & { off: number }) | null = null
  notes.forEach((note, index) => {
    const off = Math.abs(note.at - time)
    if (done.has(index) || off > HIT_WINDOW) return
    const hit = isHit(octaves, note.midi, pressed)
    if (best === null || (hit && !best.hit) || (hit === best.hit && off < best.off)) {
      best = { index, hit, perfect: hit && off <= PERFECT_WINDOW, off }
    }
  })
  return best
}

// Integer math like the tests: 95 %, 80 % and 50 % of the notes.
export function starsFor(state: GameState, total: number): 0 | 1 | 2 | 3 {
  const percent = state.hits * 100
  if (total === 0 || percent < 50 * total) return 0
  return percent >= 95 * total ? 3 : percent >= 80 * total ? 2 : 1
}

export const songKey = (id: string, guided: boolean): string =>
  `song:${id}:${guided ? 'guided' : 'ear'}`

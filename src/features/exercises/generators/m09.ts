// M09 · Escalas avanzadas: minor variants, pentatonics and blues, symmetric scales, chord-scale.
import { Note } from 'tonal'
import { diatonicChords } from '../../theory/chords.ts'
import { SCALE_TYPE_ES } from '../../theory/es.ts'
import { formatNote, noteTag } from '../../theory/notes.ts'
import type { Generator } from '../types.ts'
import { choiceQuestion, keyName, MINOR_TONICS, prettySymbol } from './_shared.ts'
import { erase, type Registered } from './erase.ts'
import { scaleSpellingFor } from './scale-spelling.ts'

// Tonic pools keep tonal's strict spelling free of double accidentals and B♯/E♯/C♭/F♭.
export const minorVariant = scaleSpellingFor('minor-variant', 'minor-variants', {
  scales: ['harmonic minor', 'melodic minor'],
  tonics: ['C', 'G', 'D', 'A', 'E', 'B', 'F', 'Bb'],
})

export const pentatonicSpelling = scaleSpellingFor('pentatonic-spelling', 'pentatonic-blues', {
  scales: ['major pentatonic', 'minor pentatonic', 'blues'],
  tonics: ['C', 'G', 'D', 'A', 'E', 'B'],
})

export const symmetricScale = scaleSpellingFor('symmetric-scale', 'symmetric-scales', {
  scales: ['diminished', 'half-whole diminished'],
  tonics: ['C', 'G', 'D', 'A', 'E'],
})

const MODES = [
  'ionian',
  'dorian',
  'phrygian',
  'lydian',
  'mixolydian',
  'aeolian',
  'locrian',
] as const

const scaleLabel = (root: string, type: string) => `${noteTag(root)} ${SCALE_TYPE_ES[type] ?? type}`

interface ChordScaleParams {
  tonics: string[]
  extended: boolean
}

// Non-diatonic chords, each with the one scale that holds all its notes and colour notes.
const SPECIALS = [
  { id: 'v7-minor', scale: 'phrygian dominant' },
  { id: '7alt', scale: 'altered' },
  { id: '7#11', scale: 'lydian dominant' },
  { id: 'mmaj7', scale: 'melodic minor' },
] as const
const DOMINANT_SCALES = ['mixolydian', 'altered', 'lydian dominant', 'phrygian dominant']

export const chordScale: Generator<ChordScaleParams> = {
  id: 'chord-scale',
  skill: 'chord-scale',
  parseParams(raw) {
    const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
    const tonics = r.tonics ?? ['C', 'G', 'D', 'A', 'F', 'Bb', 'Eb']
    if (!Array.isArray(tonics) || tonics.length === 0) return null
    if (!tonics.every((t) => typeof t === 'string' && diatonicChords(t) !== null)) return null
    return { tonics: tonics as string[], extended: r.extended === true }
  },
  generate(params, rng) {
    const tonic = rng.pick(params.tonics)
    const base = { generator: 'chord-scale', skill: 'chord-scale' }

    if (!params.extended || rng.next() < 0.5) {
      const chords = diatonicChords(tonic, { sevenths: true }) ?? []
      const degree = rng.int(0, chords.length - 1)
      const chord = chords[degree]
      const mode = MODES[degree] ?? 'ionian'
      if (!chord) throw new Error('missing diatonic chord')
      const root = chord.notes[0] ?? tonic
      const symbol = prettySymbol(chord.symbol)
      return choiceQuestion(
        rng,
        {
          ...base,
          key: `chord-scale:${tonic}:${degree}`,
          prompt: `En ${keyName(tonic)} suena ${symbol} (${chord.roman}). Con las notas de la tonalidad, ¿qué escala va sobre ese acorde?`,
          explanation: `${noteTag(root)} es la nota ${degree + 1} de ${keyName(tonic)}, así que ${symbol} es el acorde número ${degree + 1}. El modo número ${degree + 1} es el ${SCALE_TYPE_ES[mode] ?? mode}: las notas de ${keyName(tonic)} empezando en ${noteTag(root)} forman ${scaleLabel(root, mode)}.`,
        },
        scaleLabel(root, mode),
        rng.shuffle(MODES.filter((m) => m !== mode)).map((m) => scaleLabel(root, m)),
      )
    }

    const special = rng.pick([...SPECIALS])
    const american = (n: string) => formatNote(n, 'american') // chord symbols stay in letters
    let root = tonic
    let prompt: string
    let why: string
    let distractors: string[]
    switch (special.id) {
      case 'v7-minor': {
        const minor = rng.pick([...MINOR_TONICS].slice(0, 7))
        root = Note.pitchClass(Note.transpose(minor, '5P'))
        prompt = `En ${keyName(minor, 'minor')} suena ${american(root)}7, el V7 que resuelve a ${american(minor)}m. Con las notas de ${noteTag(minor)} menor armónica, ¿qué escala va sobre ${american(root)}7?`
        why = `${american(root)}7 lleva la nota 7 subida de ${keyName(minor, 'minor')}, que la menor natural no tiene. ${noteTag(minor)} menor armónica sí la tiene, y empezada en su nota 5 (${noteTag(root)}) es el frigio dominante, con la 9 y la 13 bajadas.`
        distractors = ['mixolydian', 'lydian dominant', 'ionian']
        break
      }
      case '7alt':
        prompt = `Suena ${american(root)}7alt («siete alterado»): un acorde de dominante con ♭9, ♯9, ♯11 y ♭13. ¿Qué escala va sobre ese acorde?`
        why =
          '«alt» pide las cuatro notas de color movidas (9 bajada y subida, 11 subida y 13 bajada), y la alterada es la única escala que las tiene todas.'
        distractors = DOMINANT_SCALES.filter((s) => s !== 'altered')
        break
      case '7#11':
        prompt = `Suena ${american(root)}7(♯11): un acorde de dominante con la 9 y la 13 normales y la 11 subida. ¿Qué escala va sobre ese acorde?`
        why =
          'el nombre pide la 11 subida con la 9 y la 13 normales: es la escala mayor con la 4 subida y la 7 bajada.'
        distractors = DOMINANT_SCALES.filter((s) => s !== 'lydian dominant')
        break
      case 'mmaj7':
        prompt = `Suena ${american(root)}m(maj7): un acorde menor con séptima mayor. ¿Qué escala va sobre ese acorde?`
        why =
          'es la escala mayor con solo la 3 bajada, así que tiene la tercera menor y la séptima mayor del acorde.'
        distractors = ['dorian', 'aeolian', 'phrygian']
        break
    }
    const correct = scaleLabel(root, special.scale)
    return choiceQuestion(
      rng,
      {
        ...base,
        key: `chord-scale:${special.id}:${root}`,
        prompt,
        explanation: `${correct}: ${why}`,
      },
      correct,
      distractors.map((s) => scaleLabel(root, s)),
    )
  },
}

export const m09: Registered[] = [
  erase(minorVariant),
  erase(pentatonicSpelling),
  erase(symmetricScale),
  erase(chordScale),
]

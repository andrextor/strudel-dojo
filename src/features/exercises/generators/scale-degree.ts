import { DEGREE_NAME_ES, SCALE_TYPE_ES } from '../../theory/es.ts'
import { needsRareSpelling } from '../../theory/instruments.ts'
import { formatNote, noteTag } from '../../theory/notes.ts'
import { spellScale } from '../../theory/scales.ts'
import { normalizeText } from '../grade.ts'
import type { Generator } from '../types.ts'
import { MAJOR_TONICS, MINOR_TONICS } from './_shared.ts'

interface Params {
  scales: string[]
}

const DEGREE_WHY: Record<number, string> = {
  1: 'es la casa, la nota que da nombre a la escala',
  2: 'está justo encima de la tónica',
  3: 'queda en medio, entre la tónica y la dominante',
  4: 'está justo debajo de la dominante',
  5: 'es la más importante después de la tónica',
  6: 'está justo encima de la dominante',
  7: 'está a un semitono de la tónica y pide llegar a ella',
}

const tonicsOf = (type: string) => (type.includes('minor') ? MINOR_TONICS : MAJOR_TONICS)

export const scaleDegree: Generator<Params> = {
  id: 'scale-degree',
  skill: 'scale-degrees',
  parseParams(raw) {
    const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
    const scales = r.scales ?? ['major']
    if (
      !Array.isArray(scales) ||
      scales.length === 0 ||
      scales.some((s) => typeof s !== 'string')
    ) {
      return null
    }
    return { scales: scales as string[] }
  },
  generate(params, rng) {
    const type = rng.pick(params.scales)
    const tonic = rng.pick([...tonicsOf(type)])
    const notes = spellScale(tonic, type) ?? [tonic]
    const degree = rng.int(1, Math.min(7, notes.length))
    const note = notes[degree - 1] ?? tonic
    const typeEs = SCALE_TYPE_ES[type] ?? type

    // Functional names only make sense (and only exist) for the major scale.
    const askName = type === 'major' && rng.next() < 0.5
    if (askName) {
      const name = DEGREE_NAME_ES[degree] ?? ''
      return {
        id: '',
        key: `scale-degree:${tonic}:${type}:${degree}:name`,
        generator: 'scale-degree',
        skill: 'scale-degrees',
        prompt: `¿Cómo se llama el grado ${degree} de ${formatNote(tonic, 'latin')} ${typeEs}?`,
        input: { kind: 'text', placeholder: 'p. ej. dominante' },
        answer: { kind: 'text', accepted: [normalizeText(name)] },
        explanation: `El grado ${degree} se llama ${name}: ${DEGREE_WHY[degree] ?? ''}. El nombre es el mismo en cualquier escala mayor.`,
      }
    }
    return {
      id: '',
      key: `scale-degree:${tonic}:${type}:${degree}:note`,
      generator: 'scale-degree',
      skill: 'scale-degrees',
      prompt: `¿Qué nota es el grado ${degree} de ${formatNote(tonic, 'latin')} ${typeEs}?`,
      input: {
        kind: 'note',
        via: ['text', 'keyboard'],
        spellAll: needsRareSpelling(
          params.scales.flatMap((s) => tonicsOf(s).flatMap((t) => spellScale(t, s) ?? [])),
        ),
      },
      answer: { kind: 'pitch-classes', notes: [note], spelling: 'strict' },
      explanation: `${formatNote(tonic, 'latin')} ${typeEs}: ${notes.map((n) => noteTag(n)).join(', ')}. La nota número ${degree} es ${noteTag(note)}.`,
    }
  },
}

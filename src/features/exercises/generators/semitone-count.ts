import { Interval, Note } from 'tonal'
import { noteTag } from '../../theory/notes.ts'
import type { Generator } from '../types.ts'
import { randomPitch, rootsFor } from './_shared.ts'

interface Params {
  maxSemitones: number
}

export const semitoneCount: Generator<Params> = {
  id: 'semitone-count',
  skill: 'semitones',
  parseParams(raw) {
    if (typeof raw !== 'object' || raw === null) return { maxSemitones: 12 }
    const max = (raw as Record<string, unknown>).maxSemitones ?? 12
    if (typeof max !== 'number' || !Number.isInteger(max) || max < 1) return null
    return { maxSemitones: max }
  },
  generate(params, rng) {
    const semis = rng.int(1, params.maxSemitones)
    const interval = Interval.fromSemitones(semis)
    const a = randomPitch(rng, rootsFor(interval), 3, 4)
    const b = Note.transpose(a, interval)
    const from = Note.midi(a) ?? 0
    const walk = Array.from({ length: semis }, (_, i) => {
      const key = i === semis - 1 ? Note.get(b).pc : Note.get(Note.fromMidiSharps(from + i + 1)).pc
      return `${noteTag(key)} ${i + 1}`
    }).join(', ')
    const sameKey = [a, b]
      .map((n) => Note.get(n).pc)
      .filter((pc) => Note.get(Note.simplify(pc)).letter !== Note.get(pc).letter)
      .map((pc) => ` ${noteTag(pc)} es la misma tecla que ${noteTag(Note.simplify(pc))}.`)
      .join('')
    return {
      id: '',
      key: `semitone-count:${a}>${b}`,
      generator: 'semitone-count',
      skill: 'semitones',
      prompt: `¿Cuántos semitonos hay de ${noteTag(a)} a ${noteTag(b)}?`,
      input: { kind: 'text', placeholder: 'un número' },
      answer: { kind: 'text', accepted: [String(semis)] },
      explanation: `${noteTag(a)} es el cero. Avanza tecla por tecla: ${walk}. De ${noteTag(a)} a ${noteTag(b)} hay ${semis} semitono${semis === 1 ? '' : 's'}.${sameKey}`,
    }
  },
}

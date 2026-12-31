import type { Rng } from '../../../lib/random.ts'
import type { Generator } from '../types.ts'

interface Params {
  meter: number
  subdivision: number // number of slots in the bar
}

// onsets[i] true = hit, false = rest.
const render = (onsets: boolean[]) => onsets.map((on) => (on ? '●' : '·')).join(' ')
const pattern = (onsets: boolean[]) => onsets.map((on) => (on ? 'bd' : '~')).join(' ')
// Where the hits fall, as the lesson counts them: "1 y 2 y 3 y 4 y" for eight steps.
const counted = (onsets: boolean[]) =>
  onsets
    .flatMap((on, i) => {
      if (!on) return []
      if (onsets.length !== 8) return [String(i + 1)]
      return [i % 2 === 0 ? String(i / 2 + 1) : `la «y» del ${(i + 1) / 2}`]
    })
    .join(', ')

function randomPattern(rng: Rng, slots: number): boolean[] {
  const onsets = Array.from({ length: slots }, (_, i) => (i === 0 ? true : rng.next() < 0.5))
  // Guarantee at least two onsets so the figure is not trivial.
  while (onsets.filter(Boolean).length < 2) {
    onsets[rng.int(1, slots - 1)] = true
  }
  return onsets
}

export const rhythmMatch: Generator<Params> = {
  id: 'rhythm-match',
  skill: 'rhythm-reading',
  parseParams(raw) {
    const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
    const meter = r.meter ?? 4
    const subdivision = r.subdivision ?? 8
    if (typeof meter !== 'number' || !Number.isInteger(meter) || meter < 1) return null
    if (typeof subdivision !== 'number' || !Number.isInteger(subdivision) || subdivision < 3) {
      return null
    }
    return { meter, subdivision }
  },
  generate(params, rng) {
    const slots = params.subdivision
    const target = randomPattern(rng, slots)
    const correct = render(target)

    // Distractors: flip one non-downbeat slot, keeping the appearance similar.
    const distractors: string[] = []
    for (const i of rng.shuffle(Array.from({ length: slots - 1 }, (_, k) => k + 1))) {
      const variant = [...target]
      variant[i] = !variant[i]
      const rendered = render(variant)
      if (rendered !== correct && !distractors.includes(rendered)) distractors.push(rendered)
      if (distractors.length === 3) break
    }

    const options = rng.shuffle([correct, ...distractors])
    return {
      id: '',
      key: `rhythm-match:${target.map((o) => (o ? '1' : '0')).join('')}`,
      generator: 'rhythm-match',
      skill: 'rhythm-reading',
      prompt: 'Escucha el ritmo y elige el dibujo que suena igual.',
      input: { kind: 'rhythm', options },
      audio: `s("${pattern(target)}")`,
      answer: { kind: 'choice', index: options.indexOf(correct) },
      explanation: `El ritmo es ${correct} (● = golpe, · = silencio). Contando ${slots === 8 ? '«1 y 2 y 3 y 4 y»' : `del 1 al ${slots}`}, los golpes caen en: ${counted(target)}.`,
    }
  },
}

// Read-only fretboard for lessons (build time). `highlight` marks every position of the given
// pitch classes up to `frets`, labelled with the spelling given. `positions` marks exact spots
// instead (a shape, a box, a capo), each named after its note unless `name` says otherwise.
import { Note } from 'tonal'
import { fretToNote, STANDARD_TUNING } from '../../features/theory/instruments.ts'
import { formatNote } from '../../features/theory/notes.ts'
import Fretboard from '../music/Fretboard.tsx'
import type { KeyState } from '../music/instrument.tsx'

interface Position {
  string: number // as guitarists count them (6 = low E)
  fret: number
  name?: string
}

interface Props {
  highlight?: string[]
  positions?: Position[]
  frets?: number
  strings?: number[] // string numbers as guitarists count them (6 = low E); all by default
  label: string
}

export default function LessonFretboard({
  highlight = [],
  positions = [],
  frets = 12,
  strings,
  label,
}: Props) {
  const states = new Map<string, KeyState>()
  const names = new Map<string, string>()
  for (const raw of highlight) {
    const note = Note.get(raw)
    if (note.empty) continue
    for (let s = 0; s < STANDARD_TUNING.length; s++) {
      if (strings && !strings.includes(STANDARD_TUNING.length - s)) continue
      for (let f = 0; f <= frets; f++) {
        const n = fretToNote(s, f)
        if (n === null || Note.chroma(n) !== note.chroma) continue
        states.set(`${s}:${f}`, 'selected')
        names.set(`${s}:${f}`, formatNote(note.pc, 'latin'))
      }
    }
  }
  for (const position of positions) {
    const s = STANDARD_TUNING.length - position.string
    const n = fretToNote(s, position.fret)
    if (n === null) continue
    states.set(`${s}:${position.fret}`, 'selected')
    names.set(`${s}:${position.fret}`, position.name ?? formatNote(Note.get(n).pc, 'latin'))
  }
  return (
    <figure class="my-4">
      <Fretboard
        mode="display"
        notation="latin"
        frets={frets}
        states={states}
        names={names}
        labels="name"
        label={label}
      />
      <figcaption class="mt-1 text-sm text-dojo-muted">{label}</figcaption>
    </figure>
  )
}

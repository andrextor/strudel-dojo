// Read-only keyboard for lessons (rendered at build time, no JS). `highlight` takes note names:
// "C" marks every C in range, "C4" only that key. Only marked keys get a label: their name with
// the spelling given (B♭, not A♯), their degree from `tonic`, or their position in `highlight`
// ("order": 1, 2, 3… to count note names). `compare` marks a second group in another colour.
// `count` numbers every key between two notes from 0, to count semitones.
import { Note } from 'tonal'
import { degreeLabel } from '../../features/theory/instruments.ts'
import { formatNote } from '../../features/theory/notes.ts'
import type { KeyState } from '../music/instrument.tsx'
import Keyboard from '../music/Keyboard.tsx'

interface Props {
  highlight?: string[]
  compare?: string[]
  count?: [string, string]
  low?: string
  high?: string
  labels?: 'name' | 'degree' | 'order' | 'none'
  tonic?: string
  label: string
}

export default function LessonKeyboard({
  highlight = [],
  compare = [],
  count,
  low = 'C4',
  high = 'B4',
  labels = 'none',
  tonic,
  label,
}: Props) {
  const lo = Note.midi(low) ?? 60
  const hi = Note.midi(high) ?? 71
  const states = new Map<string, KeyState>()
  const names = new Map<string, string>()
  const mark = (list: string[], state: KeyState) => {
    list.forEach((raw, index) => {
      const note = Note.get(raw)
      if (note.empty) return
      for (let m = lo; m <= hi; m++) {
        const hit = note.oct === undefined ? m % 12 === note.chroma : m === note.midi
        if (!hit) continue
        states.set(String(m), state)
        names.set(
          String(m),
          labels === 'degree'
            ? degreeLabel(m, tonic ?? 'C')
            : labels === 'order'
              ? String(index + 1)
              : formatNote(note.pc, 'latin'),
        )
      }
    })
  }
  mark(highlight, 'selected')
  mark(compare, 'active')
  const from = count ? Note.midi(count[0]) : null
  const to = count ? Note.midi(count[1]) : null
  if (typeof from === 'number' && typeof to === 'number') {
    for (let m = Math.min(from, to); m <= Math.max(from, to); m++) {
      names.set(String(m), String(Math.abs(m - from)))
    }
    states.set(String(from), 'selected')
    states.set(String(to), 'selected')
  }
  const showNames = labels !== 'none' || count !== undefined
  return (
    <figure class="my-4">
      <Keyboard
        mode="display"
        notation="latin"
        low={lo}
        high={hi}
        states={states}
        names={showNames ? names : new Map()}
        labels="none"
        label={label}
      />
      <figcaption class="mt-1 text-sm text-dojo-muted">{label}</figcaption>
    </figure>
  )
}

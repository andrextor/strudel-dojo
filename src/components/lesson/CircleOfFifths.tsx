// Circle of fifths for lessons (build time): C at twelve o'clock, one sharp more per hour
// clockwise and one flat more per hour counter-clockwise, relative minors on the inner ring.
import { Note } from 'tonal'
import { formatNote } from '../../features/theory/notes.ts'

interface Props {
  highlight?: string[] // major tonics to mark, e.g. ["G", "D"]
  minors?: boolean
  label: string
}

const SIZE = 320
const CENTER = SIZE / 2
const HOURS = Array.from({ length: 12 }, (_, i) => i - 5) // -5 (D♭) … 6 (F♯)

const point = (hour: number, radius: number) => {
  const angle = ((hour * 30 - 90) * Math.PI) / 180
  return { x: CENTER + radius * Math.cos(angle), y: CENTER + radius * Math.sin(angle) }
}

export default function CircleOfFifths({ highlight = [], minors = true, label }: Props) {
  const marked = new Set(highlight.map((name) => Note.chroma(name)))
  return (
    <figure class="my-4">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        role="img"
        aria-label={label}
        class="mx-auto block h-auto w-full max-w-sm"
      >
        <circle cx={CENTER} cy={CENTER} r={150} class="fill-dojo-surface stroke-dojo-border" />
        <circle cx={CENTER} cy={CENTER} r={98} class="fill-none stroke-dojo-hairline" />
        {HOURS.map((hour) => {
          const major = Note.transposeFifths('C', hour)
          const minor = Note.transposeFifths(major, 3)
          const outer = point(hour, 124)
          const inner = point(hour, 76)
          const signature = point(hour, 100)
          const isMarked = marked.has(Note.chroma(major))
          const count = hour === 0 ? '0' : `${Math.abs(hour)}${hour > 0 ? '♯' : '♭'}`
          return (
            <g key={major}>
              {isMarked && <circle cx={outer.x} cy={outer.y} r={19} class="fill-dojo-violet" />}
              <text
                x={outer.x}
                y={outer.y + 5}
                text-anchor="middle"
                class={`font-sans text-[14px] font-bold ${isMarked ? 'fill-dojo-ink' : 'fill-dojo-text'}`}
              >
                {formatNote(major, 'latin')}
              </text>
              <text
                x={signature.x}
                y={signature.y + 3}
                text-anchor="middle"
                class="fill-dojo-muted font-sans text-[9px]"
              >
                {count}
              </text>
              {minors && (
                <text
                  x={inner.x}
                  y={inner.y + 4}
                  text-anchor="middle"
                  class="fill-dojo-muted font-sans text-[11px]"
                >
                  {`${formatNote(minor, 'latin')}m`}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      <figcaption class="mt-1 text-sm text-dojo-muted">{label}</figcaption>
    </figure>
  )
}

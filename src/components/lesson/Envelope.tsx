// The life of one note (ADSR) drawn as a line, for lessons (build time). Times are fractions
// of the drawing's width and `sustain` is a level from 0 to 1, so two envelopes can be compared.
interface Props {
  attack?: number
  decay?: number
  sustain?: number
  release?: number
  label: string
}

const W = 320
const H = 146
const TOP = 14
const BASE = 100

export default function Envelope({
  attack = 0.12,
  decay = 0.16,
  sustain = 0.55,
  release = 0.25,
  label,
}: Props) {
  const hold = Math.max(0.05, 1 - attack - decay - release)
  const x1 = attack * W
  const x2 = x1 + decay * W
  const x3 = x2 + hold * W
  const level = BASE - sustain * (BASE - TOP)
  const points = `0,${BASE} ${x1},${TOP} ${x2},${level} ${x3},${level} ${W},${BASE}`
  const stages: [string, number][] = [
    ['Ataque', x1 / 2],
    ['Decaimiento', (x1 + x2) / 2],
    ['Sostenimiento', (x2 + x3) / 2],
    ['Relajación', (x3 + W) / 2],
  ]
  return (
    <figure class="my-4">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} class="block h-auto w-full">
        <line x1={0} y1={BASE} x2={W} y2={BASE} class="stroke-dojo-border" />
        {[x1, x2, x3].map((x) => (
          <line key={x} x1={x} y1={TOP} x2={x} y2={BASE} class="stroke-dojo-hairline" />
        ))}
        <polyline points={points} class="fill-none stroke-dojo-neon [stroke-width:3]" />
        {stages.map(([name, x], i) => (
          <text
            key={name}
            // Two rows and a clamp, so the names of very short stages never overlap or get cut.
            x={Math.min(W - 34, Math.max(34, x))}
            y={i % 2 === 0 ? H - 26 : H - 10}
            text-anchor="middle"
            class="fill-dojo-muted font-sans text-[9px]"
          >
            {name}
          </text>
        ))}
      </svg>
      <figcaption class="mt-1 text-sm text-dojo-muted">{label}</figcaption>
    </figure>
  )
}

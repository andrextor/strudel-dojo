// The ●/· grid the rhythm questions use, for lessons (build time). `pattern` takes one
// character per step: "x" is a hit, anything else is a rest. Eight steps are counted
// "1 y 2 y 3 y 4 y"; other lengths are numbered.
interface Props {
  pattern: string
  label: string
}

export default function BeatGrid({ pattern, label }: Props) {
  const steps = [...pattern.replace(/\s/g, '')]
  const caption = (i: number) =>
    steps.length === 8 ? (i % 2 === 0 ? String(i / 2 + 1) : 'y') : String(i + 1)
  return (
    <figure class="my-4">
      <div role="img" aria-label={label} class="flex gap-1">
        {steps.map((step, i) => {
          const hit = step === 'x'
          return (
            <div key={i} class="flex-1 text-center">
              <div
                class={`rounded-control border border-dojo-border py-2 text-xl ${hit ? 'bg-dojo-violet text-dojo-ink' : 'bg-dojo-surface text-dojo-muted'}`}
              >
                {hit ? '●' : '·'}
              </div>
              <div class="mt-1 text-sm text-dojo-muted">{caption(i)}</div>
            </div>
          )
        })}
      </div>
      <figcaption class="mt-1 text-sm text-dojo-muted">{label}</figcaption>
    </figure>
  )
}

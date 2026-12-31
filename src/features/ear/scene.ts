// The game's night scene on a canvas: a neon highway that leaves a torii gate and ends on the
// keyboard, with the falling notes and their hit effects. Browser only.
import { keyColumn } from '../../components/music/Keyboard.tsx'
import { keyboardRange } from '../theory/instruments.ts'

export interface FallingNote {
  midi: number | null // null: hidden, it crosses the whole highway
  progress: number // 0 at the gate, 1 on the keyboard
}

export interface View {
  notes: readonly FallingNote[]
  scroll: number // how many floor lines have gone by
  hot: boolean // on a combo
}

export interface Scene {
  render: (view: View, now: number) => void
  hit: (midi: number) => void
  miss: (midi: number) => void
}

interface Burst {
  midi: number
  good: boolean
  born: number
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  born: number
  life: number
  size: number
}

const HORIZON = 0.34
const DEPTH = 1.7 // how far the gate is; higher narrows the far end
const FAR = 1 / (1 + DEPTH)
const LINES = 8
const BURST_MS = 650
const SPARKS = 22
const GRAVITY = 0.0011 // px per ms²

const COLORS = [
  'ink',
  'surface',
  'raised',
  'text',
  'neon',
  'violet',
  'torii',
  'gold',
  'success',
  'danger',
] as const
type Palette = Record<(typeof COLORS)[number], string>

export function createScene(canvas: HTMLCanvasElement, low: number, high: number): Scene {
  const ctx = canvas.getContext('2d')
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const style = getComputedStyle(canvas)
  const c = Object.fromEntries(
    COLORS.map((n) => [n, style.getPropertyValue(`--color-dojo-${n}`).trim()]),
  ) as Palette
  const columns = new Map(
    keyboardRange(low, high).map((key) => {
      const { left, width } = keyColumn(low, high, key.midi)
      return [key.midi, { from: left / 100, to: (left + width) / 100, black: key.isBlack }]
    }),
  )
  let bursts: Burst[] = []
  let sparks: Spark[] = []
  let w = 0
  let h = 0
  let previous = 0

  const point = (u: number, p: number): [x: number, y: number] => {
    const s = 1 / (1 + (1 - p) * DEPTH)
    const top = h * HORIZON
    return [w / 2 + (u - 0.5) * w * s, top + ((h - top) * (s - FAR)) / (1 - FAR)]
  }

  function quad(g: CanvasRenderingContext2D, u0: number, u1: number, p0: number, p1: number) {
    g.beginPath()
    g.moveTo(...point(u0, p0))
    g.lineTo(...point(u1, p0))
    g.lineTo(...point(u1, p1))
    g.lineTo(...point(u0, p1))
    g.closePath()
  }

  function resize(g: CanvasRenderingContext2D) {
    const ratio = Math.min(2, devicePixelRatio || 1)
    w = canvas.clientWidth
    h = canvas.clientHeight
    const [pw, ph] = [Math.round(w * ratio), Math.round(h * ratio)]
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw
      canvas.height = ph
    }
    g.setTransform(ratio, 0, 0, ratio, 0, 0)
  }

  function sky(g: CanvasRenderingContext2D, hot: boolean) {
    const top = h * HORIZON
    g.fillStyle = c.ink
    g.fillRect(0, 0, w, h)

    const glow = g.createRadialGradient(w / 2, top, 0, w / 2, top, w * 0.6)
    glow.addColorStop(0, hot ? c.torii : c.violet)
    glow.addColorStop(1, 'transparent')
    g.globalAlpha = hot ? 0.45 : 0.35
    g.fillStyle = glow
    g.fillRect(0, 0, w, h)

    g.fillStyle = c.text
    for (let i = 0; i < 46; i++) {
      // Golden-ratio steps: stars look random but stay put on every frame.
      g.globalAlpha = 0.15 + ((i * 7) % 10) / 20
      g.fillRect(((i * 0.618034) % 1) * w, ((i * 0.381966 * 1.7) % 1) * top * 0.92, 1.4, 1.4)
    }

    const height = top - 14
    const moon = g.createLinearGradient(0, top - height, 0, top)
    moon.addColorStop(0, c.gold)
    moon.addColorStop(1, c.torii)
    g.globalAlpha = 0.9
    g.fillStyle = moon
    g.beginPath()
    g.arc(w / 2, top, height * 0.72, Math.PI, 0)
    g.fill()
    g.globalAlpha = 1
    torii(g, top, height)
  }

  function torii(g: CanvasRenderingContext2D, ground: number, height: number) {
    const half = height * 1.05
    const x = w / 2
    const y = ground - height
    const bar = height * 0.12
    g.fillStyle = c.ink
    g.beginPath()
    g.moveTo(x - half * 1.18, y - bar * 0.3)
    g.quadraticCurveTo(x, y + bar * 0.9, x + half * 1.18, y - bar * 0.3)
    g.lineTo(x + half * 1.08, y + bar * 1.1)
    g.quadraticCurveTo(x, y + bar * 1.9, x - half * 1.08, y + bar * 1.1)
    g.fill()
    g.fillRect(x - half * 0.92, y + height * 0.34, half * 1.84, bar * 0.75)
    g.fillRect(x - bar * 0.4, y + bar, bar * 0.8, height * 0.28)
    for (const side of [-1, 1]) {
      g.beginPath()
      g.moveTo(x + side * half * 0.66, y + bar)
      g.lineTo(x + side * half * 0.8, y + bar)
      g.lineTo(x + side * half * 0.88, ground)
      g.lineTo(x + side * half * 0.7, ground)
      g.fill()
    }
  }

  function floor(g: CanvasRenderingContext2D, view: View) {
    const top = h * HORIZON
    const fade = g.createLinearGradient(0, top, 0, h)
    fade.addColorStop(0, c.raised)
    fade.addColorStop(1, c.surface)
    quad(g, 0, 1, 0, 1)
    g.fillStyle = fade
    g.fill()

    g.fillStyle = c.ink
    g.globalAlpha = 0.45
    for (const column of columns.values()) {
      if (!column.black) continue
      quad(g, column.from, column.to, 0, 1)
      g.fill()
    }

    g.lineWidth = 1
    g.strokeStyle = c.violet
    const shift = calm ? 0 : view.scroll % 1
    for (let i = 0; i < LINES; i++) {
      const p = (i + shift) / LINES
      g.globalAlpha = 0.08 + p * 0.3
      g.beginPath()
      g.moveTo(...point(0, p))
      g.lineTo(...point(1, p))
      g.stroke()
    }
    g.globalAlpha = 0.28
    for (const column of columns.values()) {
      if (column.black) continue
      g.beginPath()
      g.moveTo(...point(column.from, 0))
      g.lineTo(...point(column.from, 1))
      g.stroke()
    }

    g.globalAlpha = 1
    g.lineWidth = 2.5
    g.strokeStyle = view.hot ? c.torii : c.neon
    g.shadowColor = g.strokeStyle
    g.shadowBlur = 14
    for (const u of [0, 1]) {
      g.beginPath()
      g.moveTo(...point(u, 0))
      g.lineTo(...point(u, 1))
      g.stroke()
    }
    g.lineWidth = 5
    g.beginPath()
    g.moveTo(0, h - 2.5)
    g.lineTo(w, h - 2.5)
    g.stroke()
    g.shadowBlur = 0
  }

  function gem(g: CanvasRenderingContext2D, note: FallingNote, nearest: boolean) {
    const p = Math.min(1, Math.max(0, note.progress))
    const column = note.midi === null ? null : columns.get(note.midi)
    const [u0, u1] = column ? [column.from, column.to] : [0, 1]
    const color = column ? (column.black ? c.gold : c.neon) : c.violet
    const inset = column ? (u1 - u0) * 0.08 : 0
    const back = Math.max(0, p - 0.05)

    const trailTop = Math.max(0, p - 0.3)
    const trail = g.createLinearGradient(0, point(0, trailTop)[1], 0, point(0, back)[1] + 0.01)
    trail.addColorStop(0, 'transparent')
    trail.addColorStop(1, color)
    g.globalAlpha = column ? 0.4 : 0.16
    g.fillStyle = trail
    quad(g, u0 + inset, u1 - inset, trailTop, back)
    g.fill()

    g.globalAlpha = Math.min(1, p * 8)
    g.shadowColor = color
    g.shadowBlur = 18
    g.fillStyle = color
    quad(g, u0 + inset, u1 - inset, back, p)
    g.fill()
    g.shadowBlur = 0

    // Front face and top highlight: the tile reads as a solid block, not a flat patch.
    const [x0, y] = point(u0 + inset, p)
    const [x1] = point(u1 - inset, p)
    const thick = 2 + 7 * p
    g.fillStyle = color
    g.fillRect(x0, y, x1 - x0, thick)
    g.fillStyle = c.ink
    g.globalAlpha *= 0.4
    g.fillRect(x0, y, x1 - x0, thick)
    g.globalAlpha = Math.min(1, p * 8) * 0.7
    g.strokeStyle = c.text
    g.lineWidth = 1.5
    g.beginPath()
    g.moveTo(...point(u0 + inset, back))
    g.lineTo(...point(u1 - inset, back))
    g.stroke()
    g.globalAlpha = Math.min(1, p * 8)

    if (!column && nearest) {
      const radius = 12 + 16 * p
      const cy = y - radius * 0.9
      const face = g.createRadialGradient(w / 2 - radius / 3, cy - radius / 3, 1, w / 2, cy, radius)
      face.addColorStop(0, c.text)
      face.addColorStop(0.55, c.violet)
      face.addColorStop(1, c.violet)
      g.shadowColor = c.violet
      g.shadowBlur = 24
      g.fillStyle = face
      g.beginPath()
      g.arc(w / 2, cy, radius, 0, Math.PI * 2)
      g.fill()
      g.shadowBlur = 0
      g.fillStyle = c.ink
      g.font = `800 ${radius * 1.1}px "Unbounded Variable", sans-serif`
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillText('?', w / 2, cy + radius * 0.06)
    }
    g.globalAlpha = 1
  }

  function effects(g: CanvasRenderingContext2D, now: number, dt: number) {
    bursts = bursts.filter((b) => now - b.born < BURST_MS)
    for (const b of bursts) {
      const column = columns.get(b.midi)
      if (!column) continue
      const t = (now - b.born) / BURST_MS
      const color = b.good ? c.success : c.danger
      const beam = g.createLinearGradient(0, h, 0, h * HORIZON)
      beam.addColorStop(0, color)
      beam.addColorStop(1, 'transparent')
      g.globalAlpha = (1 - t) * 0.75
      g.fillStyle = beam
      quad(g, column.from, column.to, 0, 1)
      g.fill()
      if (!b.good || calm) continue
      const x = ((column.from + column.to) / 2) * w
      const grow = 1 - (1 - t) ** 3
      g.strokeStyle = color
      g.lineWidth = 4 * (1 - t) + 0.5
      g.beginPath()
      g.ellipse(x, h - 4, 12 + 70 * grow, 5 + 26 * grow, 0, 0, Math.PI * 2)
      g.stroke()
    }
    sparks = sparks.filter((s) => now - s.born < s.life)
    g.fillStyle = c.gold
    for (const s of sparks) {
      s.vy += GRAVITY * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      g.globalAlpha = 1 - (now - s.born) / s.life
      g.beginPath()
      g.arc(s.x, s.y, s.size, 0, Math.PI * 2)
      g.fill()
    }
    g.globalAlpha = 1
  }

  return {
    render(view, now) {
      if (!ctx) return
      const dt = Math.min(50, now - previous)
      previous = now
      resize(ctx)
      if (w === 0 || h === 0) return // not laid out yet
      const hurt = bursts.find((b) => !b.good && now - b.born < 220)
      ctx.save()
      if (hurt && !calm) ctx.translate(Math.sin(now / 14) * 5 * (1 - (now - hurt.born) / 220), 0)
      sky(ctx, view.hot)
      floor(ctx, view)
      // Farther notes first, so the near ones cover them.
      const notes = [...view.notes].sort((a, b) => a.progress - b.progress)
      notes.forEach((note, i) => {
        gem(ctx, note, i === notes.length - 1)
      })
      effects(ctx, now, dt)
      ctx.restore()
    },
    hit(midi) {
      const born = performance.now()
      bursts.push({ midi, good: true, born })
      const column = columns.get(midi)
      if (!column || calm) return
      const x = ((column.from + column.to) / 2) * w
      for (let i = 0; i < SPARKS; i++) {
        const angle = -Math.PI * (0.15 + 0.7 * Math.random())
        const speed = 0.18 + Math.random() * 0.42
        sparks.push({
          x,
          y: h - 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          born,
          life: 450 + Math.random() * 450,
          size: 1 + Math.random() * 2.2,
        })
      }
    },
    miss(midi) {
      bursts.push({ midi, good: false, born: performance.now() })
    },
  }
}

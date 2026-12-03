/**
 * Pieces of the overview bento: tiles, a dot-matrix figure, a spend stream, a tick gauge, tick bars, mirrored
 * lines, capsule columns and a sparkline. Plain SVG drawn from the panel's own data, in the site's ink and stone
 * with amber as the only accent. Adapted from the "Finance Bento" layout (vasnev.art).
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../../core/lib/cn'
import { useCountUp } from './parts'

export const TONE = { paper: '#f1efea', stone: '#a9a59d', amber: '#e8b04a', dim: 'rgb(241 239 234 / 0.26)' }

/** Width of an element, kept current. */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/** True one frame after mount, so CSS transitions run from their start state. */
function useEntered() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)))
    return () => cancelAnimationFrame(id)
  }, [])
  return on
}

// ── Tooltip ────────────────────────────────────────────────────────────────────

export type TipRow = { k: string; v: string; c?: string }
type TipState = { x: number; y: number; title: string; rows: TipRow[] } | null
const TipCtx = createContext<{ show: (s: NonNullable<TipState>) => void; hide: () => void }>({ show: () => {}, hide: () => {} })
export const useTip = () => useContext(TipCtx)

/** Holds the one floating tooltip; children keep their identity, so moving it never re-renders the charts. */
export function TipProvider({ children }: { children: ReactNode }) {
  const [tip, setTip] = useState<TipState>(null)
  const box = useRef<HTMLDivElement>(null)
  const api = useMemo(() => ({ show: (s: NonNullable<TipState>) => setTip(s), hide: () => setTip(null) }), [])
  const [pos, setPos] = useState({ left: 0, top: 0 })
  useEffect(() => {
    if (!tip || !box.current) return
    const r = box.current.getBoundingClientRect()
    let left = tip.x + 16
    let top = tip.y - r.height - 14
    if (left + r.width > innerWidth - 8) left = tip.x - r.width - 16
    if (top < 8) top = tip.y + 16
    setPos({ left, top })
  }, [tip])
  return (
    <TipCtx.Provider value={api}>
      {children}
      <div ref={box} className={cn('bn-tip', tip && 'on')} style={pos} role="status" aria-live="off">
        {tip && <>
          <div className="t">{tip.title}</div>
          {tip.rows.map((r) => <div key={r.k} className="r"><span>{r.c && <i style={{ background: r.c }} />}{r.k}</span><b>{r.v}</b></div>)}
        </>}
      </div>
    </TipCtx.Provider>
  )
}

// ── Tile ───────────────────────────────────────────────────────────────────────

/** One bento tile. `tone`: ink (dark), warm (dark, amber-lit), stone (follows the theme), amber (the accent). */
export function Tile({ id, tone = 'stone', i = 0, label, className, children }: {
  id: string; tone?: 'ink' | 'warm' | 'stone' | 'amber'; i?: number; label: string; className?: string; children: ReactNode
}) {
  return (
    <section id={id} aria-label={label} className={cn('bn-tile', `bn-${tone}`, className)} style={{ '--i': i } as CSSProperties}>
      <div className="bn-in">{children}</div>
    </section>
  )
}

// ── Dot-matrix figure ──────────────────────────────────────────────────────────

const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '$': ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '€': ['00111', '01000', '11110', '01000', '11110', '01000', '00111'],
  '£': ['00110', '01001', '01000', '11100', '01000', '01000', '11111'],
  '₺': ['01000', '01001', '01110', '11000', '01000', '01001', '01110'],
  ',': ['0', '0', '0', '0', '0', '1', '1'],
  '.': ['0', '0', '0', '0', '0', '0', '1'],
  ' ': ['00', '00', '00', '00', '00', '00', '00'],
}

/** A money figure set in a grid of dots that counts up; characters without a glyph are left out. */
export function DotFigure({ value, format, maxWidth, label }: { value: number; format: (n: number) => string; maxWidth: number; label: string }) {
  const n = useCountUp(value, 1000)
  const text = [...format(n)].filter((ch) => GLYPHS[ch]).join('')
  const cols = [...text].reduce((a, ch) => a + GLYPHS[ch][0].length + 1, 0) - 1
  const full = [...format(value)].filter((ch) => GLYPHS[ch]).reduce((a, ch) => a + GLYPHS[ch][0].length + 1, 0) - 1
  const pitch = Math.max(3.4, Math.min(7, maxWidth / Math.max(full, 1)))
  const on = new Set<string>()
  let x = 0
  for (const ch of text) {
    const g = GLYPHS[ch]
    for (let r = 0; r < 7; r++) for (let k = 0; k < g[0].length; k++) if (g[r][k] === '1') on.add(`${x + k},${r}`)
    x += g[0].length + 1
  }
  const dots: ReactNode[] = []
  for (let c = 0; c < cols; c++) for (let r = 0; r < 7; r++) {
    const lit = on.has(`${c},${r}`)
    dots.push(<circle key={`${c},${r}`} cx={c * pitch + pitch / 2} cy={r * pitch + pitch / 2} r={pitch * 0.36} fill="currentColor" opacity={lit ? 1 : 0.08} style={{ transform: lit ? 'none' : 'scale(.55)' }} />)
  }
  return (
    <span className="bn-dots" role="img" aria-label={label}>
      <svg width={Math.max(cols, 1) * pitch} height={7 * pitch} viewBox={`0 0 ${Math.max(cols, 1) * pitch} ${7 * pitch}`} aria-hidden>{dots}</svg>
    </span>
  )
}

// ── Curves ─────────────────────────────────────────────────────────────────────

type Pt = [number, number]
function smooth(P: Pt[], move = true): string {
  let d = `${move ? 'M' : 'L'}${P[0][0]},${P[0][1]}`
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] ?? p2, k = 0.17
    d += `C${p1[0] + (p2[0] - p0[0]) * k},${p1[1] + (p2[1] - p0[1]) * k} ${p2[0] - (p3[0] - p1[0]) * k},${p2[1] - (p3[1] - p1[1]) * k} ${p2[0]},${p2[1]}`
  }
  return d
}

// ── Spend stream ───────────────────────────────────────────────────────────────

export interface StreamLayer { key: string; label: string; color: string; values: number[] }

/** Stacked bands mirrored around a centre line, one per layer; three marked months; hover shows the split. */
export function Stream({ layers, labels, width, height = 226, format, compact }: {
  layers: StreamLayer[]; labels: string[]; width: number; height?: number; format: (n: number) => string; compact: (n: number) => string
}) {
  const tip = useTip()
  const entered = useEntered()
  const [hover, setHover] = useState<number | null>(null)
  const n = labels.length
  if (!width || n < 2) return <div style={{ height }} />
  const top = 26, bot = 26, mid = top + (height - top - bot) / 2, half = (height - top - bot) / 2
  const totals = labels.map((_, i) => layers.reduce((a, l) => a + l.values[i], 0))
  const mx = Math.max(...totals, 1)
  const scale = () => (half * 2 * 0.92) / mx
  const X = (i: number) => -20 + (i / (n - 1)) * (width + 40)
  const stack = labels.map((_, i) => {
    let run = 0
    return layers.map((l) => (run += (l.values[i] * scale()) / 2))
  })
  const band = (k: number) => {
    const T = labels.map((_, i): Pt => [X(i), mid - stack[i][k]])
    const B = labels.map((_, i): Pt => [X(i), mid + stack[i][k]]).reverse()
    return smooth(T) + smooth(B, false) + 'Z'
  }
  const peak = totals.indexOf(mx)
  const marks = [...new Set([0, peak, n - 1])]
  if (marks.length < 3) marks.splice(1, 0, Math.round((n - 1) / 2))
  const pick = (clientX: number, rect: DOMRect) => Math.max(0, Math.min(n - 1, Math.round((((clientX - rect.left) * (width / rect.width)) + 20) / (width + 40) * (n - 1))))

  return (
    <svg className="bn-stream" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect(), i = pick(e.clientX, r), z = r.width / width
        setHover(i)
        tip.show({ x: r.left + X(i) * z, y: r.top + (mid - stack[i][layers.length - 1]) * z, title: labels[i], rows: [...[...layers].reverse().map((l): TipRow => ({ k: l.label, v: format(l.values[i]), c: l.color })), { k: '∑', v: format(totals[i]) }] })
      }}
      onPointerLeave={() => (setHover(null), tip.hide())}>
      <defs>
        <linearGradient id="bn-fade" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".05" stopColor="#fff" stopOpacity="1" /></linearGradient>
        <mask id="bn-mask"><rect width={width} height={height} fill="url(#bn-fade)" /></mask>
      </defs>
      <g mask="url(#bn-mask)" className={cn('bn-grow', entered && 'on')}>
        {layers.map((l, k) => <path key={l.key} d={band(layers.length - 1 - k)} fill={layers[layers.length - 1 - k].color} />)}
      </g>
      {marks.map((i, k) => {
        const x = Math.min(width - 38, Math.max(38, X(i)))
        return (
          <g key={i} className={cn('bn-mark', entered && 'on')} style={{ transitionDelay: `${0.6 + k * 0.08}s` }}>
            <line x1={x} x2={x} y1={top - 4} y2={height - bot + 4} stroke="rgb(0 0 0 / .55)" strokeWidth="1.5" />
            <rect x={x - 36} y={top - 14} width="72" height="22" rx="11" fill="#0a0a0c" />
            <text x={x} y={top + 1} textAnchor="middle" fontSize="11" fontWeight="600" fill={TONE.paper} className="num">{compact(totals[i])}</text>
            <rect x={x - 32} y={height - bot - 8} width="64" height="22" rx="11" fill="#0a0a0c" />
            <text x={x} y={height - bot + 7} textAnchor="middle" fontSize="10.5" fill="rgb(241 239 234 / .7)">{labels[i]}</text>
          </g>
        )
      })}
      {hover !== null && <line x1={X(hover)} x2={X(hover)} y1={top} y2={height - bot} stroke={TONE.paper} strokeWidth="1.5" />}
    </svg>
  )
}

// ── Tick gauge ─────────────────────────────────────────────────────────────────

/** A half ring of ticks split by share, with a figure in the middle. */
export function TickGauge({ parts, figure, caption }: { parts: { color: string; share: number }[]; figure: string; caption: string }) {
  const entered = useEntered()
  const n = 56
  const ticks: ReactNode[] = []
  for (let i = 0; i <= n; i++) {
    const f = i / n, a = ((180 + f * 180) * Math.PI) / 180
    let acc = 0, color = TONE.dim
    for (const p of parts) { acc += p.share; if (f <= acc + 1e-9) { color = p.color; break } }
    const r2 = i % 7 === 0 ? 112 : 118
    ticks.push(<line key={i} x1={(136 * Math.cos(a)).toFixed(1)} y1={(136 * Math.sin(a)).toFixed(1)} x2={(r2 * Math.cos(a)).toFixed(1)} y2={(r2 * Math.sin(a)).toFixed(1)}
      stroke={color} strokeWidth="3.2" strokeLinecap="round" className={cn('bn-tick', entered && 'on')} style={{ transitionDelay: `${i * 12}ms` }} />)
  }
  return (
    <svg className="bn-gauge" width="300" height="168" viewBox="-150 -150 300 168" aria-hidden>
      {ticks}
      <text y="-24" textAnchor="middle" fontWeight="300" fontSize="50" fill={TONE.paper} letterSpacing="-2">{figure}</text>
      <text y="0" textAnchor="middle" fontSize="12" fontWeight="500" fill="rgb(241 239 234 / .5)">{caption}</text>
    </svg>
  )
}

// ── Tick bar ───────────────────────────────────────────────────────────────────

/** A row of thin ticks; the first `fill` share lights up. `marks` pick out single ticks (e.g. days with a charge). */
export function TickBar({ fill = 0, n = 36, height = 20, lit = 'var(--bn-lit)', marks, past }: { fill?: number; n?: number; height?: number; lit?: string; marks?: Set<number>; past?: number }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  const entered = useEntered()
  return (
    <div ref={ref} className="bn-ticks" style={{ height }}>
      {w > 0 && (
        <svg width={w} height={height} aria-hidden>
          {Array.from({ length: n }, (_, i) => {
            const x = 1 + (i * (w - 2)) / (n - 1)
            const on = marks ? marks.has(i) : i / (n - 1) <= fill
            const faded = past !== undefined && i < past
            return <line key={i} x1={x} x2={x} y1={i % 6 === 0 ? 1 : height * 0.35} y2={height} strokeWidth="1.6" strokeLinecap="round"
              stroke={on && entered ? lit : 'var(--bn-off)'} opacity={faded ? 0.4 : 1} style={{ transition: `stroke .25s ${i * 14}ms` }} />
          })}
        </svg>
      )}
    </div>
  )
}

// ── Mirrored lines ─────────────────────────────────────────────────────────────

/** Two series around a month axis: `up` above, `down` below, on a shared scale. */
export function Mirror({ months, up, down, upColor, downColor, upLabel, downLabel, width, height = 240, format, compact, title }: {
  months: string[]; up: number[]; down: number[]; upColor: string; downColor: string; upLabel: string; downLabel: string
  width: number; height?: number; format: (n: number) => string; compact: (n: number) => string; title: (i: number) => string
}) {
  const tip = useTip()
  const entered = useEntered()
  const [hover, setHover] = useState<number | null>(null)
  if (!width) return <div style={{ height }} />
  const L = 58, R = width - 22, mid = height / 2, lab = 16, amp = mid - lab - 10
  const max = Math.max(...up, ...down, 1) * 1.12
  const X = (i: number) => L + (i / (months.length - 1)) * (R - L)
  const path = (arr: number[], dir: 1 | -1) => smooth(arr.map((v, i): Pt => [X(i), mid + dir * (lab + (v / max) * amp)]))
  const grid = [0.45, 0.9].map((f) => max * f)
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect(), z = r.width / width
        const i = Math.max(0, Math.min(months.length - 1, Math.round((((e.clientX - r.left) / z) - L) / (R - L) * (months.length - 1))))
        setHover(i)
        tip.show({ x: r.left + X(i) * z, y: r.top + (mid - lab - (up[i] / max) * amp) * z, title: title(i), rows: [{ k: upLabel, v: format(up[i]), c: upColor }, { k: downLabel, v: format(down[i]), c: downColor }, { k: '∑', v: format(up[i] + down[i]) }] })
      }}
      onPointerLeave={() => (setHover(null), tip.hide())}>
      {grid.map((v) => {
        const yT = mid - lab - (v / max) * amp, yB = mid + lab + (v / max) * amp
        return (
          <g key={v}>
            <line x1={L} x2={R} y1={yT} y2={yT} stroke="rgb(241 239 234 / .12)" />
            <line x1={L} x2={R} y1={yB} y2={yB} stroke="rgb(241 239 234 / .12)" />
            <text x={L - 10} y={yT + 3.5} textAnchor="end" fontSize="10" fill="rgb(241 239 234 / .42)" className="num">{compact(v)}</text>
            <text x={L - 10} y={yB + 3.5} textAnchor="end" fontSize="10" fill="rgb(241 239 234 / .42)" className="num">{compact(v)}</text>
          </g>
        )
      })}
      {months.map((m, i) => <text key={i} x={X(i)} y={mid + 4} textAnchor="middle" fontSize="10.5" fontWeight="500" fill="rgb(241 239 234 / .75)">{m}</text>)}
      {[{ d: path(up, -1), c: upColor }, { d: path(down, 1), c: downColor }].map((p, k) => (
        <path key={k} d={p.d} fill="none" stroke={p.c} strokeWidth="2.4" strokeLinecap="round" pathLength={1}
          className={cn('bn-draw', entered && 'on')} style={{ transitionDelay: `${k * 0.15}s` }} />
      ))}
      {up.map((v, i) => <circle key={'u' + i} cx={X(i)} cy={mid - lab - (v / max) * amp} r={hover === i ? 4 : 2.4} fill={upColor} />)}
      {down.map((v, i) => <circle key={'d' + i} cx={X(i)} cy={mid + lab + (v / max) * amp} r={hover === i ? 4 : 2.4} fill={downColor} />)}
      {hover !== null && <line x1={X(hover)} x2={X(hover)} y1={8} y2={height - 8} stroke="rgb(241 239 234 / .45)" />}
    </svg>
  )
}

// ── Capsule columns ────────────────────────────────────────────────────────────

/** One rounded column per day; the first (today) in amber. */
export function Capsules({ days, values, width, height = 156, format, detail }: {
  days: string[]; values: number[]; width: number; height?: number; format: (n: number) => string; detail: (i: number) => TipRow[]
}) {
  const tip = useTip()
  const entered = useEntered()
  if (!width) return <div style={{ height }} />
  const pb = 18, ox = 12, inner = width - ox * 2, bw = Math.min(22, inner / days.length - 8), gap = (inner - bw * days.length) / Math.max(days.length - 1, 1)
  const max = Math.max(...values, 1)
  const Y = (v: number) => (height - pb) * (1 - v / max)
  return (
    <svg width={width} height={height} aria-hidden>
      {values.map((v, i) => {
        const x = ox + i * (bw + gap), today = i === 0, h = Math.max(height - pb - Y(v), bw)
        return (
          <g key={i} onPointerMove={(e) => tip.show({ x: e.clientX, y: e.clientY, title: `${days[i]} · ${format(v)}`, rows: detail(i) })} onPointerLeave={tip.hide}>
            <rect x={x} y={0} width={bw} height={height - pb} rx={bw / 2} fill="rgb(0 0 0 / .3)" />
            {v > 0 && <rect x={x} y={entered ? height - pb - h : height - pb} width={bw} height={entered ? h : 0} rx={bw / 2} fill={today ? TONE.amber : TONE.paper}
              style={{ transition: `y .8s var(--ease-out) ${i * 70}ms, height .8s var(--ease-out) ${i * 70}ms` }} />}
            <text x={x + bw / 2} y={height - 3} textAnchor="middle" fontSize="10" fill={today ? TONE.paper : 'rgb(241 239 234 / .45)'}>{days[i]}</text>
            <rect x={x - 4} y={0} width={bw + 8} height={height} fill="transparent" />
          </g>
        )
      })}
    </svg>
  )
}

// ── Sparkline ──────────────────────────────────────────────────────────────────

/** A small price-history line with a soft wash; the end dot is amber when the price went up. */
export function Spark({ values, id }: { values: number[]; id: string }) {
  const W = 84, H = 28
  const lo = Math.min(...values), hi = Math.max(...values), pad = (hi - lo) * 0.15 || 1
  const Y = (v: number) => H - 3 - ((v - lo + pad) / (hi - lo + 2 * pad)) * (H - 6)
  const P = values.map((v, i): Pt => [2 + (i / (values.length - 1)) * (W - 6), Y(v)])
  const e = P[P.length - 1]
  const up = values[values.length - 1] > values[0]
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden className="shrink-0">
      <defs><linearGradient id={`sp-${id}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
      <path d={`${smooth(P)}L${e[0]},${H}L${P[0][0]},${H}Z`} fill={`url(#sp-${id})`} />
      <path d={smooth(P)} fill="none" stroke={TONE.paper} strokeWidth="1.5" strokeLinecap="round" />
      <circle cx={e[0]} cy={e[1]} r="3" fill={up ? TONE.amber : TONE.paper} stroke="rgb(0 0 0 / .35)" />
    </svg>
  )
}

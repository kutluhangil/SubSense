/** Building blocks of the signed-in panel: page head, card, counting numbers, empty state. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '../../core/lib/cn'
import { Accent } from '../landing/accent'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Eyebrow, a heading whose last words are set in the italic accent, one sentence, actions on the right. */
export function PanelHead({ eyebrow, title, accent, lede, actions }: { eyebrow: string; title: string; accent: string; lede?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="pn-head">
      <div className="pn-rise min-w-0" style={{ '--i': 0 } as CSSProperties}>
        <p className="pd-eyebrow">{eyebrow}</p>
        <h1><Accent text={title} word={accent} /></h1>
        {lede && <p className="pn-lede">{lede}</p>}
      </div>
      {actions && <div className="pn-actions pn-rise" style={{ '--i': 1 } as CSSProperties}>{actions}</div>}
    </header>
  )
}

/** A card that rises in with the page (`i` sets its turn) and lights up under the pointer. */
export function Card({ title, meta, action, i = 0, lift, className, style, children }: {
  title?: ReactNode; meta?: ReactNode; action?: ReactNode; i?: number; lift?: boolean; className?: string; style?: CSSProperties; children: ReactNode
}) {
  return (
    <section
      className={cn('pn-card pn-rise', lift && 'pn-card--lift', className)}
      style={{ '--i': i, ...style } as CSSProperties}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
    >
      {(title || meta || action) && (
        <div className="pn-card-head">
          {title && <h2>{title}</h2>}
          {action ?? (meta && <span className="pn-meta">{meta}</span>)}
        </div>
      )}
      {children}
    </section>
  )
}

/** Animates a number from where it was to where it is (ease-out, about a second). */
export function useCountUp(value: number, ms = 950) {
  const [shown, setShown] = useState(() => (reduced() ? value : 0))
  const from = useRef(shown)
  useEffect(() => {
    if (reduced()) return setShown(value)
    const start = performance.now()
    const a = from.current
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min((now - start) / ms, 1)
      const v = a + (value - a) * (1 - Math.pow(1 - p, 4))
      from.current = v
      setShown(v)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return shown
}

/** A formatted figure that counts up. */
export function Count({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const n = useCountUp(value)
  return <span className={cn('num', className)} aria-label={format(value)}><span aria-hidden>{format(n)}</span></span>
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="pn-rise flex flex-col items-center px-6 py-14 text-center" style={{ '--i': 2 } as CSSProperties}>
      <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden className="text-[var(--ink-3)]">
        <circle cx="36" cy="36" r="27" stroke="currentColor" strokeDasharray="2 5" />
        <circle cx="36" cy="36" r="14" stroke="currentColor" />
        <circle cx="55" cy="17" r="4" fill="currentColor" />
      </svg>
      <p className="mt-5 text-[19px] font-medium tracking-[-0.02em] text-[var(--ink)]">{title}</p>
      {text && <p className="mt-2 max-w-[30em] text-[15px] text-[var(--ink-2)]">{text}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}

/**
 * Landing hero, adapted from the unlimited-design-hero component (21st.dev) to the stone-and-ink
 * public face. Two headline rows, each with an inline pill: product screens that turn over on their
 * own, and a running strip of the services SubSense prices. The typed status badge replays the
 * entrance when clicked; the CTA opens "how do you want to start?", where both paths are free.
 * The original's invented customer avatars are replaced by real service logos.
 */
import { Fragment, useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../../core/lib/cn'
import { WavesBackground } from './waves'

export interface HeroSlide { id: string; title: string; src: string }
export interface HeroLogo { name: string; src: string; tile: string }
export interface HeroPath { id: string; name: string; price: string; cadence: string; description: string; badge?: string; features: string[]; action: string }

export interface HeroCopy {
  status: string
  replay: string
  rows: [[string, string], [string, string]]
  sub: [string, string]
  cta: string
  logosCaption: string
  meta: string
  modalTitle: string
  modalSub: string
  close: string
  picked: (name: string) => string
  slidesLabel: (title: string) => string
  logosLabel: string
}

interface Props {
  copy: HeroCopy
  slides: HeroSlide[]
  logos: HeroLogo[]
  paths: HeroPath[]
  dark: boolean
  onPick: (path: HeroPath) => void
  slideIntervalMs?: number
  marqueeSec?: number
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const on = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return reduced
}

/** A headline segment whose characters unblur into place one by one, without moving the layout. */
function Typed({ text, delay, stagger, className, still }: { text: string; delay: number; stagger: number; className: string; still: boolean }) {
  if (still) return <span className={className}>{text}</span>
  return (
    <span aria-label={text} className={cn('inline-flex whitespace-pre', className)}>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden className="inline-block" style={{ animation: `udh-char-in .42s ${EASE} ${delay + i * stagger}s both` }}>
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </span>
  )
}

/** Character-stream typewriter; the untyped rest is reserved invisibly so the width never jumps. */
function Typewriter({ text, startMs, speedMs, cursor = true, still, className }: { text: string; startMs: number; speedMs: number; cursor?: boolean; still: boolean; className?: string }) {
  const [count, setCount] = useState(still ? text.length : 0)
  useEffect(() => {
    if (still) return void setCount(text.length)
    setCount(0)
    let timer: ReturnType<typeof setInterval> | undefined
    const start = setTimeout(() => {
      let i = 0
      timer = setInterval(() => {
        setCount(++i)
        if (i >= text.length) clearInterval(timer)
      }, speedMs)
    }, startMs)
    return () => (clearTimeout(start), clearInterval(timer))
  }, [text, startMs, speedMs, still])
  return (
    <span className={cn('relative inline-block', className)} aria-label={text}>
      <span aria-hidden>{text.slice(0, count)}</span>
      {cursor && count < text.length && <span aria-hidden className="ml-px inline-block h-[.88em] w-[1.5px] translate-y-[1.5px] bg-[var(--amber)] align-baseline" style={{ animation: 'udh-cursor-blink .55s linear infinite' }} />}
      <span aria-hidden className="pointer-events-none select-none opacity-0">{text.slice(count)}</span>
    </span>
  )
}

const word = 'text-[clamp(44px,8.4vw,96px)] leading-[1.02]'
const pillBox = 'relative inline-flex h-[72px] w-[96px] shrink-0 overflow-hidden rounded-[26px] border-[2.5px] border-[var(--ink)] sm:h-[96px] sm:w-[128px] sm:rounded-[33px] md:h-[108px] md:w-[144px] md:rounded-[37px]'
const pillShadow = '6px 9px 16px rgb(0 0 0 / .22), 2px 3px 5px rgb(0 0 0 / .16), 1.5px 1.5px 0 var(--ink)'

export function LandingHero({ copy, slides, logos, paths, dark, onPick, slideIntervalMs = 2800, marqueeSec = 22 }: Props) {
  const id = useId()
  const still = useReducedMotion()
  const [slide, setSlide] = useState(0)
  const [hoverPill, setHoverPill] = useState(false)
  const [pill1In, setPill1In] = useState(false)
  const [pill2In, setPill2In] = useState(false)
  const [cycle, setCycle] = useState(0)
  const [modal, setModal] = useState<'closed' | 'open' | 'closing'>('closed')
  const [selected, setSelected] = useState(paths[0]?.id)
  const [picked, setPicked] = useState<HeroPath | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const closeBtn = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLButtonElement>(null)

  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const next = useCallback(() => setSlide((s) => (slides.length > 1 ? (s + 1) % slides.length : s)), [slides.length])

  const close = useCallback(() => {
    if (still) setModal('closed')
    else (setModal('closing'), later(() => setModal('closed'), 220))
    opener.current?.focus()
  }, [still])

  useEffect(() => {
    if (modal !== 'open') return
    closeBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [modal, close])

  useEffect(() => {
    if (still || hoverPill || modal !== 'closed' || slides.length < 2) return
    const t = setInterval(next, slideIntervalMs)
    return () => clearInterval(t)
  }, [still, hoverPill, modal, slides.length, slideIntervalMs, next])

  const pick = (p: HeroPath) => {
    setPicked(p)
    later(() => (setModal('closed'), onPick(p)), still ? 0 : 520)
  }

  const replay = () => (setPill1In(false), setPill2In(false), setCycle((c) => c + 1))

  const [[topL, topR], [botL, botR]] = copy.rows
  const strip = [...logos, ...logos, ...logos]
  let w = 0
  const words = (line: string, offset: number): ReactNode =>
    line.split(' ').map((t, i, all) => (
      <Fragment key={`${offset}-${i}`}>
        <span className="inline-block" style={still ? undefined : { animation: `udh-word-in .36s ${EASE} ${1.02 + w++ * 0.036}s both` }}>{t}</span>
        {i < all.length - 1 ? ' ' : ''}
      </Fragment>
    ))

  return (
    <section id="top" aria-labelledby={`${id}-h`} className="relative isolate flex min-h-[max(640px,100svh)] w-full flex-col items-center justify-center overflow-hidden px-4 pb-28 pt-28 sm:pb-20">
      <WavesBackground dark={dark} still={still} />

      <div key={cycle} className="relative z-10 mx-auto flex w-full max-w-[1100px] flex-col items-center">
        <button type="button" onClick={replay} title={copy.replay} aria-live="polite"
          style={still ? undefined : { animation: `udh-badge-in .52s ${EASE} both` }}
          className="pd-glass mb-10 inline-flex h-[42px] items-center gap-[10px] rounded-full px-[18px] sm:mb-11">
          <span className="relative flex size-[6px] shrink-0">
            {!still && <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--yes)] opacity-60" />}
            <span className="relative inline-flex size-[6px] rounded-full bg-[var(--yes)]" />
          </span>
          <Typewriter text={picked ? copy.picked(picked.name) : copy.status} startMs={110} speedMs={22} still={still}
            className="text-[14px] font-medium leading-none tracking-[-0.018em] text-[var(--ink)] tabular-nums" />
        </button>

        <h1 id={`${id}-h`} className="flex flex-col items-center text-center !font-medium !tracking-[-0.05em]">
          <span className="flex flex-wrap items-center justify-center gap-x-[clamp(14px,2.6vw,30px)] gap-y-3">
            <Typed text={topL} delay={0.14} stagger={0.028} still={still} className={cn(word, 'text-[var(--ink)]')} />
            <button type="button" onClick={next} onMouseEnter={() => setHoverPill(true)} onMouseLeave={() => setHoverPill(false)} onAnimationEnd={() => setPill1In(true)}
              aria-label={copy.slidesLabel(slides[slide]?.title ?? '')}
              className={cn(pillBox, 'cursor-pointer bg-[var(--stage)] p-0', !still && pill1In && 'udh-pill-1')}
              style={{ boxShadow: pillShadow, ...(still ? { transform: 'rotate(-0.8deg) skewX(3.5deg)' } : !pill1In ? { animation: `udh-pill1-in .62s ${EASE} .34s both` } : undefined) }}>
              <span className="flex size-full flex-col" style={{ transform: `translateY(-${slide * 100}%)`, transition: still ? 'none' : `transform .56s ${EASE}` }}>
                {slides.map((s) => (
                  <img key={s.id} src={s.src} alt="" draggable={false} className="size-full shrink-0 select-none object-cover object-top" />
                ))}
              </span>
              <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/20" />
            </button>
            <Typed text={topR} delay={0.44} stagger={0.03} still={still} className={cn(word, 'text-[var(--ink-3)]')} />
          </span>

          <span className="mt-3 flex flex-wrap items-center justify-center gap-x-[clamp(14px,2.6vw,30px)] gap-y-3 sm:mt-5">
            <Typed text={botL} delay={0.56} stagger={0.032} still={still} className={cn(word, 'text-[var(--ink-3)]')} />
            <span role="img" aria-label={copy.logosLabel} onAnimationEnd={() => setPill2In(true)}
              className={cn(pillBox, 'items-center bg-[#151514]', !still && pill2In && 'udh-pill-2')}
              style={{ boxShadow: pillShadow, ...(still ? { transform: 'rotate(-0.6deg) skewX(3.5deg)' } : !pill2In ? { animation: `udh-pill2-in .62s ${EASE} .64s both` } : undefined) }}>
              <span className="flex items-center gap-[12px] pr-[12px]" style={still ? undefined : { animation: `udh-marquee ${marqueeSec}s linear infinite` }}>
                {strip.map((l, i) => (
                  <span key={i} className="grid size-[40px] shrink-0 place-items-center overflow-hidden rounded-[11px] sm:size-[48px] sm:rounded-[13px]" style={{ background: l.tile }}>
                    <img src={l.src} alt="" draggable={false} className="size-[70%] object-contain" />
                  </span>
                ))}
              </span>
              <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]"
                style={{ background: 'linear-gradient(90deg, rgb(21 21 20 / .7) 0%, transparent 20%, transparent 80%, rgb(21 21 20 / .7) 100%)', boxShadow: 'inset 0 1px 1px rgb(255 255 255 / .12)' }} />
            </span>
            <Typed text={botR} delay={0.72} stagger={0.024} still={still} className={cn(word, 'accent text-[var(--ink)] !tracking-[-0.02em]')} />
          </span>
        </h1>

        <p className="mt-10 max-w-[420px] text-center text-[clamp(15px,1.2vw,17px)] leading-[1.5] tracking-[-0.012em] text-[var(--ink-2)] sm:mt-12">
          {words(copy.sub[0], 0)}
          <br />
          {words(copy.sub[1], 1)}
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 sm:mt-12">
          <div className="pd-glass rounded-full p-[6px]" style={still ? undefined : { animation: `udh-cta-in .56s ${EASE} 1.24s both` }}>
            <button ref={opener} type="button" onClick={() => setModal('open')} aria-haspopup="dialog"
              className="group relative flex h-[50px] min-w-[196px] items-center justify-between gap-6 overflow-hidden rounded-full bg-[var(--ink)] pl-[24px] pr-[18px] text-[15px] font-medium tracking-[-0.015em] text-[var(--bg)] transition-transform duration-200 active:scale-[.985]">
              <span aria-hidden className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ background: dark ? 'linear-gradient(90deg,#fff 0%,#e4e2dc 48%,#fff 100%)' : 'linear-gradient(90deg,#474643 0%,#242423 46%,#52504c 100%)' }} />
              <span className="relative">{picked ? copy.picked(picked.name) : copy.cta}</span>
              <span aria-hidden className="arrow relative transition-transform duration-300 group-hover:translate-x-[3px]">→</span>
            </button>
          </div>

          <div className="flex flex-col items-start">
            <div className="flex items-center -space-x-[6px]" aria-hidden>
              {logos.slice(0, 5).map((l, i) => (
                <span key={l.name} title={l.name} className="relative grid size-[30px] shrink-0 place-items-center overflow-hidden rounded-full ring-[1.5px] ring-[var(--bg)]"
                  style={{ zIndex: i + 1, background: l.tile, animation: still ? undefined : `udh-avatar-in .4s ${EASE} ${1.32 + i * 0.055}s both` }}>
                  <img src={l.src} alt="" className="size-[64%] object-contain" />
                </span>
              ))}
            </div>
            <Typewriter text={copy.logosCaption} startMs={1480} speedMs={26} cursor={false} still={still} className="mt-[6px] pl-[2px] text-[12.5px] leading-none tracking-[-0.01em] text-[var(--ink-3)]" />
          </div>
        </div>
      </div>

      <p className="pd-hero-meta absolute bottom-6 left-0 right-0 z-10 hidden text-center text-[12px] tracking-[0.02em] text-[var(--ink-3)] sm:block">{copy.meta}</p>

      {modal !== 'closed' && (
        <div role="dialog" aria-modal="true" aria-labelledby={`${id}-m`} onClick={(e) => e.target === e.currentTarget && close()}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[3px]"
          style={still ? undefined : { animation: `${modal === 'closing' ? 'udh-backdrop-out' : 'udh-backdrop-in'} .2s ease both` }}>
          <div className="relative max-h-[calc(100dvh-32px)] w-full max-w-[660px] overflow-y-auto rounded-[28px] bg-[var(--bg)] p-6 text-[var(--ink)] shadow-2xl ring-1 ring-[var(--line)] sm:p-8"
            style={still ? undefined : { animation: `${modal === 'closing' ? 'udh-modal-out' : 'udh-modal-in'} .24s ${EASE} both` }}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="pd-eyebrow !mb-3">{copy.status}</p>
                <h2 id={`${id}-m`} className="text-[clamp(28px,3.4vw,36px)] !leading-[1] !tracking-[-0.04em]">{copy.modalTitle}</h2>
                <p className="mt-3 text-[15px] text-[var(--ink-2)]">{copy.modalSub}</p>
              </div>
              <button ref={closeBtn} type="button" onClick={close} aria-label={copy.close}
                className="grid size-10 shrink-0 place-items-center rounded-full text-[var(--ink-2)] shadow-[inset_0_0_0_1px_var(--line-2)] transition-colors hover:bg-[var(--ink)] hover:text-[var(--bg)]">
                <X size={17} strokeWidth={2} />
              </button>
            </div>

            <div role="radiogroup" aria-label={copy.modalTitle} className="mt-7 grid gap-4 sm:grid-cols-2">
              {paths.map((p) => {
                const on = selected === p.id
                return (
                  <div key={p.id} role="radio" aria-checked={on} tabIndex={0} onClick={() => setSelected(p.id)}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setSelected(p.id))}
                    className={cn('flex cursor-pointer flex-col justify-between rounded-[22px] p-5 transition-shadow', on ? 'bg-[var(--bg-3)] shadow-[inset_0_0_0_1.5px_var(--ink)]' : 'bg-[var(--bg-2)] shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--line-2)]')}>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[16px] font-semibold tracking-[-0.02em]">{p.name}</span>
                        {p.badge && <span className="pd-pill pd-pill--soon !h-6 !text-[11.5px]">{p.badge}</span>}
                      </div>
                      <p className="mt-2 flex items-baseline gap-1.5">
                        <span className="text-[34px] font-medium tracking-[-0.04em] tabular-nums">{p.price}</span>
                        <span className="text-[13px] text-[var(--ink-3)]">{p.cadence}</span>
                      </p>
                      <p className="mt-2 text-[13.5px] leading-[1.45] text-[var(--ink-2)]">{p.description}</p>
                      <ul className="mt-4 space-y-2 border-t border-[var(--line)] pt-3 text-[13px]">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-2.5"><span className="pd-dot-yes mt-[6px]" />{f}</li>
                        ))}
                      </ul>
                    </div>
                    <button type="button" onClick={(e) => (e.stopPropagation(), setSelected(p.id), pick(p))}
                      className={cn('mt-5 h-11 w-full rounded-full text-[14px] font-medium transition-colors', on ? 'bg-[var(--ink)] text-[var(--bg)]' : 'shadow-[inset_0_0_0_1px_var(--line-2)] hover:bg-[var(--ink)] hover:text-[var(--bg)]')}>
                      {picked?.id === p.id ? '✓' : p.action}
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

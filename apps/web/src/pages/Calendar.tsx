import { useMemo, useState, type CSSProperties } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '../core/store/app'
import { useMoney } from '../core/lib/useMoney'
import { useI } from '../ui/strings'
import { Glyph, monthCharges, useOverlay } from '../ui/kit'
import { monthName } from '../ui/when'
import { Card, Count, PanelHead } from '../ui/panel/parts'
import { usePageLabel } from '../ui/panel/shell'

export function Calendar() {
  const { t, lang, days, tStatus } = useI()
  const subs = useApp((s) => s.subscriptions)
  const { fmt, priceOf } = useMoney()
  const show = useOverlay((s) => s.show)
  const label = usePageLabel('calendar')
  const today = useMemo(() => new Date(), [])
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() })
  const [picked, setPicked] = useState<number | null>(today.getDate())

  const charges = useMemo(() => monthCharges(subs, cursor.y, cursor.m, priceOf), [subs, cursor, priceOf])
  const total = charges.reduce((a, c) => a + c.amount, 0)
  const len = new Date(cursor.y, cursor.m + 1, 0).getDate()
  const lead = (new Date(cursor.y, cursor.m, 1).getDay() + 6) % 7
  const weekdays = [...days.slice(1), days[0]]
  const isToday = (d: number) => cursor.y === today.getFullYear() && cursor.m === today.getMonth() && d === today.getDate()
  const shift = (n: number) => {
    const d = new Date(cursor.y, cursor.m + n, 1)
    setCursor({ y: d.getFullYear(), m: d.getMonth() })
    setPicked(null)
  }
  const byDay = new Map<number, typeof charges>()
  for (const c of charges) byDay.set(c.day, [...(byDay.get(c.day) ?? []), c])
  const busiest = [...byDay.entries()].sort((a, b) => b[1].reduce((s, c) => s + c.amount, 0) - a[1].reduce((s, c) => s + c.amount, 0))[0]
  const dayCharges = picked ? byDay.get(picked) ?? [] : []
  const month = monthName(cursor.y, cursor.m, lang)
  const dayTitle = (d: number) => new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', { day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(cursor.y, cursor.m, d))

  return (
    <>
      <PanelHead eyebrow={label} title={t('pn.cal.title')} accent={t('pn.cal.accent')} lede={t('cal.lede', { amount: fmt(total), month })} />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <Card i={2} className="sm:!p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <h2 className="text-[clamp(1.5rem,1.2rem+1vw,2.1rem)] font-medium capitalize tracking-[-0.035em]">{monthName(cursor.y, cursor.m, lang, true)}</h2>
            <div className="flex items-center gap-1">
              {(cursor.y !== today.getFullYear() || cursor.m !== today.getMonth()) && (
                <button type="button" className="pn-chip mr-1" onClick={() => (setCursor({ y: today.getFullYear(), m: today.getMonth() }), setPicked(today.getDate()))}>{t('pn.cal.today')}</button>
              )}
              <button type="button" onClick={() => shift(-1)} className="pn-tool !h-10 !min-w-10" aria-label={t('cal.prev')}><ChevronLeft size={19} strokeWidth={2} /></button>
              <button type="button" onClick={() => shift(1)} className="pn-tool !h-10 !min-w-10" aria-label={t('cal.next')}><ChevronRight size={19} strokeWidth={2} /></button>
            </div>
          </div>
          <div key={`${cursor.y}-${cursor.m}`} className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {weekdays.map((w, i) => <span key={i} className="pb-2 text-center text-[11.5px] font-medium uppercase tracking-[0.08em] text-[var(--ink-3)]">{w}</span>)}
            {Array.from({ length: lead }, (_, i) => <span key={'x' + i} />)}
            {Array.from({ length: len }, (_, i) => {
              const d = i + 1
              const items = byDay.get(d) ?? []
              const sel = picked === d
              const sum = items.reduce((a, c) => a + c.amount, 0)
              return (
                <button key={d} type="button" onClick={() => setPicked(d)} aria-pressed={sel} aria-label={`${d}${items.length ? ': ' + items.map((c) => c.name).join(', ') : ''}`}
                  style={{ '--i': d } as CSSProperties}
                  className={`pn-drop group relative flex aspect-square flex-col rounded-[14px] p-1.5 text-left transition-[background-color,box-shadow,transform] duration-300 sm:aspect-[1.1] sm:p-2.5 ${sel ? 'bg-[var(--ink)] text-[var(--bg)] shadow-[var(--lift)]' : items.length ? 'bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] hover:bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]' : 'hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)]'}`}>
                  <span className={`num text-[13px] sm:text-[15px] ${sel ? 'font-semibold' : isToday(d) ? 'font-semibold underline decoration-[var(--amber)] decoration-2 underline-offset-4' : items.length ? 'font-medium' : 'text-[var(--ink-3)]'}`}>{d}</span>
                  {items.length > 0 && (
                    <span className="mt-auto flex items-end justify-between gap-1">
                      <span className="flex -space-x-1.5 max-sm:hidden">{items.slice(0, 3).map((c) => <span key={c.id} className="rounded-[7px] ring-2 ring-[var(--bg-3)]"><Glyph name={c.name} size={18} color={c.color} /></span>)}</span>
                      <span className="flex gap-0.5 sm:hidden">{items.slice(0, 3).map((c) => <span key={c.id} className="size-1.5 rounded-full" style={{ background: c.trial ? 'var(--ink-3)' : c.color }} />)}</span>
                      <span className={`num truncate text-[11px] max-md:hidden ${sel ? 'opacity-80' : 'text-[var(--ink-3)]'}`}>{sum ? fmt(sum) : ''}</span>
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </Card>

        <div className="grid content-start gap-4">
          <Card i={3} title={picked ? <span className="capitalize">{dayTitle(picked)}</span> : t('pn.cal.pick')}>
            {picked === null ? <p className="text-[14.5px] text-[var(--ink-3)]">{t('pn.cal.pickHint')}</p> : dayCharges.length === 0 ? <p className="text-[14.5px] text-[var(--ink-3)]">{t('cal.empty')}</p> : (
              <div className="pn-rows -mx-3">
                {dayCharges.map((c, i) => (
                  <button key={c.id} type="button" onClick={() => show({ kind: 'editor', id: c.id })} className="pn-row pn-rise" style={{ '--i': i } as CSSProperties}>
                    <Glyph name={c.name} size={38} color={c.color} />
                    <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{c.name}</span>
                    <span className="num text-[15px]">{c.trial ? tStatus('Trial') : fmt(c.amount)}</span>
                  </button>
                ))}
              </div>
            )}
          </Card>

          <Card i={4} title={<span className="capitalize">{t('pn.cal.summary', { month })}</span>}>
            <div className="grid grid-cols-2 gap-4">
              <div><p className="pn-label">{t('pn.cal.total')}</p><Count value={total} format={(n) => fmt(n)} className="mt-2 block text-[26px] font-medium tracking-[-0.03em]" /></div>
              <div><p className="pn-label">{t('pn.cal.renewals')}</p><Count value={charges.length} format={(n) => String(Math.round(n))} className="mt-2 block text-[26px] font-medium tracking-[-0.03em]" /></div>
            </div>
            {busiest && (
              <p className="mt-5 border-t border-[var(--line)] pt-4 text-[14px] text-[var(--ink-2)]">
                {t('pn.cal.busiest', { day: busiest[0], amount: fmt(busiest[1].reduce((s, c) => s + c.amount, 0)) })}
              </p>
            )}
            {charges.length > 0 && (
              <ul className="mt-4 space-y-2.5">
                {charges.slice(0, 6).map((c) => (
                  <li key={c.id + c.day} className="flex items-center gap-3 text-[14px]">
                    <span className="num w-6 text-right text-[var(--ink-3)]">{c.day}</span>
                    <span className="size-1.5 rounded-full" style={{ background: c.color }} />
                    <span className="min-w-0 flex-1 truncate">{c.name}</span>
                    <span className="num text-[var(--ink-2)]">{c.trial ? tStatus('Trial') : fmt(c.amount)}</span>
                  </li>
                ))}
                {charges.length > 6 && <li className="pl-9 text-[13px] text-[var(--ink-3)]">{t('pn.cal.more', { n: charges.length - 6 })}</li>}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}

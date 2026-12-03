import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { CalendarDays, Plus } from 'lucide-react'
import { useApp } from '../core/store/app'
import { useCloud, resendVerification } from '../core/lib/cloud'
import { useMoney } from '../core/lib/useMoney'
import { budgetAlerts, categoryOverlap, categoryTotals, computeTotals, monthlyProjection, trialsEndingSoon, upcoming } from '../core/lib/derive'
import { categoryColor } from '../core/lib/categories'
import { convert, formatMoney, monthlyAmount } from '../core/lib/format'
import type { Subscription } from '../core/types'
import { useI } from '../ui/strings'
import { Glyph, GroupTitle, Rings, go, monthCharges, useFlash, useOverlay } from '../ui/kit'
import { monthName, relWhen } from '../ui/when'
import { Card, Count, Empty, PanelHead } from '../ui/panel/parts'
import { Capsules, DotFigure, Mirror, Spark, Stream, TickBar, TickGauge, TipProvider, Tile, TONE, useWidth, type TipRow } from '../ui/panel/bento'
import { usePageLabel } from '../ui/panel/shell'

/** The dashboard grid. Also rendered read-only inside the landing page's Mac window. */
export function OverviewBoard({ subs, onPick, preview = false }: { subs: Subscription[]; onPick?: (id: string) => void; preview?: boolean }) {
  const { t, lang, tCat, days } = useI()
  const { base, rates, fmt, priceOf } = useMoney()
  const now = useMemo(() => new Date(), [])
  const soon = upcoming(subs, 30).slice(0, 7)
  const cats = categoryTotals(subs, base, rates)
  const totals = computeTotals(subs, base, rates)
  const charges = useMemo(() => monthCharges(subs, now.getFullYear(), now.getMonth(), priceOf), [subs, now, priceOf])
  const len = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const lead = (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7
  const weekdays = [...days.slice(1), days[0]]
  const Row = onPick ? 'button' : 'div'

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="card p-5 md:row-span-2">
        <GroupTitle>{t('ov.upcoming')}</GroupTitle>
        {soon.length === 0 ? <p className="px-1 py-6 text-[15px] text-label-3">{t('ov.noneSoon')}</p> : (
          <div className="-mx-2">
            {soon.map((s) => (
              <Row key={s.id} type={onPick ? 'button' : undefined} onClick={onPick ? () => onPick(s.id) : undefined} className="row with-icon rounded-[14px] px-2">
                <Glyph name={s.name} size={40} color={s.brandColor} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-medium text-label">{s.name}</span>
                  <span className="block truncate text-[13.5px] text-label-3">{relWhen(s.nextDate, lang)}</span>
                </span>
                <span className="num text-[16px] font-medium text-label">{fmt(priceOf(s))}</span>
              </Row>
            ))}
          </div>
        )}
      </section>

      <section className="card p-5">
        <GroupTitle>{t('ov.categories')}</GroupTitle>
        {cats.length === 0 ? <p className="px-1 py-6 text-[15px] text-label-3">{t('in.empty')}</p> : (
          <div className="flex items-center gap-6 px-1 pt-1">
            <Rings size={preview ? 132 : 150} items={cats.slice(0, 3).map((c) => ({ value: c.pct / 100, color: categoryColor(c.category), label: tCat(c.category) }))} />
            <ul className="min-w-0 flex-1 space-y-2.5">
              {cats.slice(0, 4).map((c) => (
                <li key={c.category} className="flex items-center gap-2.5 text-[14.5px]">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: categoryColor(c.category) }} />
                  <span className="min-w-0 flex-1 truncate text-label-2">{tCat(c.category)}</span>
                  <span className="num font-medium text-label">{Math.round(c.pct)}%</span>
                </li>
              ))}
              <li className="pt-1 text-[13px] text-label-3">{fmt(totals.monthly)} {t('ov.perMonth')}</li>
            </ul>
          </div>
        )}
      </section>

      <section className="card p-5">
        <GroupTitle action={<span className="num text-[14px] text-label-3">{fmt(charges.reduce((a, c) => a + c.amount, 0))}</span>}>
          <span className="capitalize">{monthName(now.getFullYear(), now.getMonth(), lang)}</span>
        </GroupTitle>
        <div className="grid grid-cols-7 gap-y-1.5 text-center">
          {weekdays.map((w, i) => <span key={i} className="text-[11px] font-medium text-label-3">{w}</span>)}
          {Array.from({ length: lead }, (_, i) => <span key={'x' + i} />)}
          {Array.from({ length: len }, (_, i) => {
            const d = i + 1
            const items = charges.filter((c) => c.day === d)
            const today = d === now.getDate()
            return (
              <span key={d} className="flex flex-col items-center gap-0.5">
                <span className={`num grid size-7 place-items-center rounded-full text-[13px] ${today ? 'bg-tint font-semibold text-on-tint' : items.length ? 'font-semibold text-label' : 'text-label-3'}`}>{d}</span>
                <span className="flex h-1.5 gap-0.5">{items.slice(0, 3).map((c) => <span key={c.id} className="size-1.5 rounded-full" style={{ background: c.color }} />)}</span>
              </span>
            )
          })}
        </div>
      </section>
    </div>
  )
}

/** Puts values into a sentence template, the values set in ink. */
function fill(tpl: string, vals: Record<string, ReactNode>) {
  return tpl.split(/(\{\w+\})/).map((part, i) => {
    const k = part.match(/^\{(\w+)\}$/)?.[1]
    return k ? <strong key={i} className="num font-medium text-[var(--ink)]">{vals[k]}</strong> : part
  })
}

const LAYER = [TONE.paper, TONE.stone, TONE.amber, '#6b6862']
type Range = 6 | 12 | 24

export function Overview() {
  const { t, lang, tCat } = useI()
  const subs = useApp((s) => s.subscriptions)
  const budgets = useApp((s) => s.settings.budgetLimits)
  const priceAlerts = useApp((s) => s.priceAlerts)
  const dismissPriceAlerts = useApp((s) => s.dismissPriceAlerts)
  const loadSample = useApp((s) => s.loadSampleData)
  const cloud = useCloud()
  const { base, rates, fmt, priceOf } = useMoney()
  const show = useOverlay((s) => s.show)
  const label = usePageLabel('overview')
  const [sent, markSent] = useFlash()
  const [range, setRange] = useState<Range>(12)
  const [figRef, figW] = useWidth<HTMLDivElement>()
  const [streamRef, streamW] = useWidth<HTMLDivElement>()
  const [flowRef, flowW] = useWidth<HTMLDivElement>()
  const [weekRef, weekW] = useWidth<HTMLDivElement>()
  const now = useMemo(() => new Date(), [])
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'

  const live = useMemo(() => subs.filter((s) => s.status !== 'Inactive'), [subs])
  const totals = computeTotals(subs, base, rates)
  const soon = upcoming(subs, 30)
  const next = soon[0]
  const cats = categoryTotals(subs, base, rates)
  const charges = useMemo(() => monthCharges(subs, now.getFullYear(), now.getMonth(), priceOf), [subs, now, priceOf])
  const name = cloud.name?.split(' ')[0]

  const alerts: { key: string; text: string; tone: string }[] = []
  for (const b of budgetAlerts(subs, budgets, base, rates)) {
    const limit = budgets[b.category]
    alerts.push({ key: 'b' + b.category, tone: 'var(--amber)', text: t('ov.overBudget', { cat: tCat(b.category), spent: fmt(limit + b.over), limit: fmt(limit) }) })
  }
  const overlap = categoryOverlap(subs, base, rates)
  if (overlap?.category) alerts.push({ key: 'o', tone: 'var(--ink)', text: t('ov.overlap', { count: overlap.count, cat: tCat(overlap.category), amount: fmt(overlap.savings) }) })
  for (const s of trialsEndingSoon(subs)) alerts.push({ key: 't' + s.id, tone: 'var(--amber)', text: t('ov.trialEnds', { name: s.name, when: relWhen(s.trialEndDate!, lang), amount: fmt(s.price, s.currency) }) })
  for (const p of priceAlerts) alerts.push({ key: 'p' + p.id, tone: 'var(--red)', text: t('ov.priceUp', { name: p.name, price: formatMoney(convert(p.toUsd, 'USD', base, rates), base) }) })

  const head = (
    <PanelHead eyebrow={label}
      title={name ? t('pn.ov.hello', { name }) : t('pn.ov.title')} accent={name ? `${name}.` : t('pn.ov.accent')}
      lede={subs.length ? <>{fill(t('ov.sentence'), { month: fmt(totals.monthly), year: fmt(totals.annual), n: totals.activeCount })} {next ? fill(t('ov.next'), { name: next.name, when: relWhen(next.nextDate, lang) }) : t('ov.noneSoon')}</> : t('ov.emptyText')}
      actions={subs.length > 0 && <>
        <button type="button" className="pd-btn pd-btn--ghost !h-11" onClick={() => go('calendar')}><CalendarDays size={17} strokeWidth={1.9} />{t('ov.calendar')}</button>
        <button type="button" className="pd-btn !h-11 pn-only-wide" onClick={() => show({ kind: 'editor' })}><Plus size={18} strokeWidth={2.2} />{t('ov.add')}</button>
      </>} />
  )

  const verify = cloud.uid && !cloud.verified && cloud.providers.includes('password') && (
    <p className="pn-rise mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[16px] bg-[var(--amber-soft)] px-4 py-3 text-[14px] text-[var(--ink)]">
      <span className="size-1.5 rounded-full bg-[var(--amber)]" />{t('ov.verify')}
      <button type="button" className="font-medium underline underline-offset-4" onClick={() => resendVerification().then(markSent).catch(() => {})}>{sent ? t('ov.sent') : t('ov.resend')}</button>
    </p>
  )

  if (!subs.length) {
    return (
      <>
        {head}
        {verify}
        <Card i={2}>
          <Empty title={t('ov.emptyTitle')} text={t('pn.ov.emptyHint')} action={<>
            <button type="button" className="pd-btn" onClick={() => show({ kind: 'editor' })}><Plus size={18} strokeWidth={2.2} />{t('ov.add')}</button>
            <button type="button" className="pd-btn pd-btn--ghost" onClick={loadSample}>{t('ov.sample')}</button>
          </>} />
        </Card>
      </>
    )
  }

  // Whole amounts read better on tiles; compact ones label the charts.
  const whole = (v: number) => formatMoney(Math.round(v), base, { decimals: 0 })
  const sym = formatMoney(0, base, { decimals: 0 }).replace(/[\d\s.,-]/g, '')
  const compact = (v: number) => (v >= 1000 ? `${sym}${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}${lang === 'tr' ? 'B' : 'K'}` : whole(v))
  const shortMonth = (y: number, m: number, year = false) => new Intl.DateTimeFormat(locale, { month: 'short', ...(year ? { year: '2-digit' } : {}) }).format(new Date(y, m, 1))

  // Stream: the next months, split into the three biggest categories and the rest.
  const top = cats.slice(0, 3).map((c) => c.category)
  const groups = top.map((c, k) => ({ key: c, label: tCat(c), color: LAYER[k], subs: live.filter((s) => s.category === c) }))
  const rest = live.filter((s) => !top.includes(s.category))
  if (rest.length) groups.push({ key: 'other', label: t('bn.other'), color: LAYER[3], subs: rest })
  const proj = monthlyProjection(live, base, rates, range)
  const layers = groups.map((g) => ({ key: g.key, label: g.label, color: g.color, values: monthlyProjection(g.subs, base, rates, range).map((m) => m.amount) }))
  const streamLabels = proj.map((m) => shortMonth(m.year, m.month, range === 24))
  const ahead = proj.reduce((a, m) => a + m.amount, 0)
  const peak = proj.reduce((a, m) => (m.amount > a.amount ? m : a), proj[0])

  // Split: share of the monthly total per group.
  const parts = groups.map((g) => {
    const amount = g.subs.reduce((a, s) => a + monthlyAmount(priceOf(s), s.cycle), 0)
    return { ...g, amount, share: totals.monthly ? amount / totals.monthly : 0 }
  })

  // This month: what is still to come, and on which days.
  const len = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const left = charges.filter((c) => c.day >= now.getDate())
  const chargeDays = new Set(charges.map((c) => c.day - 1))

  // Budgets set for categories in use; otherwise the biggest single subscriptions.
  const monthlyOf = (s: Subscription) => monthlyAmount(priceOf(s), s.cycle)
  const budgetRows = cats.filter((c) => budgets[c.category] > 0).slice(0, 2).map((c) => ({ key: c.category, label: tCat(c.category), spent: c.amount, limit: budgets[c.category] }))
  const priciest = [...live].sort((a, b) => monthlyOf(b) - monthlyOf(a))

  // Next six months: monthly plans above, yearly renewals below.
  const six = monthlyProjection(live, base, rates, 6)
  const upLine = monthlyProjection(live.filter((s) => s.cycle !== 'Yearly'), base, rates, 6).map((m) => m.amount)
  const downLine = monthlyProjection(live.filter((s) => s.cycle === 'Yearly'), base, rates, 6).map((m) => m.amount)

  // Next seven days, today first.
  const monthCache = new Map<string, ReturnType<typeof monthCharges>>()
  const week = Array.from({ length: 7 }, (_, d) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d)
    const k = `${day.getFullYear()}-${day.getMonth()}`
    if (!monthCache.has(k)) monthCache.set(k, monthCharges(subs, day.getFullYear(), day.getMonth(), priceOf))
    const items = monthCache.get(k)!.filter((c) => c.day === day.getDate())
    return { label: d === 0 ? t('bn.today') : new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(day), items, sum: items.reduce((a, c) => a + c.amount, 0) }
  })
  const weekSum = week.reduce((a, d) => a + d.sum, 0)
  const weekCount = week.reduce((a, d) => a + d.items.length, 0)

  const top3 = priciest.slice(0, 3)
  const top3Sum = top3.reduce((a, s) => a + monthlyOf(s), 0)

  return (
    <>
      {head}
      {verify}

      <TipProvider>
        <div className="bn">
          <div className="bn-grid">
            <Tile id="bn-stream" tone="ink" i={2} label={t('bn.spend')} className="bn-h1">
              <div className="bn-row bn-wrap justify-between">
                <h2 className="bn-ttl">{t('bn.spend')}</h2>
                <div className="bn-row gap-4">
                  <span className="bn-legend">{layers.map((l) => <span key={l.key}><i style={{ background: l.color }} />{l.label}</span>)}</span>
                  <div className="bn-seg" role="group" aria-label={t('bn.range')}>
                    {([6, 12, 24] as Range[]).map((r) => <button key={r} type="button" aria-pressed={range === r} onClick={() => setRange(r)}>{t(`bn.r${r}`)}</button>)}
                  </div>
                </div>
              </div>
              <div className="bn-row bn-wrap mt-4 items-end gap-x-4 gap-y-2">
                <div ref={figRef} className="min-w-0 max-w-[60%] flex-1"><DotFigure value={totals.monthly} format={whole} maxWidth={figW || 300} label={fmt(totals.monthly)} /></div>
                <div className="pb-1">
                  <div className="bn-delta">{t('bn.ahead', { n: range, amount: whole(ahead) })}</div>
                  <div className="bn-muted mt-0.5">{t('bn.peak', { month: monthName(peak.year, peak.month, lang, true), amount: whole(peak.amount) })}</div>
                </div>
              </div>
              <div ref={streamRef} className="bn-bleed">
                <Stream layers={layers} labels={streamLabels} width={streamW} format={whole} compact={compact} />
              </div>
            </Tile>

            <Tile id="bn-alloc" tone="ink" i={3} label={t('bn.split')} className="bn-h1">
              <div className="bn-row justify-between">
                <h2 className="bn-ttl">{t('bn.split')}</h2>
                <span className="bn-chip">{t('bn.active', { n: totals.activeCount })}</span>
              </div>
              <div className="bn-gauge-wrap"><TickGauge parts={parts} figure={`${Math.round((parts[0]?.share ?? 0) * 100)}%`} caption={parts[0]?.label ?? ''} /></div>
              <div className="mt-auto">
                {parts.map((p, i) => (
                  <div key={p.key} className={`bn-row h-[30px] ${i ? 'border-t border-white/10' : ''}`}>
                    <i className="size-2 rounded-full" style={{ background: p.color }} />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{p.label}</span>
                    <span className="num bn-muted w-11 text-right">{Math.round(p.share * 100)}%</span>
                    <span className="num w-[84px] text-right text-[13px]">{whole(p.amount)}</span>
                  </div>
                ))}
              </div>
            </Tile>

            <Tile id="bn-year" tone="amber" i={4} label={t('bn.yearly')} className="bn-h2 bn-kpi">
              <div className="bn-row justify-between">
                <span className="bn-cap">{t('bn.yearly')}</span>
                <span className="bn-chip bn-chip--ink">{t('bn.perDay', { amount: fmt(totals.annual / 365) })}</span>
              </div>
              <div className="mt-auto flex items-end gap-2">
                <svg width="26" height="32" viewBox="0 0 34 40" aria-hidden className="mb-1.5 shrink-0"><path d="M17 37V5M5 17L17 5l12 12" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <Count value={totals.annual} format={whole} className="bn-big" />
              </div>
              <span className="bn-sub">{t('bn.yearSub', { month: whole(totals.monthly) })}</span>
            </Tile>

            <Tile id="bn-month" tone="stone" i={5} label={t('bn.left')} className="bn-h2 bn-kpi">
              <div className="bn-row justify-between">
                <span className="bn-cap">{t('bn.left')}</span>
                <span className="bn-muted">{t('ov.count', { n: left.length })}</span>
              </div>
              <Count value={left.reduce((a, c) => a + c.amount, 0)} format={whole} className="bn-big mt-3" />
              <div className="mt-auto">
                <TickBar n={len} marks={chargeDays} past={now.getDate() - 1} />
                <div className="bn-row mt-1.5 justify-between text-[10.5px] text-[var(--ink-3)]"><span className="capitalize">{shortMonth(now.getFullYear(), now.getMonth())} 1</span><span>{len}</span></div>
              </div>
            </Tile>

            <Tile id="bn-next" tone="stone" i={6} label={t('ov.upcoming')} className="bn-h2 bn-kpi">
              <div className="bn-row justify-between">
                <span className="bn-cap">{t('ov.upcoming')}</span>
                <a href="#/calendar" className="bn-muted hover:text-[var(--ink)]">{t('nav.calendar')} →</a>
              </div>
              <div className="mt-2">
                {soon.slice(0, 3).map((s, i) => (
                  <button key={s.id} type="button" onClick={() => show({ kind: 'editor', id: s.id })} className={`bn-row h-[36px] w-full text-left ${i ? 'border-t border-[var(--line)]' : ''}`}>
                    <Glyph name={s.name} size={24} color={s.brandColor} />
                    <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{s.name}</span>
                    <span className="bn-muted shrink-0 text-[11.5px]">{relWhen(s.nextDate, lang)}</span>
                    <span className="num w-[68px] shrink-0 text-right text-[13px]">{fmt(priceOf(s))}</span>
                  </button>
                ))}
                {soon.length === 0 && <p className="bn-muted mt-4">{t('ov.noneSoon')}</p>}
              </div>
            </Tile>

            <Tile id="bn-goal" tone="stone" i={7} label={budgetRows.length ? t('bn.budgets') : t('bn.biggest')} className="bn-h2 bn-kpi">
              <div className="bn-row justify-between">
                <span className="bn-cap">{budgetRows.length ? t('bn.budgets') : t('bn.biggest')}</span>
                {!budgetRows.length && <a href="#/settings" className="bn-muted hover:text-[var(--ink)]">{t('bn.setBudget')}</a>}
              </div>
              {(budgetRows.length ? budgetRows.map((b) => ({ key: b.key, label: b.label, f: b.spent / b.limit, note: t('bn.ofLimit', { limit: compact(b.limit) }) }))
                : priciest.slice(0, 2).map((s) => ({ key: s.id, label: s.name, f: totals.monthly ? monthlyOf(s) / totals.monthly : 0, note: t('bn.ofMonth') }))
              ).map((r, k) => (
                <div key={r.key} className={k ? 'mt-3' : 'mt-4'}>
                  <div className="bn-row justify-between text-[13px] font-medium">
                    <span className="truncate">{r.label}</span>
                    <span className="num shrink-0 font-normal">{Math.round(r.f * 100)}%<span className="bn-muted"> {r.note}</span></span>
                  </div>
                  <div className="mt-1.5"><TickBar fill={Math.min(r.f, 1)} n={40} height={12} lit={r.f > 1 ? 'var(--red)' : undefined} /></div>
                </div>
              ))}
            </Tile>

            <Tile id="bn-flow" tone="ink" i={8} label={t('bn.flow')} className="bn-h3">
              <div className="bn-row justify-between">
                <div>
                  <h2 className="bn-ttl">{t('bn.flow')}</h2>
                  <p className="bn-muted mt-1">{t('bn.flowSub', { amount: whole(six.reduce((a, m) => a + m.amount, 0)) })}</p>
                </div>
                <span className="bn-legend flex-col !gap-1 items-end"><span><i style={{ background: TONE.paper }} />{t('bn.monthlyPlans')}</span><span><i style={{ background: TONE.amber }} />{t('bn.yearlyPlans')}</span></span>
              </div>
              <div ref={flowRef} className="bn-bleed">
                <Mirror months={six.map((m) => shortMonth(m.year, m.month))} up={upLine} down={downLine} upColor={TONE.paper} downColor={TONE.amber}
                  upLabel={t('bn.monthlyPlans')} downLabel={t('bn.yearlyPlans')} width={flowW} format={whole} compact={compact}
                  title={(i) => monthName(six[i].year, six[i].month, lang, true)} />
              </div>
            </Tile>

            <Tile id="bn-top" tone="warm" i={9} label={t('bn.top')} className="bn-h3">
              <div className="bn-row justify-between"><h2 className="bn-ttl">{t('bn.top')}</h2><span className="bn-muted">{t('ov.perMonth')}</span></div>
              <div className="bn-row mt-3 items-end justify-between">
                <Count value={top3Sum} format={whole} className="bn-big" />
                <span className="pb-1"><span className="bn-delta">{Math.round(totals.monthly ? (top3Sum / totals.monthly) * 100 : 0)}%</span><span className="bn-muted"> {t('bn.ofMonth')}</span></span>
              </div>
              <div className="mt-4 flex h-1.5 gap-[3px]">
                {top3.map((s, i) => <span key={s.id} className="bn-seg-bar rounded-[3px]" style={{ flex: `0 0 calc(${(monthlyOf(s) / (top3Sum || 1)) * 100}% - 2px)`, background: `rgb(241 239 234 / ${[0.95, 0.6, 0.32][i]})`, '--i': i } as CSSProperties} />)}
              </div>
              <div className="mt-auto">
                {top3.map((s, i) => (
                  <button key={s.id} type="button" onClick={() => show({ kind: 'editor', id: s.id })} className={`bn-row h-[50px] w-full text-left ${i ? 'border-t border-white/10' : ''}`}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium">{s.name}</span>
                      <span className="bn-muted block truncate text-[11px]">{[s.plan, t(s.cycle === 'Yearly' ? 'pn.ov.yearly' : 'pn.ov.monthly')].filter(Boolean).join(' · ')}</span>
                    </span>
                    {s.history && s.history.length > 1 && <Spark values={s.history} id={s.id} />}
                    <span className="w-[86px] shrink-0 text-right">
                      <span className="num block text-[13px]">{whole(monthlyOf(s))}</span>
                      <span className="num bn-muted block text-[11px]">{Math.round(totals.monthly ? (monthlyOf(s) / totals.monthly) * 100 : 0)}%</span>
                    </span>
                  </button>
                ))}
              </div>
            </Tile>

            <Tile id="bn-week" tone="ink" i={10} label={t('bn.week')} className="bn-h3">
              <h2 className="bn-ttl">{t('bn.week')}</h2>
              <Count value={weekSum} format={whole} className="bn-big mt-3 !text-[34px]" />
              <div className="bn-row mt-1.5 gap-2"><span className="bn-delta">{t('ov.count', { n: weekCount })}</span><span className="bn-muted">{weekCount ? '' : t('bn.quiet')}</span></div>
              <div ref={weekRef} className="mt-auto">
                <Capsules days={week.map((d) => d.label)} values={week.map((d) => d.sum)} width={weekW} format={whole}
                  detail={(i): TipRow[] => week[i].items.map((c) => ({ k: c.name, v: whole(c.amount), c: c.color }))} />
              </div>
            </Tile>
          </div>
        </div>
      </TipProvider>

      {alerts.length > 0 && (
        <Card i={11} className="mt-4" title={t('ov.alerts')} action={priceAlerts.length > 0 && <button type="button" onClick={dismissPriceAlerts} className="text-[13px] text-[var(--ink-3)] hover:text-[var(--ink)]">{t('ov.dismiss')}</button>}>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {alerts.map((a) => (
              <li key={a.key} className="flex items-start gap-3 border-t border-[var(--line)] py-3 text-[14.5px] leading-relaxed text-[var(--ink-2)] first:border-t-0 md:[&:nth-child(2)]:border-t-0">
                <span className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: a.tone }} />{a.text}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}

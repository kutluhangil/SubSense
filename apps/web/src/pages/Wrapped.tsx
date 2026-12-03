import type { CSSProperties } from 'react'
import { useApp } from '../core/store/app'
import { useMoney } from '../core/lib/useMoney'
import { categoryTotals, computeTotals, monthlyProjection } from '../core/lib/derive'
import { categoryColor } from '../core/lib/categories'
import { monthlyAmount } from '../core/lib/format'
import { useI } from '../ui/strings'
import { Glyph } from '../ui/kit'
import { monthName } from '../ui/when'
import { WavesBackground } from '../ui/landing/waves'
import { Card, Count, Empty, PanelHead } from '../ui/panel/parts'
import { usePageLabel } from '../ui/panel/shell'

/** Year in review: the current list projected over a year, one big fact per card. */
export function Wrapped() {
  const { t, tCat, lang } = useI()
  const subs = useApp((s) => s.subscriptions).filter((s) => s.status !== 'Inactive' && !s.deletedAt)
  const { base, rates, fmt, priceOf } = useMoney()
  const label = usePageLabel('wrapped')
  const year = new Date().getFullYear()
  const head = <PanelHead eyebrow={label} title={t('pn.wr.title', { year })} accent={String(year)} lede={t('wr.lede')} />

  if (!subs.length) return <>{head}<Card i={2}><Empty title={t('in.empty')} /></Card></>

  const totals = computeTotals(subs, base, rates)
  const topCat = categoryTotals(subs, base, rates)[0]
  const yearly = (s: (typeof subs)[number]) => monthlyAmount(priceOf(s), s.cycle) * 12
  const priciest = [...subs].sort((a, b) => yearly(b) - yearly(a))[0]
  const oldest = subs.filter((s) => s.startDate).sort((a, b) => a.startDate!.localeCompare(b.startDate!))[0]
  const peak = monthlyProjection(subs, base, rates).reduce((a, b) => (b.amount > a.amount ? b : a))

  const cards: { label: string; big: string; small: string; glyph?: string; dot?: string }[] = [
    { label: t('wr.perDay'), big: fmt(totals.annual / 365), small: t('wr.perDayText', { week: fmt(totals.weekly) }) },
    { label: t('wr.count'), big: String(totals.activeCount), small: t('wr.countText', { month: fmt(totals.monthly) }) },
    ...(topCat ? [{ label: t('wr.topCat'), big: tCat(topCat.category), small: t('wr.topCatText', { pct: Math.round(topCat.pct), amount: fmt(topCat.amount * 12) }), dot: categoryColor(topCat.category) }] : []),
    { label: t('wr.priciest'), big: priciest.name, small: t('wr.priciestText', { amount: fmt(yearly(priciest)) }), glyph: priciest.name },
    { label: t('wr.peak'), big: monthName(peak.year, peak.month, lang), small: t('wr.peakText', { amount: fmt(peak.amount) }) },
    ...(oldest ? [{ label: t('wr.oldest'), big: oldest.name, small: t('wr.oldestText', { year: oldest.startDate!.slice(0, 4) }), glyph: oldest.name }] : []),
  ]

  return (
    <>
      {head}
      <section className="pn-stage pn-rise grid min-h-[300px] place-items-center px-6 py-14 text-center" data-theme="dark" style={{ '--i': 2 } as CSSProperties}>
        <WavesBackground dark still={matchMedia('(prefers-reduced-motion: reduce)').matches} />
        <div>
          <p className="pn-label !text-[#a9a59d]">{t('pn.wr.total', { year })}</p>
          <Count value={totals.annual} format={(n) => fmt(n)} className="mt-5 block text-[clamp(3.2rem,2rem+6vw,7.5rem)] font-medium leading-[0.9] tracking-[-0.055em] text-[#f1efea]" />
        </div>
      </section>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => (
          <Card key={c.label} i={3 + i} lift className="flex min-h-[200px] flex-col sm:!p-7">
            <p className="pn-label flex items-center gap-2">{c.dot && <span className="size-2 rounded-full" style={{ background: c.dot }} />}{c.label}</p>
            <p className="mt-auto flex items-center gap-3 pt-6 text-[clamp(1.6rem,1.2rem+1.4vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.04em]">
              {c.glyph && <Glyph name={c.glyph} size={40} />}<span className="num min-w-0 truncate">{c.big}</span>
            </p>
            <p className="mt-2 text-[15px] leading-snug text-[var(--ink-2)]">{c.small}</p>
          </Card>
        ))}
      </div>
      <p className="mt-8 max-w-[44em] text-[13px] text-[var(--ink-3)]">{t('wr.note')}</p>
    </>
  )
}

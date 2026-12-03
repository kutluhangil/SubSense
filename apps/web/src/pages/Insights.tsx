import type { CSSProperties } from 'react'
import { useApp } from '../core/store/app'
import { useMoney } from '../core/lib/useMoney'
import { categoryTotals, computeTotals, monthlyProjection } from '../core/lib/derive'
import { categoryColor } from '../core/lib/categories'
import { monthlyAmount } from '../core/lib/format'
import { CATEGORIES } from '../core/data/catalog'
import { useI } from '../ui/strings'
import { Glyph, Rings, useOverlay } from '../ui/kit'
import { Card, Count, Empty, PanelHead } from '../ui/panel/parts'
import { usePageLabel } from '../ui/panel/shell'

export function Insights() {
  const { t, tCat, monthsShort } = useI()
  const subs = useApp((s) => s.subscriptions)
  const budgets = useApp((s) => s.settings.budgetLimits)
  const setBudget = useApp((s) => s.setBudget)
  const { base, rates, fmt, priceOf } = useMoney()
  const show = useOverlay((s) => s.show)
  const label = usePageLabel('insights')
  const year = new Date().getFullYear()

  if (!subs.length) {
    return (
      <>
        <PanelHead eyebrow={label} title={t('pn.in.title')} accent={t('pn.in.accent')} lede={t('in.empty')} />
        <Card i={2}><Empty title={t('in.empty')} action={<button type="button" className="pd-btn" onClick={() => show({ kind: 'editor' })}>{t('ov.add')}</button>} /></Card>
      </>
    )
  }

  const totals = computeTotals(subs, base, rates)
  const cats = categoryTotals(subs, base, rates)
  const projection = monthlyProjection(subs, base, rates)
  const peak = Math.max(1, ...projection.map((p) => p.amount))
  const peakAt = projection.findIndex((p) => p.amount === peak)
  const live = subs.filter((s) => s.status !== 'Inactive')
  const top = [...live].sort((a, b) => monthlyAmount(priceOf(b), b.cycle) - monthlyAmount(priceOf(a), a.cycle)).slice(0, 5)
  const topMax = top[0] ? monthlyAmount(priceOf(top[0]), top[0].cycle) : 1
  const kpis = [
    { k: t('pn.ov.monthly'), v: totals.monthly },
    { k: t('pn.ov.yearly'), v: totals.annual },
    { k: t('pn.in.weekly'), v: totals.weekly },
    { k: t('pn.in.avg'), v: live.length ? totals.monthly / live.length : 0 },
  ]

  return (
    <>
      <PanelHead eyebrow={label} title={t('pn.in.title')} accent={t('pn.in.accent')} lede={t('in.lede', { month: fmt(totals.monthly), year: fmt(totals.annual) })}
        actions={<a href="#/wrapped" className="pd-btn pd-btn--ghost !h-11">{t('wr.title', { year })}<span className="arrow" aria-hidden>→</span></a>} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((x, i) => (
          <Card key={x.k} i={2 + i} className="!p-5">
            <p className="pn-label">{x.k}</p>
            <Count value={x.v} format={(n) => fmt(n)} className="pn-big mt-3 block" />
          </Card>
        ))}
      </div>

      <Card i={6} className="mt-4 sm:!p-7" title={t('in.forecast')} meta={t('pn.in.peak', { month: monthsShort[projection[peakAt]?.month ?? 0], amount: fmt(peak) })}>
        <div className="relative mt-2 flex h-[230px] items-end gap-1.5 sm:gap-3" role="img" aria-label={projection.map((p) => `${monthsShort[p.month]} ${fmt(p.amount)}`).join(', ')}>
          <span className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-[var(--line-2)]" aria-hidden />
          {projection.map((p, i) => (
            <div key={i} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
              <span className="num text-[11px] text-[var(--ink-3)] opacity-0 transition-opacity group-hover:opacity-100 max-sm:hidden">{fmt(p.amount)}</span>
              <span className="pn-grow w-full rounded-[10px] transition-[filter] group-hover:brightness-110" title={fmt(p.amount)}
                style={{ height: `${Math.max((p.amount / peak) * 100, 3)}%`, background: i === 0 ? 'var(--ink)' : i === peakAt ? 'var(--amber)' : 'color-mix(in srgb, var(--ink) 16%, transparent)', '--i': i } as CSSProperties} />
              <span className={`text-[11.5px] font-medium ${i === 0 ? 'text-[var(--ink)]' : 'text-[var(--ink-3)]'}`}>{monthsShort[p.month]}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card i={7} title={t('in.byCat')}>
          <div className="flex flex-col items-center gap-7 sm:flex-row">
            <Rings size={184} items={cats.slice(0, 4).map((c) => ({ value: c.pct / 100, color: categoryColor(c.category), label: tCat(c.category) }))}
              center={<span className="text-center"><Count value={totals.monthly} format={(n) => fmt(n)} className="block text-[17px] font-medium tracking-[-0.02em]" /><span className="block text-[11px] text-[var(--ink-3)]">{t('ov.perMonth')}</span></span>} />
            <ul className="w-full flex-1">
              {cats.map((c) => (
                <li key={c.category} className="flex items-center gap-2.5 border-t border-[var(--line)] py-2.5 text-[14.5px] first:border-t-0">
                  <span className="size-2 rounded-full" style={{ background: categoryColor(c.category) }} />
                  <span className="flex-1 text-[var(--ink-2)]">{tCat(c.category)}</span>
                  <span className="num font-medium">{fmt(c.amount)}</span>
                  <span className="num w-10 text-right text-[12.5px] text-[var(--ink-3)]">{Math.round(c.pct)}%</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card i={8} title={t('in.top')}>
          <div className="space-y-1">
            {top.map((s, i) => {
              const m = monthlyAmount(priceOf(s), s.cycle)
              return (
                <button key={s.id} type="button" onClick={() => show({ kind: 'editor', id: s.id })} className="pn-row !px-2">
                  <span className="num w-5 text-[13px] text-[var(--ink-3)]">{i + 1}</span>
                  <Glyph name={s.name} size={36} color={s.brandColor} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="truncate text-[15px] font-medium">{s.name}</span>
                      <span className="num text-[15px]">{fmt(m)}</span>
                    </span>
                    <span className="pn-meter mt-2 block"><span style={{ width: `${(m / topMax) * 100}%`, background: 'var(--ink)', '--i': i } as CSSProperties} /></span>
                  </span>
                </button>
              )
            })}
          </div>
        </Card>
      </div>

      <Card i={9} className="mt-4" title={t('in.budgets')} meta={base}>
        <p className="-mt-2 mb-4 text-[14px] text-[var(--ink-3)]">{t('in.budgetHint')}</p>
        <div className="grid gap-x-10 md:grid-cols-2">
          {CATEGORIES.map((c, i) => {
            const spent = cats.find((x) => x.category === c.name)?.amount ?? 0
            const limit = budgets[c.name] ?? 0
            const over = limit > 0 && spent > limit
            return (
              <div key={c.name} className="border-t border-[var(--line)] py-3">
                <div className="flex items-center gap-2.5">
                  <span className="size-2 rounded-full" style={{ background: categoryColor(c.name) }} />
                  <span className="flex-1 text-[14.5px]">{tCat(c.name)}</span>
                  <span className={`num text-[14px] ${over ? 'font-semibold text-[var(--red)]' : 'text-[var(--ink-3)]'}`}>{fmt(spent)}</span>
                  <span className="text-[var(--ink-3)]">/</span>
                  <input type="number" min={0} step="1" inputMode="numeric" aria-label={`${tCat(c.name)} (${base})`} placeholder={t('in.noLimit')}
                    className="num h-8 w-24 rounded-[10px] bg-[var(--bg)] px-2.5 text-right text-[14px] outline-none shadow-[inset_0_0_0_1px_var(--line)] focus:shadow-[inset_0_0_0_1.5px_var(--ink)]"
                    value={limit || ''} onChange={(e) => setBudget(c.name, Math.max(0, e.target.valueAsNumber || 0))} />
                </div>
                {limit > 0 && <div className="pn-meter mt-2.5"><span style={{ width: `${Math.min((spent / limit) * 100, 100)}%`, background: over ? 'var(--red)' : categoryColor(c.name), '--i': i } as CSSProperties} /></div>}
              </div>
            )
          })}
        </div>
      </Card>
    </>
  )
}

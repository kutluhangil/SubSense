import { useMemo, useState, type CSSProperties } from 'react'
import { Plus, Search } from 'lucide-react'
import { useApp } from '../core/store/app'
import { useMoney } from '../core/lib/useMoney'
import { daysUntil, monthlyAmount } from '../core/lib/format'
import { categoryColor } from '../core/lib/categories'
import { CATEGORIES } from '../core/data/catalog'
import type { Subscription } from '../core/types'
import { useI } from '../ui/strings'
import { Glyph, useOverlay } from '../ui/kit'
import { Card, Count, Empty, PanelHead } from '../ui/panel/parts'
import { usePageLabel } from '../ui/panel/shell'

type Sort = 'next' | 'price' | 'name'
const COLS = 'md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]'

export function Subscriptions() {
  const { t, tCat, tStatus, tCycle } = useI()
  const subs = useApp((s) => s.subscriptions)
  const loadSample = useApp((s) => s.loadSampleData)
  const { fmt, priceOf } = useMoney()
  const show = useOverlay((s) => s.show)
  const label = usePageLabel('subs')
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [sort, setSort] = useState<Sort>('next')

  const monthly = (s: Subscription) => monthlyAmount(priceOf(s), s.cycle)
  const list = useMemo(() => {
    const k = q.trim().toLocaleLowerCase()
    const by: Record<Sort, (a: Subscription, b: Subscription) => number> = {
      next: (a, b) => a.nextDate.localeCompare(b.nextDate),
      price: (a, b) => monthlyAmount(priceOf(b), b.cycle) - monthlyAmount(priceOf(a), a.cycle),
      name: (a, b) => a.name.localeCompare(b.name),
    }
    return subs
      .filter((s) => cat === 'all' || s.category === cat)
      .filter((s) => !k || [s.name, s.plan, s.notes, s.nickname].some((x) => x?.toLocaleLowerCase().includes(k)))
      .sort((a, b) => Number(a.status === 'Inactive') - Number(b.status === 'Inactive') || by[sort](a, b))
  }, [subs, q, cat, sort, priceOf])

  const live = subs.filter((s) => s.status !== 'Inactive')
  const usedCats = CATEGORIES.filter((c) => subs.some((s) => s.category === c.name))
  const when = (iso: string) => {
    const n = daysUntil(iso)
    return n === 0 ? t('subs.today') : n < 0 ? t('subs.overdue') : t('subs.inDays', { n })
  }
  const int = (n: number) => String(Math.round(n))
  const add = <button type="button" className="pd-btn !h-11" onClick={() => show({ kind: 'editor' })}><Plus size={18} strokeWidth={2.2} />{t('ov.add')}</button>

  const stats = [
    { k: t('pn.subs.active'), v: live.length, f: int },
    { k: t('pn.ov.monthly'), v: live.reduce((a, s) => a + monthly(s), 0), f: (n: number) => fmt(n) },
    { k: t('pn.subs.trials'), v: subs.filter((s) => s.status === 'Trial').length, f: int },
    { k: t('subs.shared'), v: subs.filter((s) => s.isShared).length, f: int },
  ]

  return (
    <>
      <PanelHead eyebrow={label} title={t('pn.subs.title')} accent={t('pn.subs.accent')}
        lede={subs.length ? t('subs.lede', { n: subs.length, active: live.length }) : t('subs.empty')} actions={add} />

      {subs.length === 0 ? (
        <Card i={2}><Empty title={t('subs.empty')} text={t('pn.ov.emptyHint')} action={<>{add}<button type="button" className="pd-btn pd-btn--ghost" onClick={loadSample}>{t('ov.sample')}</button></>} /></Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Card key={s.k} i={2 + i} className="!p-5">
                <p className="pn-label">{s.k}</p>
                <Count value={s.v} format={s.f} className="pn-big mt-3 block" />
              </Card>
            ))}
          </div>

          <Card i={6} className="mt-4 !p-0">
            <div className="flex flex-col gap-3 border-b border-[var(--line)] p-4 sm:p-5 lg:flex-row lg:items-center">
              <label className="relative min-w-0 flex-1">
                <Search size={17} strokeWidth={2} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-3)]" />
                <input className="pn-field" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('subs.search')} aria-label={t('subs.search')} />
              </label>
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto" role="group" aria-label={t('pn.subs.sort')}>
                <span className="mr-1 shrink-0 text-[12.5px] text-[var(--ink-3)]">{t('pn.subs.sort')}</span>
                {(['next', 'price', 'name'] as Sort[]).map((k) => (
                  <button key={k} type="button" className="pn-chip" aria-pressed={sort === k} onClick={() => setSort(k)}>{t(`pn.subs.by.${k}`)}</button>
                ))}
              </div>
            </div>
            {usedCats.length > 1 && (
              <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--line)] px-4 py-3 sm:px-5">
                {[{ name: 'all' }, ...usedCats].map((c) => (
                  <button key={c.name} type="button" className="pn-chip" aria-pressed={cat === c.name} onClick={() => setCat(c.name)}>
                    {c.name !== 'all' && <span className="size-2 rounded-full" style={{ background: categoryColor(c.name) }} />}
                    {c.name === 'all' ? t('subs.all') : tCat(c.name)}
                  </button>
                ))}
              </div>
            )}

            <div className={`hidden gap-4 px-7 pb-2 pt-4 md:grid ${COLS}`}>
              {[t('pn.subs.col.service'), t('pn.subs.col.plan'), t('pn.subs.col.next'), t('pn.subs.col.amount')].map((h, i) => (
                <span key={h} className={`pn-label ${i === 3 ? 'text-right' : ''}`}>{h}</span>
              ))}
            </div>
            {list.length === 0 ? <p className="px-6 py-12 text-center text-[15px] text-[var(--ink-3)]">{t('subs.none')}</p> : (
              <div className="pn-rows px-2 pb-2 sm:px-3">
                {list.map((s, i) => (
                  <button key={s.id} type="button" onClick={() => show({ kind: 'editor', id: s.id })} style={{ '--i': 7 + Math.min(i, 12) } as CSSProperties}
                    className={`pn-row pn-rise !grid grid-cols-[minmax(0,1fr)_auto] gap-4 !px-4 ${COLS} ${s.status === 'Inactive' ? 'opacity-50' : ''}`}>
                    <span className="flex min-w-0 items-center gap-3">
                      <Glyph name={s.name} size={40} color={s.brandColor} />
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[15.5px] font-medium">{s.name}</span>
                          {s.status !== 'Active' && <span className={`pn-tag ${s.status === 'Trial' ? 'pn-tag--amber' : ''}`}>{tStatus(s.status)}</span>}
                          {s.isShared && <span className="pn-tag max-sm:hidden">{t('subs.shared')}</span>}
                        </span>
                        <span className="flex items-center gap-1.5 truncate text-[12.5px] text-[var(--ink-3)]">
                          <span className="size-1.5 shrink-0 rounded-full" style={{ background: categoryColor(s.category) }} />{tCat(s.category)}
                          {s.status !== 'Inactive' && <span className="md:hidden">· {when(s.nextDate)}</span>}
                        </span>
                      </span>
                    </span>
                    <span className="hidden truncate text-[14px] text-[var(--ink-2)] md:block">{[s.plan, tCycle(s.cycle)].filter(Boolean).join(' · ')}</span>
                    <span className="hidden text-[14px] text-[var(--ink-2)] md:block">{s.status === 'Inactive' ? '—' : when(s.nextDate)}</span>
                    <span className="text-right">
                      <span className="num block text-[15.5px] font-medium">{fmt(priceOf(s))}</span>
                      {s.cycle !== 'Monthly' && <span className="num block text-[12px] text-[var(--ink-3)]">{fmt(monthly(s))} / {t('pn.subs.mo')}</span>}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </>
  )
}

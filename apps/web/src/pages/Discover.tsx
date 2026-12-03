import { useMemo, useState, type CSSProperties } from 'react'
import { ExternalLink, Plus, Search } from 'lucide-react'
import { useApp } from '../core/store/app'
import { useCatalog } from '../core/store/catalog'
import { EXPLORE_CATALOG, EXPLORE_CATEGORY_ORDER, appCategoryFor, effectivePricing, exploreService, exploreStartPrice, localizedExplore } from '../core/data/explore'
import { formatMoney, isoInDays } from '../core/lib/format'
import { useI } from '../ui/strings'
import { Glyph, Segmented, Sheet, useOverlay } from '../ui/kit'
import { Card, Empty, PanelHead } from '../ui/panel/parts'
import { usePageLabel } from '../ui/panel/shell'

const CAT_TR: Record<string, string> = {
  Streaming: 'Dizi ve film', Music: 'Müzik', Design: 'Tasarım', AI: 'Yapay zekâ araçları', SaaS: 'Yazılım', Gaming: 'Oyun', Community: 'Topluluk', Shopping: 'Alışveriş', Turkish: 'Yerli platformlar',
}

export function Discover() {
  const { t, lang } = useI()
  const base = useApp((s) => s.settings.baseCurrency)
  const show = useOverlay((s) => s.show)
  const label = usePageLabel('discover')
  useCatalog((s) => s.version)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const currency = base === 'TRY' || lang === 'tr' ? 'TRY' : base
  const catName = (key: string, fallback: string) => (lang === 'tr' ? CAT_TR[key] ?? fallback : fallback)

  const groups = useMemo(() => {
    const k = q.trim().toLocaleLowerCase()
    return EXPLORE_CATEGORY_ORDER
      .filter((c) => cat === 'all' || c.key === cat)
      .map((c) => ({ ...c, items: EXPLORE_CATALOG.filter((s) => s.category === c.key && (!k || s.name.toLocaleLowerCase().includes(k))) }))
      .filter((g) => g.items.length)
  }, [q, cat])
  let n = 0

  return (
    <>
      <PanelHead eyebrow={label} title={t('pn.dis.title')} accent={t('pn.dis.accent')} lede={t('dis.lede', { n: EXPLORE_CATALOG.length })} />
      <Card i={2} className="!p-4 sm:!p-5">
        <label className="relative block">
          <Search size={17} strokeWidth={2} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--ink-3)]" />
          <input className="pn-field" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('dis.search')} aria-label={t('dis.search')} />
        </label>
        <div className="no-scrollbar -mx-1 mt-3 flex gap-2 overflow-x-auto px-1">
          {[{ key: 'all', label: t('subs.all') }, ...EXPLORE_CATEGORY_ORDER].map((c) => (
            <button key={c.key} type="button" className="pn-chip" aria-pressed={cat === c.key} onClick={() => setCat(c.key)}>{c.key === 'all' ? c.label : catName(c.key, c.label)}</button>
          ))}
        </div>
      </Card>

      {groups.length === 0 && <Card i={3} className="mt-4"><Empty title={t('dis.none')} /></Card>}
      {groups.map((g) => (
        <section key={g.key} className="mt-9">
          <div className="pn-rise mb-4 flex items-baseline justify-between" style={{ '--i': 3 } as CSSProperties}>
            <h2 className="text-[22px] font-medium tracking-[-0.03em]">{catName(g.key, g.label)}</h2>
            <span className="text-[13px] text-[var(--ink-3)]">{g.items.length}</span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {g.items.map((s) => {
              const p = exploreStartPrice(s, currency)
              const i = Math.min(4 + n++, 24)
              return (
                <button key={s.name} type="button" onClick={() => show({ kind: 'service', name: s.name })}
                  className="pn-card pn-card--lift pn-rise flex items-center gap-3 !p-4 text-left active:scale-[0.98]" style={{ '--i': i } as CSSProperties}>
                  <Glyph name={s.name} size={46} color={s.accent} />
                  <span className="min-w-0">
                    <span className="block truncate text-[14.5px] font-medium">{s.name}</span>
                    <span className="num block text-[12.5px] text-[var(--ink-3)]">{t('pn.dis.from', { price: formatMoney(p.amount, p.currency) })}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
    </>
  )
}

export function ServiceSheet() {
  const { open, close, show } = useOverlay()
  const { t, lang } = useI()
  useCatalog((s) => s.version)
  const [region, setRegion] = useState<'TR' | 'US'>(lang === 'tr' ? 'TR' : 'US')
  if (open?.kind !== 'service') return null
  const svc = exploreService(open.name)
  if (!svc) return null
  const tiers = effectivePricing(svc).regions[region]?.tiers ?? []
  const currency = region === 'TR' ? 'TRY' : 'USD'
  const text = localizedExplore(svc, lang)

  const track = (tier?: (typeof tiers)[number]) =>
    show({
      kind: 'editor',
      draft: {
        name: svc.name, category: appCategoryFor(svc.category), brandColor: svc.accent, currency,
        plan: tier ? (region === 'TR' && tier.nameLocalized ? tier.nameLocalized : tier.name) : '',
        price: tier?.price ?? 0, cycle: tier?.cycle ?? 'Monthly', nextDate: isoInDays(30),
      },
    })

  return (
    <Sheet title={svc.name} onClose={close} width={580}>
      <div className="flex flex-col items-center pb-6 pt-3 text-center">
        <Glyph name={svc.name} size={84} color={svc.accent} />
        <h3 className="mt-4 text-[28px] font-semibold tracking-[-0.02em] text-label">{svc.name}</h3>
        <p className="mt-2 max-w-[30em] text-[15px] leading-relaxed text-label-2">{text.description[0]}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => track(tiers[0])} className="btn btn-filled"><Plus size={18} strokeWidth={2.4} />{t('dis.add')}</button>
          {svc.website && <a href={svc.website} target="_blank" rel="noreferrer" className="btn btn-gray"><ExternalLink size={16} strokeWidth={2} />{t('dis.site')}</a>}
        </div>
      </div>
      <div className="mb-2.5 flex items-center justify-between px-1">
        <h4 className="text-[20px] font-semibold tracking-[-0.016em] text-label">{t('dis.tiers')}</h4>
        <Segmented label={t('dis.region')} value={region} onChange={setRegion} options={[{ value: 'TR', label: t('dis.tr') }, { value: 'US', label: t('dis.us') }]} />
      </div>
      <div className="grouped">
        {tiers.map((tier, i) => (
          <button key={tier.name + i} type="button" onClick={() => track(tier)} className="row">
            <span className="flex-1 text-[17px] text-label">{region === 'TR' && tier.nameLocalized ? tier.nameLocalized : tier.name}</span>
            <span className="num text-[17px] text-label-2">{formatMoney(tier.price, currency)}</span>
            <Plus size={18} strokeWidth={2.4} className="text-tint" aria-label={t('dis.add')} />
          </button>
        ))}
      </div>
    </Sheet>
  )
}

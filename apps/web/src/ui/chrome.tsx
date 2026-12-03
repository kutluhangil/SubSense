import { useEffect, useMemo, useRef, useState } from 'react'
import { CalendarDays, Compass, Home, LayoutGrid, PieChart, Search, Settings } from 'lucide-react'
import { useApp } from '../core/store/app'
import { EXPLORE_CATALOG } from '../core/data/explore'
import { useI } from './strings'
import { Glyph, go, useOverlay, type Page } from './kit'
import type { NimbusFx } from './liquid-navbar'

export const APP_NAV: { page: Page; key: string; icon: typeof Home; fx: NimbusFx }[] = [
  { page: 'overview', key: 'nav.overview', icon: Home, fx: 'glow' },
  { page: 'subs', key: 'nav.subs', icon: LayoutGrid, fx: 'pop' },
  { page: 'calendar', key: 'nav.calendar', icon: CalendarDays, fx: 'drop' },
  { page: 'insights', key: 'nav.insights', icon: PieChart, fx: 'spin' },
  { page: 'discover', key: 'nav.discover', icon: Compass, fx: 'wave' },
]

/** The water pill menu, shared by the top bar and the mobile tab bar. */
export function Palette() {
  const { t } = useI()
  const { open, close, show } = useOverlay()
  const subs = useApp((s) => s.subscriptions)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const isOpen = open?.kind === 'palette'

  useEffect(() => {
    if (!isOpen) return
    setQ('')
    setSel(0)
    setTimeout(() => input.current?.focus(), 0)
  }, [isOpen])

  const results = useMemo(() => {
    const k = q.trim().toLocaleLowerCase()
    const m = (s: string) => !k || s.toLocaleLowerCase().includes(k)
    type Item = { id: string; group: string; label: string; glyph?: string; run: () => void }
    const mine: Item[] = subs.filter((s) => m(s.name) || m(s.plan ?? '')).slice(0, 6).map((s) => ({ id: 's' + s.id, group: t('pal.subs'), label: s.name, glyph: s.name, run: () => show({ kind: 'editor', id: s.id }) }))
    const services: Item[] = k ? EXPLORE_CATALOG.filter((s) => m(s.name)).slice(0, 6).map((s) => ({ id: 'c' + s.name, group: t('pal.services'), label: s.name, glyph: s.name, run: () => show({ kind: 'service', name: s.name }) })) : []
    const pages: Item[] = [...APP_NAV, { page: 'wrapped' as Page, key: 'nav.wrapped', icon: Settings }, { page: 'settings' as Page, key: 'nav.settings', icon: Settings }].filter((n) => m(t(n.key))).map((n) => ({ id: 'p' + n.page, group: t('pal.pages'), label: t(n.key), run: () => go(n.page) }))
    return [...mine, ...services, ...pages]
  }, [q, subs, t, show])

  if (!isOpen) return null
  const pick = (i: number) => {
    const r = results[i]
    if (!r) return
    close()
    r.run()
  }
  let lastGroup = ''
  return (
    <div className="pn-scrim fade-in fixed inset-0 z-50 flex justify-center px-4 pt-[14vh]" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div role="dialog" aria-modal="true" aria-label={t('top.search')} className="pn-frost sheet-in h-fit w-full max-w-[620px] overflow-hidden rounded-[22px]">
        <div className="flex items-center gap-3 px-5">
          <Search size={20} strokeWidth={2} className="text-label-3" />
          <input ref={input} value={q} onChange={(e) => (setQ(e.target.value), setSel(0))} placeholder={t('pal.ph')}
            className="pn-bare h-[60px] flex-1 bg-transparent text-[20px] tracking-[-0.01em] text-label outline-none placeholder:text-label-3"
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              if (e.key === 'ArrowDown') (e.preventDefault(), setSel((s) => Math.min(s + 1, results.length - 1)))
              if (e.key === 'ArrowUp') (e.preventDefault(), setSel((s) => Math.max(s - 1, 0)))
              if (e.key === 'Enter') pick(sel)
            }} />
        </div>
        <ul className="no-scrollbar max-h-[52vh] overflow-y-auto border-t border-sep p-2" role="listbox">
          {results.length === 0 && <li className="px-3 py-8 text-center text-[15px] text-label-3">{t('pal.none')}</li>}
          {results.map((r, i) => {
            const head = r.group !== lastGroup
            lastGroup = r.group
            return (
              <li key={r.id}>
                {head && <p className="px-3 pb-1 pt-3 text-[12px] font-semibold text-label-3">{r.group}</p>}
                <button type="button" role="option" aria-selected={i === sel} onMouseEnter={() => setSel(i)} onClick={() => pick(i)}
                  className={`flex w-full items-center gap-3 rounded-[12px] px-3 py-2 text-left text-[15px] ${i === sel ? 'bg-tint text-on-tint' : 'text-label'}`}>
                  {r.glyph ? <Glyph name={r.glyph} size={28} /> : <span className="size-7" />}
                  {r.label}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

/**
 * Shell of the signed-in panel: a sidebar with a springing ink pill on wide screens, a sticky top strip,
 * the water pill at the bottom on phones, and a stone curtain that lifts the first time a session opens it.
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Moon, Plus, Search, Settings, Sparkles, Sun } from 'lucide-react'
import { useApp } from '../../core/store/app'
import { useCloud } from '../../core/lib/cloud'
import { isDesktop } from '../../core/lib/native'
import { upcoming } from '../../core/lib/derive'
import { useI } from '../strings'
import { Mark, useIsDark, useOverlay, type Page } from '../kit'
import { LiquidNavbar } from '../liquid-navbar'
import { APP_NAV } from '../chrome'

const MORE: { page: Page; key: string; icon: typeof Settings }[] = [
  { page: 'wrapped', key: 'nav.wrapped', icon: Sparkles },
  { page: 'settings', key: 'nav.settings', icon: Settings },
]
const ALL = [...APP_NAV, ...MORE]

/** "01 — Overview": the page's place in the menu, as the top strip and page heads show it. */
export function usePageLabel(page: Page) {
  const { t } = useI()
  const i = ALL.findIndex((n) => n.page === page)
  return i < 0 ? '' : `${String(i + 1).padStart(2, '0')} — ${t(ALL[i].key)}`
}

function useSync() {
  const { t } = useI()
  const { uid, status } = useCloud()
  const text = !uid ? t('sync.local') : t(`sync.${status === 'idle' ? 'working' : status}`)
  const color = !uid ? 'var(--ink-3)' : status === 'error' ? 'var(--red)' : status === 'offline' ? 'var(--amber)' : 'var(--yes)'
  return { text, color, live: Boolean(uid) && status === 'synced' }
}

function ThemeLang() {
  const { t, lang } = useI()
  const setSetting = useApp((s) => s.setSetting)
  const dark = useIsDark()
  return (
    <>
      <button type="button" className="pn-tool" onClick={() => setSetting('language', lang === 'tr' ? 'en' : 'tr')} aria-label={t('top.lang')}>{lang === 'tr' ? 'EN' : 'TR'}</button>
      <button type="button" className="pn-tool" onClick={() => setSetting('appearance', dark ? 'light' : 'dark')} aria-label={t('top.theme')}>
        {dark ? <Sun size={16} strokeWidth={1.9} /> : <Moon size={16} strokeWidth={1.9} />}
      </button>
    </>
  )
}

function Sidebar({ page }: { page: Page }) {
  const { t } = useI()
  const show = useOverlay((s) => s.show)
  const cloud = useCloud()
  const subs = useApp((s) => s.subscriptions)
  const sync = useSync()
  const nav = useRef<HTMLElement>(null)
  const [pill, setPill] = useState<{ y: number; on: boolean }>({ y: 0, on: false })
  const counts: Partial<Record<Page, number>> = { subs: subs.filter((s) => s.status !== 'Inactive').length, calendar: upcoming(subs, 7).length }

  useLayoutEffect(() => {
    const el = nav.current?.querySelector<HTMLElement>('[aria-current="page"]')
    setPill(el ? { y: el.offsetTop, on: true } : (p) => ({ ...p, on: false }))
  }, [page])

  const link = (n: (typeof ALL)[number]) => (
    <a key={n.page} href={`#/${n.page}`} className="pn-link" aria-current={page === n.page ? 'page' : undefined}>
      <n.icon size={18} strokeWidth={1.8} />
      {t(n.key)}
      {counts[n.page] ? <span className="pn-count">{counts[n.page]}</span> : null}
    </a>
  )
  const who = cloud.name || cloud.email
  return (
    <aside className="pn-side" data-mac={isDesktop || undefined} data-tauri-drag-region aria-label={t('pn.menu')}>
      <a className="pn-brand" href="#/overview" aria-label="SubSense"><Mark size={26} />SubSense</a>
      <button type="button" className="pn-add" onClick={() => show({ kind: 'editor' })}>
        <Plus size={18} strokeWidth={2.2} />{t('ov.add')}<span className="pn-kbd">⌘N</span>
      </button>
      <nav ref={nav} className="pn-nav">
        <span className="pn-pill" aria-hidden style={{ transform: `translateY(${pill.y}px)`, opacity: pill.on ? 1 : 0 }} />
        {APP_NAV.map(link)}
        <span className="pn-nav-label">{t('pn.more')}</span>
        {MORE.map(link)}
      </nav>
      <a className="pn-me" href={cloud.uid ? '#/settings' : '#/auth'}>
        <span className="pn-avatar" aria-hidden>{(who ?? 'S').charAt(0).toUpperCase()}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium">{who ?? t('pn.guest')}</span>
          <span className="flex items-center gap-1.5 text-[12px] text-[var(--ink-3)]">
            <span className={`live-dot ${sync.live ? 'on' : ''}`} style={{ background: sync.color }} />{cloud.uid ? sync.text : t('top.signIn')}
          </span>
        </span>
      </a>
      <div className="pn-side-tools">
        <ThemeLang />
        <span className="ml-auto flex gap-3 pr-1"><a href="#/privacy">{t('foot.privacy')}</a><span aria-hidden>·</span><span>v{__APP_VERSION__}</span></span>
      </div>
    </aside>
  )
}

function Top({ page }: { page: Page }) {
  const { t, lang } = useI()
  const show = useOverlay((s) => s.show)
  const sync = useSync()
  const label = usePageLabel(page)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(scrollY > 4)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  const today = new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
  return (
    <header className="pn-top" data-scrolled={scrolled || undefined} data-tauri-drag-region>
      <a className="pn-brand pn-only-narrow !p-0" href="#/overview" aria-label="SubSense"><Mark size={26} /><span className="max-sm:sr-only">SubSense</span></a>
      <p className="pn-crumb pn-only-wide" aria-live="off">
        {scrolled ? <b key="l" className="fade-in">{label}</b> : <span key="d" className="fade-in normal-case tracking-normal">{today}</span>}
      </p>
      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" className="pn-search pn-only-wide" onClick={() => show({ kind: 'palette' })}>
          <Search size={16} strokeWidth={2} />{t('pn.search')}<span className="pn-kbd">⌘K</span>
        </button>
        <span className="pn-chip-live ml-2 max-xl:!hidden"><span className={`live-dot ${sync.live ? 'on' : ''}`} style={{ background: sync.color }} />{sync.text}</span>
        <span className="pn-only-narrow flex items-center gap-0.5">
          <button type="button" className="pn-tool" onClick={() => show({ kind: 'palette' })} aria-label={t('top.search')}><Search size={17} strokeWidth={2} /></button>
          <ThemeLang />
          <a className="pn-tool" href="#/settings" aria-label={t('nav.settings')} aria-current={page === 'settings' ? 'page' : undefined}><Settings size={17} strokeWidth={1.9} /></a>
        </span>
      </div>
    </header>
  )
}

function Tabs({ page }: { page: Page }) {
  const { t } = useI()
  const dark = useIsDark()
  const show = useOverlay((s) => s.show)
  return (
    <div className="pn-tabs">
      <LiquidNavbar tone={dark ? 'dark' : 'light'} compact active={APP_NAV.findIndex((n) => n.page === page)}
        items={APP_NAV.map((n) => ({ label: t(n.key), href: `#/${n.page}`, icon: <n.icon size={18} strokeWidth={1.8} />, fx: n.fx }))} />
      <button type="button" className="pn-fab" onClick={() => show({ kind: 'editor' })} aria-label={t('ov.add')}><Plus size={22} strokeWidth={2.3} /></button>
    </div>
  )
}

const CURTAIN_KEY = 'subsense.curtain'

/** Stone curtain with the mark; lifts once per browser session. */
function Curtain() {
  const [on, setOn] = useState(() => {
    try {
      if (sessionStorage.getItem(CURTAIN_KEY) || matchMedia('(prefers-reduced-motion: reduce)').matches) return false
      sessionStorage.setItem(CURTAIN_KEY, '1')
      return true
    } catch {
      return false
    }
  })
  if (!on) return null
  return (
    <div className="pn-curtain" aria-hidden onAnimationEnd={(e) => e.target === e.currentTarget && setOn(false)}>
      <div className="pn-curtain-mark">
        <Mark size={58} />
        <span className="pn-curtain-word">Sub<span className="accent">Sense</span></span>
      </div>
    </div>
  )
}

export function PanelShell({ page, children }: { page: Page; children: ReactNode }) {
  const { t } = useI()
  return (
    <div className="pd pn">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-[var(--bg)]">{t('pn.skip')}</a>
      <Curtain />
      <Sidebar page={page} />
      <div className="pn-body">
        <Top page={page} />
        <main id="main" key={page} className="pn-main">{children}</main>
      </div>
      <Tabs page={page} />
    </div>
  )
}

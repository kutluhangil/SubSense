import { useEffect } from 'react'
import { useApp } from './core/store/app'
import { useCloud } from './core/lib/cloud'
import { useRates } from './core/store/rates'
import { useCatalog } from './core/store/catalog'
import { detectPriceChanges } from './core/lib/priceWatch'
import { notifyPriceChanges, syncRenewalNotifications } from './core/lib/notifications'
import { isDesktop, isNative, publishWidgetData, setTrayTitle } from './core/lib/native'
import { computeTotals, upcoming } from './core/lib/derive'
import { formatMoney } from './core/lib/format'
import { App as NativeApp } from '@capacitor/app'
import { StatusBar, Style } from '@capacitor/status-bar'
import { Palette } from './ui/chrome'
import { PanelShell } from './ui/panel/shell'
import { PublicFooter, PublicNav, scrollToId, useReveal } from './ui/landing/shell'
import { go, useOverlay, useRoute, useThemeEffect } from './ui/kit'
import { Landing, useLandingNav } from './pages/Landing'
import { Overview } from './pages/Overview'
import { Subscriptions } from './pages/Subscriptions'
import { Calendar } from './pages/Calendar'
import { Insights } from './pages/Insights'
import { Wrapped } from './pages/Wrapped'
import { Discover, ServiceSheet } from './pages/Discover'
import { Settings } from './pages/Settings'
import { Auth } from './pages/Auth'
import { Legal } from './pages/Legal'
import { Editor } from './pages/Editor'

const PUBLIC = new Set(['home', 'auth', 'privacy', 'deletion'])

export default function App() {
  useThemeEffect()
  const { page } = useRoute()
  const onboarded = useApp((s) => s.auth.onboarded)
  const uid = useCloud((s) => s.uid)
  const subs = useApp((s) => s.subscriptions)
  const settings = useApp((s) => s.settings)
  const rates = useRates((s) => s.rates)
  const catalogVersion = useCatalog((s) => s.version)
  const show = useOverlay((s) => s.show)
  const landingNav = useLandingNav()
  const inApp = Boolean(uid || onboarded || isDesktop)
  // The web always opens on the landing page until someone signs in; the Mac and Android shells go straight in.
  const skipLanding = Boolean(uid) || isDesktop || (isNative && onboarded)

  // Strangers can't open app pages.
  useEffect(() => {
    if (page === 'home' && skipLanding) go('overview')
    if (!PUBLIC.has(page) && !inApp) go('home')
  }, [page, inApp, skipLanding])

  useEffect(() => {
    scrollTo(0, 0)
  }, [page])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!inApp || !(e.metaKey || e.ctrlKey)) return
      const typing = (e.target as HTMLElement)?.closest('input, textarea, select')
      if (e.key.toLowerCase() === 'k') (e.preventDefault(), show({ kind: 'palette' }))
      if (e.key.toLowerCase() === 'n' && !typing) (e.preventDefault(), show({ kind: 'editor' }))
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [inApp, show])

  // Price watch + renewal reminders, once data and the catalog are loaded.
  useEffect(() => {
    if (!inApp || !subs.length) return
    const { priceSnapshot, recordPriceCheck } = useApp.getState()
    const { changes, snapshot } = detectPriceChanges(subs, priceSnapshot)
    recordPriceCheck(changes, snapshot)
    void notifyPriceChanges(changes, settings, rates)
    void syncRenewalNotifications(subs, settings, rates)
  }, [inApp, subs.length, catalogVersion])

  // Android shell: home-screen widget, status bar colors and the hardware back button.
  useEffect(() => {
    if (isNative) void publishWidgetData(subs, settings, rates)
  }, [subs, settings, rates])

  // Mac shell: this month's total and the next renewal in the menu bar.
  useEffect(() => {
    if (!isDesktop) return
    const base = settings.baseCurrency
    const total = formatMoney(computeTotals(subs, base, rates).monthly, base, { decimals: 0 })
    const next = upcoming(subs, 7)[0]
    void setTrayTitle(next ? `${total} · ${next.name}` : total)
  }, [subs, settings, rates])

  const dark = useApp((s) => s.settings.appearance)
  useEffect(() => {
    if (!isNative) return
    const isDark = document.documentElement.dataset.theme === 'dark'
    void StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light }).catch(() => {})
    void StatusBar.setBackgroundColor({ color: isDark ? '#111110' : '#ebe9e5' }).catch(() => {})
  }, [dark])

  useEffect(() => {
    if (!isNative) return
    const sub = NativeApp.addListener('backButton', () => {
      const overlay = useOverlay.getState()
      if (overlay.open) overlay.close()
      else if (location.hash.startsWith('#/overview') || location.hash === '' || location.hash === '#/home') void NativeApp.exitApp()
      else history.back()
    })
    return () => void sub.then((h) => h.remove())
  }, [])

  const showApp = inApp && !PUBLIC.has(page)
  const publicFace = PUBLIC.has(page) && !(page === 'home' && skipLanding)
  useReveal(publicFace ? page : null)

  if (publicFace) {
    return (
      <div className="pd">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-[var(--bg)]">{settings.language === 'tr' ? 'İçeriğe geç' : 'Skip to content'}</a>
        <PublicNav page={page} inApp={inApp} sections={page === 'home' ? landingNav : []} />
        <main id="main" className="pd-main">
          {page === 'home' && <Landing />}
          {page === 'auth' && <Auth />}
          {page === 'privacy' && <Legal kind="privacy" />}
          {page === 'deletion' && <Legal kind="deletion" />}
        </main>
        {page !== 'auth' && <PublicFooter onStart={() => (page === 'home' ? scrollToId('basla') : go('auth'))} />}
        <ServiceSheet />
      </div>
    )
  }

  return (
    <>
      {showApp && (
        <PanelShell page={page}>
          {page === 'overview' && <Overview />}
          {page === 'subs' && <Subscriptions />}
          {page === 'calendar' && <Calendar />}
          {page === 'insights' && <Insights />}
          {page === 'discover' && <Discover />}
          {page === 'wrapped' && <Wrapped />}
          {page === 'settings' && <Settings />}
        </PanelShell>
      )}
      <div className="pd pn-layer">
        <Editor />
        <ServiceSheet />
        <Palette />
      </div>
    </>
  )
}

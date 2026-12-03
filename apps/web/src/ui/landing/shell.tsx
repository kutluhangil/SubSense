/**
 * Chrome of the public face (landing, sign-in, legal) in the perde-website-design language:
 * brand left, the water pill centered (follows the section in view, sits at the bottom on phones),
 * round glass tools right; a short closing footer with the effect credits.
 */
import { useEffect, useState, type ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useApp } from '../../core/store/app'
import { useI } from '../strings'
import { Mark, useIsDark, type Page } from '../kit'
import { LiquidNavbar, type NimbusFx } from '../liquid-navbar'
import { SITE } from '../../core/lib/links'
import { Accent } from './accent'

export type NavSection = { id: string; label: string; icon: ReactNode; fx: NimbusFx }

export const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

/** Index of the section nearest the top of the viewport. */
function useSectionInView(ids: string[]) {
  const [active, setActive] = useState(0)
  useEffect(() => {
    if (!ids.length) return
    const on = () => {
      const y = innerHeight * 0.35
      let best = 0
      ids.forEach((id, i) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= y) best = i
      })
      setActive(best)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [ids.join()])
  return active
}

/** Section parts rise once as they come into view. */
export function useReveal(dep: unknown) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>('.pd [data-reveal]:not(.in)')
    if (!('IntersectionObserver' in window)) return els.forEach((el) => el.classList.add('in'))
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { rootMargin: '0px 0px -8% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [dep])
}

const GitHubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" /></svg>
)

export function PublicNav({ page, sections, inApp }: { page: Page; sections: NavSection[]; inApp: boolean }) {
  const { lang } = useI()
  const setSetting = useApp((s) => s.setSetting)
  const dark = useIsDark()
  const L = lang === 'tr'
  const [scrolled, setScrolled] = useState(false)
  const home = page === 'home'
  const active = useSectionInView(home ? sections.map((s) => s.id) : [])

  useEffect(() => {
    const on = () => setScrolled(scrollY > 8)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  return (
    <header className="pd-nav" data-scrolled={scrolled || undefined}>
      <a className="pd-brand" href="#/" aria-label="SubSense"><Mark size={26} /><span>SubSense</span></a>

      {home && sections.length > 0 ? (
        <div className="pd-navpill">
          <LiquidNavbar tone={dark ? 'dark' : 'light'} active={active} onChange={(i) => scrollToId(sections[i].id)}
            items={sections.map((s) => ({ label: s.label, icon: s.icon, fx: s.fx }))} />
        </div>
      ) : <span />}

      <div className="pd-tools">
        <a className="pd-tool pd-tool--round pd-glass pd-tool--hide-sm" href={SITE.repo} target="_blank" rel="noreferrer noopener" aria-label="GitHub" title="GitHub"><GitHubIcon /></a>
        <button type="button" className="pd-tool pd-glass" onClick={() => setSetting('language', L ? 'en' : 'tr')} aria-label={L ? 'Switch to English' : 'Türkçeye geç'} lang={L ? 'en' : 'tr'}>{L ? 'EN' : 'TR'}</button>
        <button type="button" className="pd-tool pd-tool--round pd-glass" onClick={() => setSetting('appearance', dark ? 'light' : 'dark')} aria-label={L ? (dark ? 'Açık tema' : 'Koyu tema') : dark ? 'Light theme' : 'Dark theme'}>
          {dark ? <Sun size={17} strokeWidth={1.9} /> : <Moon size={17} strokeWidth={1.9} />}
        </button>
        {page !== 'auth' && (
          <a className="pd-tool pd-glass pd-tool--hide-sm !px-4" href={inApp ? '#/overview' : '#/auth'}>{inApp ? (L ? 'Uygulamayı aç' : 'Open app') : L ? 'Giriş yap' : 'Sign in'}</a>
        )}
      </div>
    </header>
  )
}

export function PublicFooter({ onStart }: { onStart: () => void }) {
  const { lang } = useI()
  const L = lang === 'tr'
  const links = [
    { label: L ? 'Güncel fiyatlar' : 'Current prices', href: SITE.prices },
    { label: L ? 'Gizlilik' : 'Privacy', href: '#/privacy' },
    { label: L ? 'Hesap silme' : 'Account deletion', href: '#/deletion' },
    { label: 'Google Play', href: SITE.play, ext: true },
    { label: L ? 'İletişim' : 'Contact', href: SITE.contact, ext: true },
  ]
  return (
    <footer className="pd-foot">
      <div className="pd-wrap">
        <div className="grid items-end gap-8 pb-[clamp(56px,7vw,96px)] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <h2 className="text-[length:var(--h2)] !leading-[0.95] !tracking-[-0.045em]"><Accent text={L ? 'Ne ödediğini bil.' : 'Know what you pay.'} word={L ? 'bil.' : 'pay.'} /></h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:justify-end">
            <button type="button" className="pd-btn" onClick={onStart}>{L ? 'Hemen başla' : 'Get started'}<span className="arrow" aria-hidden>→</span></button>
            <a className="pd-txt" href={SITE.prices}>{L ? 'Tüm fiyatlar' : 'All prices'}<span className="arrow" aria-hidden>→</span></a>
          </div>
        </div>
        <nav className="pd-bar" aria-label={L ? 'Alt bağlantılar' : 'Footer links'}>
          {links.map((l) => (
            <a key={l.label} href={l.href} {...(l.ext ? { target: '_blank', rel: 'noreferrer noopener' } : {})}>{l.label}</a>
          ))}
          <a href={SITE.repo} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-2"><GitHubIcon />GitHub</a>
          <span className="ml-auto">made by <a href="https://github.com/kutluhangil" target="_blank" rel="noreferrer noopener">kutluhangil</a> · © {new Date().getFullYear()}</span>
        </nav>
        <p className="pd-notes">
          {L ? 'Fiyatlar aylık liste fiyatlarıdır; servislerin kendi sitesi esastır. ' : 'Prices are monthly list prices; each service’s own site is authoritative. '}
          {L ? 'Hero dalgası: 21st.dev Shader Builder · menü efekti: guglielmogiannattasio.it' : 'Hero waves: 21st.dev Shader Builder · menu effect: guglielmogiannattasio.it'}
        </p>
      </div>
      <p className="pd-foot-word" aria-hidden>SubSense</p>
    </footer>
  )
}

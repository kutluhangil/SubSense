import { useMemo } from 'react'
import { CircleHelp, LayoutGrid, LogIn, Radar, Sparkles } from 'lucide-react'
import { buildSeed } from '../core/data/seed'
import { EXPLORE_CATALOG, effectivePricing } from '../core/data/explore'
import { logoFor } from '../core/lib/logos'
import { computeTotals } from '../core/lib/derive'
import { formatMoney } from '../core/lib/format'
import { SITE } from '../core/lib/links'
import { useApp } from '../core/store/app'
import { useMoney } from '../core/lib/useMoney'
import { useI } from '../ui/strings'
import { Glyph, go, useIsDark, useOverlay } from '../ui/kit'
import { LandingHero, type HeroCopy, type HeroLogo, type HeroPath, type HeroSlide } from '../ui/landing/hero'
import { Accent } from '../ui/landing/accent'
import { scrollToId, type NavSection } from '../ui/landing/shell'
import { AuthForm } from './Auth'
import { OverviewBoard } from './Overview'

const n = EXPLORE_CATALOG.length
const roundedN = `${Math.floor((n - 2) / 10) * 10}+`

const COPY = {
  tr: {
    hero: {
      status: `Ücretsiz · ${n} servisin güncel fiyatı`,
      replay: 'Giriş animasyonunu baştan oynat',
      rows: [['Tüm', 'abonelikler'], ['tek', 'yerde.']],
      sub: ['Ne ödediğini, ne zaman yenilendiğini,', 'hangi fiyatın arttığını tek bakışta gör.'],
      cta: 'Hemen başla',
      logosCaption: `Netflix, Spotify ve ${roundedN} servis`,
      meta: `v${__APP_VERSION__} · Reklam yok · Ücretli sürüm yok · Web, Mac, Android`,
      modalTitle: 'Nasıl başlamak istersin?',
      modalSub: 'İkisi de ücretsiz. Hesapsız başlarsan sonradan istediğin an hesaba geçersin.',
      close: 'Kapat',
      picked: (name: string) => `${name} seçildi`,
      slidesLabel: (title: string) => `Uygulamadan bir ekran: ${title}. Sonrakini görmek için tıkla.`,
      logosLabel: 'Fiyatı takip edilen servislerin logoları',
    } satisfies HeroCopy,
    slides: ['Genel bakış', 'Takvim', 'Analiz', 'Keşfet'],
    paths: [
      { id: 'guest', name: 'Hesapsız dene', price: '₺0', cadence: 'her zaman', description: 'Kayıt yok. Liste yalnız bu cihazda, tarayıcında durur.', features: ['Hemen açılır', 'Tüm özellikler açık', 'İstediğin an hesaba taşınır'], action: 'Hesapsız başla' },
      { id: 'account', name: 'Hesapla eşitle', badge: 'Önerilen', price: '₺0', cadence: 'her zaman', description: 'Google ya da e-postayla gir. Liste web, Mac ve Android’de aynı.', features: ['Cihazlar arasında anında eşitleme', 'Bulutta, yalnız sana açık', 'JSON ve CSV dışa aktarma'], action: 'Giriş yap' },
    ],
    nav: ['Tur', 'Özellikler', 'Fiyatlar', 'Başla', 'SSS'],
    tour: { eyebrow: '01 — Tur', title: 'Ayın tamamı tek ekranda.', accent: 'tek ekranda.', text: 'Örnek bir hesap: bu ayki toplam, yaklaşan yenilemeler ve kategoriler. Hesap açmadan aynısını kendi listenle gör.', month: 'Bu ay' },
    features: {
      eyebrow: '02 — Özellikler', title: 'Az şey yapar, hepsini iyi.', accent: 'hepsini iyi.', text: 'Banka bağlamaz, reklam göstermez. Yalnız aboneliklerini düzenli tutar.',
      cols: [
        ['Takip', ['Her aboneliği tek listede topla', 'Aylık ve yıllık toplamı kendi para biriminde gör', 'Takvimde hangi gün ne çekileceğini izle', 'Kategorilerle paranın nereye gittiğini anla', '⌘K ile her şeye tek tuşla ulaş']],
        ['Fiyat radarı', [`${n} servisin Türkiye ve ABD fiyatı, plan plan`, 'Kayıtlı fiyatın eskidiyse uyarı', 'Zam olunca bildirim', 'Güncel kurla otomatik çeviri', 'Herkese açık fiyat sayfaları']],
        ['Hatırlatma', ['Yenilemeden önce zamanında haber', 'Unutulan deneme faturaya dönüşmez', 'Mac’te menü çubuğunda bu ayın toplamı', 'Android’de ana ekran widget’ı', 'İnternetsiz çalışır, gelince eşitler']],
      ] as [string, string[]][],
      privacyTitle: 'Verin senin',
      privacyText: 'Analitik ya da reklam aracı yok. Listeni JSON ve CSV olarak dışa aktar, tek tıkla sil.',
      privacyLink: 'Gizlilik',
      soonTitle: 'Yolda',
      soon: ['Mac App Store sürümü', 'Apple ile giriş'],
      soonPill: 'Yakında',
    },
    prices: { eyebrow: '03 — Fiyatlar', title: 'Zamları ilk sen gör.', accent: 'ilk sen gör.', text: 'Türkiye ve ABD fiyatları güncel tutulur. Kayıtlı fiyatın eskidiyse SubSense söyler.', note: 'Türkiye, aylık liste fiyatları. Bir servise dokun, tüm planları gör.', all: 'Tüm fiyatlar', from: 'başlangıç' },
    start: {
      eyebrow: '04 — Başla', title: 'Tek hesap, her cihazda aynı liste.', accent: 'aynı liste.', text: 'Hesap açmadan dene. Beğenirsen tüm cihazlarında eşitle.',
      platforms: [
        ['Web', 'Bu sayfada çalışır, kurulum yok.', 'Hesapsız dene'],
        ['Mac', 'Menü çubuğunda bu ayın toplamı ve sıradaki yenileme.', ''],
        ['Android', 'Ana ekran widget’ı ve yenileme bildirimleri.', 'Google Play'],
      ] as [string, string, string][],
      soon: 'App Store · yakında',
    },
    faq: {
      eyebrow: '05 — SSS', title: 'Sorular', accent: 'Sorular', text: 'Cevabı burada yoksa yaz; kısa sürede dönerim.', ask: 'Soru sor',
      items: [
        ['Gerçekten ücretsiz mi?', 'Evet. Premium sürüm, reklam ya da gizli ücret yok; sonradan kilitlenecek bir özellik de yok.'],
        ['Banka hesabımı bağlamam gerekiyor mu?', `Hayır. Abonelikleri sen eklersin; katalogda ${n} servis planı ve fiyatıyla hazır, olmayanı elle eklersin.`],
        ['Hesap açmadan kullanabilir miyim?', 'Evet. Hesapsız kullanımda liste yalnız bu cihazda durur. İstediğinde giriş yapıp eşitlersin.'],
        ['Fiyatlar ne kadar güncel?', 'Türkiye ve ABD liste fiyatları servislerin kendi sayfalarından güncellenir. Kayıtlı fiyatın eskidiyse uygulama uyarır.'],
        ['Verilerim nerede saklanıyor?', 'Hesapla kullanırsan Google Firebase’de, yalnız senin erişebileceğin şekilde. Hesapsız kullanırsan hiçbir şey bize gelmez.'],
        ['Hesabımı nasıl silerim?', 'Ayarlar → Hesap → Hesabı sil. Hesap, profil ve tüm kayıtlar hemen ve kalıcı olarak silinir.'],
      ],
    },
  },
  en: {
    hero: {
      status: `Free · current prices for ${n} services`,
      replay: 'Replay the entrance',
      rows: [['All your', 'subs'], ['in', 'one place.']],
      sub: ['See what you pay, when it renews', 'and which price just went up.'],
      cta: 'Get started',
      logosCaption: `Netflix, Spotify and ${roundedN} services`,
      meta: `v${__APP_VERSION__} · No ads · No paid tier · Web, Mac, Android`,
      modalTitle: 'How do you want to start?',
      modalSub: 'Both are free. Start without an account and move to one whenever you like.',
      close: 'Close',
      picked: (name: string) => `${name} selected`,
      slidesLabel: (title: string) => `A screen from the app: ${title}. Click for the next one.`,
      logosLabel: 'Logos of the services SubSense prices',
    } satisfies HeroCopy,
    slides: ['Overview', 'Calendar', 'Insights', 'Discover'],
    paths: [
      { id: 'guest', name: 'Try without an account', price: '$0', cadence: 'always', description: 'No sign-up. Your list stays on this device, in your browser.', features: ['Opens right away', 'Every feature included', 'Move it to an account any time'], action: 'Start without an account' },
      { id: 'account', name: 'Sync with an account', badge: 'Recommended', price: '$0', cadence: 'always', description: 'Sign in with Google or email. The same list on web, Mac and Android.', features: ['Instant sync across devices', 'In the cloud, readable only by you', 'JSON and CSV export'], action: 'Sign in' },
    ],
    nav: ['Tour', 'Features', 'Prices', 'Start', 'FAQ'],
    tour: { eyebrow: '01 — Tour', title: 'The whole month on one screen.', accent: 'one screen.', text: 'A sample account: this month’s total, upcoming renewals and categories. See the same with your own list, no account needed.', month: 'This month' },
    features: {
      eyebrow: '02 — Features', title: 'Does a few things, all of them well.', accent: 'all of them well.', text: 'No bank linking, no ads. It keeps your subscriptions in order, that is all.',
      cols: [
        ['Tracking', ['Every subscription in one list', 'Monthly and yearly totals in your currency', 'A calendar of what is charged when', 'Categories show where the money goes', 'Reach anything with ⌘K']],
        ['Price radar', [`Turkey and US prices for ${n} services, plan by plan`, 'A warning when your saved price is out of date', 'A notification when a price goes up', 'Automatic conversion at current rates', 'Public price pages']],
        ['Reminders', ['A heads-up before each renewal', 'Forgotten trials never turn into charges', 'This month’s total in the Mac menu bar', 'A home-screen widget on Android', 'Works offline, syncs when you are back']],
      ] as [string, string[]][],
      privacyTitle: 'Your data is yours',
      privacyText: 'No analytics or ad tools. Export your list as JSON or CSV, delete it with one click.',
      privacyLink: 'Privacy',
      soonTitle: 'On the way',
      soon: ['Mac App Store release', 'Sign in with Apple'],
      soonPill: 'Soon',
    },
    prices: { eyebrow: '03 — Prices', title: 'Catch price hikes first.', accent: 'first.', text: 'Prices for Turkey and the US are kept current. If your saved price is out of date, SubSense tells you.', note: 'Turkey, monthly list prices. Tap a service to see every plan.', all: 'All prices', from: 'from' },
    start: {
      eyebrow: '04 — Start', title: 'One account, the same list everywhere.', accent: 'the same list everywhere.', text: 'Try it without an account. Sync across your devices when you like it.',
      platforms: [
        ['Web', 'Runs on this page, nothing to install.', 'Try without an account'],
        ['Mac', 'This month’s total and the next renewal in the menu bar.', ''],
        ['Android', 'A home-screen widget and renewal notifications.', 'Google Play'],
      ] as [string, string, string][],
      soon: 'App Store · soon',
    },
    faq: {
      eyebrow: '05 — FAQ', title: 'Questions', accent: 'Questions', text: 'Not answered here? Write to me, I reply quickly.', ask: 'Ask a question',
      items: [
        ['Is it really free?', 'Yes. No premium tier, no ads, no hidden fees, and nothing gets locked later.'],
        ['Do I need to link my bank?', `No. You add your subscriptions; ${n} services are ready with plans and prices, and anything else can be added by hand.`],
        ['Can I use it without an account?', 'Yes. Without an account your list stays on this device. Sign in whenever you want to sync.'],
        ['How current are the prices?', 'Turkey and US list prices are updated from each service’s own page. The app warns you when your saved price is out of date.'],
        ['Where is my data stored?', 'With an account, in Google Firebase, readable only by you. Without one, nothing reaches us.'],
        ['How do I delete my account?', 'Settings → Account → Delete account. Your account, profile and records are deleted immediately and permanently.'],
      ],
    },
  },
}

const SHOTS = ['overview', 'calendar', 'insights', 'discover']
const HERO_LOGOS = ['Netflix', 'Spotify', 'YouTube Premium', 'ChatGPT', 'Disney+', 'Apple Music', 'Exxen', 'Amazon Prime', 'Xbox Game Pass', 'Notion', 'Duolingo', 'Canva']
const RADAR = ['Netflix', 'Spotify', 'YouTube Premium', 'Disney+', 'Exxen']
const ICONS = [LayoutGrid, Sparkles, Radar, LogIn, CircleHelp]
const FX = ['pop', 'glow', 'spin', 'drop', 'wave'] as const

export const LANDING_SECTIONS = ['tur', 'ozellikler', 'fiyatlar', 'basla', 'sss']

/** The landing's water-pill items, one per section. */
export function useLandingNav(): NavSection[] {
  const { lang } = useI()
  return LANDING_SECTIONS.map((id, i) => {
    const Icon = ICONS[i]
    return { id, label: COPY[lang].nav[i], icon: <Icon size={18} strokeWidth={1.8} />, fx: FX[i] }
  })
}

function Head({ eyebrow, title, word, text }: { eyebrow: string; title: string; word: string; text: string }) {
  return (
    <header className="pd-head" data-reveal>
      <div>
        <p className="pd-eyebrow">{eyebrow}</p>
        <h2><Accent text={title} word={word} /></h2>
      </div>
      <p>{text}</p>
    </header>
  )
}

export function Landing() {
  const { lang } = useI()
  const c = COPY[lang]
  const dark = useIsDark()
  const { base, rates, fmt } = useMoney()
  const completeOnboarding = useApp((s) => s.completeOnboarding)
  const show = useOverlay((s) => s.show)
  const sample = useMemo(() => buildSeed(), [])
  const total = computeTotals(sample, base, rates).monthly

  const tryIt = () => (completeOnboarding(), go('overview'))
  const slides: HeroSlide[] = SHOTS.map((id, i) => ({ id, title: c.slides[i], src: `/landing/${id}.webp` }))
  const logos: HeroLogo[] = HERO_LOGOS.flatMap((name) => {
    const logo = logoFor(name)
    return logo ? [{ name, src: logo.url, tile: logo.dark ? '#151514' : '#ffffff' }] : []
  })
  const radar = RADAR.map((name) => EXPLORE_CATALOG.find((s) => s.name === name))
    .filter((s): s is NonNullable<typeof s> => Boolean(s))
    .map((s) => ({ name: s.name, tiers: effectivePricing(s).regions.TR?.tiers ?? [] }))
    .filter((s) => s.tiers.length)

  const onPick = (p: HeroPath) => (p.id === 'guest' ? tryIt() : scrollToId('basla'))

  return (
    <>
      <LandingHero copy={c.hero} slides={slides} logos={logos} paths={c.paths} dark={dark} onPick={onPick} />

      <section className="pd-section" id="tur" aria-label={c.nav[0]}>
        <div className="pd-wrap">
          <Head eyebrow={c.tour.eyebrow} title={c.tour.title} word={c.tour.accent} text={c.tour.text} />
          <div className="pd-stage" data-theme="dark" data-reveal aria-hidden>
            <div className="pointer-events-none select-none px-4 pb-8 pt-10 sm:px-10">
              <p className="text-center text-[12px] uppercase tracking-[0.12em] text-[var(--ink-3)]">{c.tour.month}</p>
              <p className="mt-2 text-center text-[clamp(44px,7vw,80px)] font-medium leading-none tracking-[-0.045em] tabular-nums text-[var(--ink)]">{fmt(total)}</p>
              <div className="mt-10"><OverviewBoard subs={sample} preview /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="pd-section" id="ozellikler" aria-label={c.nav[1]}>
        <div className="pd-wrap">
          <Head eyebrow={c.features.eyebrow} title={c.features.title} word={c.features.accent} text={c.features.text} />
          <div className="grid gap-x-10 gap-y-12 md:grid-cols-3">
            {c.features.cols.map(([title, items], i) => (
              <div key={title} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
                <h3 className="flex items-baseline gap-3 border-b border-[var(--line)] pb-4 text-[22px] !tracking-[-0.03em]">
                  <span className="text-[12px] font-normal tabular-nums text-[var(--ink-3)]">0{i + 1}</span>{title}
                </h3>
                <ul className="mt-5 space-y-3 text-[15.5px] text-[var(--ink-2)]">
                  {items.map((it) => <li key={it} className="flex gap-3"><span className="mt-[11px] h-px w-3 shrink-0 bg-[var(--ink-3)]" />{it}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-[clamp(48px,6vw,80px)] grid gap-4 md:grid-cols-2">
            <div className="pd-card p-7" data-reveal>
              <h3 className="text-[22px] !tracking-[-0.03em]">{c.features.privacyTitle}</h3>
              <p className="mt-3 max-w-[44ch] text-[15.5px] text-[var(--ink-2)]">{c.features.privacyText}</p>
              <a className="pd-txt mt-6" href="#/privacy">{c.features.privacyLink}<span className="arrow" aria-hidden>→</span></a>
            </div>
            <div className="pd-card p-7" data-reveal>
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-[22px] !tracking-[-0.03em]">{c.features.soonTitle}</h3>
                <span className="pd-pill pd-pill--soon">{c.features.soonPill}</span>
              </div>
              <ul className="mt-5 grid gap-3 text-[15.5px] text-[var(--ink-2)] sm:grid-cols-2">
                {c.features.soon.map((s) => <li key={s} className="flex items-center gap-3"><span className="size-[6px] shrink-0 rounded-full bg-[var(--amber)]" />{s}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="pd-section" id="fiyatlar" aria-label={c.nav[2]}>
        <div className="pd-wrap">
          <Head eyebrow={c.prices.eyebrow} title={c.prices.title} word={c.prices.accent} text={c.prices.text} />
          <div className="pd-card overflow-hidden" data-reveal>
            {radar.map((s, i) => (
              <button key={s.name} type="button" onClick={() => show({ kind: 'service', name: s.name })}
                className={`flex min-h-[72px] w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[var(--bg-2)] sm:px-7 ${i ? 'border-t border-[var(--line)]' : ''}`}>
                <Glyph name={s.name} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-medium tracking-[-0.015em]">{s.name}</span>
                  <span className="block truncate text-[13.5px] text-[var(--ink-3)]">{s.tiers.map((x) => x.nameLocalized ?? x.name).join(', ')}</span>
                </span>
                <span className="text-right">
                  <span className="block text-[11px] uppercase tracking-[0.1em] text-[var(--ink-3)]">{c.prices.from}</span>
                  <span className="block text-[17px] font-medium tabular-nums">{formatMoney(Math.min(...s.tiers.map((x) => x.price)), 'TRY')}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4" data-reveal>
            <p className="text-[13px] text-[var(--ink-3)]">{c.prices.note}</p>
            <a className="pd-txt" href={SITE.prices}>{c.prices.all}<span className="arrow" aria-hidden>→</span></a>
          </div>
        </div>
      </section>

      <section className="pd-section" id="basla" aria-label={c.nav[3]}>
        <div className="pd-wrap">
          <Head eyebrow={c.start.eyebrow} title={c.start.title} word={c.start.accent} text={c.start.text} />
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
            <div className="grid gap-4">
              {c.start.platforms.map(([name, text, action], i) => (
                <div key={name} className="pd-card flex flex-wrap items-center justify-between gap-5 p-6" data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
                  <div className="min-w-0">
                    <h3 className="text-[22px] !tracking-[-0.03em]" lang="en">{name}</h3>
                    <p className="mt-1.5 max-w-[38ch] text-[15px] text-[var(--ink-2)]">{text}</p>
                  </div>
                  {i === 0 && <button type="button" className="pd-btn" onClick={tryIt}>{action}<span className="arrow" aria-hidden>→</span></button>}
                  {i === 1 && <span className="pd-pill pd-pill--soon">{c.start.soon}</span>}
                  {i === 2 && <a className="pd-btn pd-btn--ghost" href={SITE.play} target="_blank" rel="noreferrer noopener">{action}<span className="arrow" aria-hidden>↗</span></a>}
                </div>
              ))}
            </div>
            <div className="pd-card p-6 sm:p-9" data-reveal><AuthForm /></div>
          </div>
        </div>
      </section>

      <section className="pd-section" id="sss" aria-label={c.nav[4]}>
        <div className="pd-wrap pd-faq">
          <header data-reveal>
            <p className="pd-eyebrow">{c.faq.eyebrow}</p>
            <h2 className="text-[length:var(--h2)] !leading-[0.95] !tracking-[-0.045em]"><Accent text={c.faq.title} word={c.faq.accent} /></h2>
            <p className="mt-5 max-w-[34ch] text-[var(--ink-2)]">{c.faq.text}</p>
            <a className="pd-txt mt-6" href={SITE.contact}>{c.faq.ask}<span className="arrow" aria-hidden>→</span></a>
          </header>
          <div data-reveal>
            {c.faq.items.map(([q, a]) => (
              <details key={q}>
                <summary>{q}<span className="ring" aria-hidden>+</span></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

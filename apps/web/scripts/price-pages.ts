/**
 * Static, crawlable price pages built from the same catalog the app uses.
 * Writes dist/fiyatlar/{slug}.html (served at /fiyatlar/{slug}), a hub page,
 * sitemap.xml, robots.txt and price-catalog.json (the live catalog both apps fetch, so a price change ships with a
 * site deploy instead of a store release). Runs after `vite build` through vite-node.
 */
import fs from 'node:fs'
import path from 'node:path'
import { EXPLORE_CATALOG, EXPLORE_CATEGORY_ORDER, type ExploreService, type ExploreTier } from '../src/core/data/explore'
import { EXPLORE_TR } from '../src/core/data/explore.tr'
import { PRICING } from '../src/core/data/pricing'
import { logoFor } from '../src/core/lib/logos'
import { formatMoney } from '../src/core/lib/format'

const SITE = 'https://subsense.kutluhangil.dev'
const DIST = path.resolve('dist')
const OUT = path.join(DIST, 'fiyatlar')
const YEAR = new Date().getFullYear()
const TODAY = new Date().toISOString().slice(0, 10)

const CATEGORY_TR: Record<string, string> = {
  Streaming: 'Dizi ve film', Music: 'Müzik', Design: 'Tasarım', AI: 'Yapay zekâ', SaaS: 'İş araçları',
  Gaming: 'Oyun', Community: 'Topluluk', Shopping: 'Alışveriş', Turkish: 'Türkiye servisleri',
}

const slugify = (s: string) => s.toLowerCase().replace(/\+/g, '-plus').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const tierName = (t: ExploreTier) => t.nameLocalized ?? t.name
const cheapest = (tiers: ExploreTier[]) => Math.min(...tiers.map((t) => t.price))

function logo(name: string, size: number): string {
  const info = logoFor(name)
  if (!info) return `<span class="glyph" style="width:${size}px;height:${size}px;font-size:${size * 0.42}px">${esc(name.charAt(0))}</span>`
  const svg = fs.readFileSync(path.resolve(`src/core/images/${info.slug}.svg`)).toString('base64')
  return `<span class="glyph${info.dark ? ' dark' : ''}" style="width:${size}px;height:${size}px"><img src="data:image/svg+xml;base64,${svg}" alt="" width="${size * 0.64}" height="${size * 0.64}"></span>`
}

const CSS = `
@font-face{font-family:"Geist Variable";src:url(/fonts/geist.woff2) format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Instrument Serif";src:url(/fonts/instrument-serif-italic.woff2) format("woff2");font-style:italic;font-weight:400;font-display:swap}
:root{--bg:#ebe9e5;--bg3:#f5f4f1;--ink:#151514;--ink2:#4b4a47;--ink3:#74726d;--line:rgba(21,21,20,.12);--line2:rgba(21,21,20,.22);--stage:#0a0a0c;color-scheme:light}
:root[data-theme="dark"]{--bg:#111110;--bg3:#20201e;--ink:#f1efea;--ink2:#c3c0b9;--ink3:#8e8b85;--line:rgba(241,239,234,.12);--line2:rgba(241,239,234,.24);color-scheme:dark}
*{box-sizing:border-box}
html{background:var(--bg);color:var(--ink);font:16px/1.55 "Geist Variable",Geist,"Helvetica Neue",Arial,sans-serif;letter-spacing:-.006em;-webkit-font-smoothing:antialiased}
body{margin:0}a{color:inherit;text-decoration:none}
.wrap{max-width:1200px;margin:0 auto;padding:0 clamp(20px,3.2vw,48px)}
header.top{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:18px;padding-bottom:18px}
.brand{display:flex;align-items:center;gap:10px;font-weight:600;font-size:18px;letter-spacing:-.02em}
.tools{display:flex;align-items:center;gap:20px;font-size:14.5px;white-space:nowrap}
@media (max-width:520px){.tools .txt{display:none}}
.txt{border-bottom:1px solid var(--line2);padding-bottom:2px;transition:border-color .2s}.txt:hover{border-color:var(--ink)}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 22px;border-radius:999px;background:var(--ink);color:var(--bg);font-weight:500;font-size:15px;transition:opacity .2s}.btn:hover{opacity:.86}
.btn--sm{min-height:38px;padding:0 16px;font-size:14px}
main{padding-top:clamp(40px,6vw,88px);padding-bottom:clamp(64px,8vw,112px)}
.eyebrow{display:flex;align-items:center;gap:12px;margin:0 0 18px;color:var(--ink3);font-size:12.5px;letter-spacing:.08em;text-transform:uppercase}
.eyebrow::before{content:"";width:28px;height:1px;background:currentColor;opacity:.6}
.eyebrow a{border-bottom:1px solid var(--line2)}
h1,h2{font-weight:500;margin:0;letter-spacing:-.045em;line-height:.95}
h1{font-size:clamp(2.5rem,1.5rem + 4.2vw,5.25rem);max-width:14em}
h2{font-size:clamp(1.6rem,1.2rem + 1.4vw,2.4rem);letter-spacing:-.035em;margin-top:clamp(48px,6vw,80px)}
.accent{font-family:"Instrument Serif","Times New Roman",serif;font-style:italic;font-weight:400;letter-spacing:-.01em}
.head{display:grid;gap:28px;align-items:end;padding-bottom:clamp(32px,4vw,56px);border-bottom:1px solid var(--line)}
@media (min-width:860px){.head{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}}
.head-art{display:flex;align-items:center;gap:18px}
.lede{color:var(--ink2);font-size:17px;max-width:32em;margin:0}
.glyph{display:inline-grid;place-items:center;flex:none;border-radius:27%;background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.08);color:#fff;font-weight:600}
.glyph:not(:has(img)){background:var(--ink);color:var(--bg)}.glyph.dark{background:#111}
.group{background:var(--bg3);border-radius:22px;box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;margin-top:20px}
.row{display:flex;align-items:center;gap:14px;padding:15px 20px}
.row+.row{border-top:1px solid var(--line)}a.row{transition:background-color .2s}a.row:hover{background:color-mix(in srgb,var(--ink) 4%,var(--bg3))}
.row .grow{flex:1;min-width:0}.row small{display:block;color:var(--ink3);font-size:13px}
.price{font-variant-numeric:tabular-nums;font-weight:500;white-space:nowrap}
.note{color:var(--ink3);font-size:13.5px;margin-top:14px}.note a{border-bottom:1px solid var(--line2)}
.about{color:var(--ink2);font-size:17px;max-width:40em;margin:20px 0 0}
.band{margin-top:clamp(64px,8vw,112px);padding:clamp(28px,4vw,48px);border-radius:28px;background:var(--stage);color:#c3c0b9;display:grid;gap:24px;align-items:end}
@media (min-width:860px){.band{grid-template-columns:minmax(0,1.5fr) auto}}
.band h2{margin:0;color:#f1efea}.band p{margin:14px 0 0;max-width:34em}.band .btn{background:#f1efea;color:#151514}
footer{border-top:1px solid var(--line);padding-top:24px;padding-bottom:40px;color:var(--ink3);font-size:13px}
`

const MARK = fs.readFileSync(path.resolve('public/favicon.svg'), 'utf8').replace('<svg ', '<svg width="26" height="26" aria-hidden="true" ')
/** The app keeps its theme choice in localStorage; follow it, else the system setting. */
const THEME = `(()=>{let a='system';try{a=JSON.parse(localStorage.getItem('subsense.web.v1')||'{}').state?.settings?.appearance||a}catch{}const d=a==='dark'||(a==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.dataset.theme='dark'})()`
const FONTS: [string, string][] = [
  ['node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2', 'geist.woff2'],
  ['node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2', 'instrument-serif-italic.woff2'],
]
/** Wraps the last occurrence of `word` in the italic serif accent. */
const accent = (text: string, word: string) => {
  const i = text.lastIndexOf(word)
  return i < 0 ? esc(text) : `${esc(text.slice(0, i))}<span class="accent">${esc(word)}</span>${esc(text.slice(i + word.length))}`
}

function layout(title: string, description: string, url: string, body: string, jsonLd?: object): string {
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
<link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<script>${THEME}</script>
<style>${CSS}</style>
</head>
<body>
<header class="top wrap"><a class="brand" href="/">${MARK}SubSense</a><nav class="tools"><a class="txt" href="/fiyatlar">Tüm fiyatlar</a><a class="btn btn--sm" href="/">Uygulamayı aç</a></nav></header>
<main class="wrap">${body}
<section class="band"><div><h2>${accent('Hepsini tek yerde takip et.', 'takip et.')}</h2><p>SubSense aboneliklerini, yenileme günlerini ve zamları gösterir. Ücretsiz, reklamsız, hesap açmadan da çalışır.</p></div><a class="btn" href="/">Ücretsiz başla <span aria-hidden="true">→</span></a></section>
</main>
<footer class="wrap">Fiyatlar liste fiyatıdır, ${TODAY} tarihinde derlendi. Kampanya ve vergiler farklılık gösterebilir; kesin fiyat için servisin kendi sayfasına bak.</footer>
</body>
</html>
`
}

const rows = (tiers: ExploreTier[], currency: string) =>
  tiers.map((t) => `<div class="row"><span class="grow">${esc(tierName(t))}<small>${t.cycle === 'Yearly' ? 'Yıllık' : 'Aylık'}</small></span><span class="price">${formatMoney(t.price, currency)}</span></div>`).join('')

function servicePage(svc: ExploreService): string {
  const slug = slugify(svc.name)
  const url = `${SITE}/fiyatlar/${slug}`
  const tr = svc.regions.TR?.tiers ?? []
  const us = svc.regions.US?.tiers ?? []
  const from = tr.length ? `${formatMoney(cheapest(tr), 'TRY')}` : us.length ? formatMoney(cheapest(us), 'USD') : ''
  const about = (EXPLORE_TR[svc.name]?.description ?? svc.description)?.[0] ?? ''
  const title = `${svc.name} fiyatları ${YEAR}: Türkiye abonelik ücretleri | SubSense`
  const description = `${svc.name} ${YEAR} güncel abonelik fiyatları${from ? `, ${from} başlangıç` : ''}. Tüm planlar, Türkiye ve ABD liste fiyatları tek sayfada.`
  const related = EXPLORE_CATALOG.filter((s) => s.category === svc.category && s.name !== svc.name).slice(0, 6)
  const offers = (tr.length ? tr : us).map((t) => ({ '@type': 'Offer', name: tierName(t), price: t.price, priceCurrency: tr.length ? 'TRY' : 'USD' }))
  const body = `
<p class="eyebrow"><a href="/fiyatlar">Fiyatlar</a> — ${esc(CATEGORY_TR[svc.category] ?? svc.category)}</p>
<div class="head"><div class="head-art">${logo(svc.name, 72)}<h1>${accent(`${svc.name} fiyatları ${YEAR}`, String(YEAR))}</h1></div>
<p class="lede">${esc(svc.name)} aboneliğinin güncel liste fiyatları${from ? `: en ucuz plan ${from}` : ''}.</p></div>
${tr.length ? `<h2>Türkiye fiyatları</h2><div class="group">${rows(tr, 'TRY')}</div>` : ''}
${us.length ? `<h2>ABD fiyatları</h2><div class="group">${rows(us, 'USD')}</div>` : ''}
${tr.length ? '' : '<p class="note">Bu servis için Türkiye liste fiyatı yok; ücret dolar üzerinden alınır.</p>'}
${about ? `<h2>${esc(svc.name)} hakkında</h2><p class="about">${esc(about)}</p>` : ''}
${svc.website ? `<p class="note"><a href="${esc(svc.website)}" rel="nofollow noopener">${esc(svc.name)} resmî sayfası</a></p>` : ''}
${related.length ? `<h2>Benzer servisler</h2><div class="group">${related.map(linkRow).join('')}</div>` : ''}`
  return layout(title, description, url, body, { '@context': 'https://schema.org', '@type': 'Product', name: svc.name, category: CATEGORY_TR[svc.category], url, offers })
}

function linkRow(svc: ExploreService): string {
  const tr = svc.regions.TR?.tiers ?? []
  const us = svc.regions.US?.tiers ?? []
  const from = tr.length ? formatMoney(cheapest(tr), 'TRY') : us.length ? formatMoney(cheapest(us), 'USD') : ''
  return `<a class="row" href="/fiyatlar/${slugify(svc.name)}">${logo(svc.name, 40)}<span class="grow">${esc(svc.name)}</span><span class="price">${from}</span></a>`
}

function hubPage(): string {
  const groups = EXPLORE_CATEGORY_ORDER.map((c) => ({ title: CATEGORY_TR[c.key] ?? c.label, items: EXPLORE_CATALOG.filter((s) => s.category === c.key) })).filter((g) => g.items.length)
  const body = `
<p class="eyebrow">Fiyatlar — ${YEAR}</p>
<div class="head"><h1>${accent('Abonelik fiyatları, tek sayfada.', 'tek sayfada.')}</h1>
<p class="lede">${EXPLORE_CATALOG.length} servisin güncel Türkiye ve ABD liste fiyatları. Bir servise dokun, tüm planlarını gör.</p></div>
${groups.map((g) => `<h2>${esc(g.title)}</h2><div class="group">${g.items.map(linkRow).join('')}</div>`).join('')}`
  return layout(`Abonelik fiyatları ${YEAR}: Netflix, Spotify, YouTube ve daha fazlası | SubSense`, `${EXPLORE_CATALOG.length} abonelik servisinin ${YEAR} güncel Türkiye fiyatları: Netflix, Spotify, YouTube Premium, Disney+ ve diğerleri.`, `${SITE}/fiyatlar`, body)
}

if (!fs.existsSync(DIST)) throw new Error('dist/ yok: önce vite build çalışmalı')
fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(path.join(DIST, 'fonts'), { recursive: true })
for (const [from, to] of FONTS) fs.copyFileSync(path.resolve(from), path.join(DIST, 'fonts', to))
const slugs = new Set<string>()
for (const svc of EXPLORE_CATALOG) {
  const slug = slugify(svc.name)
  if (slugs.has(slug)) throw new Error(`Aynı adres iki servise düşüyor: ${slug}`)
  slugs.add(slug)
  fs.writeFileSync(path.join(OUT, `${slug}.html`), servicePage(svc))
}
fs.writeFileSync(path.join(OUT, 'index.html'), hubPage())
const urls = [`${SITE}/`, `${SITE}/fiyatlar`, ...[...slugs].map((s) => `${SITE}/fiyatlar/${s}`)]
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}\n</urlset>\n`)
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`)
const services = Object.fromEntries(EXPLORE_CATALOG.map((svc) => [svc.name, {
  startingAt: svc.startingAt,
  startingCurrency: svc.startingCurrency,
  regions: svc.regions,
  ...(PRICING[svc.name] ? { plans: PRICING[svc.name] } : {}),
}]))
fs.writeFileSync(path.join(DIST, 'price-catalog.json'), JSON.stringify({ version: 1, updated: TODAY, services }))
console.log(`fiyat sayfaları: ${slugs.size} servis + hub, sitemap ${urls.length} adres`)

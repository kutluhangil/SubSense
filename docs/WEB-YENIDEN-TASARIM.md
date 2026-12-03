# Web: Perde diliyle yeniden tasarım ve sunucuya taşıma

> Başlangıç: 2 Aralık 2026. Kapsam kararı: yalnız herkese açık yüz (ana sayfa, giriş, gizlilik/silme, `/fiyatlar`).
> Uygulama ekranları (Genel bakış, Abonelikler, Takvim, Analiz, Keşfet, Ayarlar) ve Android/Mac kabukları aynı kalır.
> Yeni adres: `https://subsense.kutluhangil.dev` (ev sunucusu, Cloudflare Tunnel). Vercel kapanır ve silinir.

## Tasarım kararları

- **Dil:** `perde-website-design` (taş kâğıt `#ebe9e5`, mürekkep `#151514`, koyu kömür `#111110`; Geist + Instrument Serif
  italik vurgu; tek renk amber yalnız "yakında" işaretlerinde; kolon `1200px`).
- **Kapsülleme:** Perde jetonları `.pd` kökü altında tanımlanır. Uygulama jetonları (`--bg`, `--label`, `--tint` …)
  değişmez; böylece Android/Mac görünümü bozulmaz.
- **Hero:** verilen `unlimited-design-hero` bileşeni, Perde diline uyarlanmış hâliyle:
  - Dalga shader'ı taş/mürekkep paletine (açık ve koyu tema ayrı), Inter yerine Geist, turuncu `#EF471C` yerine mürekkep/amber.
  - Başlık iki satır: "Her abonelik [hap 1] / tek [hap 2] *yerde.*" (EN: "Every subscription [pill] / in [pill] *one place.*").
  - Hap 1: SubSense ekran görüntüleri dönen vitrin (`public/art`'tan sıkıştırılmış webp).
  - Hap 2: gerçek servis logolarının kayan şeridi (`src/core/images`).
  - Durum rozeti: "Ücretsiz · {n} servisin güncel fiyatı" (yazı makinesi; tıklayınca giriş animasyonu baştan).
  - "Choose your plan" modalı → "Nasıl başlamak istersin?": iki seçenek, ikisi de ₺0: **Hesapsız dene** (veri cihazda)
    ve **Hesapla eşitle** (web, Mac, Android). Seçim gerçek eyleme bağlanır.
  - Uydurma kişi avatarları ve "Trusted by Leaders" **kaldırılır** (sahte referans olur); yerine gerçek servis logosu
    yığını + "Netflix, Spotify ve {n}+ servis".
- **Yer:** proje shadcn yapısında değil; bileşenler `src/ui/` altında duruyor. Hero `src/ui/landing/` altına girer,
  `cn` yardımcısı `src/core/lib/cn.ts`. Yeni bağımlılık yok (shader ve animasyon saf React + CSS).
- **Menü:** mevcut `LiquidNavbar` (Waterline) ana sayfada bölüm izleyen kapsül olarak; solda marka, sağda GitHub,
  TR/EN, tema. Telefonda kapsül altta.
- **Kaldırılanlar:** `DuotoneRoster`, `GlowCard`, `Orbit` ve testleri, başka yerde kullanılmıyorsa silinir.

## Sayfa iskeleti

```
Nav            marka · kapsül (Tur, Özellikler, Fiyatlar, Başla, SSS) · GitHub, TR/EN, tema
Hero  #top     uyarlanmış unlimited-design-hero (100svh)
01 — Tur       gerçek panonun koyu sahnede önizlemesi (OverviewBoard, örnek veri)
02 — Özellikler üç sütun (Takip, Fiyat radarı, Hatırlatma) + not kartları (gizlilik, yakında)
03 — Fiyatlar  TR fiyat listesi (5 servis) + /fiyatlar bağlantısı
04 — Başla     giriş formu (AuthForm) + platform kartları (Web, Mac, Android)
05 — SSS       yapışkan başlık + açılır liste
Footer         kapanış başlığı + bağlantı çubuğu + efekt kaynağı satırı
```

## Fazlar

### Faz 1 — Temel
- [x] `@fontsource-variable/geist`, `@fontsource/instrument-serif` ekle.
- [x] `src/landing.css`: Perde jetonları (`.pd`, açık/koyu), başlık, etiket, düğme, bölüm kalıbı.
- [x] `cn` yardımcısı, `accent()` vurgu yardımcısı.

### Faz 2 — Hero
- [x] `src/ui/landing/hero.tsx`: bileşenin uyarlanmış hâli (shader, haplar, rozet, modal, logo yığını).
- [x] Hap görselleri: uygulamanın gerçek ekranları (örnek veri, TR) → `public/landing/*.webp` (cwebp, 4–8 KB).
- [x] `prefers-reduced-motion` ve WebGL yokken durağan zemin.

### Faz 3 — Bölümler, menü, footer
- [x] Ana sayfa bölümleri (Tur, Özellikler, Fiyatlar, Başla, SSS), TR/EN metinleri.
- [x] Ana sayfa menüsü ve footer (Perde kalıbı); uygulama içi `TopBar`/`Footer` aynı kalır.
- [x] Ölü bileşenleri sil.

### Faz 4 — Diğer herkese açık sayfalar
- [x] Giriş (`#/auth`), Gizlilik, Hesap silme: Perde kâğıdı ve yazısı.
- [x] `scripts/price-pages.ts`: `/fiyatlar` CSS'i Perde diline, `SITE` yeni adrese.

### Faz 5 — Denetim
- [x] `tsc`, `vitest`, `vite build` temiz.
- [x] Playwright: gerçek tıklamalar, kaplama denetimi (TR/EN × masaüstü/telefon), 1280/1440/1920/2560 hizalama,
      açık/koyu, WebGL hatası yok, konsol temiz.

### Faz 6 — Sunucu ve Vercel
- [x] Tünel `subsense` + DNS `subsense.kutluhangil.dev`; `deploy/compose.yaml` proje adı `subsense`, `tunnel.env` yenile.
- [x] Eski `aboneyim` konteynerleri, imajı ve tüneli kaldırıldı. - [x] DNS kaydı `aboneyim` silindi (Cloudflare, 2026-12-02).
- [x] Firebase Authentication → izinli alanlara `subsense.kutluhangil.dev` eklendi (2026-12-02).
- [x] `vercel.json`, `.vercelignore` silinir; README, YAPILACAKLAR, pazarlama belgelerindeki adres güncellenir.
- [x] `scripts/deploy.sh` ile yayın, `/health` 200. - [ ] Google girişi (izinli alan eklenince) denenir.
- [x] Vercel projesi `sub-sense` silindi. `~/.config/agents/macmini-server.md` ve beyin notu güncellendi.

Commit ve push yalnız Kutluhan açıkça isterse.

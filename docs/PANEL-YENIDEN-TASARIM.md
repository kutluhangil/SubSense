# Uygulama paneli: Perde dilinde yeniden tasarım

> Başlangıç: 2 Aralık 2026 · Kapsam: giriş sonrası tüm ekranlar (Genel bakış, Abonelikler, Takvim, İçgörüler,
> Keşfet, Yıllık özet, Ayarlar) ve onları çevreleyen kabuk. Aynı arayüz Android ve Mac kabuklarında da çalışır.
> Önceki iş: [WEB-YENIDEN-TASARIM.md](WEB-YENIDEN-TASARIM.md) (herkese açık yüz).

## Hedef

Giriş yapınca site bitip **ayrı bir uygulama açılıyormuş** gibi hissettirmek. Herkese açık yüzle aynı malzeme
kullanılır (taş kâğıt, mürekkep, Geist + Instrument Serif italik vurgu, cam, sıvı menü), ama düzen bir web sitesi
değil, bir çalışma paneli olur.

## Tasarım kararları

| Konu | Karar |
|---|---|
| Palet | `.pd` jetonları aynen. Uygulama jetonları (`--label`, `--cell`, `--tint`…) taş paletine eşlenir; düzenleyici, ⌘K ve servis penceresi kendiliğinden uyar. Kategori renkleri yalnız veri noktalarında (grafik, nokta). |
| Kabuk (≥1024 px) | Solda sabit kenar çubuğu: marka, mürekkep "Ekle" düğmesi (⌘N), beş ana sayfa + Yıllık özet + Ayarlar, en altta hesap kartı (baş harf, ad, eşitleme durumu) ve tema/dil. Aktif öğenin arkasında yaylı kayan mürekkep hap. |
| Üst şerit | Yapışkan, bulanık: solda "01 — Genel bakış" etiketi ve tarih, sağda ⌘K arama hapı ve eşitleme çipi. |
| Telefon/tablet (<1024 px) | Üstte marka + araçlar, altta Waterline sıvı hap menü + ekle düğmesi (landing ile aynı dil). |
| Sayfa başı | Her sayfada etiket + italik vurgulu başlık + tek cümle + sağda eylemler (`PanelHead`). |
| Kartlar | `pd-card` malzemesi (bg-3, ince iç çizgi, 22 px yarıçap); imleci izleyen hafif ışık, üzerine gelince 2 px kalkış. |
| Mac | Kenar çubuğu üstü pencere düğmelerine yer bırakır ve sürükleme bölgesidir. Android'de güvenli alan payları. |
| Footer | Panelde pazarlama footer'ı yok; gizlilik/silme Ayarlar'da ve kenar çubuğunun altında. |

## Hareket

- **Perde açılışı:** oturumda panel ilk açıldığında taş renkli perde, ortasında marka, yukarı kalkarak paneli açar (≈0.9 s).
- **Sayfa geçişi:** içerik parçaları sırayla yükselir ve bulanıklıktan netleşir (`--i` ile 60 ms aralık).
- **Sayılar:** tutarlar 0'dan sayarak gelir (rAF, ease-out, 900 ms).
- **Grafikler:** halkalar çizilir, tahmin çubukları alttan büyür, takvim noktaları sırayla düşer.
- **Genel bakış sahnesi:** koyu kartta landing'in dalga shader'ı, üstünde bu ayın toplamı.
- `prefers-reduced-motion`: perde, sayaç ve yükselme kapanır; içerik doğrudan görünür.

## Fazlar

### Faz 1 — Kabuk
- [x] `src/panel.css`: `.pn` düzeni, kenar çubuğu, üst şerit, kart, sayfa geçişi, perde.
- [x] `src/ui/panel/shell.tsx`: `PanelShell`, `Sidebar`, `PanelTop`, `PanelTabs` (telefon), `Curtain`.
- [x] `src/ui/panel/parts.tsx`: `PanelHead`, `Card`, `Stat` + `useCountUp`, `Empty`.
- [x] `App.tsx` uygulama dalı panele geçer; `TopBar`, `MobileNav`, `Footer` ve kullanılmayan yardımcılar silinir.

### Faz 2 — Sayfalar
- [x] Genel bakış: dalga sahnesi + KPI'lar, Orbit kartı, yaklaşanlar, uyarılar, kategoriler, mini takvim.
- [x] Abonelikler: araç çubuğu (arama, kategori, sıralama), sütunlu liste; telefonda sade satır.
- [x] Takvim: büyük ay ızgarası + sağda seçili gün ve ay özeti.
- [x] İçgörüler: KPI'lar, kategori halkası + çubuklar, 12 ay tahmini, en pahalılar, bütçeler.
- [x] Keşfet: arama + kategori sekmeleri, servis kutuları.
- [x] Yıllık özet ve Ayarlar: panel düzeninde.

### Faz 3 — Denetim ve yayın
- [x] `tsc`, `vitest`, `vite build` temiz.
- [x] Playwright: tüm sayfalar TR/EN × açık/koyu × masaüstü/telefon; taşma, örtüşme, konsol hatası; gerçek tıklamalar (menü, ekle, düzenle, arama, takvim günü, ayarlar).
- [x] `apps/web/scripts/deploy.sh` ile yayın, `/health` 200.

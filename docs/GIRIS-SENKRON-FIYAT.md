# Giriş, ortak arka uç ve güncel fiyatlar

> Başlangıç: 3 Aralık 2026 · Önceki iş: [PANEL-YENIDEN-TASARIM.md](PANEL-YENIDEN-TASARIM.md)
> Kapsam: bu repo (web + Mac/Android kabukları) ve ayrı mobil uygulama `SubSense-AndroidApp`.

## Hedef

1. ⌘K arama paneli buzlu cam olsun (şu an saydam, arkası okunuyor).
2. Girişte Google ve Apple seçenekleri olsun (uygulama ücretsiz, hesap isteğe bağlı).
3. Mobil uygulama ile site aynı mantıkla çalışsın: uygulamada verisi olan kişi siteye aynı hesapla girince aynı abonelikleri görsün, tersi de geçerli.
4. Fiyatlar, özellikle Türkiye, güncel olsun ve iki uygulama aynı fiyatı göstersin.
5. Logo: çizim tarzı yeni logo için Gemini istemi hazırlansın (çizim gelince ikinci adımda bağlanır).

## Bulgular (3 Aralık 2026)

| Konu | Durum |
|---|---|
| Firebase projesi | Web `subsense-andorid-app` kullanıyor (yapılandırma `src/core/lib/firebase.ts` içinde). Mobil uygulamada yapılandırma yok (`.env.local` yok), bulut kapalı, yalnız yerel çalışıyor. |
| Veri yolu | İkisi de `users/{uid}/subscriptions/{id}` ve `users/{uid}` profil belgesi. Alanlar aynı; web ek olarak `isShared`, `myShare`, `deletedAt` yazıyor. |
| Silme | Web silineni `deletedAt` ile işaretliyor (mezar taşı) ve gizliyor. Mobil kalıcı siliyor ve mezar taşlarını gizlemiyor: web'de silinen telefonda geri görünür; telefonda silinen, web'in elindeki kopyadan buluta geri yüklenebilir. |
| Çakışma | Web `updatedAt` yeni olanı seçiyor; mobil her zaman bulutu seçiyor. |
| Fiyat kataloğu | İki repoda da aynı "canlı katalog" kodu var (`catalog-source.ts` + `store/catalog.ts`), adres boş olduğu için kapalı. Gömülü fiyatlar repolar arasında ayrışmış. |
| Apple girişi | Web kodu hazır (`VITE_APPLE_SIGN_IN=1`), Firebase'de Apple sağlayıcısı açık değil. |
| Google girişi (Android) | Yerel Google girişi için `google-services.json` ve imza parmak izleri (SHA-1/SHA-256) Firebase'e eklenmeli. |

## Fazlar

### Faz 1 — Arama paneli ve logo istemi
- [x] Palet (⌘K) ve diğer pencereler: buzlu cam yüzey (yarı saydam taş + `backdrop-filter: blur saturate`), arka plan kararır ve bulanıklaşır.
- [x] `docs/marketing/LOGO-GEMINI.md`: çizim tarzı logo istemi (açık/koyu, 1024 px, şeffaf zemin).

### Faz 2 — Giriş
- [x] Web giriş ekranında Google + Apple + e-posta; Apple düğmesi sağlayıcı açık olunca görünür.
- [x] Mobil uygulamaya Apple ile giriş (Firebase Authentication eklentisi, Android'de web akışı).
- [x] Firebase/Apple tarafında yapılacak elle adımlar, tek tek: `YAPILACAKLAR.md`.

### Faz 3 — Ortak arka uç
- [x] Mobil uygulama aynı Firebase projesine bağlanır (web yapılandırması varsayılan; ortam değişkeni ezer).
- [x] Mobil eşitleme web ile aynı kurala geçer: mezar taşı yazar ve gizler, yalnız değişen alanı yazar, `updatedAt` yeni olan kazanır, ayarları `users/{uid}.settings` altında paylaşır.
- [x] Ortak eşitleme kuralı için testler (iki tarafta aynı senaryolar).
- [x] `firestore.rules` iki repoda aynı ve kullanıcı yalnız kendi ağacına erişir.

### Faz 4 — Fiyatlar
- [x] Türkiye fiyatları kaynaktan yeniden doğrulanır, değişenler güncellenir; ABD fiyatları gözden geçirilir.
- [x] Derleme `price-catalog.json` üretir ve site `https://subsense.kutluhangil.dev/price-catalog.json` adresinden (CORS açık) sunar.
- [x] İki uygulamanın `PRICE_CATALOG_URL` değeri bu adrese bağlanır: fiyat değişince mağaza sürümü gerekmez.

### Faz 5 — Denetim ve yayın
- [x] Web: `tsc`, `vitest`, derleme, Playwright (palet, giriş ekranı, panel).
- [x] Mobil: `tsc`, `vitest`, `vite build`.
- [x] Web yayını `apps/web/scripts/deploy.sh`; katalog adresi ve CORS canlıda doğrulanır.

## Sonuç (3 Aralık 2026)

- Palet buzlu cam (açık/koyu ekran görüntüsüyle doğrulandı).
- Apple düğmesi derleme bayrağı yerine Firebase'e soruyor (`accounts:createAuthUri`); sağlayıcı açılınca web ve Android'de kendiliğinden görünür. Şu an kapalı.
- Android: ortak Firebase yapılandırması, web eşitleme kuralları (mezar taşı, alan farkı, `updatedAt`, `settings`), Apple girişi ve sağlayıcıya göre yeniden doğrulama. `google-services.json` iki kabukta (git dışı).
- Fiyatlar: ChatGPT Plus ve Claude Pro ₺999,99, Hepsiburada Premium ₺69,90/₺538, Disney+ yıllık planlar; Android'in bir yıl eski gömülü fiyatları web'inkilerle değiştirildi.
- `https://subsense.kutluhangil.dev/price-catalog.json` canlı (CORS `*`, 1 saat önbellek); iki uygulamanın `PRICE_CATALOG_URL` değeri bu adres.
- Denetim: web tsc + 78/78 test + build; Android tsc + 91/91 test + vite build. Yayın yapıldı.
- Elle kalanlar: SHA parmak izleri ve Apple sağlayıcısı (`YAPILACAKLAR.md` 3 ve 4), çizim logo (`docs/marketing/LOGO-GEMINI.md`).

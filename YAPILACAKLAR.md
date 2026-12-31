# SubSense: yapılacaklar

> Son güncelleme: 31 Aralık 2026 · Canlı: https://subsense.kutluhangil.dev (ev sunucusu, Cloudflare Tunnel)
>
> Kodla yapılabilen her şey bitti. Bu dosyadaki adımlar senin hesaplarınla (GitHub, Apple, Firebase, Google Play) yapılması gerekenler. Sırayla git; her adımın sonunda ne görmen gerektiği yazıyor.

| # | İş | Süre | Ne gerekiyor |
|---|---|---|---|
| 1 | Yeni tasarımı commit'le | 1 dk | Claude Code'a tek cümle |
| 2 | Fiyatlara göz at | 5 dk | Tarayıcı |
| 3 | Android imzalı sürüm | 15 dk | Firebase konsolu, anahtar dosyan |
| 4 | Apple ile giriş (web) | 20 dk | Apple Developer hesabı |
| 5 | Mac App Store | 30 dk | Apple Developer hesabı |
| 6 | Eski Firebase projesini sil | 5 dk | Firebase konsolu |

---

## 1. Yeni tasarımı commit'le

Perde dilindeki yeni herkese açık yüz (ana sayfa, giriş, gizlilik, `/fiyatlar`) https://subsense.kutluhangil.dev adresinde yayında ama henüz commit edilmedi. Yayın push ile değil, `apps/web/scripts/deploy.sh` ile olur.

1. Claude Code'a şunu yaz: **"commit at, push et"**.
2. Sonraki güncellemelerde: `cd /Volumes/ProjectClaude/SubSense/apps/web && ./scripts/deploy.sh` (test eder, derler, sunucuya gönderir).

**Bittiğini nasıl anlarsın:** GitHub'da son commit yeni tasarımı içerir; https://subsense.kutluhangil.dev/health `ok` döner.

## 2. Fiyatlara göz at

Fiyat sayfaları herkese açık, yanlış rakam güven kaybettirir. Aşağıdaki üç tablo ne durumda olduğumuzu gösteriyor (son kontrol 31 Aralık 2026; dolar, euro, sterlin, rupi ve real fiyatları da bu kontrolde güncellendi).

Fiyatlar artık canlı: site her yayında `https://subsense.kutluhangil.dev/price-catalog.json` dosyasını üretiyor, web, Android ve iPhone uygulaması bunu 12 saatte bir okuyor. Bir fiyatı düzeltip siteyi yayınlamak yeter, mağazaya yeni sürüm gerekmez.

### Kaynaktan doğrulananlar (bir şey yapmana gerek yok)

| Servis | Türkiye fiyatı (aylık) | Kaynak |
|---|---|---|
| Spotify | Bireysel ₺115, Duo ₺159, Aile ₺199, Öğrenci ₺60 | spotify.com |
| Apple Music | Bireysel ₺89,99, Aile ₺149,99, Öğrenci ₺49,99 | apple.com |
| Amazon Prime / Prime Video | ₺99,90 | amazon.com.tr |
| Netflix | Temel ₺259,99, Standart ₺389,99, Premium ₺499,99 | birden çok haber (3 Eki 2026 zammı) |
| YouTube Premium | Bireysel ₺119,99, Aile ₺239,99, Öğrenci ₺79,99 | youtube.com |
| Disney+ | Reklamlı ₺249,90 (yıllık ₺2.499), Reklamsız ₺449,90 (yıllık ₺4.499) | disneyplus.com |
| PlayStation Plus | Essential ₺400, Extra ₺600, Deluxe ₺710 | playstation.com |
| Microsoft 365 | Bireysel ₺329,99, Aile ₺409,99 | microsoft.com |
| Google Workspace | Starter ₺71,20, Standard ₺142,40, Plus ₺223,70 (kişi başı) | workspace.google.com |
| Adobe Creative Cloud | Fotoğrafçılık ₺669, Tek uygulama ₺769, Standard ₺1.799, Pro ₺2.299 | adobe.com |
| HBO Max (ve BluTV) | Reklamlı Temel ₺199,90, Standart ₺259,90 (yıllık ₺2.599,99), Özel ₺349,90 (yıllık ₺3.549,99) | hbomax.com/tr/tr |
| Xbox Game Pass | Essential ₺269, Premium ₺409, PC Game Pass ₺419, Ultimate ₺529 | xbox.com/tr-TR |
| Exxen | Reklamlı ₺275, Reklamsız ₺388; ikinci paket ₺486 / ₺599 | exxen.com mesafeli satış sözleşmesi |
| Apple TV | ₺49,99 (iCloud+ 50 GB içinde; ayrı satılmıyor) | apple.com/tr/icloud |
| Crunchyroll | Fan ₺69,90, Mega Fan ₺89,90 | crunchyroll.com |
| Canva | Pro ₺239,99, Business ₺339,99 | App Store |
| Deezer | Premium ₺59,99, Duo ₺79,99, Aile ₺99,99 | deezer.com |
| SoundCloud | Go ₺17,99, Go+ ₺38,99 | App Store |
| Audible | Standard ₺219, Premium Plus ₺329 | App Store |
| ChatGPT | Go ₺249,99, Plus ₺999,99, Pro 100 ₺5.299,99, Pro ₺9.999,99 | App Store |
| Claude | Pro ₺999,99, Max ₺6.999,99, Ultra ₺12.999,99 | App Store |
| Zoom | Pro ₺779 | zoom.com |

### Haber kaynağına dayananlar (yayından önce bir kez kendin kontrol et)

| Servis | Yazdığım fiyat | Neden emin değilim | Nereden bakarsın |
|---|---|---|---|
| Trendyol Plus (eski adı Trendyol Elite) | ₺75 | İki haber sitesi; trendyol.com otomatik okumaya kapalı, yıllık plan bulunamadı | Trendyol uygulaması → Hesabım |
| Hepsiburada Premium | ₺69,90 (yıllık ₺538) | Haber zam tarihinin yılını net yazmıyor; HBO Max 16 Aralık'tan sonra pakette yok | hepsiburada.com/premium |

Rakam yanlışsa Claude Code'a "Netflix Standart fiyatı ₺X olmuş, düzelt" demen yeterli.

### Doğrulanamayanlar

- **Duolingo:** App Store'da ₺169,99 ve ₺329,99 var, hangisinin aylık Super olduğu yazmıyor; eski ₺169,90 duruyor.
- **Exxen:** haberler çelişiyor; Exxen'in kendi sözleşmesindeki fiyatlar (3 Aralık) duruyor.
- **MasterClass:** TL fiyatı görülemedi, eski değer duruyor.
- **Discord Nitro, Twitch Turbo, Nintendo Switch Online:** Türkiye için resmî TL fiyatı bulunamadı; yanıltmasın diye TL satırları kaldırıldı, dolar fiyatı gösteriliyor.

Bunların çoğu fiyatı yalnız uygulama içinde ya da giriş yaptıktan sonra gösteriyor. Kullandığın bir servisin fiyatını biliyorsan söyle, işleyeyim.

**Karar:** BluTV artık HBO Max'e dönüştü. Katalogda ikisi de duruyor (aynı fiyatla). BluTV'yi listeden tamamen kaldırmamı istersen söyle.

## 3. Android imzalı sürüm

Google Play'e yüklenecek paket için iki dosya gerekiyor; ikisi de gizli olduğu için repoda yok.

1. `google-services.json` hazır: İndirilenler'deki dosyayı `apps/android/app/` ve `SubSense-MobileApplication/android/app/` klasörlerine koydum (git dışı).
2. Telefonda Google ile girişin çalışması için imza parmak izleri Firebase'de olmalı. Terminal'de (anahtar dosyasının yolunu ve adını kendi dosyanla değiştir):
   `keytool -list -v -keystore apps/android/<anahtar>.jks -alias <takma-ad> | grep -E 'SHA1|SHA256'`
   Çıkan iki satırı [Firebase Console → Proje ayarları → Android uygulaması](https://console.firebase.google.com/project/subsense-andorid-app/settings/general) → **Parmak izi ekle** ile ekle. Play'den dağıtıyorsan Play Console → Kurulum → Uygulama bütünlüğü sayfasındaki **uygulama imzalama anahtarı** SHA-1 ve SHA-256'yı da ekle.
3. Eski yükleme anahtarı bulunamadı; 31 Aralık 2026'da yenisi üretildi (`Downloads/Mobile Applications/SubSense/Anahtarlar/`, git dışı). Play Console'da yükleme anahtarı sıfırlaması onaylanmadan yeni sürüm yüklenmez. Mağazaya giden uygulama artık `SubSense-MobileApplication` reposundan derlenir.
4. Mac'te: `cd /Volumes/ProjectClaude/SubSense-MobileApplication && npm run android:aab`
5. Çıkan dosya: aynı repoda `android/app/build/outputs/bundle/release/app-release.aab`. Bunu [Play Console](https://play.google.com/console) → SubSense → Üretim → Yeni sürüm oluştur ekranına yükle.

**Bittiğini nasıl anlarsın:** Play Console paketi kabul eder ve sürüm kodu öncekinden büyük görünür. Yükledikten sonra telefonda yeni ikonun kenarlarının kırpılmadığına bir kez bak.

Takılırsan dosyaları koyduktan sonra Claude Code'a "Android imzalı paketi üret" yaz.

## 4. Apple ile giriş (web + Android)

Kod hazır. Site ve Android uygulaması Firebase'e Apple'ın açık olup olmadığını soruyor; aşağıdaki adımlar bitince düğme iki yerde de kendiliğinden görünür, yeni sürüm gerekmez.

1. [Apple Developer → Identifiers](https://developer.apple.com/account/resources/identifiers/list/serviceId) → sağ üstten **Services IDs** seç → **+** → kimlik: `com.subsense.apps.web`, "Sign in with Apple" kutusunu işaretle, kaydet.
2. Az önce oluşturduğun Service ID'ye tıkla → **Configure**:
   - Domains: `subsense-andorid-app.firebaseapp.com`
   - Return URLs: `https://subsense-andorid-app.firebaseapp.com/__/auth/handler`
3. Sol menüden **Keys → +** → "Sign in with Apple" işaretle → oluştur → `.p8` dosyasını indir (yalnız bir kez indirilir). Ekrandaki **Key ID**'yi ve sağ üstteki **Team ID**'yi not et.
4. [Firebase Console → Authentication → Sign-in method](https://console.firebase.google.com/project/subsense-andorid-app/authentication/providers) → **Apple** → etkinleştir → Service ID, Team ID, Key ID ve `.p8` dosyasının içeriğini yapıştır → kaydet.

**Bittiğini nasıl anlarsın:** Giriş sayfasında "Apple ile devam et" düğmesi görünür ve Apple hesabınla giriş yapabilirsin.

## 5. Mac App Store

Bu Mac'te imzalama sertifikası olmadığı için imzalı paket üretilemedi.

1. Apple Developer → **Identifiers → App IDs → +** → `com.subsense.apps`.
2. **Certificates → +** → sırayla "Mac App Distribution" ve "Mac Installer Distribution" oluştur. İndirdiğin iki `.cer` dosyasına çift tıkla; Anahtar Zinciri'ne kurulur.
3. **Profiles → +** → "Mac App Store Connect" → `com.subsense.apps` → indir.
4. Claude Code'a şunu yaz: **"Mac App Store paketini hazırla"**. Gerisini (derleme, imzalama, `.pkg`, yükleme) ben yaparım.

**Google girişi kararı (sen bir şey yapma, bilgin olsun):** App Store, Google girişi olan uygulamada Apple girişini de zorunlu tutuyor. Bu yüzden App Store sürümü Google düğmesi olmadan, yalnız e-posta girişiyle derleniyor (`npm run build:mas`). Normal Mac sürümünde Google girişi duruyor. İleride Mac'e Apple girişi eklemek istersen söyle.

## 6. Eski Firebase projesini sil

`subscriptionhub-85b02` projesi artık hiçbir yerde kullanılmıyor.

1. [Firebase Console → subscriptionhub-85b02 → Authentication](https://console.firebase.google.com/project/subscriptionhub-85b02/authentication/users) ekranında saklamak istediğin kullanıcı olmadığına bak.
2. [Proje ayarları](https://console.firebase.google.com/project/subscriptionhub-85b02/settings/general) → en altta **Projeyi sil**. 30 gün içinde geri alınabilir.
3. Proje silindikten sonra repo kökündeki `.env` ve `.env.local` dosyalarını sil; yalnız bu eski projenin anahtarlarını tutuyorlar.

---

## Sonraya kalanlar (acil değil)

- **Mac ve Android'de Apple girişi:** yerel eklenti gerekir; 4. ve 5. adımlardan sonra yapılabilir.
- **Firestore kurallarına alan doğrulaması:** projede 24 gerçek Android kullanıcısı var; kural değişikliği emülatör testiyle birlikte ayrı bir işte yapılmalı.
- **Android'in yeni senkron kurallarına geçişi** (Plan, Faz 4): mağazadaki eski sürümün kullanıcıları yeni sürüme geçince tamamlanır.
- **Kullanılmayan Gemini görselleri:** `offline` görseli için uygulamada yer yok; `logo-horizontal` kullanılmıyor.

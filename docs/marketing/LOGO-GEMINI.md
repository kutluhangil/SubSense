# SubSense logosu: Gemini istemi (çizim tarzı)

> 3 Aralık 2026. Site ve panel Perde dilinde (taş kâğıt, mürekkep, Instrument Serif italik). Mevcut mor squircle
> "S" bu dile uymuyor; yerine elle çizilmiş, mürekkep çizgili bir işaret istiyoruz.

## Nasıl kullanılır

1. Gemini'de (görsel üretimi açık model) aşağıdaki **ana istemi** gönder.
2. Beğendiğin tasarımı seç, ardından **varyant istemlerini** aynı sohbette sırayla gönder (aynı çizimin koyu, tek renk
   ve uygulama ikonu sürümleri).
3. Dosyaları şu adlarla `apps/web/public/art/` klasörüne bırak, gerisini Claude Code bağlar:
   - `mark-ink.png` (açık zemin için, şeffaf arka plan, 1024×1024)
   - `mark-ink-dark.png` (koyu zemin için, şeffaf arka plan, 1024×1024)
   - `app-icon.png` (dolu zeminli uygulama ikonu, 1024×1024)

## Ana istem

```
Design a logo mark for "SubSense", a calm, free app that tracks subscriptions and renewal dates.

Style: a single hand-drawn ink illustration, like a fine-liner sketch in an architect's notebook. Confident,
slightly imperfect line work with one line weight (about 3% of the canvas width), round line caps, no fills
except one small solid dot. No gradients, no shadows, no 3D, no glossy effects, no text.

Concept: a lowercase-feeling letter "s" drawn as a single continuous line that turns into an orbit: the
line loops once around like a path around a planet, and a small solid dot (a "renewal") sits on the orbit at
about the 2 o'clock position. It should read as both an "s" and a calendar cycle coming back around.

Colour: near-black warm ink #151514 on a fully transparent background.
Composition: centred, generous empty space around the mark (the mark fills about 70% of the canvas),
square 1024×1024, crisp edges so it stays legible at 32 px.
Mood: quiet, editorial, crafted, like a cinema programme or a museum leaflet.
```

## Varyant istemleri

**Koyu zemin sürümü**
```
Same drawing, exactly the same lines and dot position, but in warm off-white ink #F1EFEA on a fully
transparent background, for use on a near-black page (#111110).
```

**Uygulama ikonu**
```
Same mark centred on a solid warm stone background #EBE9E5 with a very subtle paper grain, ink #151514,
square 1024×1024 with no rounded corners (the operating system rounds them). The mark fills about 58% of
the icon. No text.
```

**Küçük boy kontrolü**
```
Show the same mark at 16, 32 and 64 pixels side by side on #EBE9E5 so I can check it stays readable.
If the loop closes up at 16 px, simplify the line slightly and give me the simplified version.
```

## Kaçınılacaklar

Mor/indigo, gradyan, parlak cam efekti, kredi kartı, para simgesi, zil ikonu, harf içinde ikinci bir harf, yazı.

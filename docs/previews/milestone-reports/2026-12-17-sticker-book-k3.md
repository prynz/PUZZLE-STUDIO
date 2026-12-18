# Änderungsbericht 2026-12-17 – Stickerheft (Etappe K3)

Status: umgesetzt; Web (390 × 844) und Android-Emulator inkl. Einkleben geprüft; iOS-Simulator zeigt die Seiten, das simulierte Ziehen greift dort nicht – Test auf echten Handys (v. a. iPhone) durch den PO offen.

## Anlass (PO)

„Stickerheft K3 starten“ – Etappe K3 aus [Konzept 3](../../product/concept-v3-world.md): Bauernhof-Seite mit gestrichelten Silhouetten, Einkleben wie ein Puzzleteil, die Seite wird lebendig, dazu eine freie Seite. Bilder: Freigabe „Bilder erzeugen“ (Artlist, 910 Credits).

## Umsetzung

- **Neues Paket `packages/sticker-book`** (reines TypeScript, 20 Tests): Silhouetten, Einrasten mit dem Radius der Spielhilfe-Profile, fremde Silhouette, Drehen (Profi), freie Seite mit Stempeln.
- **Bilder:** 6 Sticker und die Bauernhof-Szene von Artlist (ohne Puzzle-Linien). Die Sticker werden per Skript freigestellt; die gestrichelten Silhouetten entstehen **automatisch aus dem Sticker** (`scripts/stickers/make-stickers.py`).
- **Bildschirm** `Stickerheft` (Erfolge → Album → „Stickerheft öffnen“): Reiter „Bauernhof“ und „Freie Seite“, Pino oben erklärt, Sticker-Ablage unten.
- **Punkte:** volle Seite +50 Pino-Punkte, genau einmal (neue Bonus-Punkte in `game-progression`, zählen auch für Punkte-Meilensteine).
- **Speicher:** Migration 7 (`sticker_placement`, `bonus_points`); „Alle Daten löschen“ leert auch das Stickerheft.
- Details: [sticker-book.md](../../product/sticker-book.md).

## Prüfung

- `pnpm typecheck`, `pnpm lint`, `pnpm format:check` grün; Tests: Engine 91, UI 70, Fortschritt 22, Bildverarbeitung 21, Stickerheft 20, App 96 – alle grün.
- Web (Chromium, 390 × 844), mit der Maus gezogen: Kuh auf den Igel → „Hmm, hier gehört der Igel hin!“ und zurück; alle sechs eingeklebt → „Juhu, der Bauernhof ist lebendig! +50 Pino-Punkte“, Sticker tanzen; Profi: gedrehte Kuh → „Dreh den Sticker erst richtig herum“, nach Antippen klebt sie; freie Seite: dreimal gestempelt, einen aus dem Bild gezogen → entfernt. Keine Fehler in der Konsole.
- Gefunden und behoben: Im Browser hat das eingebaute Bild-Ziehen die Geste verschluckt – Sticker-Bilder nehmen jetzt keine Berührung mehr an, nur ihr Rahmen.

| Falsche Silhouette                                   | Seite voll                                          | Profi: gedrehte Sticker                            | Freie Seite                                         |
| ---------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------- |
| ![](../screenshots/2026-12-17-sticker-wrong-web.png) | ![](../screenshots/2026-12-17-sticker-full-web.png) | ![](../screenshots/2026-12-17-sticker-pro-web.png) | ![](../screenshots/2026-12-17-sticker-free-web.png) |

## Geräteläufe

Android-Emulator (Lauf 50048107043) und iOS-Simulator (Lauf 50057858791), Maestro-Flow `screenshots.yaml`:

| Schritt               | Android                                                                     | iOS                                                                     |
| --------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Album mit Stickerheft | ![](../screenshots/2026-12-17-stickers2-android-15e-album-sticker-book.png) | ![](../screenshots/2026-12-17-stickers2-ios-15e-album-sticker-book.png) |
| Bauernhof-Seite       | ![](../screenshots/2026-12-17-stickers2-android-15f-sticker-farm.png)       | ![](../screenshots/2026-12-17-stickers2-ios-15f-sticker-farm.png)       |
| Kuh gezogen           | ![](../screenshots/2026-12-17-stickers2-android-15g-sticker-pulled.png)     | ![](../screenshots/2026-12-17-stickers2-ios-15g-sticker-pulled.png)     |
| Freie Seite           | ![](../screenshots/2026-12-17-stickers2-android-15h-sticker-free.png)       | ![](../screenshots/2026-12-17-stickers2-ios-15h-sticker-free.png)       |
| Zurück im Album       | ![](../screenshots/2026-12-17-stickers2-android-15i-album.png)              | ![](../screenshots/2026-12-17-stickers2-ios-15i-album.png)              |

- **Android:** Die Kuh rastet im Umriss ein („Super, die Kuh klebt!“), auf der freien Seite entsteht ein Stempel, das Album zählt „1 von 6“.
- **iOS:** Seiten, Umrisse und Ablage werden korrekt dargestellt. Der von Maestro simulierte Wisch bewegt den Sticker im Simulator nicht (gleiche Koordinaten wie Android) – ob das am Simulator-Wisch oder an der Geste liegt, ist offen. **Fingertest auf einem echten iPhone nötig.**
- Der erste Flow-Lauf scheiterte am Scrollen zurück ins Album (jetzt optional) und zog per Element-Wisch nicht – ersetzt durch Koordinaten-Wisch.

## Nachtrag: sanfte Töne (PO-Freigabe „kindergerechte, sanfte und passende Sounds“)

- Sechs kurze, leise Klänge (anheben, zurück, kleben, falscher Umriss, Seite voll, Stempel) – **selbst synthetisiert** mit `scripts/sounds/make-sounds.py`, keine Samples, keine Credits. Details: [sticker-book.md](../../product/sticker-book.md#technik).
- Neue Abhängigkeit `expo-audio` (via `npx expo install`): ohne Mikrofon-Berechtigung, ohne Hintergrundwiedergabe; der Lautlos-Schalter des Handys hat Vorrang, laufende Musik wird nicht unterbrochen ([privacy.md](../../security/privacy.md)).
- Eltern-Schalter **„Töne“** (Elternbereich → Spiel, Standard an).
- **Erweitert 2026-12-18** (PO „ja einbauen“): Töne auch beim Puzzeln (Einrasten, Fertig-Fanfare) und sanfte Vibration (`expo-haptics`, eigener Eltern-Schalter) – siehe [sounds-haptics.md](../../product/sounds-haptics.md).
- Geprüft: Jest (Ton-Dienst, Eltern-Schalter, Seite voll), Web-Playwright (richtige Töne in richtiger Reihenfolge, keine Konsolenfehler), `export:native`. **Hörprobe auf echten Handys durch den PO offen.**

## Offen

- Ton und Vibration beim Einkleben (neue Pakete nötig – Freigabe PO).
- Echte Handys: Ziehen mit dem Finger bitte einmal am Handy ausprobieren.

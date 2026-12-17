# Änderungsbericht 2026-12-17 – Stickerheft (Etappe K3)

Status: umgesetzt, im Web (Handy-Größe 390 × 844) geprüft; Android-Emulator und iOS-Simulator siehe unten; Test auf echten Handys durch den PO offen.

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

## Offen

- Ton und Vibration beim Einkleben (neue Pakete nötig – Freigabe PO).
- Echte Handys: Ziehen mit dem Finger bitte einmal am Handy ausprobieren.

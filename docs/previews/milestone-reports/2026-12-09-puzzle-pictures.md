# Neue Puzzle-Bilder in der App

**Datum:** 2026-12-09 · **Anlass:** PO: „baue nun alle Bilder in die App ein zum Auswählen“ · **Status:** umgesetzt, wartet auf Review

> Bilder aus der **laufenden App** (Web via Chromium). Android-/iOS-Läufe siehe unten.

## Was neu ist

- **10 neue Puzzle-Bilder** ersetzen die vier gezeichneten Platzhalter-Beispielbilder: Kuh, Schmetterling, Marienkäfer, Igel, Eichhörnchen, Feuerwehr, Heißluftballon, Wal, Korallenriff, Eule.
- Erzeugt mit Artlist im Stil-Kit „Puzzle Studio – Pino“ (weicher 3D-Pastellstil passend zu Pino), **normale Bilder ohne Puzzle-Linien** – die App schneidet sie selbst. In der App 1200 × 900 (4:3), zusammen ca. 0,7 MB; die Originale (2400 × 1792) liegen im Artlist-Ordner „Puzzle-Bilder – ohne Pino“.
- **Zum Auswählen:** Atelier → „Beispielbilder“ zeigt alle 10.
- **Pinos Reise** nutzt sie als Stationen, jetzt in **zwei Welten**:
  - „Pinos Garten“: Kuh 4 · Schmetterling 4 · Marienkäfer 4 · Igel 6 · Eichhörnchen 6 · Feuerwehr 9 Teile
  - „Ab ans Meer“: Heißluftballon 9 · Wal 9 · Korallenriff 12 · Eule 12 Teile (Gute-Nacht-Abschluss)
- Die gespeicherten Stations-Kennungen bleiben gleich; wer schon Stationen geschafft hat, behält sie (die Bilder dahinter sind neu).
- Der 256-Teile-Leistungstest nutzt jetzt das Kuh-Bild.

## Bilder

![](../screenshots/2026-12-09-pictures-overview.png)

_Die 10 Bilder._

![](../screenshots/2026-12-09-pictures-web.png)

_Startseite mit „Spielen – Kuh · 4 Teile“ · Pinos Reise · Beispielbilder (alle 10) · Puzzle „Kuh“ mit 4 Teilen._

## Prüfung

TypeScript, ESLint, Prettier ✅ · Tests ✅ (Engine 91, UI 70, Fortschritt 18, App 76) · Web ohne Fehlermeldungen ✅ · Android-Emulator ✅ (Lauf 48312031958) · iOS-Simulator ✅ (Lauf 48312036046), beide auf 92bcccd.

| Android                                                              | iOS                                                              |
| -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![](../screenshots/2026-12-09-pictures-android-06-samples.png)       | ![](../screenshots/2026-12-09-pictures-ios-06-samples.png)       |
| ![](../screenshots/2026-12-09-pictures-android-15b-home-journey.png) | ![](../screenshots/2026-12-09-pictures-ios-15b-home-journey.png) |

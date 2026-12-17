# Änderungsbericht 2026-12-17 – Film am Handy, Teilezahl, Tipp-Grenze, Pino-Punkte

Status: umgesetzt, Web (Handy-Emulation), Android-Emulator und iOS-Simulator geprüft; Test auf echten Handys durch den PO offen.

## Anlass (PO)

1. „am handy funktioniert das abspielen der animationen noch nicht“
2. „die maximale anzahl der puzzleteile darf nur so hoch gewählt werden das immer das ganze puzzle aufeinmal auf dem display zu sehen ist“ – Rückfrage: kein Puzzeln in Etappen, eher kleiner als 50 Teile.
3. „die hilfe darf pro puzzle 2 mal verwendet werden pro spiel bzw. nur alle 120 sekunden“
4. „erhöhe die maximal erreichbare pino-punkte auf 100 pro puzzle anstelle von 3 sternen … ideen hierfür sammeln“

## Umsetzung

1. **Film:** `VideoView` mit `playsInline` (mobile Browser spielen sonst nicht automatisch ab), Android `surfaceType="textureView"` (SurfaceView ignoriert Einblenden und Zuschnitt), Start erst nach dem Einhängen des Films (mobile Browser laden vorher nicht), und nach 3,5 s ohne Bewegung geht es weiter (z. B. Stromsparmodus) – das Kind wartet nie.
2. **Teilezahl:** höchstens 20 Teile (vorher 25 – ab 25 spielten Kleinkinder in „Häppchen“, also in Etappen). Zusätzlich nur Größen, bei denen jedes Feld auf dem Bildschirm ≥ 56 dp bleibt (`fitsScreen`); iPhone 13 im Browser, Kleinkind: 4–12 Teile. Erfolge für 64/100/256 Teile verlangen jetzt Erreichbares (Ids und Belohnungen bleiben).
3. **Tipps:** höchstens 2 pro Spiel, 120 s Abstand. Zahl am Tipp-Knopf, blass während der Pause; Pino erklärt freundlich, warum gerade nicht. „Nochmal puzzeln“ gibt beide zurück.
4. **Pino-Punkte:** 50 fürs Fertigmachen + bis 25 „selbst gelegt“ + bis 25 „ganz genau“ = max. 100 je Puzzle; bestes Ergebnis zählt; Summe auf Start, Sammlung und Erfolge. Migration 6 (`completion.points`); alte Sterne werden umgerechnet (1/2/3 → 50/75/100). Ideen für den Punkte-Laden: [pino-points-ideas.md](../../product/pino-points-ideas.md).

Details: [progression.md](../../product/progression.md), [gameplay-concept.md](../../product/gameplay-concept.md).

## Prüfung

- `pnpm typecheck`, `pnpm lint`, `pnpm format:check` grün; Tests: Engine 91, UI 70, Fortschritt 21, Bildverarbeitung 21, App 85 – alle grün; `export:native` (Android + iOS) gebaut.
- Web in iPhone-13-Emulation (Chromium): Film läuft inline und stumm (Zeit 0,8 → 4,5 s), danach „Geschafft!“ mit hochzählenden Punkten und Balken; zweiter Tipp sofort → Pino-Hinweis; Teile-Auswahl 4–12.
- Echte Handys (iOS Safari, Android-App) muss der PO bestätigen – im Emulator lässt sich iOS-Safari nicht nachstellen.

| Tipp-Pause                                       | Geschafft mit Punkten                         | Teile-Auswahl                                 |
| ------------------------------------------------ | --------------------------------------------- | --------------------------------------------- |
| ![](../screenshots/2026-12-17-hint-wait-web.png) | ![](../screenshots/2026-12-17-points-web.png) | ![](../screenshots/2026-12-17-pieces-web.png) |

## Geräteläufe

Android-Emulator ✅ (Lauf 49940248551 auf 27ba62e): Der Test-Link für die Tipp-Grenze funktioniert, beide Puzzles werden gelöst, „Geschafft!“ zeigt „+75 Pino-Punkte“ mit Balken. Im Test-Modus bleibt die Zahl am Tipp-Knopf bei 2 (Grenze aufgehoben). iOS-Simulator ✅ (Lauf 49940251693 auf 27ba62e): gleiches Bild wie Android – Tipp mit Pino, „Geschafft!“ mit „+75 Pino-Punkte“ und Balken, Station mit Sticker.

| Tipp                                                      | Atelier-Puzzle fertig                                            | Station fertig                                                     |
| --------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![](../screenshots/2026-12-17-points-android-12-hint.png) | ![](../screenshots/2026-12-17-points-android-13-puzzle-done.png) | ![](../screenshots/2026-12-17-points-android-15c-station-done.png) |
| ![](../screenshots/2026-12-17-points-ios-12-hint.png)     | ![](../screenshots/2026-12-17-points-ios-13-puzzle-done.png)     | ![](../screenshots/2026-12-17-points-ios-15c-station-done.png)     |

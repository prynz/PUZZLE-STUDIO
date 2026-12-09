# Änderungsbericht 2026-12-09 – Sterne mit Sinn & neuer „Geschafft“-Pino

Status: umgesetzt, Web geprüft; Geräteläufe siehe unten.

## Anlass (PO)

„erstelle für geschafft einen passenden pino im korrekten style aber ohne arme … und fixe das man immer nur 1 stern bekommt, es soll eine gute logik dahinter stehen die altersgerecht und motivierend ist“

## Umsetzung

- **Pino „success“**: neues Artlist-Bild im Stil-Kit (ohne Arme, mit kleiner Krone und Funkeln), freigestellt nach `packages/ui/assets/mascot/success.png`; Original unter `docs/design/mascot-art/2026-12-09-pino-success-original.webp`.
- **Sterne** (Details: [progression.md §Sterne](../../product/progression.md)): ★ Geschafft · ★ Selbst gelegt (wenig Tipps) · ★ Ganz genau (wenige Fehlversuche). Kein Tempo, kein Abzug, bestes Ergebnis je Puzzle zählt. Bisher hing der Stern nur an der Teilezahl – bei 4–25 Teilen also immer 1 Stern.
- Speicherung: Migration 5 (`completion.stars`); ältere Einträge behalten die frühere Regel.

## Prüfung

- `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` grün; `export:native` (Android + iOS) gebaut.
- Web (Playwright): 4-Teile-Station mit 4 Tipps → 2 Sterne, neuer Pino sichtbar.

![Web – Geschafft mit 2 Sternen](../screenshots/2026-12-09-stars-web.png)

## Geräteläufe

Werden nach Abschluss der Android-/iOS-Läufe ergänzt.

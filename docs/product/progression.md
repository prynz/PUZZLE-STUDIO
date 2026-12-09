# Sterne, Meilensteine und Belohnungen

Status: **umgesetzt (Phase 6; Pinos Reise mit Welten und Album seit Konzept 2 / K2)** – Logik in `packages/game-progression` (reines TypeScript, 18 Tests), Oberfläche in `apps/mobile/features/awards` und `features/collection`.

## Grundsätze (aus dem Produktkonzept)

- Wenige, freundliche Meilensteine. **Keine** Zeitmessung, keine Countdowns, keine Serien („Streaks“), nichts kann verloren gehen, keine Käufe.
- Alles wird aus einem **Protokoll fertiger Puzzles** abgeleitet (Tabelle `completion`, nur anhängen). „Nochmal puzzeln“ und Löschen nehmen nie etwas weg; ein Puzzle zählt nur einmal (mit seiner größten Fertigstellung).
- Freigeschaltete Meilensteine sind dauerhaft (Tabelle `achievement_unlock`).

## Sterne

**Seit 2026-12-09 (PO: „man bekommt immer nur 1 Stern“):** Für 2–5-Jährige zählen nicht Größe oder Tempo, sondern **Dranbleiben, Selbermachen und Genauigkeit** – jeder Stern ist erreichbar, auch bei 4 Teilen (`starsFor` in `packages/game-progression`, getestet):

| Stern | Wofür                                        | Grenze (Beispiele)                                                    |
| ----- | -------------------------------------------- | --------------------------------------------------------------------- |
| ★     | **Geschafft** – jedes fertige Puzzle         | immer                                                                 |
| ★     | **Selbst gelegt** – nur wenig Hilfe von Pino | höchstens 1 Tipp je 4 Teile (4 Teile: 1 · 9: 2 · 16: 4 · 25: 6)       |
| ★     | **Ganz genau** – wenige Fehlversuche         | höchstens halb so viele Fehlversuche wie Teile, mind. 2 (4: 2 · 9: 5) |

- Pinos Tipp-**Angebot** zählt nur, wenn das Kind es annimmt. Ein Teil zurück in den Stapel legen ist kein Fehlversuch.
- **Nie für Tempo**, nie Abzug: „Nochmal puzzeln“ kann fehlende Sterne holen – es zählt das **beste** Ergebnis je Puzzle.
- Gespeichert wird der Stern je Abschluss (Spalte `stars`, Migration 5). Ältere Einträge ohne Wert behalten die frühere Größen-Regel (≤ 16 Teile 1, ≤ 64 Teile 2, sonst 3), damit nichts verloren geht.

## Meilensteine und Belohnungen

| Meilenstein       | Erreicht, wenn …                                    | Belohnung                |
| ----------------- | --------------------------------------------------- | ------------------------ |
| Erstes Puzzle     | ein Puzzle fertig                                   | Rahmen „Sonne“           |
| Drei Puzzles      | drei verschiedene Puzzles fertig                    | Sticker „Pino winkt“     |
| Mein eigenes Bild | ein Puzzle aus eigenem Foto (Kamera/Galerie) fertig | Rahmen „Regenbogen“      |
| 25 Teile          | ein Puzzle mit ≥ 25 Teilen fertig                   | Sticker „Stern“          |
| Rund und eckig    | je ein Puzzle mit Puzzleteilen und eckig            | Sticker „Herz“           |
| 64 Teile          | ein Puzzle mit ≥ 64 Teilen fertig                   | Hintergrund „Wiese“      |
| Zehn Puzzles      | zehn verschiedene Puzzles fertig                    | Hintergrund „Himmel“     |
| 100 Teile         | ein Puzzle mit ≥ 100 Teilen fertig                  | Rahmen „Gold“            |
| 25 Sterne         | 25 Sterne gesammelt                                 | Hintergrund „Traumnacht“ |
| Riesen-Puzzle     | ein Puzzle mit 256 Teilen fertig                    | Sticker „Pokal“          |

Die Ids (`first_puzzle`, …) werden gespeichert und dürfen nie umbenannt werden.

## Pinos Reise (Konzept 2, Schritt K2)

Seit K2 ist die Reise der **Hauptweg** ([Konzept 2](concept-v2-toddler.md) §3): **Welten** mit einer festen Reihe von **Stationen** (`WORLDS` in `packages/game-progression/src/journey.ts`, getestet). „Spielen“ auf der Startseite startet immer die **nächste offene Station** (`journeyPosition`); geschaffte Stationen bleiben spielbar, spätere warten mit Schloss (`isPlayable`). Jede geschaffte Station legt ihr Bild als **Sticker ins Album** (Tab „Erfolge“ → „Album“).

- Zwei Welten mit den 10 mitgelieferten Puzzle-Bildern (seit 2026-12-09): „Pinos Garten“ (Kuh, Schmetterling, Marienkäfer, Igel, Eichhörnchen, Feuerwehr; 4 → 9 Teile) und „Ab ans Meer“ (Heißluftballon, Wal, Korallenriff, Eule; 9 → 12 Teile).
- Das Bild einer Station wird beim ersten Spielen **einmal** als ganzes Bild importiert (kein Zuschnitt) und danach wiederverwendet; diese Bilder erscheinen **nicht** unter „Meine Bilder“ im Atelier (eigene Bilder sind eine Extra-Option).
- Gespeichert im Schlüssel/Wert-Speicher (SQLite): `journey.done` (geschaffte Stationen), `journey.active` (laufende Station + Puzzle), `journey.images` (Bild-Zuordnung). „Alles löschen“ im Elternbereich löscht auch den Reise-Fortschritt.
- Die **Meilensteine** (oben) bleiben unverändert unter „Erfolge“ → „Meilensteine“.

## Belohnungen anwenden

- **Hintergrund** → Dekoration des Spieltischs (Wiese, Himmel, Traumnacht).
- **Rahmen** → fertige Puzzles in Sammlung und Start tragen den Rahmen.
- **Sticker** → Sticker-Album im Tab „Erfolge“.
- Auswahl wird in den Einstellungen gespeichert (`reward.background`, `reward.frame`) und nur verwendet, solange sie freigeschaltet ist; „Standard“ ist immer wählbar.
- Aussehen zentral in `packages/ui/src/illustrations/rewards.ts` – finale Illustrationen können später ohne Screen-Änderung eingesetzt werden.

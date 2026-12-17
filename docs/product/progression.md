# Pino-Punkte, Meilensteine und Belohnungen

Status: **umgesetzt (Phase 6; Pinos Reise mit Welten und Album seit Konzept 2 / K2)** – Logik in `packages/game-progression` (reines TypeScript, 21 Tests), Oberfläche in `apps/mobile/features/awards` und `features/collection`.

## Grundsätze (aus dem Produktkonzept)

- Wenige, freundliche Meilensteine. **Keine** Zeitmessung, keine Countdowns, keine Serien („Streaks“), nichts kann verloren gehen, keine Käufe.
- Alles wird aus einem **Protokoll fertiger Puzzles** abgeleitet (Tabelle `completion`, nur anhängen). „Nochmal puzzeln“ und Löschen nehmen nie etwas weg; ein Puzzle zählt nur einmal (mit seiner größten Fertigstellung).
- Freigeschaltete Meilensteine sind dauerhaft (Tabelle `achievement_unlock`).

## Pino-Punkte (seit 2026-12-17, ersetzen die Sterne)

**PO 2026-12-17:** statt 3 Sternen bis zu **100 Pino-Punkte je Puzzle**; die Punkte sollen später als Währung für Kosmetik (z. B. für die Galerie) dienen – Ideen in [pino-points-ideas.md](pino-points-ideas.md). Für 2–5-Jährige zählen weiter **Dranbleiben, Selbermachen und Genauigkeit**, nie Tempo (`pointsFor` in `packages/game-progression`, getestet):

| Anteil            | Punkte | Regel                                                                                        |
| ----------------- | ------ | -------------------------------------------------------------------------------------------- |
| **Geschafft**     | 50     | jedes fertige Puzzle – der größte Teil                                                       |
| **Selbst gelegt** | 0 … 25 | 0 Tipps 25 · 1 Tipp 15 · 2 Tipps 5 (mehr als 2 Tipps gibt es pro Spiel nicht)                |
| **Ganz genau**    | 0 … 25 | ein paar Fehlversuche frei (1 je 4 Teile, mind. 1), danach je weiterem Fehlversuch 5 weniger |

Beispiele (4 Teile): ohne Hilfe und Fehler 100 · 1 Tipp 90 · 2 Tipps und 3 Fehlversuche 70 · alles schief 50.

- Pinos Tipp-**Angebot** zählt nur, wenn das Kind es annimmt. Ein Teil zurück in den Stapel legen ist kein Fehlversuch.
- **Nie Abzug:** es zählt das **beste** Ergebnis je Puzzle; „Nochmal puzzeln“ kann nur dazugewinnen. Die Summe (`stats.points`) ist der Punktestand des Kindes.
- Die „Geschafft“-Ansicht zählt die Punkte hoch und füllt einen Balken bis 100 (bei „Bewegung reduzieren“ sofort).
- **Bonus:** eine volle Stickerheft-Weltseite gibt einmalig **+50** (`PAGE_POINTS`, Tabelle `bonus_points`, Migration 7). Boni zählen zu `stats.points` und damit auch für Punkte-Meilensteine; jede Bonus-Id zählt nur einmal.
- Gespeichert je Abschluss in Spalte `points` (Migration 6). Ältere Einträge werden umgerechnet: Sterne 1/2/3 → 50/75/100, ohne Wert → 50 – niemand verliert etwas.

## Pino-Tipps: höchstens 2 pro Spiel, 120 s Abstand

PO 2026-12-17: damit die Hilfe nicht statt des Puzzelns benutzt wird (`hintBudget` in `apps/mobile/features/puzzle/game/hintBudget.ts`, getestet).

- Der Tipp-Knopf zeigt die übrigen Tipps als Zahl (2 → 1 → 0) und ist blass, solange Pino pausiert oder keine Tipps mehr hat. Tippt das Kind trotzdem, erklärt Pino freundlich: „Probier du erst mal – gleich helfe ich wieder!“ bzw. „Meine Tipps sind alle – du schaffst das!“ – kein toter Knopf.
- Pinos automatisches Angebot erscheint nur, wenn gerade ein Tipp verfügbar ist.
- Verlassen und Wiederöffnen füllt die Tipps nicht auf (gemerkt, solange die App läuft); „Nochmal puzzeln“ ist ein neues Spiel mit 2 Tipps.
- Nur für die automatischen Screenshot-Läufe (Maestro) hebt der App-Link `puzzlestudio://?e2e=hints` die Grenze bis zum Schließen der App auf, weil diese Läufe Puzzles ausschließlich mit Tipps lösen.

## Meilensteine und Belohnungen

| Meilenstein       | Erreicht, wenn …                                    | Belohnung                |
| ----------------- | --------------------------------------------------- | ------------------------ |
| Erstes Puzzle     | ein Puzzle fertig                                   | Rahmen „Sonne“           |
| Drei Puzzles      | drei verschiedene Puzzles fertig                    | Sticker „Pino winkt“     |
| Mein eigenes Bild | ein Puzzle aus eigenem Foto (Kamera/Galerie) fertig | Rahmen „Regenbogen“      |
| 20 Teile          | ein Puzzle mit ≥ 20 Teilen fertig                   | Sticker „Stern“          |
| Rund und eckig    | je ein Puzzle mit Puzzleteilen und eckig            | Sticker „Herz“           |
| 16 Teile          | ein Puzzle mit ≥ 16 Teilen fertig                   | Hintergrund „Wiese“      |
| Zehn Puzzles      | zehn verschiedene Puzzles fertig                    | Hintergrund „Himmel“     |
| 500 Pino-Punkte   | 500 Pino-Punkte gesammelt                           | Rahmen „Gold“            |
| 1000 Pino-Punkte  | 1000 Pino-Punkte gesammelt                          | Hintergrund „Traumnacht“ |
| Puzzle-Profi      | 20 verschiedene Puzzles fertig                      | Sticker „Pokal“          |

Die Ids (`first_puzzle`, …) werden gespeichert und dürfen nie umbenannt werden. Seit 2026-12-17 gibt es höchstens 20 Teile (das ganze Brett muss aufs Display passen, siehe [gameplay-concept.md](gameplay-concept.md)); die früheren Größen-Meilensteine behalten deshalb Id und Belohnung, verlangen aber Erreichbares: `pieces_25` → 20 Teile, `pieces_64` → 16 Teile, `pieces_100` → 500 Punkte, `stars_25` → 1000 Punkte, `pieces_256` → 20 Puzzles. Bereits freigeschaltete bleiben freigeschaltet.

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

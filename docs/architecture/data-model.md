# Datenmodell (Entwurf)

Status: **Teilweise umgesetzt (Phase 5)**: Tabellen `schema_migration`, `setting` (Migration 1), `image` (Migration 2) sowie `puzzle` und `puzzle_state` (Migration 3) und `completion` + `achievement_unlock` (Migration 4, siehe `apps/mobile/storage/migrations.ts`) sind live; `completion` bekam `stars` (5) und `points` (6). Migration 7 (2026-12-17) legt das Stickerheft an: `sticker_placement` und `bonus_points`. `reward_unlock` entfällt: Belohnungen gehören fest zu Meilensteinen und werden daraus abgeleitet ([progression.md](../product/progression.md)); `completion` ist ein reines Anhänge-Protokoll ohne Fremdschlüssel, damit Löschen nichts Verdientes wegnimmt. Die Tabelle `image` speichert Zuschnitt/Drehung sowie die Dateinamen von Arbeitsversion und Thumbnail direkt (je Bild eine aktuelle Arbeitsversion) – deshalb verweist `puzzle` nur auf `image_id` statt Zuschnitt und Arbeitsdatei zu wiederholen. `puzzle` speichert zusätzlich `width`/`height` der Arbeitsversion (Teil der Engine-Definition) und das Spielhilfe-`profile`; `title` und `best_moves` sind noch nicht angelegt (Phase 6). Löschen eines Bildes löscht seine Puzzles per `ON DELETE CASCADE` (`PRAGMA foreign_keys = ON`). In der DB stehen nur **Dateinamen**, keine absoluten Pfade (iOS-Containerpfade ändern sich bei Updates).

## Speicherorte – nicht-destruktiver Bild-Workflow

**Grundsatz (PO-Vorgabe Phase 1):** Das Original wird **nie überschrieben oder verändert**. Zuschnitt, Drehung und Skalierung sind **Parameter**, keine Bearbeitung des Originals. Die Puzzle-Engine arbeitet ausschließlich mit **abgeleiteten Arbeitsversionen**, die jederzeit aus Original + Parametern neu erzeugt werden können.

| Daten                                                                                                         | Ort                                                 | Hinweis                                                  |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------- |
| **Original** – bytegleiche Kopie dessen, was Picker/Kamera liefern (Galerie-Foto des Geräts bleibt unberührt) | `documentDirectory/images/<imageId>/original.<ext>` | read-only behandelt, nie geloggt, verlässt das Gerät nie |
| **Arbeitsversion** – Zuschnitt/Drehung angewendet, max. 1536 px, JPEG q≈0,85, **ohne EXIF/GPS**               | `…/<imageId>/work-<transformHash>.jpg`              | Skia-Textur der Engine; Cache, jederzeit neu erzeugbar   |
| **Thumbnail** – 512 px, ohne EXIF                                                                             | `…/<imageId>/thumb-<transformHash>.jpg`             | Sammlung/Home; Cache                                     |
| Metadaten, Zuschnitt-Parameter, Fortschritt, Einstellungen                                                    | SQLite `puzzle-studio.db`                           |                                                          |
| Temporäre Picker-/Crop-Dateien                                                                                | `cacheDirectory`                                    | nach Übernahme gelöscht                                  |

`transformHash` = Hash aus (Crop-Rechteck, Drehung, Zielgröße, Pipeline-Version). Ändert sich ein Parameter, entsteht eine neue Arbeitsversion; die alte wird aufgeräumt, wenn kein Puzzle sie mehr nutzt. Mehrere Puzzles aus demselben Foto (z. B. 9 und 64 Teile, anderer Ausschnitt) teilen sich ein Original.

Speicherplatz: Originale können groß sein (12–48 MP). Der Elternbereich zeigt den Verbrauch und erlaubt „Originale nach Fertigstellung entfernen“ (dann bleibt nur die Arbeitsversion; Neu-Zuschnitt nicht mehr möglich – wird vorher erklärt).

## Tabellen

```sql
CREATE TABLE image (
  id            TEXT PRIMARY KEY,          -- UUID v4, nie Dateiname des Nutzers
  source_kind   TEXT NOT NULL,             -- 'camera' | 'library' | 'sample'
  width         INTEGER NOT NULL,
  height        INTEGER NOT NULL,
  bytes         INTEGER NOT NULL,
  created_at    INTEGER NOT NULL
);

CREATE TABLE puzzle (
  id            TEXT PRIMARY KEY,
  image_id      TEXT NOT NULL REFERENCES image(id) ON DELETE CASCADE,
  title         TEXT,                      -- optional, lokal
  crop_x        REAL NOT NULL,             -- Zuschnitt relativ zum Original (0..1), nicht-destruktiv
  crop_y        REAL NOT NULL,
  crop_w        REAL NOT NULL,
  crop_h        REAL NOT NULL,
  rotation      INTEGER NOT NULL DEFAULT 0,-- 0 | 90 | 180 | 270
  work_file     TEXT NOT NULL,             -- abgeleitete Arbeitsversion (Cache, neu erzeugbar)
  rows          INTEGER NOT NULL,
  cols          INTEGER NOT NULL,
  shape         TEXT NOT NULL,             -- 'classic' | 'square'
  seed          INTEGER NOT NULL,          -- deterministische Geometrie
  engine_version INTEGER NOT NULL,
  status        TEXT NOT NULL,             -- 'new' | 'in_progress' | 'completed'
  created_at    INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL,
  completed_at  INTEGER,
  best_moves    INTEGER                    -- keine Zeitmessung als Druckmittel
);

CREATE TABLE puzzle_state (
  puzzle_id     TEXT PRIMARY KEY REFERENCES puzzle(id) ON DELETE CASCADE,
  state_version INTEGER NOT NULL,
  state_json    TEXT NOT NULL,             -- serialisierter PuzzleState (Positionen, Gruppen, z-Order)
  placed_count  INTEGER NOT NULL,
  updated_at    INTEGER NOT NULL
);

CREATE TABLE achievement_unlock (
  achievement_id TEXT PRIMARY KEY,         -- z. B. 'first_solve'
  unlocked_at    INTEGER NOT NULL
);

-- Migration 7: Stickerheft (Konzept 3 §11, docs/product/sticker-book.md)
CREATE TABLE sticker_placement (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  page_id       TEXT NOT NULL,             -- 'garden' (Weltseite) | 'free-meadow' (freie Seite)
  slot_id       TEXT,                      -- Weltseite: Silhouette, klebt für immer
  stamp_id      TEXT,                      -- freie Seite: Stempel s1, s2 … (genau eins von beiden gesetzt)
  sticker_id    TEXT NOT NULL,             -- Bild-Id der Reise-Station (z. B. 'cow')
  x REAL NOT NULL, y REAL NOT NULL,        -- Mitte relativ zur Seite (0..1)
  rot REAL NOT NULL DEFAULT 0, scale REAL NOT NULL DEFAULT 1,
  placed_at     INTEGER NOT NULL,
  UNIQUE (page_id, slot_id), UNIQUE (page_id, stamp_id)
);

CREATE TABLE bonus_points (                -- Pino-Punkte, die nicht aus einem Puzzle kommen
  id            TEXT PRIMARY KEY,          -- z. B. 'page:garden' – zählt genau einmal
  points        INTEGER NOT NULL,
  earned_at     INTEGER NOT NULL
);

CREATE TABLE reward_unlock (
  reward_id     TEXT PRIMARY KEY,          -- Rahmen, Sticker, Hintergründe
  unlocked_at   INTEGER NOT NULL
);

CREATE TABLE setting (
  key           TEXT PRIMARY KEY,
  value_json    TEXT NOT NULL
);

CREATE TABLE schema_migration (version INTEGER PRIMARY KEY, applied_at INTEGER NOT NULL);
```

Achievement-Definitionen sind **Code** (`packages/game-progression`), nicht Daten – die DB speichert nur Freischaltungen.

## Löschen

`deletePuzzle(id)`: Transaktion löscht `puzzle` (+ `puzzle_state` per Cascade) und nicht mehr genutzte Arbeitsversionen; falls das Original von keinem anderen Puzzle genutzt wird, werden `image`-Zeile **und** der Ordner `images/<imageId>/` (inkl. Original) entfernt. Löschen ist die einzige Operation, die ein Original entfernt – und nur auf ausdrückliche Aktion hin. „Alle lokalen Daten löschen“ (Elternbereich) entfernt DB-Datei und `images/` vollständig.

## Settings-Keys (MVP)

`onboarding.completed`, `play.profile` (`toddler` | `kid` | `pro`), `play.misplaceMode`, `play.defaultDifficulty`, `sound.enabled`, `sound.music`, `haptics.enabled`, `motion.reduced`, `parent.gate.lastPassedAt`.

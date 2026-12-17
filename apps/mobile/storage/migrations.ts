/**
 * Versioned SQLite schema. Append new migrations – never edit applied ones.
 * Full target schema: docs/architecture/data-model.md
 */
export const MIGRATIONS: readonly { version: number; sql: string }[] = [
  {
    version: 1,
    sql: `CREATE TABLE IF NOT EXISTS setting (
            key TEXT PRIMARY KEY NOT NULL,
            value_json TEXT NOT NULL
          );`,
  },
  {
    // Phase 3: images – original kept byte-identical, crop/rotation are parameters,
    // work version + thumbnail are derived files (docs/architecture/data-model.md).
    version: 2,
    sql: `CREATE TABLE IF NOT EXISTS image (
            id TEXT PRIMARY KEY NOT NULL,
            source_kind TEXT NOT NULL CHECK (source_kind IN ('camera', 'library', 'sample')),
            original_file TEXT NOT NULL,
            width INTEGER NOT NULL,
            height INTEGER NOT NULL,
            bytes INTEGER NOT NULL,
            rotation INTEGER NOT NULL DEFAULT 0 CHECK (rotation IN (0, 90, 180, 270)),
            crop_x REAL NOT NULL,
            crop_y REAL NOT NULL,
            crop_w REAL NOT NULL,
            crop_h REAL NOT NULL,
            work_file TEXT NOT NULL,
            work_width INTEGER NOT NULL,
            work_height INTEGER NOT NULL,
            thumb_file TEXT NOT NULL,
            created_at INTEGER NOT NULL
          );
          CREATE INDEX IF NOT EXISTS image_created_at ON image (created_at DESC);`,
  },
  {
    // Phase 5: puzzles + saved game state. Geometry is never stored – it is regenerated
    // from (seed, rows, cols, shape, size, engine_version). Deleting an image deletes its puzzles.
    version: 3,
    sql: `CREATE TABLE IF NOT EXISTS puzzle (
            id TEXT PRIMARY KEY NOT NULL,
            image_id TEXT NOT NULL REFERENCES image(id) ON DELETE CASCADE,
            rows INTEGER NOT NULL,
            cols INTEGER NOT NULL,
            shape TEXT NOT NULL CHECK (shape IN ('classic', 'square')),
            seed INTEGER NOT NULL,
            engine_version INTEGER NOT NULL,
            width INTEGER NOT NULL,
            height INTEGER NOT NULL,
            profile TEXT NOT NULL CHECK (profile IN ('toddler', 'kid', 'pro')),
            status TEXT NOT NULL CHECK (status IN ('new', 'in_progress', 'completed')),
            created_at INTEGER NOT NULL,
            updated_at INTEGER NOT NULL,
            completed_at INTEGER
          );
          CREATE INDEX IF NOT EXISTS puzzle_image ON puzzle (image_id);
          CREATE TABLE IF NOT EXISTS puzzle_state (
            puzzle_id TEXT PRIMARY KEY NOT NULL REFERENCES puzzle(id) ON DELETE CASCADE,
            state_version INTEGER NOT NULL,
            state_json TEXT NOT NULL,
            placed_count INTEGER NOT NULL,
            updated_at INTEGER NOT NULL
          );`,
  },
  {
    // Phase 6: append-only log of finished puzzles (stars and achievements are derived from it,
    // so "Nochmal puzzeln" never takes anything away) and permanent achievement unlocks.
    // No foreign key on purpose: deleting a puzzle keeps what the child has earned.
    version: 4,
    sql: `CREATE TABLE IF NOT EXISTS completion (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            puzzle_id TEXT NOT NULL,
            pieces INTEGER NOT NULL,
            shape TEXT NOT NULL CHECK (shape IN ('classic', 'square')),
            source_kind TEXT NOT NULL CHECK (source_kind IN ('camera', 'library', 'sample')),
            completed_at INTEGER NOT NULL
          );
          CREATE TABLE IF NOT EXISTS achievement_unlock (
            achievement_id TEXT PRIMARY KEY NOT NULL,
            unlocked_at INTEGER NOT NULL
          );`,
  },
  {
    // Stars per completion (since 2026-12-09: finished · little help · few wrong tries). Old rows
    // stay NULL and keep the former size rule. Replaced by points (version 6), still read to convert.
    version: 5,
    sql: `ALTER TABLE completion ADD COLUMN stars INTEGER CHECK (stars IS NULL OR stars BETWEEN 1 AND 3);`,
  },
  {
    // Pino points per completion, 0…100 (since 2026-12-17). Older rows stay NULL and are converted
    // from their stars (completionPoints).
    version: 6,
    sql: `ALTER TABLE completion ADD COLUMN points INTEGER CHECK (points IS NULL OR points BETWEEN 0 AND 100);`,
  },
  {
    // Sticker book (concept 3 §11, docs/product/sticker-book.md): stickers on world pages
    // (slot_id set, stuck for good) and stamps on free pages (slot_id NULL, stamp_id set), plus
    // Pino points that do not come from a puzzle (a full page gives its bonus once).
    version: 7,
    sql: `CREATE TABLE IF NOT EXISTS sticker_placement (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            page_id TEXT NOT NULL,
            slot_id TEXT,
            stamp_id TEXT,
            sticker_id TEXT NOT NULL,
            x REAL NOT NULL,
            y REAL NOT NULL,
            rot REAL NOT NULL DEFAULT 0,
            scale REAL NOT NULL DEFAULT 1,
            placed_at INTEGER NOT NULL,
            CHECK ((slot_id IS NULL) <> (stamp_id IS NULL)),
            UNIQUE (page_id, slot_id),
            UNIQUE (page_id, stamp_id)
          );
          CREATE TABLE IF NOT EXISTS bonus_points (
            id TEXT PRIMARY KEY NOT NULL,
            points INTEGER NOT NULL CHECK (points >= 0),
            earned_at INTEGER NOT NULL
          );`,
  },
];

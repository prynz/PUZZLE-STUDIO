# Stickerheft (Konzept 3 §11, Etappe K3)

Status: **Etappe K3 umgesetzt (2026-12-17)** – Bauernhof-Seite und eine freie Seite; im Web (Handy-Größe) geprüft, Android-/iOS-Lauf siehe [Änderungsbericht](../previews/milestone-reports/2026-12-17-sticker-book-k3.md). Sanfte Töne und Vibration seit 2026-12-17/18 ([sounds-haptics.md](sounds-haptics.md)); weitere Seiten folgen in späteren Etappen.

## Was das Kind erlebt

- **Einstieg:** Erfolge → Album → Karte „Stickerheft“ mit der Szene und „x von 6“.
- **Sticker bekommen:** Jede geschaffte Station von Pinos Reise gibt ihr Motiv als Sticker (Garten-Welt: Kuh, Schmetterling, Marienkäfer, Igel, Eichhörnchen, Feuerwehrauto). Weitere Quellen (Minispiele, Briefkasten …) folgen laut Konzept 3 §11.2.
- **Bauernhof-Seite:** gemalte Szene mit gestrichelten Silhouetten. Das Kind zieht einen Sticker aus der Ablage nach oben – er hebt sich an und wächst auf seine Größe im Bild.
  - Nah an der **eigenen** Silhouette rastet er ein (Funkeln, Pino: „Super, die Kuh klebt!“) und klebt für immer.
  - Auf einer **fremden** Silhouette wackelt er und gleitet zurück; Pino sagt „Hmm, hier gehört der Igel hin!“ (Wortschatz statt „falsch“).
  - Woanders losgelassen schwebt er einfach zurück.
  - Antippen: geklebter Sticker → „Das ist die Kuh!“; leere Silhouette → wo der Sticker herkommt.
  - **Seite voll:** Alle Sticker tanzen kurz, Pino jubelt „Juhu, der Bauernhof ist lebendig! +50 Pino-Punkte“. Die 50 Punkte gibt es genau einmal (Bonus `page:garden`, [progression.md](progression.md)).
- **Freie Seite (Wiese):** Jeder Sticker beliebig oft (Stempel-Prinzip, nichts wird verbraucht), bis 30 Stück. Verschieben; aus dem Bild ziehen = abnehmen. Ab Profil „Kind“ mit zwei Fingern drehen und vergrößern.

## Spielhilfe-Profile (PO-Vorgabe 6)

| Profil    | Einrast-Radius (wie beim Puzzle) | Passende Silhouette pulsiert | Sticker liegen gedreht                   | Freie Seite         |
| --------- | -------------------------------- | ---------------------------- | ---------------------------------------- | ------------------- |
| Kleinkind | 35 % der Stickergröße            | ja                           | nein                                     | nur ziehen          |
| Kind      | 26 %                             | ja                           | nein                                     | + drehen/vergrößern |
| Profi     | 18 %                             | nein                         | ja (¼, ½ oder ¾ Drehung; Antippen dreht) | + drehen/vergrößern |

## Technik

- **`packages/sticker-book`** (reines TypeScript, Vitest): Seiten und Silhouetten (`WORLD_PAGES`, Koordinaten relativ zur Seite), `dropSticker` (Einrasten/fremde Silhouette/drehen/daneben – Radius aus `assistFor` der Puzzle-Engine), `pulsingSlots`, `isPageFull`, `trayTurn`, freie Seite (`addStamp`, `updateStamp`, `removeStamp`, `fitStamp`).
- **App:** `features/sticker-book/*` (Bildschirm, ziehbarer Sticker, Weltseite, freie Seite), Zustand in `store/stickers.tsx`, Speicher `storage/stickers/*`.
- **Darstellung:** normale Views mit `expo-image`, Gesten-Handler und Reanimated – keine Skia nötig (wenige große Bilder statt Hunderter Puzzleteile). Bei „Bewegung reduzieren“ springen Sticker ohne Animation.
- **Speicher (Migration 7):** `sticker_placement` (Weltseite: `slot_id`; freie Seite: `stamp_id`, Position, Drehung, Größe) und `bonus_points`. Im Web nur im Speicher der Sitzung (wie Fortschritt). „Alle Daten löschen“ leert das Heft.
- **Töne und Vibration:** siehe [sounds-haptics.md](sounds-haptics.md).
- **Bilder:** Artlist (Nano Banana 2, Stil-Kit „Puzzle Studio – Pino“, 7 × 130 Credits). Freistellen und **Silhouetten automatisch aus dem Sticker** (Alpha-Maske → Kontur → gestrichelte Linie): `python3 scripts/stickers/make-stickers.py <Ordner>` (nur Entwickler-Werkzeug, Python + numpy + Pillow). Originale: `docs/design/sticker-art/`.

## Offen / nächste Schritte

- Tierlaut + gesprochenes Wort beim Antippen (eigene Aufnahmen oder Sprachausgabe – PO-Entscheidung).
- Weitere Weltseiten (Meer …), Sticker aus Minispielen und Meilensteinen, fertige freie Seiten in die Galerie hängen (Konzept 3 §11.4).

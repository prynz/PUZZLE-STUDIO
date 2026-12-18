# Töne und Vibration

Status: **umgesetzt (2026-12-17/18)** für Puzzle und Stickerheft; im Web und per Jest geprüft, Android-Build grün. Hörprobe/Fühlprobe auf echten Handys durch den PO offen. Tierlaut + Wort der Sticker seit 2026-12-18 (Artlist-Kinderstimme „Curiosity“).

## Grundsätze (PO: „kindergerechte, sanfte und passende Sounds“)

- **Leise und weich:** Spitze ≈ −12 dBFS, weicher Einschwingvorgang (kein Knacken), warmer Marimba-Klang, Pentatonik.
- **Keine Strafe:** Ein falscher Zug klingt ruhig („bu-bup“) oder gleitet nur zurück – kein Summer, **keine Vibration bei Fehlern**.
- **Rücksicht:** Der Lautlos-Schalter des Handys hat immer Vorrang; laufende Musik der Eltern wird nicht unterbrochen (Töne mischen sich ein); nie im Hintergrund.
- **Datenschutz:** Töne sind in der App gebündelt; **kein Mikrofon** (iOS ohne `NSMicrophoneUsageDescription`, Android `RECORD_AUDIO` blockiert). Vibration braucht nur die normale Android-Berechtigung `VIBRATE` (ohne Nachfrage), auf iOS keine.
- **Eltern:** Schalter „Töne“ und „Vibration“ (Elternbereich → Spiel, beide Standard an, sofort wirksam).
- **Ausfallsicher:** Fehlt Audio oder Vibration (Web, Gerät ohne Vibrator), läuft das Spiel einfach still weiter.

## Momente

| Moment                                        | Ton (`assets/sounds/`)                      | Vibration          |
| --------------------------------------------- | ------------------------------------------- | ------------------ |
| Puzzleteil oder Sticker anheben               | `lift` – kurzes, steigendes „plip“          | ganz leichter Tick |
| Puzzleteil rastet ein                         | `snap` – hölzernes „tock“ mit hellem Klang  | leichtes Antippen  |
| Puzzleteil frei abgelegt (Profi)              | `pop` – weiches „plopp“                     | –                  |
| Puzzleteil passt nicht / zurück in die Leiste | `back` – „plip“, fallend                    | –                  |
| Puzzle fertig                                 | `full` – sanft steigendes Arpeggio, Glitzer | „Erfolg“-Muster    |
| Sticker klebt im eigenen Umriss               | `stick` – zweitöniges Glöckchen             | leichtes Antippen  |
| Sticker im fremden Umriss                     | `wrong` – ruhiges, tiefes „bu-bup“          | –                  |
| Sticker daneben, Stempel abgezogen            | `back`                                      | –                  |
| Stempel auf der freien Seite                  | `pop`                                       | –                  |
| Stickerseite voll, wird lebendig              | `full`                                      | „Erfolg“-Muster    |

Fanfare (`full`) und „Erfolg“-Vibration kommen 450 ms nach dem letzten Teil/Sticker, damit sie nicht mit dessen Klang zusammenfallen. Ein bereits fertiges Puzzle, das wieder geöffnet wird, spielt keine Fanfare.

## Technik

- **Töne selbst synthetisiert** (keine Samples, keine Lizenzen, keine Credits): `python3 scripts/sounds/make-sounds.py` (numpy) → `apps/mobile/assets/sounds/*.wav` (mono, 44,1 kHz, zusammen ≈ 290 KB). Das Skript ist deterministisch.
- `services/sound.ts` (`expo-audio`, ein Player pro Ton), `services/haptics.ts` (`expo-haptics`: Auswahl-Tick, leichtes Antippen, Erfolg).
- `features/feedback/useFeedback.ts`: ordnet jedem Moment Ton und Vibration zu und beachtet die Eltern-Schalter. Puzzle: `features/puzzle/board/usePlayGestures.ts` (Anheben/Ablegen) und `features/puzzle/useDoneFeedback.ts` (fertig); Stickerheft: `features/sticker-book/StickerBookScreen.tsx`, `dropOnWorldPage.ts`.
- Tests: `apps/mobile/__tests__/feedback.test.tsx`.

## Sticker sprechen (2026-12-18)

PO-Entscheidung: Artlist-Kinderstimme **„Curiosity“** (deutsche Jungenstimme), Sprache Deutsch, 34 Credits für sechs Sätze. Tippt das Kind einen **eingeklebten Sticker** oder einen **Sticker in der Leiste** an (im Profil „Profi“ dreht Antippen in der Leiste den Sticker stattdessen), sagt die Stimme Tierlaut und Namen:

| Sticker       | Satz                                   |
| ------------- | -------------------------------------- |
| Kuh           | „Muuuh! Die Kuh!“                      |
| Schmetterling | „Flatter, flatter! Der Schmetterling!“ |
| Marienkäfer   | „Krabbel, krabbel! Der Marienkäfer!“   |
| Igel          | „Schnüffel, schnüffel! Der Igel!“      |
| Eichhörnchen  | „Knabber, knabber! Das Eichhörnchen!“  |
| Feuerwehrauto | „Tatü tata! Das Feuerwehrauto!“        |

- Originale unverändert in `docs/design/sticker-voice/*-original.mp3`; App-Fassung mit `scripts/sounds/make-voice.sh` (ffmpeg: Stille gekürzt, Lautheit ≈ −20 LUFS wie die sanften Töne, mono 64 kbit/s) → `apps/mobile/assets/voice/*.mp3` (zusammen ≈ 115 KB).
- Abspielen: `playVoice` in `services/sound.ts` (ein Player; ein neuer Satz ersetzt den laufenden), `useVoice` in `features/feedback/useFeedback.ts` – gehört zu „Töne“, also derselbe Eltern-Schalter.
- Neue Sticker brauchen einen eigenen Satz (Artlist, gleiche Stimme), sonst bleiben sie stumm.

## Offen

- Hörprobe der Stimme auf echten Handys (Lautstärke im Verhältnis zu den Tönen).

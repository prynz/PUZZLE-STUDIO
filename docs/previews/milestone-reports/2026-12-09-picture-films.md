# Bilder werden lebendig – Filme nach dem fertigen Puzzle

**Datum:** 2026-12-09 · **Anlass:** PO: „wenn ein Kind das Puzzle absolviert, spielt automatisch die animierte Version des Bildes ab; wenn diese durch ist, geht es erst weiter“ · **Status:** erster Stand zum Testen (2 von 10 Filmen), wartet auf Review

> Bilder aus der **laufenden App** (Web via Chromium). Android-/iOS-Läufe siehe unten.

## Ablauf

1. Das Kind legt das letzte Teil – die Fugen verschwinden.
2. Der **Film des Bildes** blendet genau über dem Brett ein und spielt **einmal** ab (5 s, ohne Ton, ohne Bedienelemente). Er beginnt mit genau dem Puzzle-Bild, daher wirkt es, als würde das Bild lebendig.
3. Erst wenn der Film zu Ende ist, kommt **„Geschafft!“** (Sterne, Sticker, „Weiter“). Das letzte Filmbild bleibt darunter stehen.

- Filme gibt es für die **Bilder der Reise** und für **Kuh/Schmetterling aus „Beispielbilder“ im Atelier, wenn das ganze Bild übernommen wird** (ohne Zuschnitt, ohne Drehen). Eigene Fotos und zugeschnittene Bilder haben keinen Film – dort kommt die Feier sofort.
- **Nachbesserung nach PO-Test am PC** („spielt nicht ab“): (1) Über das Atelier gewählte Beispielbilder bekamen noch keinen Film – jetzt merkt sich die App, welches Bild es ist. (2) Ein vor dem Bildwechsel angefangenes Stations-Puzzle wurde mit dem alten Bild fortgesetzt (ohne Film) – jetzt startet die Station dann frisch mit dem neuen Bild. Unter dem Pfad der Web-Vorschau (`/PUZZLE-STUDIO/`) geprüft.
- **„Bewegung reduzieren“** an: kein Film, die Feier kommt sofort.
- Kann ein Film nicht abgespielt werden, geht es nach spätestens 12 s trotzdem weiter – ein Kind bleibt nie hängen.
- Ein bereits fertiges Puzzle, das nur wieder geöffnet wird, spielt keinen Film.

## Filme (Artlist, Ordner „Puzzle-Filme“)

| Bild          | Bewegung                                                 | Stand         |
| ------------- | -------------------------------------------------------- | ------------- |
| Kuh           | zwinkert, senkt den Kopf und frisst Gras                 | ✅ in der App |
| Schmetterling | flattert, hebt kurz ab, fliegt eine Runde, landet wieder | ✅ in der App |
| übrige 8      | folgen schrittweise nach Freigabe des PO                 | offen         |

In der App auf 960 px verkleinert (H.264, ohne Ton): Kuh 170 KB, Schmetterling 470 KB.

![](../screenshots/2026-12-09-film-web.png)

_Station „Kuh“ im Browser: Film läuft (Zwinkern, Grasfressen) – danach „Geschafft!“._

## Technik

- Neue Abhängigkeit **`expo-video`** (offizielles Expo-Modul, über `npx expo install`): einziges Mittel, MP4-Filme auf iOS, Android und Web abzuspielen. Spielt nur gebündelte Dateien, kein Netzwerk, keine Daten (in `docs/security/privacy.md` eingetragen). Plugin ohne Hintergrund-Wiedergabe und ohne Bild-in-Bild.
- `features/journey/animations.ts` (Bild → Film, getestet), `features/puzzle/PictureAnimation.tsx` (einmal abspielen, Ende melden, Sicherheits-Zeitlimit), `PlayBoard` legt den Film exakt über das Brett, `PlayScreen` hält die Feier bis zum Filmende zurück.

## Prüfung

TypeScript, ESLint, Prettier ✅ · Tests ✅ (App 77) · Web: Film spielt über dem Brett, „Geschafft!“ nach ca. 4,5 s ✅ · iOS-Simulator ✅ (Lauf 48413107283 auf 818a58c) · Android-Emulator ✅ (Lauf 48417576922 auf 9cdcfae, enthält die Filme; der Lauf auf 818a58c wurde vom neueren Lauf abgelöst). Station 1 endet auf beiden Plattformen mit „Geschafft!“ über dem Bild; der Film selbst lässt sich im Standbild nicht belegen – Test auf echtem Gerät durch den PO offen.

| Android                                                           | iOS                                                           |
| ----------------------------------------------------------------- | ------------------------------------------------------------- |
| ![](../screenshots/2026-12-09-stars-android-15c-station-done.png) | ![](../screenshots/2026-12-09-films-ios-15c-station-done.png) |

# Konzept 3 – Pinos Welt: modern, interaktiv, lehrreich (Entwurf)

Status: **Entwurf zur Freigabe durch den PO (2026-12-17)**. Es ist noch nichts davon umgesetzt, außer wo „besteht schon“ steht. Konzept 3 baut auf [Konzept 2](concept-v2-toddler.md) auf (Pinos Reise, kleine Puzzles, Filme, Album) und auf den Regeln in [progression.md](progression.md): Pino-Punkte, Tipp-Grenze, Teile-Grenze.

Anlass (PO, 2026-12-17): „erstelle ein weitreichendes Konzept, wie wir das Spiel modernisieren, ausarbeiten, erweitern, interaktiver gestalten können – so dass die Kinder es gerne spielen, Anreize finden, Lerneffekte entstehen, verschiedene Schwierigkeitsgrade nach Alter und Eltern-Einstellungen, Story-Bereich, Frei-spielen-Bereich, eine Art Profil/Basis/Galerie, wo Kosmetik aller Art erhalten und verwaltet werden kann, sowie ein interaktives Puzzle-Stickerheft, wo das Kind Sticker erhält und selber einklebt (gestrichelte Silhouetten, einkleben wie ein Puzzle setzen) uvm.“

---

## 1. Leitbild in einem Satz

**Pino hat ein Zuhause, eine Welt voller Geschichten und ein Stickerheft. Das Kind puzzelt sich durch Abenteuer, macht Bilder lebendig, sammelt Sticker und Schätze und richtet Pinos Haus nach eigenem Geschmack ein. Dabei lernt es nebenbei Formen, Farben, Zählen, Wörter und Ausdauer.**

### Fünf Säulen

| Säule                   | Was das Kind erlebt                                              | Warum es wirkt                                          |
| ----------------------- | ---------------------------------------------------------------- | ------------------------------------------------------- |
| **Abenteuer**           | Pino braucht Hilfe, jede Station erzählt ein Stück Geschichte    | Sinn und Neugier („Was passiert als Nächstes?“)         |
| **Selbermachen**        | Puzzeln, Sticker einkleben, Haus einrichten                      | Selbstwirksamkeit: „Das habe ich gemacht“               |
| **Lebendigkeit**        | Bilder bewegen sich, Dinge reagieren auf Tippen, Pino freut sich | Sofortige, liebevolle Rückmeldung belohnt jede Handlung |
| **Sammeln & Gestalten** | Sticker, Kosmetik, Galerie, eigene Ecke                          | Langfristiger Anreiz ohne Druck                         |
| **Lernen nebenbei**     | Formen zuordnen, zählen, Wörter hören, Muster erkennen           | Lernen ist Teil des Spiels, keine Abfrage               |

### Was wir bewusst nicht machen (Kinder-App, dauerhaft)

- Keine Käufe, keine Werbung, kein Tracking, kein Netzwerk-Zwang, keine Daten-Uploads ([privacy.md](../security/privacy.md)).
- Keine Zufallskisten oder Glücksspiel-Mechaniken, keine Countdowns, keine „nur heute“-Angebote.
- Keine Serien mit Verlust (z. B. eine Strähne, die reißt, wenn ein Tag fehlt), keine Ranglisten, keine Vergleiche mit anderen Kindern.
- Nichts geht verloren: Punkte ausgeben verringert nur den Kontostand, Gesammeltes bleibt.
- Kein Lesen nötig: Alles funktioniert über Bilder, Pinos Stimme und Gesten.

---

## 2. Zielgruppe und Altersstufen

Konzept 2 hat die Zielgruppe auf 2–5 Jahre festgelegt. Vorschlag: Wir behalten 2–5 als Kern und öffnen **optional eine dritte Stufe für 6–7 Jahre**, damit ältere Geschwister nicht herauswachsen (PO-Entscheidung, siehe §19).

| Stufe (Name für Eltern)    | Alter | Puzzle                                                                | Hilfen                                                        | Bedienung                                  |
| -------------------------- | ----- | --------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------ |
| **Mini-Puzzler**           | 2–3   | 2–6 Teile, große Teile, nur „Puzzleteile“ oder Formen-Steckpuzzle     | starke Magnet-Hilfe, Umriss immer sichtbar, Teil kehrt zurück | nur Ziehen, kein Drehen                    |
| **Kleine Puzzler** (heute) | 4–5   | 4–20 Teile (passend zum Bildschirm), Vorlage abschaltbar              | 2 Tipps pro Spiel, 120 s Abstand, mittlerer Magnet            | Ziehen, Tippen-und-Setzen                  |
| **Große Puzzler** (neu)    | 6–7   | 12–20 Teile, Teile können gedreht sein (90°-Schritte), Rand-Sortieren | 2 Tipps, schwächerer Magnet, Vorlage nur kurz einblendbar     | Ziehen, Drehen per Tippen, Sortier-Schalen |

- **Die Stufe steuert die Bedienlogik, nicht nur die Teilezahl** (PO-Vorgabe 6). Technisch erweitern wir die bestehenden Profile `toddler`/`kid`/`pro` (`assistFor`) um die neuen Parameter.
- **Mehrere Kinder:** bis zu 4 Kinderprofile pro Gerät (Symbolbild + optional Vorname, nur lokal). Jedes Profil hat eine eigene Stufe, eigene Punkte, eigenes Stickerheft und ein eigenes Haus.

---

## 3. App-Aufbau: vier Bereiche plus Eltern

```
                    ┌─────────────────────────────┐
                    │   Start: Pino vor seinem    │
                    │   Haus – 4 große Türen      │
                    └──────────────┬──────────────┘
      ┌────────────────┬───────────┴────┬──────────────────┐
      ▼                ▼                ▼                  ▼
 ┌──────────┐   ┌────────────┐   ┌────────────┐    ┌──────────────┐
 │ ABENTEUER│   │ SPIELPLATZ │   │ PINOS HAUS │    │ STICKERHEFT  │
 │ (Story)  │   │ (frei)     │   │ (Profil,   │    │ (sammeln &   │
 │ Welten,  │   │ alle Bilder│   │ Galerie,   │    │ einkleben)   │
 │ Stationen│   │ Minispiele │   │ Kosmetik,  │    │              │
 │ Filme    │   │ eigene Foto│   │ Laden)     │    │              │
 └──────────┘   └────────────┘   └────────────┘    └──────────────┘
                                                    🔒 Eltern (Schranke)
```

- **Start = Pinos Vorgarten:** Statt eines Menüs steht Pino vor seinem Haus. Vier große, bebilderte Ziele: Weltkarte (Abenteuer), Spielplatz, Haustür (Pinos Haus) und Pinos Rucksack (Stickerheft). Pino schlägt per Sprechblase und Stimme immer **einen** nächsten Schritt vor („Komm, wir besuchen die Kuh Berta!“), damit kleine Kinder nie ratlos sind.
- Die untere Navigation bleibt für Eltern und Wiederkehrer, wird aber zu vier Symbolen ohne Text-Pflicht.
- **Eltern** bleiben hinter der Rechenschranke ([parents-area.md](parents-area.md)).

---

## 4. Abenteuer (Story-Bereich)

### 4.1 Aufbau

- **Weltkarte:** eine gemalte, wischbare Karte mit Inseln bzw. Welten, verbunden durch Pinos Weg. Die aktuelle Welt leuchtet, kommende Welten sind in Wolken gehüllt (Neugier statt Schloss-Symbol).
- **Welt = Kapitel** mit eigener kleinen Geschichte, eigenem Freund und Lernthema:
  1. **Intro-Szene** (10–20 s): Bildergeschichte mit Pinos Stimme, z. B. „Oh nein, der Wind hat Bertas Bauernhof-Bilder durcheinandergeweht!“
  2. **5–6 Puzzle-Stationen.** Jede repariert ein Stück der Geschichte, und nach dem Lösen wird das Bild lebendig (Film; besteht schon für Kuh und Schmetterling).
  3. **1–2 Minispiel-Stationen** zum Lernthema der Welt (§6).
  4. **Großes Bild** als Abschluss: ein Puzzle, das aus mehreren schon gelösten Motiven besteht (Wimmelbild, §5.2).
  5. **Abschluss-Fest:** kurzer Film, der Freund der Welt bedankt sich, eine **Stickerheft-Seite** wird freigeschaltet und ein **Kosmetik-Geschenk** landet in Pinos Haus.
- **Stationen bleiben spielbar** (besteht schon). Wiederholen gibt nur die Verbesserung an Punkten dazu (besteht schon).

### 4.2 Welten-Vorschlag (eigene Figuren, keine fremden Marken)

| Welt               | Freund (neu, original) | Lernthema                 | Minispiele                               | Status                |
| ------------------ | ---------------------- | ------------------------- | ---------------------------------------- | --------------------- |
| Pinos Garten (Hof) | Kuh Berta              | Tiere & ihre Laute        | Tierlaute-Memo, Wer wohnt wo?            | Bilder da, 2 Filme da |
| Ab ans Meer        | Wal Wilma              | Farben                    | Fische nach Farben sortieren             | Bilder da             |
| Zauberwald         | Igel Ivo               | Jahreszeiten & Natur      | Was gehört zu Herbst/Winter?             | neu                   |
| Stadt & Fahrzeuge  | Feuerwehr-Fridolin     | Fahrzeuge, Verkehr, Ampel | Ampel-Spiel, Fahrzeug-Schatten           | Feuerwehr-Bild da     |
| Nacht & Sterne     | Eule Olli              | Formen                    | Sternbilder verbinden, Formen-Steckspiel | Eulen-Bild da         |
| Baustelle          | Bagger Bruno           | Größen & Zählen           | Steine zählen, groß/klein                | neu                   |
| Dschungel          | Affe Anni              | Muster & Reihenfolgen     | Muster fortsetzen                        | neu                   |
| Weltraum           | Rakete Rita            | Zahlen 1–10               | Countdown-Zählen (ohne Zeitdruck)        | neu                   |

- **Jahreszeiten-Specials** (lokal nach Datum, ohne Netz): Schnee auf der Weltkarte im Winter, Laub im Herbst, eine Bonus-Station pro Jahreszeit. Es gibt keinen Zwang und keinen Verlust, wenn man sie verpasst: Die Bonus-Station bleibt danach im Spielplatz.

### 4.3 Erzählen ohne Lesen

- **Pinos Stimme:** kurze, warme Sätze (≤ 8 Wörter), immer gleichzeitig als Sprechblase. Aufnahme mit einer Sprecherin oder einem Sprecher, offline gebündelt. Alternative: System-Sprachausgabe als Platzhalter, sie spricht aber unnatürlich (PO-Entscheidung).
- **Bildergeschichten** statt Text: 3–4 Bilder mit sanften Bewegungen (Parallaxe, Mini-Animationen).
- **Wiederholbar:** Ein Ohr-Symbol spielt Pinos letzten Satz erneut ab.

---

## 5. Das Puzzle-Erlebnis modernisieren

### 5.1 Gefühl und Rückmeldung („Juice“)

- **Teile mit Persönlichkeit:** Beim Anheben „atmet“ das Teil leicht, beim Ziehen schwingt es nach (besteht teils schon). Nah am Ziel zieht es sanft hin (Magnet je Stufe).
- **Einrasten feiern:** kleiner Funkenregen in den Farben des Bildes, ein Klick-Ton und eine leichte Vibration. Bei einer Kante oder Ecke („Rand fertig!“) kommt eine Mini-Feier.
- **Fehlversuch freundlich:** Das Teil wackelt „Nein-nein“ und gleitet zurück. Kein roter Ton, kein Abzug im Gefühl; die Punkte zählen still.
- **Fortschritt sichtbar:** Das Bild wird beim Puzzeln farbiger (Vorlage blass → fertige Bereiche satt).
- **Lebendiges Bild:** Nach dem Lösen spielt der Film (besteht schon). **Neu:** Danach bleibt das Bild **antippbar**: Die Kuh muht, die Sonne lacht, die Blume wackelt (2–4 „Tipp-Stellen“ pro Bild). Lerneffekt: Wörter und Laute („Das ist eine Kuh. Muuh!“).

### 5.2 Neue Puzzle-Arten (Abwechslung, gleiche Engine)

| Art                      | Beschreibung                                                                               | Stufe         | Lerneffekt                           |
| ------------------------ | ------------------------------------------------------------------------------------------ | ------------- | ------------------------------------ |
| **Klassisch**            | wie heute                                                                                  | alle          | visuelle Wahrnehmung                 |
| **Formen-Steckpuzzle**   | Kreis, Dreieck, Stern … in passende Löcher (wie ein Holz-Steckbrett)                       | 2–3           | Formen, Feinmotorik                  |
| **Schatten-Puzzle**      | Ganze Figuren (Tier, Auto) auf ihre Silhouette ziehen – gleiche Technik wie im Stickerheft | 2–5           | Formen und Umrisse erkennen          |
| **Schichten-Puzzle**     | Bild aus Ebenen: erst Himmel, dann Berg, dann Haus, dann Tier                              | 3–5           | Vorder- und Hintergrund, Reihenfolge |
| **Wimmelbild-Puzzle**    | großes Abschlussbild; danach „Finde die 3 Schmetterlinge!“ durch Antippen                  | 4–7           | Aufmerksamkeit, Zählen               |
| **Dreh-Puzzle**          | Teile liegen schon richtig, sind aber verdreht; durch Tippen drehen                        | 5–7           | räumliches Denken                    |
| **Schiebe-Puzzle (3×3)** | ein Feld frei, Teile schieben                                                              | 6–7, optional | Planung, Logik                       |
| **Mein-Foto-Puzzle**     | eigenes Foto (besteht schon) – neu mit Rahmen und Sticker-Belohnung                        | alle          | persönlicher Bezug                   |

### 5.3 Pinos Rolle beim Puzzeln

- Pino sitzt am Rand und **reagiert**: Er staunt bei einem Treffer, kichert beim Wackeln und schläft ein, wenn lange nichts passiert, bis das Kind ihn antippt. Pino ist Begleiter, kein Lehrer.
- **Tipps** bleiben auf 2 pro Spiel mit 120 s Abstand (besteht schon). Neu sind gestufte Tipps:
  1. Pino schaut in Richtung des Ziels.
  2. Die Zielstelle glimmt.
  3. Das Teil schwebt kurz hin.
- **Ermutigung statt Hilfe-Sucht:** Nach 2 eigenen Treffern lobt Pino „Das hast du ganz allein geschafft!“.

---

## 6. Minispiele mit Lerneffekt

Alle Minispiele sind kurz (1–2 Minuten), haben kein Zeitlimit und kein „Verloren“ und skalieren mit der Altersstufe.

| Minispiel                 | Mechanik                                                  | Lernziel                 | Mini (2–3)        | Klein (4–5) | Groß (6–7)           |
| ------------------------- | --------------------------------------------------------- | ------------------------ | ----------------- | ----------- | -------------------- |
| **Tierlaute-Memo**        | Karten umdrehen, Paare aus Bild + Laut finden             | Gedächtnis, Wortschatz   | 4 Karten offen    | 6 Karten    | 12 Karten            |
| **Farben-Sortieren**      | Fische, Bälle usw. in den Eimer der gleichen Farbe ziehen | Farben                   | 2 Farben          | 4 Farben    | Farbe **und** Größe  |
| **Schatten finden**       | Was passt in diesen Umriss?                               | Formen, Umrisse          | 2 zur Wahl        | 3 zur Wahl  | gedrehte Umrisse     |
| **Zählen mit Pino**       | „Leg 3 Äpfel in den Korb“, Pino zählt laut mit            | Mengen 1–10              | 1–3               | 1–5         | 1–10, einfaches Plus |
| **Muster fortsetzen**     | Rot-Blau-Rot-… was kommt?                                 | Logik, Reihenfolgen      | AB-Muster         | ABC         | AABB, wachsend       |
| **Wer wohnt wo?**         | Tiere zu Stall, Meer oder Wald ziehen                     | Zuordnen, Natur          | 2 Orte            | 3 Orte      | 4 Orte + Futter      |
| **Ampel-Spiel**           | Auto fährt bei Grün, hält bei Rot (Tippen)                | Verkehr, Impulskontrolle | nur Rot/Grün      | + Gelb      | + Fußgänger          |
| **Sternbilder**           | Punkte in Reihenfolge verbinden → Bild erscheint          | Zahlen, Feinmotorik      | 3 Punkte          | 5–8 Punkte  | 10–15 Punkte         |
| **Groß und klein**        | Steine der Größe nach ordnen                              | Größen vergleichen       | 2 Größen          | 3           | 5                    |
| **Malen nach dem Puzzle** | Das gelöste Bild als Ausmalbild mit Pinsel und Füllen     | Kreativität, Farben      | Füllen per Tippen | + Pinsel    | + Sticker-Stempel    |

- Minispiele geben **Pino-Punkte** (bis 50, weniger als ein Puzzle) und teils **Sticker**.
- Technisch: ein Minispiel ist ein reines TypeScript-Modul (Regeln, Level-Generator, seed-basiert, getestet) plus ein dünner Screen. So bleibt es nach den Architekturregeln testbar.

---

## 7. Lerneffekte: sichtbar machen, ohne zu prüfen

### 7.1 Lernlandkarte (Kompetenzen)

| Bereich                    | Wo es geübt wird                                        |
| -------------------------- | ------------------------------------------------------- |
| Visuelle Wahrnehmung       | Puzzles, Schatten-Puzzle, Wimmelbild                    |
| Feinmotorik                | Ziehen, Drehen, Sticker exakt einkleben, Sternbilder    |
| Formen & Umrisse           | Steckpuzzle, Schatten finden, Stickerheft-Silhouetten   |
| Farben                     | Farben-Sortieren, Ausmalen                              |
| Zahlen & Mengen            | Zählen mit Pino, Wimmelbild „Finde 3 …“, Sternbilder    |
| Wortschatz & Laute         | antippbare Bilder, Tierlaute-Memo, Pinos Stimme         |
| Logik & Reihenfolgen       | Muster, Schichten-Puzzle, Schiebe-Puzzle                |
| Gedächtnis                 | Memo                                                    |
| Ausdauer & Selbstvertrauen | „Ganz allein geschafft“, Tipp-Grenze, Punkte ohne Abzug |

### 7.2 Für Eltern (nur lokal, im Elternbereich)

- **„Was dein Kind geübt hat“:** eine freundliche Übersicht pro Bereich, z. B. „Formen: 12 × geübt, sicher bei Kreis, Dreieck, Stern“. Keine Noten, kein Vergleich.
- **Wochenrückblick** (lokal berechnet): gespielte Bilder, neue Sticker, gelernte Wörter.
- Daten bleiben auf dem Gerät; es gibt keine Analytics.

---

## 8. Schwierigkeit: Alter, Eltern und sanfte Anpassung

Drei Ebenen wirken zusammen:

1. **Altersstufe** (§2) setzt den Rahmen.
2. **Eltern-Einstellungen** verschieben den Rahmen:
   - Teile-Bereich (min/max)
   - Vorlage an oder aus
   - Tipps: 0, 1 oder 2 pro Spiel; Abstand 60, 120 oder 180 s
   - Magnet-Stärke
   - Drehen an oder aus
   - Minispiel-Schwierigkeit
   - Ton, Musik und Stimme getrennt
   - „Bewegung reduzieren“ (besteht schon)
   - Spielzeit-Erinnerung (§12)
3. **Sanfte Anpassung (adaptiv, lokal, nachvollziehbar):** Die App merkt sich die letzten 5 Ergebnisse je Art.
   - Bei 3 von 5 Ergebnissen mit ≥ 90 Punkten schlägt Pino die nächste Größe vor („Magst du es mit 9 Teilen probieren?“). Das Kind kann ablehnen.
   - Bei 3 von 5 Ergebnissen mit ≤ 60 Punkten schlägt Pino eine kleinere Größe oder mehr Hilfe vor.
   - Eltern sehen die Anpassung und können sie abschalten.
   - Es gibt **nie automatische Härte ohne Rückmeldung**: Das Kind entscheidet mit.

---

## 9. Motivation und Belohnung (Spielökonomie)

### 9.1 Kreislauf

```
 Puzzeln / Minispiele ──► Pino-Punkte + Sticker ──► Laden in Pinos Haus
         ▲                                                 │
         │                                                 ▼
  Neugier auf die nächste Station ◄── Haus einrichten, Pino anziehen,
  (Geschichte, Freund, Film)           Stickerheft füllen, Galerie zeigen
```

### 9.2 Pino-Punkte

- **Verdienen:** Puzzle 50–100 (besteht schon), Minispiel bis 50, fertige Stickerheft-Seite +50, Welt geschafft +200.
- **Ausgeben** im **Laden in Pinos Haus** (§10.4). Kontostand = Summe der besten Ergebnisse je Puzzle + Bonus − Ausgaben. Wiederholen bringt keine unendlichen Punkte.
- **Preise klein und zählbar:** 50 / 100 / 200 / 300. Der erste Kauf ist nach 1–2 Puzzles möglich, damit das Prinzip sofort verstanden wird.

### 9.3 Anreize ohne Druck

- **Pinos Briefkasten** (statt Tages-Belohnung mit Strähne): Wer die App öffnet, findet manchmal einen Brief eines Freundes mit einem kleinen Geschenk. Er kommt höchstens einmal am Tag, und wer einen Tag fehlt, verliert nichts.
- **Sammelziele:** „Noch 2 Sticker, dann ist die Bauernhof-Seite voll!“ Sichtbare, erreichbare Ziele.
- **Überraschungen:** Ein seltenes „Glitzer“-Stück für ein Puzzle mit 100 Punkten. Das ist kein Zufall, sondern eine feste, verdiente Regel.
- **Pinos Stimmung:** Pino freut sich sichtbar über neue Dinge im Haus. Er ist **nie** traurig, weil das Kind nicht gespielt hat.
- **Meilensteine** bleiben ([progression.md](progression.md)) und bekommen eigene Sticker.

---

## 10. Pinos Haus (Profil, Basis, Galerie, Kosmetik)

### 10.1 Räume

| Raum               | Was passiert dort                                                                                                 |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| **Galerie-Flur**   | Alle gelösten Bilder hängen an der Wand – mit Rahmen, die das Kind wählt. Tippen spielt den Film erneut („Kino“). |
| **Pinos Zimmer**   | Bett, Teppich, Lampe, Spielzeug – Möbel frei platzieren (ziehen, wie Sticker).                                    |
| **Kleiderschrank** | Mützen, Brillen, Schals, Kronen, Taucherbrille … Pino probiert an und dreht sich.                                 |
| **Garten**         | Pflanzen, Zaun, Teich, Freunde aus den Welten besuchen Pino (nach Abschluss einer Welt).                          |
| **Laden**          | Alles, was es für Pino-Punkte gibt – nach Raum sortiert, mit Vorschau „So sieht es aus“.                          |

### 10.2 Kosmetik-Arten

| Kategorie       | Beispiele                                                        | Wie erhalten                        |
| --------------- | ---------------------------------------------------------------- | ----------------------------------- |
| Pino-Kleidung   | Bauernhut, Taucherbrille, Feuerwehrhelm, Zipfelmütze, Krone      | Laden, Welt-Abschluss               |
| Pino-Farbtöne   | Sonnengelb, Himmelblau, Regenbogen (nur zentral über `<Mascot>`) | Laden (teurer)                      |
| Bilderrahmen    | Holz, Blumen, Muscheln, Sterne, Gold                             | Laden, Meilensteine (besteht teils) |
| Möbel & Deko    | Bett, Lampe, Teddy, Pflanze, Regal                               | Laden                               |
| Tapeten & Böden | Wiese, Meer, Sternenhimmel                                       | Laden, Welt-Abschluss               |
| Spieltisch      | Tisch-Hintergründe (besteht teils), Teile-Rückseiten             | Laden, Meilensteine                 |
| Einrast-Effekte | Seifenblasen, Blätter, Herzen                                    | Laden                               |
| Sticker-Sets    | pro Welt, Glitzer-Sticker                                        | Stationen, Briefkasten              |

### 10.3 Verwaltung

- **„Meine Sachen“** zeigt alle Besitztümer pro Kategorie mit einem großen Häkchen für „angezogen“ oder „aufgestellt“.
- **Deko-Modus:** Gegenstände in Räumen frei ziehen, drehen (ab 4 Jahren) und zurück in die Kiste legen. Gleiche Technik wie das Stickerheft (§11).
- **Rückgängig** jederzeit. Nichts kann kaputt gehen oder verkauft werden.
- **Profil-Ecke:** Symbolbild des Kindes (gemalt, nie ein Foto), Lieblingsfarbe, ein „Ausweis“ mit Pino-Punkten, Stickern und Welten. Rein zum Zeigen, ohne Vergleich.

### 10.4 Laden-Regeln

- Kaufen mit einem Tippen, dann fragt Pino „Möchtest du die Krone für 100 Punkte?“ mit großem Ja und Nein.
- Zu teure Dinge sind sichtbar, aber zeigen „Noch 30 Punkte“ als Balken. So entsteht ein Ziel statt Frust.
- Kein Echtgeld, keine Pakete, keine Rabatt-Aktionen.

---

## 11. Das interaktive Puzzle-Stickerheft

Das Herzstück des Sammelns. Es verbindet Sammeln, Feinmotorik und Formenlernen.

### 11.1 Aufbau

- Ein Heft mit **einer Doppelseite pro Welt** plus **freie Seiten**.
- Jede Weltseite ist eine gemalte **Szene**, z. B. ein Bauernhof mit Wiese, Stall und Teich. Darauf sind **gestrichelte Silhouetten**: Umrisse von Kuh, Huhn, Traktor, Sonne …
- Unten liegt die **Sticker-Ablage** mit den Stickern des Kindes. Neue Sticker glitzern.

### 11.2 Sticker erhalten

| Quelle                   | Sticker                                           |
| ------------------------ | ------------------------------------------------- |
| Puzzle-Station geschafft | Motiv des Bildes (besteht schon als Album-Bild)   |
| Minispiel                | Sticker zum Lernthema                             |
| Welt geschafft           | Freund der Welt (großer Sticker)                  |
| Meilenstein              | Sonder-Sticker (Pokal, Stern …)                   |
| Pinos Briefkasten        | Überraschungs-Sticker (fest geplant, kein Zufall) |
| 100-Punkte-Puzzle        | Glitzer-Variante des Motivs                       |

### 11.3 Einkleben wie ein Puzzle

1. Das Kind zieht einen Sticker aus der Ablage. Er hebt sich an, mit Schatten und leichtem Schwingen (gleiche Engine wie Puzzleteile).
2. **Silhouetten, die passen, pulsieren leicht** (Stufe Mini und Klein; bei Groß nicht).
3. Nah an der passenden Silhouette **rastet der Sticker magnetisch ein**: Er „klebt“ mit einem Plopp, einem Glanz-Wisch und einer Vibration. Die gestrichelte Linie verschwindet.
4. Falsche Silhouette: Der Sticker wackelt und gleitet zurück, Pino sagt „Hmm, das ist der Umriss vom Huhn!“ (Wortschatz).
5. **Groß-Stufe:** Sticker kann leicht gedreht in der Ablage liegen und muss passend gedreht werden.
6. **Seite voll:** Die Szene wird lebendig – die Kuh grast, die Sonne lacht, der Traktor fährt (kurze Animation mit Ton). Danach gibt es +50 Punkte und eine Mini-Feier. Antippen der Sticker spielt Laut und Wort.

### 11.4 Freie Seiten

- Wechselnde Hintergründe (Wiese, Meer, Weltraum). Alle Sticker frei kleben, vergrößern und drehen (ab 4 Jahren mit zwei Fingern) und übereinanderlegen.
- Doppelte Sticker sind erwünscht: Ein Sticker kann auf freien Seiten **beliebig oft** verwendet werden (Stempel-Prinzip). So gibt es nie „falsch verbraucht“.
- Fertige freie Seiten lassen sich in die **Galerie** hängen.

### 11.5 Lerneffekte

Form-Umriss-Zuordnung, Auge-Hand-Koordination, Wortschatz (Sticker sprechen), Zählen („3 Hühner fehlen noch“), Kreativität auf den freien Seiten.

### 11.6 Technik

- Neues reines TS-Paket `packages/sticker-book`. Es enthält:
  - Seiten-Definitionen: Szene, Slots mit Silhouetten-Pfad, Position und Rotation
  - Treffer- und Einrast-Logik (wiederverwendet aus der Puzzle-Engine: Snap-Toleranz je Stufe)
  - Serialisierung
  - Vitest-Tests
- Silhouetten aus den Sticker-Bildern **automatisch erzeugt**: Alpha-Maske → Kontur → gestrichelte Linie. Das spart Zeichenarbeit.
- SQLite:
  - `sticker_owned (sticker_id, count, first_at)`
  - `sticker_placement (page_id, slot_id NULL, sticker_id, x, y, rot, scale, placed_at)`
- Darstellung mit Skia (wie die Spielfläche, lazy geladen).

---

## 12. Spielplatz (Frei spielen)

- **Alle Bilder:** jedes freigeschaltete Bild (Welten, Specials, eigene Fotos), frei mit jeder erlaubten Teilezahl und Puzzle-Art.
- **Bild des Tages:** ein Vorschlag von Pino, lokal nach Datum gewählt, ohne Verpflichtung.
- **Minispiel-Ecke:** alle freigeschalteten Minispiele, sortiert nach Lernthema mit Symbol.
- **Eigene Fotos:** wie heute (Atelier), neu mit Pinos Rahmen und Stickern, die man vor dem Puzzeln auf das Foto kleben kann.
- **Ausmal-Ecke:** gelöste Bilder als Ausmalbilder, Ergebnis in die Galerie.
- Abenteuer bleibt der rote Faden: Der Spielplatz zeigt immer auch „Weiter im Abenteuer“.

---

## 13. Eltern-Bereich (Erweiterungen)

- **Kinderprofile** anlegen, Stufe je Kind wählen.
- **Schwierigkeit** fein einstellen (§8) und adaptive Vorschläge an oder aus.
- **Spielzeit:** freundliche Erinnerung nach 15, 20, 30 oder 45 Minuten. **Pino wird müde**: Er gähnt, sagt „Ich mach jetzt ein Nickerchen – bis später!“, und das Spiel endet sanft nach dem aktuellen Puzzle, nie mittendrin.
- **Ruhezeiten:** z. B. ab 19 Uhr schläft Pino (optional).
- **Lernübersicht** und Wochenrückblick (§7.2).
- **Ton:** Musik, Geräusche und Stimme getrennt.
- **Inhalte:** Welten oder Fotos ausblenden, Kamera-Funktion an oder aus.
- **Datenschutz** wie bisher. Die Elternschranke bleibt.

---

## 14. Klang, Stimme, Musik

- **Musik:** eine ruhige Melodie pro Welt, leise. Sie wird automatisch gedämpft, wenn Pino spricht.
- **Geräusche:** Einrasten, Sticker-Plopp, Tier- und Fahrzeuglaute, Feier. Alles eigene oder lizenzfreie Aufnahmen, offline gebündelt (Artlist bietet Soundeffekte und Musik; Lizenzbedingungen prüfen).
- **Stimme:** Pino plus die Freunde der Welten. Etwa 150–250 kurze Sätze für Deutsch; eine Übersetzung kommt später über die bestehenden i18n-Schlüssel und Audio-Dateien je Sprache.

---

## 15. Barrierefreiheit und Inklusion

- Große Ziele (≥ 56 dp, besteht schon), keine Farbe als einziger Hinweis (z. B. beim Farben-Sortieren zusätzlich Muster).
- Bewegung reduzieren (besteht schon), Untertitel für alle Sprechtexte (Sprechblase).
- Einhand-Bedienung möglich, keine Mehrfinger-Pflicht für Kleine.
- Figuren und Welten vielfältig: Familien, Berufe, Orte ohne Klischees.

---

## 16. Technik und Architektur

| Thema         | Vorschlag                                                                                                                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Neue Pakete   | `packages/sticker-book` (Stickerheft-Logik); Minispiele je Modul in `packages/mini-games`. Beide reines TS und getestet.                                                                       |
| Spielökonomie | Erweiterung von `packages/game-progression`: Konto, Ausgaben, Freischaltungen, Preise. Reine Funktionen.                                                                                       |
| Inhalte       | **Welt-Manifest** (JSON/TS) pro Welt: Stationen, Bilder, Filme, Tipp-Stellen, Sticker, Seite, Freund, Texte. Neue Welten brauchen keinen neuen Code.                                           |
| Speicher      | SQLite-Migrationen: `child_profile`, `wallet_tx`, `owned_item`, `room_placement`, `sticker_owned`, `sticker_placement`, `learning_event`. Alles pro Profil.                                    |
| Darstellung   | Skia für Spielfläche, Stickerheft und Räume (lazy); Reanimated für UI-Bewegung.                                                                                                                |
| Größe der App | Filme ≈ 0,2–0,5 MB je Stück (heute 960 px, CRF 26) – bei 40 Filmen ≈ 15 MB. Später optional als Paket je Welt beim ersten Öffnen nachladen (nur mit Eltern-Zustimmung, sonst alles gebündelt). |
| Offline       | Alles läuft ohne Netz; keine Server.                                                                                                                                                           |
| Tests         | Vitest für alle Regeln (Punkte, Freischaltungen, Einrasten, Adaptivität); Jest und RNTL für Screens; Maestro-Flows pro Bereich.                                                                |

---

## 17. Inhalte und Produktion (Artlist)

| Pro Welt                       | Menge      | Grobe Kosten (Artlist-Credits, Stand heute) |
| ------------------------------ | ---------- | ------------------------------------------- |
| Puzzle-Bilder                  | 6          | ca. 6 × 130 = 780                           |
| Filme (lebendige Bilder)       | 6–7        | ca. 7 × 400 = 2.800                         |
| Stickerheft-Szene + Sticker    | 1 + 8–10   | ca. 1.500                                   |
| Freund der Welt (Figur, Posen) | 3–4 Bilder | ca. 500                                     |
| Kosmetik passend zur Welt      | 6–10       | ca. 1.000                                   |
| **Summe je Welt**              |            | **ca. 6.500**                               |

- Alle Bilder im Stil-Kit „Puzzle Studio – Pino“; Regel „keine Puzzle-Linien“ gilt weiter.
- Pino-Kosmetik muss **auf Pino** passen. Vorschlag: Kleidungsstücke als eigene freigestellte Ebenen über der Pino-Figur zeichnen statt neuer Pino-Bilder.
- Filme weiter **einzeln und schrittweise** nach Freigabe des PO (PO-Wunsch).

---

## 18. Umsetzung in Etappen (Vorschlag)

| Etappe  | Inhalt                                                                                                                                                                               | Aufwand     | Warum zuerst                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- | ---------------------------------------------- |
| **K3**  | **Stickerheft v1:** Bauernhof-Seite mit Silhouetten, Einkleben wie ein Puzzle, Seite wird lebendig; eine freie Seite – **umgesetzt 2026-12-17** ([sticker-book.md](sticker-book.md)) | M           | größter Spaß-Gewinn, nutzt vorhandene Sticker  |
| **K4**  | **Pinos Haus v1 + Laden:** Galerie-Flur (Rahmen, Kino), Kleiderschrank mit 6 Teilen, Pino-Punkte ausgeben                                                                            | M–L         | gibt den Punkten Sinn                          |
| **K5**  | **Abenteuer v2:** Weltkarte, Intro-Szenen, Freund Berta, antippbare Bilder, Welt-Abschluss                                                                                           | L           | Geschichte und Bindung                         |
| **K6**  | **Minispiele 1–3:** Farben-Sortieren, Schatten finden, Zählen mit Pino                                                                                                               | M           | Lerneffekte                                    |
| **K7**  | **Altersstufen + Kinderprofile + Eltern-Feineinstellungen + Spielzeit-Erinnerung**                                                                                                   | M           | Familie, Vertrauen der Eltern                  |
| **K8**  | **Stimme und Klang** (Aufnahmen, Musik), Briefkasten                                                                                                                                 | M           | macht alles lebendig, kleine Kinder ohne Lesen |
| **K9**  | **Neue Puzzle-Arten** (Schatten-, Schichten-, Wimmelbild-Puzzle), Spielplatz mit Ausmal-Ecke                                                                                         | M–L         | Abwechslung                                    |
| **K10** | **Neue Welten** (Zauberwald, Stadt, Nacht & Sterne …) über das Welt-Manifest                                                                                                         | je Welt S–M | Inhalte statt Code                             |

Jede Etappe endet wie bisher:

1. `typecheck` → `lint` → `test` → Build
2. echte Screenshots von Android und iOS
3. Bericht
4. Freigabe durch den PO

---

## 19. Erfolg messen – ohne Tracking

- **Familien-Testrunden** (3–5 Familien, Kinder 2–7) mit Beobachtungsbogen pro Etappe:
  - Findet das Kind ohne Hilfe den nächsten Schritt?
  - Lacht es?
  - Will es weiterspielen?
  - Wo bricht es ab?
- **Eltern-Fragebogen** (5 Fragen): Gefühl von Lernen, Sicherheit, Spielzeit.
- Lokale Zahlen sieht nur das Elternteil im Gerät; es gibt nichts, was das Gerät verlässt.

---

## 20. Risiken und Gegenmittel

| Risiko                                         | Gegenmittel                                                                     |
| ---------------------------------------------- | ------------------------------------------------------------------------------- |
| Zu viel auf einmal, Kinder verlieren den Faden | Pino schlägt immer genau einen nächsten Schritt vor; Start als Vorgarten        |
| Laden wirkt wie Kauf-Druck                     | keine Echtgeld-Bezüge, kleine Preise, Ziele statt Knappheit                     |
| App-Größe durch Filme und Ton                  | Kompression, Budgets je Welt, optionales Nachladen nur mit Zustimmung           |
| Produktionsaufwand für Inhalte                 | Welt-Manifest, automatische Silhouetten, Stil-Kit, Schritt-für-Schritt-Freigabe |
| Lernen wirkt wie Schule                        | keine Abfragen, keine Noten, Lernen nur über Spielhandlungen                    |
| Ältere Kinder langweilen sich                  | Stufe 6–7 mit Drehen, Schiebe-Puzzle, schwereren Minispielen                    |

---

## 21. Entscheidungen für den PO

1. **Altersstufe 6–7** zusätzlich öffnen? (Empfehlung: ja, optional über Eltern)
2. **Start als Pinos Vorgarten** mit vier Türen statt Tab-Startseite? (Empfehlung: ja)
3. **Stimme:** echte Sprachaufnahmen oder vorerst System-Sprachausgabe? (Empfehlung: echte Aufnahmen ab K8, bis dahin nur Sprechblasen)
4. **Mehrere Kinderprofile** pro Gerät? (Empfehlung: ja, bis 4)
5. **Laden-Ort:** in Pinos Haus (Empfehlung) oder eigener Tab?
6. **Bestehende Belohnungen** (Rahmen, Hintergründe aus Meilensteinen) bleiben gratis, neue Dinge kosten Punkte? (Empfehlung: ja)
7. **Reihenfolge der Etappen:** mit dem Stickerheft (K3) beginnen? (Empfehlung: ja, kleinster Schritt mit größter Wirkung)
8. **Freunde der Welten** (Berta, Wilma, Ivo …): Namen und Figuren so in Ordnung?

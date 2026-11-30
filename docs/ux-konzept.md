# UX-Konzept Beilagenstempler: drei Zustände, Siegelrot

Stand: freigegeben. Gilt für Branch `ux`. Alle bestehenden Funktionen bleiben erhalten (Liste am Ende).

## 1. Leitgedanke

Statt einer langen Seite mit allem gleichzeitig führt die App durch **drei Zustände** (Leer, Geladen, Fertig). Das **Verzeichnis** ist ein eigener Bereich. Im Kopf stehen immer zwei Reiter: **Stempeln** und **Verzeichnis**.

| Prinzip | Umsetzung |
|---|---|
| Hick (wenige Entscheidungen) | Am Anfang nur Ablagefeld und Österreich/Deutschland. Alles andere erst, wenn es gebraucht wird. |
| Schrittweise zeigen | Einstellungen als eine Zusammenfassungszeile mit „Anpassen“ (Seitenpanel bzw. Bottom-Sheet). |
| Jakob (bekannter Ablauf) | Wählen, prüfen, herunterladen, wie bei gängigen PDF-Werkzeugen. Schrittanzeige 1, 2, 3. |
| Fitts | Ablagefeld über die ganze Breite (mind. 240 px). Hauptknopf groß in einer immer sichtbaren Aktionsleiste. Klickflächen mind. 44 × 44 px. |
| Doherty | Sichtbare Reaktion unter 400 ms: Zeilen erscheinen sofort mit Skelett, die PDF-Engine arbeitet im Hintergrund (Web Worker). |
| Zielnähe | Schrittanzeige „1 Dateien, 2 Prüfen, 3 Fertig“. Zähler „7 PDFs bereit, 1 Warnung“. |
| Starkes Ende | Fertig-Bildschirm mit großem Häkchen, Ergebnisliste und „Nichts davon hat Ihr Gerät verlassen.“ |
| Vertrauen | Schloss und „Ihre Dateien verlassen dieses Gerät nicht“ direkt am Ablagefeld. Abzeichen „Offline bereit“. |

## 2. Zustand LEER

Desktop 1366 × 768. Alles bis zur Unterkante des Ablagefelds ist ohne Scrollen sichtbar.

```
+------------------------------------------------------------------------------------------+
| [./A] Beilagenstempler           [ Stempeln ]  Verzeichnis              (o) Offline bereit |
+------------------------------------------------------------------------------------------+
|                                                                                          |
|   Beilagen stempeln. Ohne Upload.                                                        |
|   Stempeln, Kommentare einbrennen, Verzeichnis als Word oder PDF. Direkt im Browser.     |
|                                                                                          |
|   Rechtsraum:  [ Österreich | Deutschland ]                                              |
|                                                                                          |
|   +----------------------------------------------------------------------------------+   |
|   |                                                                                  |   |
|   |                              [ PDF-Symbol ]                                      |   |
|   |                                                                                  |   |
|   |                   [  Ordner wählen  ]     [ Dateien wählen ]                     |   |
|   |                                                                                  |   |
|   |                  oder PDFs bzw. einen Ordner hierher ziehen                      |   |
|   |                                                                                  |   |
|   +----------------------------------------------------------------------------------+   |
|   [Schloss] Ihre Dateien verlassen dieses Gerät nicht   Kostenlos   Ohne Anmeldung       |
|             Nach dem Laden auch offline                                                  |
|                                                                                          |
+------------------------------------------------------------ (Bildschirmkante 768 px) ---+
|   So funktioniert's                                                                      |
|   (1) Dateien wählen    (2) Prüfen          (3) Speichern                                |
|   So benennen Sie die Dateien   „A Kaufvertrag.pdf“ -> Beilage ./A  (je Rechtsraum)       |
|   Ist das sicher?   Offline-Probe in 3 Schritten, Link zum Quellcode                     |
|   Häufige Fragen    > Kostenlos?  > Sicher?  > ERV/beA?  > Word oder PDF?                |
|                     > Am Handy?   > Bereits gestempelte Dateien?                         |
|   Fußzeile: Impressum  Datenschutz  Lizenzen  Quellcode                                  |
+------------------------------------------------------------------------------------------+
```

Handy 390:

```
+----------------------------------+
| [./A] Beilagenstempler      (o)  |
| [ Stempeln ]  Verzeichnis        |
+----------------------------------+
| Beilagen stempeln.               |
| Ohne Upload.                     |
| Stempeln, einbrennen, Verzeich-  |
| nis als Word oder PDF.           |
|                                  |
| [ Österreich | Deutschland ]     |
|                                  |
| +------------------------------+ |
| |        [ PDF-Symbol ]        | |
| |  [     Ordner wählen      ]  | |
| |  [     Dateien wählen     ]  | |
| |  oder hierher ziehen         | |
| +------------------------------+ |
| [Schloss] Ihre Dateien verlassen |
| dieses Gerät nicht               |
| Kostenlos  Ohne Anmeldung        |
| Nach dem Laden auch offline      |
+----------------------------------+
| So funktioniert's ...            |
+----------------------------------+
```

- Das Ablagefeld ist selbst ein Bedienelement (Tab, Enter/Leertaste öffnet „Dateien wählen“). Beim Darüberziehen: Siegelrot-Rahmen, helle Akzentfläche, Text „Loslassen zum Hinzufügen“.
- „Ordner wählen“ ist der Primärknopf (Edge, Chrome: Ergebnis direkt in den Unterordner). Ohne Ordner-Zugriff (Firefox, Safari) wählt der Knopf trotzdem einen Ordner (Upload-Dialog), das Ergebnis kommt als ZIP.

## 3. Zustand DATEIEN GELADEN

Desktop 1366:

```
+------------------------------------------------------------------------------------------+
| [./A] Beilagenstempler           [ Stempeln ]  Verzeichnis              (o) Offline bereit |
+------------------------------------------------------------------------------------------+
|  (1) Dateien  ----  (2) Prüfen  ----  (3) Fertig            Ordner „Klage Huber“, 7 PDFs |
|                                                                                          |
|  Stempel: Beilage ./A, 1  rechts oben, 22 pt fett, jede Seite mit Seitenzahl [Anpassen]  |
|                                                                                          |
|  +------------------------------------------------------------------------------------+  |
|  | [x] [Vorschau] [ A  ]  1 S.  Kaufvertrag vom 03.03.2021.pdf    (v) bereit           |  |
|  | [x] [Vorschau] [ B  ]  5 S.  B Mailverkehr.pdf                 (!) überdeckt Inhalt |  |
|  |                                                                    [ +5 mm ] tiefer [ 0 ] mm |
|  | [ ] [Vorschau] [ H  ]  3 S.  H Altes Gutachten.pdf             (!) bereits gestempelt? |
|  |                                                                    [ trotzdem stempeln ] |
|  | [x] [Vorschau] [    ]  2 S.  Notiz.pdf                         (!) Bezeichnung fehlt |
|  |                                                                    [ jetzt eintragen ] |
|  | [ ] [ Schloss ] [ D ]  ?     D Geschuetzt.pdf     (x) passwortgeschützt, wird übersprungen |
|  | [x] [ Skelett ] [ E  ]  ...  E Gedreht.pdf                      wird gelesen ...     |
|  +------------------------------------------------------------------------------------+  |
|                                                                                          |
+------------------------------------------------------------------------------------------+
| 5 bereit, 2 Warnungen, 1 übersprungen   Andere Dateien wählen   Nur Verzeichnis erstellen |
|                                                        [ Stempeln und speichern  ]       |
+---------------------------------- Aktionsleiste, immer sichtbar (sticky) ---------------+
```

Handy 390: Zeilen werden zu Karten, die Aktionsleiste bleibt unten fest.

```
+----------------------------------+
| (1) Dateien (2) Prüfen (3) Fertig|
| Beilage ./A, 1 rechts oben,      |
| 22 pt fett, jede Seite [Anpassen]|
| +------------------------------+ |
| | [Vorsch.] [x] [ B ]  5 S.    | |
| | B Mailverkehr.pdf            | |
| | (!) überdeckt Inhalt         | |
| | [ +5 mm ]  tiefer [ 0 ] mm   | |
| +------------------------------+ |
| | [Vorsch.] [x] [ A ]  1 S.    | |
| | A Kaufvertrag.pdf  (v) bereit| |
| +------------------------------+ |
+----------------------------------+
| 5 bereit, 2 Warnungen            |
| [ Stempeln und herunterladen ]   |
| Andere Dateien   Nur Verzeichnis |
+----------------------------------+
```

Status-Chips (Farbe nie allein, immer Symbol und Text):

| Zustand | Chip | Lösung per Klick |
|---|---|---|
| bereit | grün, Häkchen, „bereit“ | – |
| Bezeichnung fehlt | Bernstein, „!“, „Bezeichnung fehlt“ | „jetzt eintragen“ setzt den Fokus ins Feld |
| überdeckt Inhalt | Bernstein, „!“ | „+5 mm“, Feld „tiefer … mm“ |
| bereits gestempelt? | Bernstein, „!“ | „trotzdem stempeln“ (im Modus „nur einbrennen“: nur Info, keine Abwahl) |
| doppelt vergeben | Bernstein, „!“, „./A doppelt“ | „ändern“ setzt den Fokus ins Feld; Hauptknopf wird „Trotzdem stempeln“ |
| passwortgeschützt, nicht lesbar | neutral grau, eigenes SVG-Symbol, „passwortgeschützt, wird übersprungen“ | „Was tun?“ klappt einen kurzen Hinweis auf (z.B. Passwort im PDF-Programm entfernen) |
| wird gelesen | Skelett, Fortschritt | – |

**Anpassen**: Seitenpanel rechts (Desktop, 420 px) bzw. Bottom-Sheet (Handy, bis 90 % Höhe). Kein Modal, das die Liste sperrt: Die Liste bleibt sichtbar, Esc oder „Fertig“ schließt, der Fokus springt zurück auf „Anpassen“.

```
+-------------------------------- Anpassen ---- [Fertig] +
| Schnellwahl: [Österreich Standard] [Deutschland Standard] [Meine Einstellungen] |
| +-------------- Live-Vorschau (A4-Kopf) --------------+ |
| |                                  [Beilage ./A, 1]   | |
| +-----------------------------------------------------+ |
| v Text und Schrift   Text vor der Bezeichnung, Schrift, Größe, Fett, Farbe, Pipette |
| v Position           rechts/links oben, oben mm, seitlich mm, Rahmen, weißer Hintergrund |
| v Seiten             mit Seitenzahl / ohne / nur erste / nur einbrennen, einseitige ohne Zahl |
| > Erweitert          Einbrennen, Dateinamen vereinheitlichen, Unterordner, Einstellungen merken |
+---------------------------------------------------------+
```

## 4. Zustand FERTIG

```
+------------------------------------------------------------------------------------------+
|  (1) Dateien  ----  (2) Prüfen  ----  (3) Fertig                                         |
|                                                                                          |
|                              ( großes Häkchen, grün )                                    |
|                              7 Beilagen gestempelt                                        |
|               Gespeichert im Unterordner „gestempelt“ von „Klage Huber“                  |
|                    bzw.: als gestempelt.zip heruntergeladen                              |
|                                                                                          |
|        [Schloss] Nichts davon hat Ihr Gerät verlassen.                                   |
|                                                                                          |
|        Beilage_A_Kaufvertrag_2021-03-03.pdf       1 S.                                   |
|        Beilage_B_Mailverkehr.pdf                  5 S.   (5 mm tiefer)                   |
|        ...                                                                               |
|        > Protokoll anzeigen                                                              |
|                                                                                          |
|   [ Beilagenverzeichnis erstellen ]   [ Weitere Dateien stempeln ]   Einstellungen merken |
+------------------------------------------------------------------------------------------+
```

Handy 390: dieselbe Reihenfolge untereinander, Knöpfe in voller Breite. Bei Fehlern einzelner Dateien steht oben „6 von 7 gestempelt“ mit Symbol, die fehlerhafte Datei mit Grund in der Liste.

## 5. Bereich VERZEICHNIS

Erreichbar über den Reiter im Kopf, aus „Nur Verzeichnis erstellen“ und aus dem Fertig-Bildschirm. Funktioniert ohne PDFs (Gegenseite, Liste laden) und nach „Ordner wählen“ ohne Stempeln (lädt `Beilagenverzeichnis.json` aus dem Ordner).

```
+------------------------------------------------------------------------------------------+
| [./A] Beilagenstempler            Stempeln  [ Verzeichnis ]             (o) Offline bereit |
+------------------------------------------------------------------------------------------+
|  Beilagenverzeichnis                    [ Eigene Beilagen | Gegenseite (intern) ]        |
|                                                                                          |
|  Gericht [                    ]   GZ [            ]   Unser Zeichen [        ]           |
|          [                    ]   Ort [           ]   Datum [ 30.11.2026 ]               |
|  Untertitel [                                                        ]                   |
|  „Vorgelegt mit“ für neue Beilagen [ Schriftsatz vom 30.11.2026      ]                   |
|                                                                                          |
|  +------------------------------------------------------------------------------------+  |
|  | Nr.  | Inhalt                               | Vorgelegt mit            |             |  |
|  | ./A  | Kaufvertrag vom 03.03.2021           | Klage vom 01.02.2026     |             |  |
|  | ./B  | Mailverkehr                          | Schriftsatz vom 30.11.   | neu         |  |
|  +------------------------------------------------------------------------------------+  |
|  (Gegenseite: + Zeile   Bereich anlegen von [1] bis [15] [anlegen])                      |
|                                                                                          |
|  Liste laden ...   Liste herunterladen   Liste leeren                                    |
+------------------------------------------------------------------------------------------+
| 2 Beilagen, 1 neu                               [ Als Word erstellen ]  [ Als PDF ]      |
+------------------------------------------------------------------------------------------+
```

Handy 390: Kopfdaten einspaltig, Tabelle als Karten (Nr. fett, darunter Inhalt und „Vorgelegt mit“ als Felder), Aktionsleiste unten mit „Word“ und „PDF“.

## 6. Farben (Siegelrot)

Rot nur für die Marke (Hauptknopf, Auswahl, Logo, Fokus). Warnungen Bernstein, Erfolg Grün. Kontraste nach WCAG 2.x berechnet.

| Rolle | Hell | Kontrast | Dunkel | Kontrast |
|---|---|---|---|---|
| Hauptknopf: `--accent-ink` auf `--accent` | #ffffff auf #8e1b23 | 9,0:1 | #111318 auf #f0a5a8 | 9,4:1 |
| Akzent als Text/Fokus auf Karte | #8e1b23 auf #ffffff | 9,0:1 | #f0a5a8 auf #1a1d23 | 8,6:1 |
| Text auf `--accent-soft` | #16191f auf #f7e6e7 | 14,6:1 | #e7e9ee auf #3a1f22 | 12,4:1 |
| Nebentext auf `--accent-soft` | #5b6270 auf #f7e6e7 | 5,1:1 | #9ba2ae auf #3a1f22 | 5,8:1 |
| Warnung (Chip) | #8a5300 auf #fdf0d5 | 5,6:1 | #f5c46b auf #3a2c12 | 8,4:1 |
| Warnung auf Karte | #8a5300 auf #ffffff | 6,3:1 | #f5c46b auf #1a1d23 | 10,4:1 |
| Erfolg (Chip) | #1d6b45 auf #e3f1e9 | 5,6:1 | #74d3a0 auf #1b2d24 | 8,0:1 |
| Fehler (Chip), **Variante B, gewählt** | #16191f auf #e6e8ec + SVG-Symbol | 14,4:1 | #e7e9ee auf #2d3139 + Symbol | 10,7:1 |
| Fehler (Chip), Variante A | #a3291b auf #fbe8e5 + Symbol | 6,2:1 | #f3a397 auf #3b201c + Symbol | 7,5:1 |
| Nebentext auf Karte / Hintergrund | #5b6270 auf #ffffff / #f1f2f4 | 6,1 / 5,5:1 | #9ba2ae auf #1a1d23 / #111318 | 6,6 / 7,2:1 |

**Fehler: Variante B (freigegeben).** Das bisherige Fehlerrot #a3291b und Siegelrot #8e1b23 haben zueinander nur 1,24:1. Man könnte sie nicht unterscheiden, Rot wäre doppelt belegt. Fehler werden darum neutral (dunkel auf Grau) mit eigenem SVG-Symbol und klarem Text dargestellt, die Zeile ist ausgegraut. Bedeutung tragen Symbol und Text, nicht die Farbe.

Logo: ./A-Siegel in Siegelrot (Rahmen und Schrift), im Kopf (inline SVG mit `fill="currentColor"` und Klasse) und als Favicon gleich. Grautöne bleiben wie bisher.

## 7. Technik

- **Sofort bedienbar:** Abgelegte Dateien erscheinen sofort als Zeilen mit Skelett. Die Engine lädt parallel, die Dateien warten in einer Warteschlange. „PDF-Engine wird vorbereitet“ erscheint nur, wenn nach 400 ms noch gewartet wird.
- **Web Worker (machbar):** `js/arbeiter.js` als Modul-Worker (`new Worker(url, { type: "module" })`). Er importiert `vendor/mupdf/mupdf.js` und `js/kern.js`. File-Objekte und FileSystemFileHandles lassen sich an Worker übergeben, Ergebnisse kommen als übertragene ArrayBuffer zurück. Seitenzahlen, Erkennung, Überdeckung, Vorschau, Stempeln und das PDF-Verzeichnis laufen dort, die Seite friert nie ein. Fortschritt pro Datei und gesamt kommt per Nachricht. Rückfall: Kann kein Worker starten, läuft wie bisher alles im Hauptthread, in kleinen Paketen mit Pausen fürs Zeichnen.
- **CSP für den Worker:** Die Meta-CSP gilt nicht für Worker, auf dem Server kommt die Richtlinie aus dem `.htaccess`-Header (`script-src 'self' 'wasm-unsafe-eval'` deckt WebAssembly im Worker ab). `worker-src` fällt auf `script-src 'self'` zurück, es ist keine Änderung nötig.
- **`werkzeuge/testserver.py`:** Kleiner Python-Server. Er liest die `Header always set`- und `AddType`-Zeilen direkt aus `.htaccess` und sendet sie mit, inklusive `application/wasm`. Damit bleiben Testserver und Hosting automatisch gleich. Alle Tests laufen damit und mit abgeschaltetem Cache.
- **Offline:** Abzeichen „Offline bereit“, sobald Engine, Schriften und Vorlagen geladen sind. Bei `navigator.onLine === false`: „Sie sind offline. Alles funktioniert weiter.“
- **Zugänglichkeit:** Reiter als echte Links/Knöpfe mit `aria-current`. Statusmeldungen über eine `aria-live`-Region. Nach jedem Zustandswechsel springt der Fokus auf die Überschrift des neuen Zustands. Bewegungen 150 bis 250 ms, bei `prefers-reduced-motion` aus.

## 8. Abnahme: Klickzahl

| Weg | Klicks |
|---|---|
| Ordner wählen (1), im Dialog Ordner bestätigen (Browser, zählt nicht), Stempeln und speichern (2) | **2** |
| Dateien wählen (1), Dateien im Dialog (Browser), Stempeln und herunterladen (2) | **2** |
| Ordner hineinziehen (0), Stempeln und speichern (1) | **1** |

## 9. Umsetzung in kleinen Commits

1. Farben Siegelrot, Bernstein-Warnungen, Fehler mit Symbol, Logo und Favicon.
2. `werkzeuge/testserver.py`, README (docs/ und werkzeuge/ nicht auf den Server, Testserver).
3. Gerüst: Kopf mit Reitern, Zustände Leer/Geladen/Fertig, Verzeichnis-Bereich (Inhalte umgezogen, Funktionen unverändert).
4. Zustand Leer: Ablagefeld, Vertrauenszeile, Erklärteil und FAQ.
5. Zustand Geladen: Zeilen mit Status-Chips und Lösungen, Aktionsleiste, Schrittanzeige.
6. „Anpassen“: Zusammenfassungszeile, Seitenpanel bzw. Bottom-Sheet, Schnellwahl, Live-Vorschau.
7. Zustand Fertig.
8. Web Worker mit Warteschlange, Skeletten, Fortschritt, Offline-Abzeichen.
9. Zugänglichkeit und Feinschliff, Screenshots aller Zustände (1366 und 390 px, hell und dunkel), Abnahme.

## 10. Entscheidungen (freigegeben)

1. **Fehler:** Variante B. Fehler einzelner Dateien neutral in Grau, Symbol als eigenes SVG (kein Schriftzeichen), Text sagt ausdrücklich „… wird übersprungen“, die Aktionsleiste zählt mit („7 bereit, 1 übersprungen“). Fehler, die das ganze Werkzeug betreffen (PDF-Engine lädt nicht, kein Schreibzugriff), erscheinen als deutlicher Hinweiskasten mit Rahmen, Symbol und fettem Text, ohne Rot. Rot steht nur für die Marke.
2. **Speichern:** Eine einzelne Datei direkt als PDF, mehrere als ZIP. Bei „Dateinamen vereinheitlichen“ trägt auch der Einzel-Download den neuen Namen. Bei „Ordner wählen“ landet auch eine einzelne Datei im Unterordner.
3. **Adressen:** `#stempeln` und `#verzeichnis`. In der Adresszeile stehen nie Dateinamen, Bezeichnungen oder Einstellungen. Reiterwechsel und Zurück-Taste verlieren keine geladenen Dateien.

## Unverändert erhaltene Funktionen

Österreich/Deutschland, Ordner wählen, Dateien und Ordner hineinziehen, ZIP oder Einzel-PDF, Vorschaubilder mit Großansicht, Überdeckungswarnung mit „tiefer … mm“ und „+5 mm“, „bereits gestempelt?“ (auch Kommentar-Stempel; im Modus „nur einbrennen“ ohne Abwahl), Dateinamen vereinheitlichen (Datum als JJJJ-MM-TT), Seitenmodi (mit/ohne Seitenzahl, nur erste Seite, nur einbrennen), einseitige PDFs ohne Seitenzahl, Einbrennen und Metadaten löschen, Unterordner, Verzeichnis als Word und PDF, Gegenseite mit „+ Zeile“ und Bereich, Liste laden/herunterladen/leeren, Fortschreiben über die Listendatei im Ordner, Einstellungen merken (nur nach Zustimmung), Pipette, Protokoll.

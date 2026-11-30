# Beilagenstempler

Kostenloses Web-Werkzeug zum Stempeln von Beilagen (Österreich, „Beilage ./A“) und Anlagen (Deutschland, „Anlage K 1“) für Gerichtseingaben, zum Einbrennen von Markierungen und Kommentaren und zum Erstellen des Beilagen- bzw. Anlagenverzeichnisses als Word- oder PDF-Datei.

| Start (hell) | Dateien prüfen (dunkel) |
|---|---|
| ![Beilagenstempler, Startansicht hell](docs/screenshots/leer-1366-hell.png) | ![Beilagenstempler, geladene Dateien dunkel](docs/screenshots/geladen-1366-dunkel.png) |

Alle Zustände am Computer und am Handy, hell und dunkel, mit Beschreibung: [docs/screenshots](docs/screenshots/README.md).

**Die PDFs verlassen nie das Gerät.** Alles läuft im Browser der Nutzerin bzw. des Nutzers. Es gibt keinen Server-Code, keine Datenbank, keine Cookies, kein Tracking und keine Inhalte von fremden Servern. Die Seite ist eine Sammlung statischer Dateien.

## Funktionen

- Ablauf in drei Schritten (wählen, prüfen, fertig) mit Status und Lösung je Datei; Einstellungen gesammelt hinter „Anpassen“; Verzeichnis als eigener Bereich; hell und dunkel; nach dem Laden auch offline
- PDF-Verarbeitung im Hintergrund (Web Worker), die Seite bleibt auch bei großen Akten bedienbar
- Bezeichnung aus dem Dateinamen erkennen (`A Kaufvertrag.pdf`, `BU_2021-03-03 Mail.pdf`, `K1 Gutachten.pdf`, `Anlage B3 Schreiben.pdf`)
- Stempel rechts oder links oben, Schrift (Sans, Serif, Mono; maßgleich zu Arial, Times, Courier), Größe, Farbe, Fett, Rahmen, weißer Hintergrund, Abstände in mm
- Schriftfarbe mit der Pipette aus einem Bild übernehmen (Datei wählen, hineinziehen oder mit Strg+V einfügen; das Bild bleibt im Browser)
- Vorschaubild der ersten Seite mit Stempel in der Liste, per Klick groß
- Bereits gestempelte PDFs erkennen („Beilage ./A“, „./A“, „Anlage K 1“ oben auf Seite 1, auch als Kommentar; Stamp-Kommentare überall auf der Seite) und beim Stempeln standardmäßig abwählen
- Warnung, wenn der Stempel vorhandenen Text oder Inhalt überdeckt; Stempel je Datei um einige mm tiefer setzen
- Seiten: jede Seite mit Seitenzahl (`./A, 1`, `./A, 2`), jede Seite gleich, nur erste Seite, oder nur einbrennen
- Dateinamen auf Wunsch vereinheitlichen: `Beilage_A_Kaufvertrag_2021-03-03.pdf` bzw. `01_Anlage_K1_Kaufvertrag_2021-03-03.pdf`, Datum aus dem Dateinamen als JJJJ-MM-TT am Ende (nur Buchstaben, Ziffern, `_` und `-`, höchstens 60 Zeichen)
- Kommentare und Formularfelder einbrennen, Autor und Titel aus den PDF-Eigenschaften löschen
- Ordner wählen (Edge, Chrome): Ergebnis direkt im Unterordner; sonst ZIP-Download
- Beilagen-/Anlagenverzeichnis als .docx oder PDF (gleiches Layout). Fortschreiben ohne eigene Listendatei: altes Verzeichnis hinein, neue Beilagen hinein, neues Verzeichnis heraus. Das zuletzt erstellte Word-Verzeichnis wird mit den neuen PDFs hineingezogen oder im Bereich „Verzeichnis“ geöffnet; neue Beilagen werden angehängt und mit „neu“ markiert, Änderungen aus Word bleiben erhalten
- Ordner je Schriftsatz: Unterordner mit PDFs gelten als Schriftsätze, „Vorgelegt mit“ kommt aus dem Ordnernamen („2026-11-30 Klage“ wird zu „Klage vom 30.11.2026“); vorausgewählt ist nur der neueste, der Ergebnis-Ordner („gestempelt“) wird übergangen
- internes Verzeichnis der Beilagen der Gegenseite (ohne PDFs)
- Einstellungen nur auf Wunsch im Browser merken (localStorage)

## Ordner

| Pfad | Inhalt |
|---|---|
| `index.html` | die Anwendung |
| `impressum.html`, `datenschutz.html`, `lizenzen.html` | Textseiten |
| `css/app.css` | Gestaltung |
| `js/konfig.js` | **Name und Quellcode-Adresse, hier anpassen** |
| `js/kern.js` | Erkennen und Stempeln (MuPDF) |
| `js/verzeichnis.js` | Verzeichnis, Dateinamen, Word- und PDF-Export |
| `js/app.js` | Oberfläche |
| `js/pipette.js` | Schriftfarbe aus einem Bild (Pipette) |
| `js/aufgaben.js` | PDF-Aufgaben (lesen, Vorschau, prüfen, stempeln, PDF-Verzeichnis) |
| `js/arbeiter.js` | Web Worker: führt die PDF-Aufgaben im Hintergrund aus, damit die Seite nie einfriert |
| `vendor/mupdf/` | PDF-Engine MuPDF 1.28 (WebAssembly, AGPL) |
| `vendor/jszip/` | JSZip 3.10.1 (MIT) |
| `fonts/` | Liberation Fonts 2.1.5 (SIL OFL) |
| `vorlagen/` | Word-Vorlagen für die Verzeichnisse |
| `werkzeuge/` | Python-Skripte: Vorlagen und Textseiten erzeugen, Testserver (nicht für den Server) |
| `docs/` | Konzept und Bildschirmfotos für dieses README (nicht für den Server) |
| `.htaccess` | Server-Einstellungen (Dateitypen, Sicherheitsregeln, Komprimierung) |

## Online stellen

1. **Webhosting mit Apache** und eigener Domain bei einem Anbieter mit Servern in der EU buchen (z.B. World4You, easyname, netcup, Hetzner Webhosting). Ein einfaches Paket genügt, PHP und Datenbank werden nicht gebraucht.
2. **`js/konfig.js`** öffnen und Namen sowie Quellcode-Adresse eintragen.
3. **`impressum.html` und `datenschutz.html`**: alle gelb markierten Platzhalter in eckigen Klammern ersetzen (Name, Anschrift, E-Mail, Hoster, Speicherdauer der Server-Protokolle). Am einfachsten in `werkzeuge/textseiten_erzeugen.py` ändern und das Skript ausführen, oder direkt in den HTML-Dateien.
4. **Hochladen**: alle Dateien und Ordner außer `werkzeuge/` und `docs/` in das Hauptverzeichnis der Domain (meist `htdocs`, `html` oder `public_html`) kopieren, über den Dateimanager des Hosters oder mit FileZilla (SFTP). Wichtig: auch die Datei **`.htaccess`** hochladen. Sie ist auf manchen Computern unsichtbar, weil der Name mit einem Punkt beginnt (in FileZilla: Server, Versteckte Dateien anzeigen erzwingen). Die Ordner `docs/` und `werkzeuge/` gehören nicht auf den Webserver: Sie enthalten nur Unterlagen und Hilfsskripte und werden für die Seite nicht gebraucht.
5. **HTTPS** im Kundenbereich des Hosters einschalten (kostenloses Let’s-Encrypt-Zertifikat). Danach in `.htaccess` die Zeile mit `Strict-Transport-Security` aktivieren.
6. **Vorher lokal testen** (empfohlen): `python werkzeuge/testserver.py` startet einen kleinen Testserver, der dieselben Sicherheits-Header wie die `.htaccess` sendet (siehe „Lokal ausprobieren“). Was dort ohne Fehler läuft, läuft auch auf dem Webserver.
7. **Prüfen**: Seite öffnen, mit F12 die Entwicklerwerkzeuge öffnen. Unter „Konsole“ dürfen keine roten Fehler stehen, unter „Netzwerk“ darf nach dem Laden beim Stempeln keine neue Anfrage auftauchen. Unten auf der Seite erscheint „Alles geladen“, sobald alles bereit ist.

Zum Aktualisieren einfach die geänderten Dateien erneut hochladen.

## Lokal ausprobieren

```
python werkzeuge/testserver.py
```

und dann `http://localhost:8000` öffnen. Der Testserver sendet dieselben Sicherheits-Header wie die `.htaccess` auf dem Webserver (Content-Security-Policy, `application/wasm` usw.; er liest sie direkt aus der `.htaccess`) und schaltet das Zwischenspeichern ab. So zeigen sich CSP-Probleme schon beim Testen, auch im Web Worker, für den die Meta-CSP in `index.html` nicht gilt. `docs/` und `werkzeuge/` liefert er nicht aus.

`python -m http.server 8000` funktioniert auch, aber ohne diese Header. Direkt als Datei (Doppelklick auf `index.html`) funktioniert es nicht, weil der Browser die PDF-Engine dann nicht laden darf.

## Lizenz

AGPL-3.0-or-later, siehe `LICENSE`. Die PDF-Engine MuPDF steht unter der AGPL; deshalb muss der Quellcode jeder öffentlich betriebenen Fassung frei zugänglich sein (Link „Quellcode“ unten auf der Seite). Wer die Seite ohne offenen Quellcode betreiben will, braucht eine kommerzielle MuPDF-Lizenz von Artifex.

Bausteine: MuPDF (Artifex Software, AGPL-3.0), JSZip (MIT), Liberation Fonts (Red Hat, SIL OFL 1.1). Arial, Times New Roman und Courier New sind Marken ihrer Inhaber; die Liberation-Schriften sind maßgleich, aber keine Originale.

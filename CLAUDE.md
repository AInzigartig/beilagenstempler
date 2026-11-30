# Beilagenstempler: Regeln für die Arbeit an diesem Projekt

## Verbindliche Regeln

1. **Nur erfundene Beispiel- und Testdaten.** Keine echten Aktenzeichen, Geschäftszahlen, Namen von Personen oder Kanzleien und keine echten Verfahren, weder im Code (Platzhalter, Beispiele), noch in Tests, Skripten, `docs/` oder Bildschirmfotos. Erfundene Aktenzeichen z.B. „12 Cg 34/26k“ (AT) bzw. „12 O 345/26“ (DE).
2. **Commits nur mit `363207349+AInzigartig@users.noreply.github.com`** als Autor und Committer (Name „Florentin Artner“). Keine andere E-Mail-Adresse in Commits.
3. **Das Zeichen Mittelpunkt (U+00B7) nie verwenden**, weder in Texten noch im Code oder in Commit-Nachrichten. Stattdessen Gedankenstrich oder Komma.
4. **Nie ohne ausdrückliches „ok“ pushen oder mergen.** Auch keinen Pull Request mergen und nicht auf `main` committen, solange das nicht ausdrücklich verlangt ist.

## Projektregeln

- Die PDFs verlassen nie das Gerät: keine Netzwerkzugriffe mit Nutzerdaten, kein Upload, kein Tracking, keine Cookies, keine Inhalte von fremden Servern (kein CDN, keine fremden Schriften, Icons oder Bibliotheken). Neue Bibliotheken nur selbst gehostet unter `vendor/`, mit AGPL-kompatibler Lizenz und Eintrag in `lizenzen.html`.
- Die Content-Security-Policy in `index.html` und `.htaccess` bleibt unverändert: keine Inline-Skripte, keine `style`-Attribute im HTML, kein `eval`, kein `innerHTML` mit Nutzerdaten. Dynamische Werte nur per `element.style`.
- Originaldateien werden nie verändert; Ergebnisse gehen in einen Unterordner oder kommen als Download.
- Texte auf Deutsch in Sie-Form, Begriffe je Rechtsraum: AT „Beilage/Beilagen/Beilagenverzeichnis“, DE „Anlage/Anlagen/Anlagenverzeichnis“ (siehe `BEGRIFFE` in `js/app.js`). Keine Rechtsberatung, nur Bedienhilfe.
- Farben: Siegelrot nur für die Marke, Warnungen Bernstein, Fehler neutral mit Symbol und Text; Kontrast mindestens 4,5:1 hell und dunkel; Klickflächen mindestens 44 px.

## Testen

- Lokal mit `python werkzeuge/testserver.py` (sendet die Header der `.htaccess`, auch die CSP für den Web Worker), dann `http://localhost:8000`.
- Konsole ohne Fehler und ohne CSP-Meldungen, keine Netzwerk-Anfragen beim Stempeln und beim Verzeichnis; Österreich und Deutschland; Handy-Breite 360 und 390 px ohne seitliches Scrollen.
- Testdateien und Testskripte gehören nicht ins Repository. Bildschirmfotos in `docs/screenshots/` nur mit erfundenen Daten.

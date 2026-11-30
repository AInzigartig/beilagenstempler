# Bildschirmfotos

Alle Zustände des Beilagenstemplers, jeweils am Computer (1366 × 768) und am Handy (390 × 844), hell und dunkel. Aufgenommen mit Test-PDFs über `werkzeuge/testserver.py`.

| Ansicht | Computer hell | Computer dunkel | Handy hell | Handy dunkel |
|---|---|---|---|---|
| Leer | [leer-1366-hell](leer-1366-hell.png) | [leer-1366-dunkel](leer-1366-dunkel.png) | [leer-390-hell](leer-390-hell.png) | [leer-390-dunkel](leer-390-dunkel.png) |
| Dateien geladen | [geladen-1366-hell](geladen-1366-hell.png) | [geladen-1366-dunkel](geladen-1366-dunkel.png) | [geladen-390-hell](geladen-390-hell.png) | [geladen-390-dunkel](geladen-390-dunkel.png) |
| Anpassen | [anpassen-1366-hell](anpassen-1366-hell.png) | [anpassen-1366-dunkel](anpassen-1366-dunkel.png) | [anpassen-390-hell](anpassen-390-hell.png) | [anpassen-390-dunkel](anpassen-390-dunkel.png) |
| Fertig | [fertig-1366-hell](fertig-1366-hell.png) | [fertig-1366-dunkel](fertig-1366-dunkel.png) | [fertig-390-hell](fertig-390-hell.png) | [fertig-390-dunkel](fertig-390-dunkel.png) |
| Verzeichnis | [verzeichnis-1366-hell](verzeichnis-1366-hell.png) | [verzeichnis-1366-dunkel](verzeichnis-1366-dunkel.png) | [verzeichnis-390-hell](verzeichnis-390-hell.png) | [verzeichnis-390-dunkel](verzeichnis-390-dunkel.png) |

## Was sich verbessert hat

**Leer.** Früher standen Ablage, Liste, alle Einstellungen und das Verzeichnis gleichzeitig auf einer langen Seite. Jetzt gibt es am Anfang nur zwei Entscheidungen: Österreich oder Deutschland und welche Dateien. Das Ablagefeld ist groß und per Tastatur bedienbar. Direkt darunter steht „Ihre Dateien verlassen dieses Gerät nicht“, nicht erst im Kleingedruckten. Erklärung, Benennung, Sicherheitsprobe und häufige Fragen folgen unterhalb des ersten Bildschirms.

**Dateien geladen.** Eine Schrittanzeige zeigt, wo man steht. Jede Datei hat eine klare Zeile mit Vorschau, direkt änderbarer Bezeichnung und einem Status mit Symbol. Wo etwas zu tun ist, steht die Lösung gleich daneben („+5 mm“, „jetzt eintragen“, „trotzdem stempeln“, „ändern“), ohne Dialoge. Warnungen sind bernsteinfarben, Fehler neutral mit Symbol und „wird übersprungen“. Die Aktionsleiste unten bleibt immer sichtbar, zählt mit („8 bereit, 4 Warnungen, 1 übersprungen“) und trägt einen großen Hauptknopf.

**Anpassen.** Die Einstellungen sind auf eine Zeile zusammengefasst und öffnen sich bei Bedarf als Seitenpanel bzw. am Handy als Bottom-Sheet. Die Schnellwahl (Österreich, Deutschland, meine Einstellungen) steht oben, dazu eine Live-Vorschau. Die Felder sind gruppiert, Selteneres liegt unter „Erweitert“. Die Liste bleibt dabei sichtbar und bedienbar.

**Fertig.** Ein eigener Abschluss: Häkchen, wie viele Dateien gestempelt wurden, wohin sie gespeichert wurden, und „Nichts davon hat Ihr Gerät verlassen.“ Der nächste sinnvolle Schritt („Beilagenverzeichnis erstellen“) ist der Hauptknopf. Darunter stehen die Ergebnisdateien mit ihren neuen Namen.

**Verzeichnis.** Ein eigener Bereich, über den Reiter im Kopf jederzeit erreichbar und auch ohne eine einzige PDF nutzbar („+ Zeile“, „Bereich anlegen“, „Bisheriges Verzeichnis öffnen“). Fortgeschrieben wird mit dem zuletzt erstellten Word-Verzeichnis, ohne eigene Listendatei. Word und PDF stehen gleichrangig in der Aktionsleiste. Am Handy werden die Zeilen zu Karten, ohne seitliches Scrollen.

**Durchgehend.** Siegelrot nur für Marke, Hauptknopf, Auswahl und Fokus. Alle Texte mit mindestens 4,5:1 Kontrast in hell und dunkel. Klickflächen mindestens 44 px. Die PDF-Arbeit läuft im Hintergrund (Web Worker), die Seite friert auch bei großen Akten nicht ein.

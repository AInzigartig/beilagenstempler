"""Erzeugt impressum.html, datenschutz.html und lizenzen.html.

Platzhalter in eckigen Klammern sind vor dem Veröffentlichen zu ersetzen
(sie erscheinen auf der Seite gelb markiert). Danach können Sie auch direkt
die HTML-Dateien bearbeiten; dieses Skript ist nur die Ausgangsfassung.

    python3 werkzeuge/textseiten_erzeugen.py
"""
from pathlib import Path
import re

ZIEL = Path(__file__).resolve().parent.parent

KOPF = """<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="{robots}">
<title>{titel} – Beilagenstempler</title>
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="css/app.css">
</head>
<body>
<main class="text">
<h1>{titel}</h1>
"""

FUSS = """
<a class="zurueck" href="./">← Zurück zum Beilagenstempler</a>
</main>
<script src="js/konfig.js"></script>
<script src="js/textseite.js"></script>
</body>
</html>
"""


def platzhalter(html: str) -> str:
    # [Platzhalter] gelb markieren
    return re.sub(r"\[([^\]<>]+)\]", r'<span class="platzhalter">[\1]</span>', html)


IMPRESSUM = """
<p>Informationen nach § 5 E-Commerce-Gesetz und Offenlegung nach § 25 Mediengesetz.</p>

<h2>Betreiber und Medieninhaber</h2>
<p>[Vor- und Nachname bzw. Firma, z.B. AInzigartig GmbH]<br>
[Straße und Hausnummer]<br>
[PLZ Ort], Österreich</p>
<p>E-Mail: [kontakt@beilagenstempler.at]</p>

<p>[Nur bei einer Gesellschaft: Firmenbuchnummer FN … , Firmenbuchgericht …, UID ATU…, Unternehmensgegenstand …, Geschäftsführer …]</p>
<p>[Nur bei Gewerbe: Mitglied der Wirtschaftskammer …, Gewerbe …, Gewerbebehörde …]</p>

<h2>Grundlegende Richtung</h2>
<p>Kostenloses Werkzeug zum Stempeln von Beilagen und Anlagen für Gerichtseingaben und zum Erstellen von Beilagenverzeichnissen. Die Seite enthält keine redaktionellen Inhalte.</p>

<h2>Haftungsausschluss</h2>
<p>Der Beilagenstempler ist ein Hilfsmittel und ersetzt keine Prüfung. Bitte kontrollieren Sie jedes Ergebnis, bevor Sie es bei Gericht oder einer Behörde einbringen: Bezeichnung, Seitenzählung, Lesbarkeit und Vollständigkeit der Seiten. Für Fehler bei der Erkennung, der Bearbeitung oder im erzeugten Verzeichnis sowie für Folgen daraus wird, soweit gesetzlich zulässig, keine Haftung übernommen.</p>
<p>Die Seite ist keine Rechtsberatung. Wie Beilagen und Anlagen zu bezeichnen sind, richtet sich nach den Vorgaben des jeweiligen Gerichts.</p>
<p>Für Inhalte verlinkter fremder Seiten sind ausschließlich deren Betreiber verantwortlich.</p>

<h2>Datenschutz</h2>
<p>Ihre PDFs verlassen Ihr Gerät nicht. Einzelheiten finden Sie in der <a href="datenschutz.html">Datenschutzerklärung</a>.</p>
"""

DATENSCHUTZ = """
<p>Stand: [Monat Jahr]</p>

<h2>Kurz gesagt</h2>
<ul>
<li>Ihre PDFs werden ausschließlich in Ihrem Browser auf Ihrem Gerät bearbeitet. Sie werden nicht hochgeladen, nicht an uns oder an Dritte übermittelt und nicht gespeichert. Wir können sie nicht einsehen.</li>
<li>Die Seite setzt keine Cookies, verwendet keine Analyse- oder Werbedienste und lädt keine Inhalte von fremden Servern (auch keine Schriften).</li>
<li>Beim Aufruf der Seite verarbeitet der Webserver technisch notwendige Zugriffsdaten (siehe unten).</li>
</ul>

<h2>Verantwortlicher</h2>
<p>[Vor- und Nachname bzw. Firma]<br>[Anschrift]<br>E-Mail: [kontakt@beilagenstempler.at]</p>

<h2>Ihre PDFs und Verzeichnisse</h2>
<p>Das Stempeln, das Einbrennen von Kommentaren und das Erstellen der Verzeichnisse (Word oder PDF) geschieht vollständig im Browser mit Programmcode, der von dieser Seite geladen wird. Die Dateien, die Sie auswählen oder hineinziehen, sowie Ihre Eingaben im Verzeichnis (Gericht, Geschäftszahl, Inhalte) werden dabei nicht an einen Server übertragen. Wir erhalten davon keine Kenntnis; insoweit findet keine Verarbeitung durch uns statt.</p>
<p>Wenn Sie „Ordner wählen“ verwenden, schreibt der Browser das Ergebnis und gegebenenfalls eine Listendatei (Beilagenverzeichnis.json bzw. Anlagenverzeichnis.json) in den von Ihnen gewählten Ordner auf Ihrem Gerät. Sonst erhalten Sie das Ergebnis als Download.</p>
<p>Sie können das selbst überprüfen: Laden Sie die Seite, trennen Sie die Internetverbindung und stempeln Sie dann. Der Quellcode ist öffentlich einsehbar (siehe <a href="lizenzen.html">Lizenzen</a>).</p>

<h2>Zugriffsdaten des Webservers</h2>
<p>Beim Aufruf der Seite übermittelt Ihr Browser technisch bedingt Daten an den Webserver: IP-Adresse, Datum und Uhrzeit, aufgerufene Datei, übertragene Datenmenge, Statuscode sowie Browser und Betriebssystem. Diese Daten werden in Protokolldateien des Hosting-Anbieters gespeichert, um die Seite auszuliefern und ihren sicheren Betrieb zu gewährleisten (Abwehr von Angriffen, Fehlersuche).</p>
<p>Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; das berechtigte Interesse liegt im sicheren und funktionsfähigen Betrieb der Seite. Die Protokolldateien werden nach [Anzahl] Tagen gelöscht. [Falls der Hoster die Speicherdauer nicht einstellen lässt: Angabe laut Hoster einsetzen.]</p>
<p>Hosting-Anbieter: [Name, Anschrift des Hosters], mit dem ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO besteht. Die Server stehen in [Land der EU].</p>

<h2>Einstellungen auf Ihrem Gerät</h2>
<p>Nur wenn Sie „Einstellungen auf diesem Gerät merken“ ankreuzen, speichert Ihr Browser Ihre Stempel-Einstellungen sowie Gericht, Ort und Untertitel des Verzeichnisses im lokalen Speicher (localStorage) Ihres Browsers. Diese Daten bleiben auf Ihrem Gerät und werden nicht an uns übertragen. Geschäftszahlen, Zeichen und Inhalte werden dort nicht gespeichert.</p>
<p>Die Speicherung erfolgt auf Ihren ausdrücklichen Wunsch und ist für diese Funktion unbedingt erforderlich (§ 165 Abs. 3 TKG 2021 bzw. § 25 Abs. 2 Nr. 2 TDDDG). Entfernen Sie den Haken, werden die gespeicherten Einstellungen sofort gelöscht. Sie können sie auch über die Einstellungen Ihres Browsers löschen.</p>

<h2>Kontakt per E-Mail</h2>
<p>Wenn Sie uns schreiben, verarbeiten wir Ihre Angaben, um Ihre Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. f DSGVO). Bitte senden Sie uns keine Beilagen oder vertraulichen Unterlagen. Die Nachrichten werden gelöscht, sobald sie erledigt sind, sofern keine gesetzliche Aufbewahrungspflicht besteht.</p>

<h2>Ihre Rechte</h2>
<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch. Wenden Sie sich dazu an die oben genannte E-Mail-Adresse.</p>
<p>Sie können sich außerdem bei einer Aufsichtsbehörde beschweren, in Österreich bei der Datenschutzbehörde, Barichgasse 40–42, 1030 Wien, <a href="https://www.dsb.gv.at" rel="noopener">www.dsb.gv.at</a>.</p>
"""

LIZENZEN = """
<p>Der Beilagenstempler ist freie Software. Er steht unter der GNU Affero General Public License, Version 3 oder später (AGPL-3.0-or-later). Sie dürfen den Quellcode einsehen, verändern und weitergeben; wer eine veränderte Fassung öffentlich betreibt, muss deren Quellcode ebenfalls anbieten.</p>
<p>Quellcode: <a id="quellcode" href="#" rel="noopener">siehe js/konfig.js</a></p>

<h2>Verwendete Bausteine</h2>
<p>Alle Bausteine werden von diesem Server ausgeliefert, nicht von fremden Anbietern.</p>
<ul>
<li><strong>MuPDF</strong> (PDF-Bearbeitung, als WebAssembly)<br>Copyright Artifex Software, Inc.<br>Lizenz: GNU Affero General Public License 3.0 (<a href="vendor/mupdf/LICENSE.txt">Lizenztext</a>)</li>
<li><strong>JSZip 3.10.1</strong> (ZIP-Dateien und Word-Verzeichnisse)<br>Copyright Stuart Knightley, David Duponchel, Franz Buchinger, António Afonso<br>Lizenz: MIT oder GPLv3 nach Wahl, hier MIT (<a href="vendor/jszip/LICENSE.md">Lizenztext</a>)</li>
<li><strong>Liberation Fonts 2.1.5</strong> (Stempelschriften Sans, Serif und Mono)<br>Digitized data copyright 2010 Google Corporation, Copyright 2012 Red Hat, Inc. „Liberation“ ist eine Marke von Red Hat, Inc.<br>Lizenz: SIL Open Font License 1.1 (<a href="fonts/OFL.txt">Lizenztext</a>)</li>
</ul>
<p>Die Liberation-Schriften sind maßgleich zu Arial, Times New Roman und Courier New, aber keine Originale dieser Schriften. Arial, Times New Roman und Courier New sind Marken ihrer jeweiligen Inhaber.</p>

<h2>Lizenztext</h2>
<p><a href="LICENSE">GNU Affero General Public License, Version 3</a></p>
"""

for datei, titel, inhalt, robots in [
    ("impressum.html", "Impressum", IMPRESSUM, "noindex"),
    ("datenschutz.html", "Datenschutzerklärung", DATENSCHUTZ, "noindex"),
    ("lizenzen.html", "Lizenzen", LIZENZEN, "index"),
]:
    html = KOPF.format(titel=titel, robots=robots) + platzhalter(inhalt).strip() + "\n" + FUSS
    (ZIEL / datei).write_text(html, encoding="utf-8")
    print("geschrieben:", datei)

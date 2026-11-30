// Beilagenstempler – Beilagen-/Anlagenverzeichnis: Inhalt aus Dateinamen, Fortschreiben, Word-Export
//
// SPDX-License-Identifier: AGPL-3.0-or-later

const VERZEICHNIS_DATEI = "Beilagenverzeichnis.json";
const GEGNER_DATEI = "Beilagenverzeichnis_Gegner.json";

function zweistellig(n) { return String(n).padStart(2, "0"); }

function heuteText() {
  const d = new Date();
  return `${zweistellig(d.getDate())}.${zweistellig(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function heuteIso() {
  const d = new Date();
  return `${d.getFullYear()}-${zweistellig(d.getMonth() + 1)}-${zweistellig(d.getDate())}`;
}

function datumOk(t, m, j) {
  t = +t; m = +m; j = +j;
  return j >= 1900 && j <= 2099 && m >= 1 && m <= 12 && t >= 1 && t <= 31;
}

// Vorschlag für die Spalte "Inhalt" aus dem Dateinamen
function inhaltAusDateiname(name, recht) {
  let s = name.replace(/\.pdf$/i, "");
  const t = trefferNummer(s + " ", recht);
  if (t) s = s.slice(t.laenge);
  s = s.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  s = s.replace(/^[a-z] (?=\S)/, "");                         // "b E-Mail ..." -> "E-Mail ..."

  // Datum am Anfang (2021-03-03 oder 20210303) ans Ende stellen: "... vom 03.03.2021"
  let datum = null;
  const anfang = /^(\d{4})-?(\d{2})-?(\d{2})(?!\d)\s*/.exec(s);
  if (anfang && datumOk(anfang[3], anfang[2], anfang[1])) {
    datum = `${anfang[3]}.${anfang[2]}.${anfang[1]}`;
    s = s.slice(anfang[0].length).trim();
  }
  s = s.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, (a, j, mo, tg) => datumOk(tg, mo, j) ? `${tg}.${mo}.${j}` : a);
  s = s.replace(/\b(\d{2})(\d{2})(\d{4})\b/g, (a, tg, mo, j) => datumOk(tg, mo, j) ? `${tg}.${mo}.${j}` : a);
  s = s.replace(/\b(20\d{2})(\d{2})(\d{2})\b/g, (a, j, mo, tg) => datumOk(tg, mo, j) ? `${tg}.${mo}.${j}` : a);

  s = s.replace(/^[!\-–,.;:]+\s*/, "").trim();
  if (datum) s = s ? `${s} vom ${datum}` : datum;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ---------- Gerichtstaugliche Dateinamen ----------
// Nur Buchstaben A–Z, Ziffern, Unterstrich und Minus; Umlaute ersetzt; Punkt nur vor .pdf; höchstens 60 Zeichen.
const NAME_MAX = 60;
const UMLAUTE = { "ä": "ae", "ö": "oe", "ü": "ue", "Ä": "Ae", "Ö": "Oe", "Ü": "Ue", "ß": "ss", "ẞ": "SS" };

function namensTeil(s) {
  return String(s || "")
    .replace(/[äöüÄÖÜßẞ]/g, c => UMLAUTE[c])
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")       // é -> e usw.
    .replace(/&/g, " und ")
    .replace(/(\d)\.(?=\d)/g, "$1-")                           // Datum 03.03.2021 -> 03-03-2021
    .replace(/[\s.]+/g, "_")
    .replace(/[^A-Za-z0-9_-]+/g, "")
    .replace(/[_-]{2,}/g, m => (m.includes("-") ? "-" : "_"))
    .replace(/^[_-]+|[_-]+$/g, "");
}

// AT: Beilage_A_Kaufvertrag.pdf   DE: 01_Anlage_K1_Kaufvertrag.pdf (laufNr in Sortierreihenfolge, 00 wäre der Schriftsatz)
function dateinameVereinheitlicht(name, nr, recht, laufNr, stellen = 2) {
  const nrTeil = namensTeil(String(nr).replace(/\s+/g, ""));
  const kopf = recht === "de" ? `${String(laufNr).padStart(stellen, "0")}_Anlage_${nrTeil}` : `Beilage_${nrTeil}`;
  const platz = NAME_MAX - ".pdf".length - kopf.length - 1;
  let teil = namensTeil(inhaltAusDateiname(name, recht));
  if (teil.length > platz) {
    teil = teil.slice(0, Math.max(0, platz));
    const schnitt = teil.search(/[_-][^_-]*$/);                   // lieber an einer Wortgrenze kürzen
    if (schnitt > platz * 0.6) teil = teil.slice(0, schnitt);
    teil = teil.replace(/[_-]+$/, "");
  }
  return (teil ? `${kopf}_${teil}` : kopf.slice(0, NAME_MAX - 4)) + ".pdf";
}

// Gleiche Namen (z.B. doppelte Bezeichnung) eindeutig machen: _2, _3 …
function namenEindeutig(namen) {
  const vergeben = new Set();
  return namen.map(n => {
    let kandidat = n, i = 2;
    while (vergeben.has(kandidat.toLowerCase())) {
      const zusatz = `_${i++}`;
      kandidat = n.slice(0, -4).slice(0, NAME_MAX - 4 - zusatz.length).replace(/[_-]+$/, "") + zusatz + ".pdf";
    }
    vergeben.add(kandidat.toLowerCase());
    return kandidat;
  });
}

// Gespeicherte Liste und Dateien im Ordner zusammenführen.
//   gespeichert: Map nr -> { nr, inhalt, vorgelegtMit, datei }  (null-Felder = nicht geändert)
//   dateien:     [{ name, nr }]
function verzeichnisListe(gespeichert, dateien, vorgelegtNeu, recht) {
  const proNr = new Map();
  for (const d of dateien) if (d.nr && !proNr.has(d.nr)) proNr.set(d.nr, d);
  const liste = new Map();
  for (const [nr, e] of gespeichert) {
    const d = proNr.get(nr);
    liste.set(nr, {
      nr,
      inhalt: e.inhalt ?? (d ? inhaltAusDateiname(d.name, recht) : ""),
      vorgelegtMit: e.vorgelegtMit ?? vorgelegtNeu,
      datei: e.datei || (d ? d.name : ""),
      imOrdner: !!d,
    });
  }
  for (const [nr, d] of proNr) {
    if (!liste.has(nr)) {
      liste.set(nr, { nr, inhalt: inhaltAusDateiname(d.name, recht), vorgelegtMit: vorgelegtNeu, datei: d.name, imOrdner: true });
    }
  }
  return [...liste.values()].sort((a, b) => vergleiche(a.nr, b.nr));
}

function xmlEsc(s) {
  return String(s ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function mehrzeilig(text) {
  return String(text ?? "").split(/\r?\n/).map(z => xmlEsc(z.trim())).join('</w:t><w:br/><w:t xml:space="preserve">');
}

// werte: { ORT_DATUM, GERICHT, GZ, ZEICHEN, INTERN, TITEL, UNTERTITEL } (Klartext, Zeilenumbrüche erlaubt)
// eintraege: [{ nr, inhalt, vorgelegtMit }], nrVorsatz: "./" (AT) oder "" (DE)
async function erstelleVerzeichnisDocx(JSZipKlasse, vorlageBytes, werte, eintraege, nrVorsatz) {
  const zip = await JSZipKlasse.loadAsync(vorlageBytes);
  let doc = await zip.file("word/document.xml").async("string");

  const i = doc.indexOf("{{NR}}");
  const a = doc.lastIndexOf("<w:tr>", i);
  const b = doc.indexOf("</w:tr>", i) + "</w:tr>".length;
  const muster = doc.slice(a, b);
  const zeilen = eintraege.map(e => muster
    .replace("{{NR}}", xmlEsc(`${nrVorsatz}${e.nr}`))
    .replace("{{INHALT}}", mehrzeilig(e.inhalt))
    .replace("{{VORGELEGT}}", mehrzeilig(e.vorgelegtMit))).join("");
  doc = doc.slice(0, a) + zeilen + doc.slice(b);

  for (const [k, v] of Object.entries(werte)) doc = doc.split(`{{${k}}}`).join(mehrzeilig(v));
  doc = doc.replace(/\{\{[A-Z_]+\}\}/g, "");
  zip.file("word/document.xml", doc);
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

if (typeof module !== "undefined") {
  module.exports = { VERZEICHNIS_DATEI, GEGNER_DATEI, heuteText, heuteIso, inhaltAusDateiname, namensTeil, dateinameVereinheitlicht,
                     namenEindeutig, verzeichnisListe, erstelleVerzeichnisDocx };
}

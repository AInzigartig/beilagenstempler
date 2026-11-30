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
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")       // é -> e usw.
    .replace(/&/g, " und ")
    .replace(/[\s.]+/g, "_")
    .replace(/[^A-Za-z0-9_-]+/g, "")
    .replace(/[_-]{2,}/g, m => (m.includes("-") ? "-" : "_"))
    .replace(/^[_-]+|[_-]+$/g, "");
}

// AT: Beilage_A_Kaufvertrag_2021-03-03.pdf   DE: 01_Anlage_K1_Kaufvertrag_2021-03-03.pdf
// (laufNr in Sortierreihenfolge, 00 wäre der Schriftsatz). Das erste Datum aus dem Inhalt steht ohne „vom“
// als JJJJ-MM-TT am Ende; weitere Daten bleiben an ihrer Stelle, ebenfalls als JJJJ-MM-TT.
function dateinameVereinheitlicht(name, nr, recht, laufNr, stellen = 2) {
  const nrTeil = namensTeil(String(nr).replace(/\s+/g, ""));
  const kopf = recht === "de" ? `${String(laufNr).padStart(stellen, "0")}_Anlage_${nrTeil}` : `Beilage_${nrTeil}`;
  let datum = "";
  const inhalt = inhaltAusDateiname(name, recht)
    .replace(/(?:\bvom\s+)?\b(\d{2})\.(\d{2})\.(\d{4})\b/g, (m, t, mo, j) => {
      if (datum) return ` ${j}-${mo}-${t} `;
      datum = `${j}-${mo}-${t}`;
      return " ";
    });
  const ende = datum ? `_${datum}` : "";
  const platz = NAME_MAX - ".pdf".length - kopf.length - ende.length - 1;
  let teil = namensTeil(inhalt);
  if (teil.length > platz) {
    teil = teil.slice(0, Math.max(0, platz));
    const schnitt = teil.search(/[_-][^_-]*$/);                   // lieber an einer Wortgrenze kürzen
    if (schnitt > platz * 0.6) teil = teil.slice(0, schnitt);
    teil = teil.replace(/[_-]+$/, "");
  }
  return (teil ? `${kopf}_${teil}${ende}` : `${kopf}${ende}`).slice(0, NAME_MAX - 4) + ".pdf";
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

// ---------- Verzeichnis als PDF (gleiches Layout wie die Word-Vorlagen, siehe werkzeuge/vorlagen_erzeugen.py) ----------
const CM = 72 / 2.54;
const BLATT = { b: 21 * CM, h: 29.7 * CM, links: 2.5 * CM, rechts: 2 * CM, oben: 2 * CM, unten: 2 * CM, fuss: 1.25 * CM };
const ZEILENHOEHE = 1.15;          // „einfacher“ Zeilenabstand bei Arial bzw. Liberation Sans
const OBERLAENGE = 0.905;          // Grundlinie unter der Zeilenoberkante (Anteil der Schriftgröße)
const UNTERLAENGE = 0.212;
const SPALTEN = [2.3 * CM, 9.4 * CM, 4.8 * CM];
const ZELLRAND = 0.19 * CM;        // Innenabstand links/rechts in Tabellenzellen (Word-Standard)
const ZELLABSTAND = 2;             // Abstand vor und nach dem Absatz in Tabellenzellen (pt)
const SCHWARZ = [0, 0, 0], ROT = [0xC0 / 255, 0, 0];

function breitePt(font, text, groesse) {
  let w = 0;
  for (const ch of text) w += font.advanceGlyph(font.encodeCharacter(ch.codePointAt(0)));
  return w * groesse;
}

// Text in Zeilen umbrechen (an Leerzeichen; zu lange Wörter zeichenweise); Zeilenumbrüche bleiben
function umbrechen(font, text, groesse, breite) {
  const zeilen = [];
  for (const absatz of String(text ?? "").split(/\r?\n/)) {
    let z = "";
    for (const wort of absatz.split(/ +/)) {
      const probe = z ? `${z} ${wort}` : wort;
      if (breitePt(font, probe, groesse) <= breite) { z = probe; continue; }
      if (z) { zeilen.push(z); z = ""; }
      for (const ch of wort) {
        if (z && breitePt(font, z + ch, groesse) > breite) { zeilen.push(z); z = ch; } else z += ch;
      }
    }
    zeilen.push(z);
  }
  return zeilen;
}

// schriften: { normal: Uint8Array, fett: Uint8Array } (Liberation Sans)
// art: "eigen" oder "gegner"; werte und eintraege wie bei erstelleVerzeichnisDocx
function erstelleVerzeichnisPdf(mupdf, schriften, art, werte, eintraege, nrVorsatz) {
  const F = { n: new mupdf.Font("LiberationSans", schriften.normal), f: new mupdf.Font("LiberationSans-Bold", schriften.fett) };
  const seiten = [];
  let ops, y;
  const unten = BLATT.h - BLATT.unten;
  const breite = BLATT.b - BLATT.links - BLATT.rechts;
  const neueSeite = () => { ops = []; seiten.push(ops); y = BLATT.oben; };
  const text = (x, grund, s, schrift, groesse, farbe = SCHWARZ) => { if (s) ops.push({ t: "text", x, y: grund, s, schrift, groesse, farbe }); };
  const rechteck = (x, y0, w, h, fuellung, rand, linie) => ops.push({ t: "rect", x, y: y0, w, h, fuellung, rand, linie });

  // Absatz wie in Word: leere Absätze nehmen eine Zeile ein
  function absatz(inhalt, { fett = false, groesse = 11, ausrichtung = "links", danach = 0, farbe = SCHWARZ } = {}) {
    const font = fett ? F.f : F.n;
    const lh = groesse * ZEILENHOEHE;
    for (const z of umbrechen(font, inhalt, groesse, breite)) {
      if (y + lh > unten) neueSeite();
      const w = breitePt(font, z, groesse);
      const x = ausrichtung === "rechts" ? BLATT.links + breite - w : ausrichtung === "mitte" ? BLATT.links + (breite - w) / 2 : BLATT.links;
      text(x, y + OBERLAENGE * groesse, z, fett ? "f" : "n", groesse, farbe);
      y += lh;
    }
    y += danach;
  }

  // Tabellenzeile: Zellen umbrechen, Höhe = größte Zelle
  const lh11 = 11 * ZEILENHOEHE;
  function zellen(werteZeile, fettSpalten) {
    return werteZeile.map((w, i) => umbrechen(fettSpalten[i] ? F.f : F.n, w, 11, SPALTEN[i] - 2 * ZELLRAND));
  }
  function zeileZeichnen(zeilen, fettSpalten, kopf, von = 0, bis = Infinity) {
    const n = Math.max(1, ...zeilen.map(z => Math.min(z.length, bis) - von));
    const h = 2 * ZELLABSTAND + n * lh11;
    let x = BLATT.links;
    zeilen.forEach((z, i) => {
      rechteck(x, y, SPALTEN[i], h, kopf ? [0xE7 / 255, 0xE9 / 255, 0xED / 255] : null, SCHWARZ, 0.5);
      z.slice(von, bis).forEach((s, k) => text(x + ZELLRAND, y + ZELLABSTAND + k * lh11 + OBERLAENGE * 11, s, fettSpalten[i] ? "f" : "n", 11));
      x += SPALTEN[i];
    });
    y += h;
  }
  const kopfWerte = ["Nr.", "Inhalt", "Vorgelegt mit"];
  const kopfZeilen = zellen(kopfWerte, [true, true, true]);
  const kopfHoehe = 2 * ZELLABSTAND + Math.max(...kopfZeilen.map(z => z.length)) * lh11;
  const kopfzeile = () => zeileZeichnen(kopfZeilen, [true, true, true], true);

  neueSeite();
  if (art === "gegner") {
    // roter Kasten „INTERN – VERZEICHNIS GEGNER“
    const g = 13, kb = 8.5 * CM, kh = 3 + g * ZEILENHOEHE + 3;
    rechteck(BLATT.links, y, kb, kh, [0xFB / 255, 0xEA / 255, 0xEA / 255], ROT, 1.5);
    text(BLATT.links + ZELLRAND, y + 3 + OBERLAENGE * g, "INTERN – VERZEICHNIS GEGNER", "f", g, ROT);
    y += kh;
    absatz("", { danach: 12 });
    absatz(werte.GZ, { fett: true, groesse: 14, danach: 2 });
    absatz(werte.INTERN, { danach: 18 });
  } else {
    absatz(werte.ORT_DATUM, { ausrichtung: "rechts", danach: 12 });
    absatz(werte.GERICHT, { danach: 18 });
    absatz(werte.GZ, { fett: true });
    absatz(werte.ZEICHEN, { danach: 24 });
    absatz(werte.TITEL, { fett: true, groesse: 16, ausrichtung: "mitte", danach: 2 });
    absatz(werte.UNTERTITEL, { ausrichtung: "mitte", danach: 18 });
  }

  if (y + kopfHoehe + 2 * ZELLABSTAND + lh11 > unten) neueSeite();
  kopfzeile();
  const fettSpalten = [true, false, false];
  for (const e of eintraege) {
    const z = zellen([`${nrVorsatz}${e.nr}`, e.inhalt, e.vorgelegtMit], fettSpalten);
    const n = Math.max(...z.map(s => s.length));
    const h = 2 * ZELLABSTAND + n * lh11;
    // Zeilen nicht teilen; nur wenn eine Zeile höher als eine ganze Seite ist, wird sie aufgeteilt
    if (y + h > unten) { neueSeite(); kopfzeile(); }
    if (y + h <= unten) { zeileZeichnen(z, fettSpalten, false); continue; }
    const proSeite = Math.max(1, Math.floor((unten - y - 2 * ZELLABSTAND) / lh11));
    for (let von = 0; von < n; von += proSeite) {
      if (von) { neueSeite(); kopfzeile(); }
      zeileZeichnen(z, fettSpalten, false, von, von + proSeite);
    }
  }

  // Fußzeile „Seite x von y“ rechts, 8 pt
  seiten.forEach((o, i) => {
    ops = o;
    const s = `Seite ${i + 1} von ${seiten.length}`;
    text(BLATT.b - BLATT.rechts - breitePt(F.n, s, 8), BLATT.h - BLATT.fuss - UNTERLAENGE * 8, s, "n", 8);
  });

  // Zeichnen
  const puffer = new mupdf.Buffer();
  const writer = new mupdf.DocumentWriter(puffer, "pdf", "");
  const rgb = mupdf.ColorSpace.DeviceRGB, id = mupdf.Matrix.identity;
  for (const o of seiten) {
    const dev = writer.beginPage([0, 0, BLATT.b, BLATT.h]);
    for (const op of o) {
      if (op.t === "rect") {
        const p = new mupdf.Path();
        p.rect(op.x, op.y, op.x + op.w, op.y + op.h);
        if (op.fuellung) dev.fillPath(p, false, id, rgb, op.fuellung, 1);
        if (op.rand) dev.strokePath(p, new mupdf.StrokeState({ lineWidth: op.linie, lineCap: "Butt", lineJoin: "Miter" }), id, rgb, op.rand, 1);
      } else {
        const t = new mupdf.Text();
        t.showString(F[op.schrift], [op.groesse, 0, 0, -op.groesse, op.x, op.y], op.s);
        dev.fillText(t, id, rgb, op.farbe, 1);
      }
    }
    writer.endPage();
  }
  writer.close();

  // Schriften auf die verwendeten Zeichen reduzieren und kompakt speichern
  const doc = new mupdf.PDFDocument(puffer.asUint8Array().slice());
  try {
    try { doc.subsetFonts(); } catch (_) { /* dann mit voller Schrift */ }
    try { doc.setMetaData("info:Title", art === "gegner" ? "Verzeichnis Gegenseite (intern)" : String(werte.TITEL || "")); } catch (_) {}
    return doc.saveToBuffer("garbage=4,compress").asUint8Array().slice();
  } finally {
    try { doc.destroy(); } catch (_) {}
  }
}

if (typeof module !== "undefined") {
  module.exports = { VERZEICHNIS_DATEI, GEGNER_DATEI, heuteText, heuteIso, inhaltAusDateiname, namensTeil, dateinameVereinheitlicht,
                     namenEindeutig, verzeichnisListe, erstelleVerzeichnisDocx, erstelleVerzeichnisPdf };
}

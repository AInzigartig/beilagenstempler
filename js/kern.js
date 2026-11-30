// Beilagenstempler – Verarbeitungskern
// Erkennt die Bezeichnung im Dateinamen, brennt Kommentare ein und setzt den Stempel.
// Läuft vollständig im Browser (oder in Node.js für Tests). Keine Netzwerkzugriffe.
//
// SPDX-License-Identifier: AGPL-3.0-or-later

// ---------- Rechtsräume ----------
// AT: "Beilage ./A", "./1", "./BU"   DE: "Anlage K 1", "Anlage B 12"
const RECHTSRAUM = {
  at: {
    name: "Österreich",
    // optional ".", optional "Beilage"/"Anhang"/"Urkunde", dann Zahl, Bereich (001-006) oder 1–2 Großbuchstaben
    regex: /^\.?(?:(?:[Bb]eilage|[Aa]nhang|[Uu]rkunde)[\s_\-]*)?(\d{1,3}(?:-\d{1,3})?|[A-Z]{1,2})(?=[\s_.\-])/,
    nrAus: m => m[1],
    nrVorsatzVerzeichnis: "./",
  },
  de: {
    name: "Deutschland",
    // optional "Anlage", dann K 1 / K1 / B 12 / BK 3, sonst Zahl oder 1–2 Großbuchstaben
    regex: /^(?:[Aa]nlage[\s_\-]*)?(?:([A-Z]{1,3})[\s_]?(\d{1,3})(?!\d)|(\d{1,3})|([A-Z]{1,2}))(?=[\s_.\-])/,
    nrAus: m => (m[1] ? `${m[1]} ${m[2]}` : (m[3] || m[4])),
    nrVorsatzVerzeichnis: "",
  },
};

function trefferNummer(name, recht) {
  const r = RECHTSRAUM[recht] || RECHTSRAUM.at;
  const m = r.regex.exec(name);
  return m ? { nr: r.nrAus(m), laenge: m[0].length } : null;
}

function erkenneNummer(name, recht) {
  const t = trefferNummer(name, recht);
  return t ? t.nr : null;
}

// Reihenfolge: reine Zahlen, dann Buchstabe+Zahl (K 1, K 2 … B 1), dann Buchstaben (A … Z, AA …)
function sortSchluessel(nr) {
  if (!nr) return [9, "", 0, ""];
  let m = /^(\d+)(?:-\d+)?$/.exec(nr);
  if (m) return [0, "", parseInt(m[1], 10), nr];
  m = /^([A-Z]{1,3})\s?(\d+)$/.exec(nr);
  if (m) return [1, m[1], parseInt(m[2], 10), nr];
  return [2, String(nr.length).padStart(2, "0") + nr, 0, nr];
}

function vergleiche(a, b) {
  const x = sortSchluessel(a), y = sortSchluessel(b);
  for (let i = 0; i < 4; i++) {
    if (x[i] < y[i]) return -1;
    if (x[i] > y[i]) return 1;
  }
  return 0;
}

// ---------- Schriften (Liberation 2.1, SIL OFL; maßgleich zu Arial, Times New Roman, Courier New) ----------
const SCHRIFTEN = {
  sans:  { name: "Sans (wie Arial)",    normal: "LiberationSans-Regular.ttf",  fett: "LiberationSans-Bold.ttf",  versal: 0.688 },
  serif: { name: "Serif (wie Times)",   normal: "LiberationSerif-Regular.ttf", fett: "LiberationSerif-Bold.ttf", versal: 0.655 },
  mono:  { name: "Mono (wie Courier)",  normal: "LiberationMono-Regular.ttf",  fett: "LiberationMono-Bold.ttf",  versal: 0.659 },
};

// ---------- Stempeltext ----------
// e.seiten: "nummeriert" (./A, 1 und ./A, 2 …), "alle" (jede Seite gleich), "erste" (nur Seite 1), "keine" (nur einbrennen)
function stempelText(e, nr, seite, nSeiten) {
  const basis = `${e.vorsatz}${nr}`;
  if (e.seiten !== "nummeriert") return basis;
  return (nSeiten === 1 && e.einseitigOhneNummer) ? basis : `${basis}, ${seite}`;
}

function stempelTexteFuerDokument(e, nr, nSeiten) {
  const texte = [];
  if (e.seiten === "keine") return texte;
  const bis = e.seiten === "erste" ? Math.min(1, nSeiten) : nSeiten;
  for (let i = 0; i < bis; i++) texte.push(stempelText(e, nr, i + 1, nSeiten));
  return texte;
}

const MM = 72 / 25.4;
const A4_KURZ = 595;

function pdfString(text) {
  // WinAnsi/Latin-1 als Hex-String; Zeichen außerhalb werden zu "?"
  let hex = "";
  for (const ch of text) {
    let c = ch.codePointAt(0);
    if (c > 255) c = 63;
    hex += c.toString(16).padStart(2, "0");
  }
  return `<${hex}>`;
}

function textBreite(font, text, fs) {
  let w = 0;
  for (const ch of text) w += font.advanceGlyph(font.encodeCharacter(ch.codePointAt(0)));
  return w * fs;
}

function zahl(x) {
  return (Math.round(x * 10000) / 10000).toString();
}

function farbeRgb(hex) {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex || "");
  if (!m) return "0 0 0";
  return [m[1], m[2], m[3]].map(h => zahl(parseInt(h, 16) / 255)).join(" ");
}

// Schrift als Teilmenge (nur die benötigten Zeichen) einbetten, ohne die Schriften des Originals anzufassen:
// Die Schrift wird in einem Hilfsdokument erzeugt, dort reduziert und dann ins Zieldokument übernommen.
function eingebetteteSchrift(mupdf, doc, font, texte) {
  const hilf = new mupdf.PDFDocument();
  try {
    const ref = hilf.addSimpleFont(font, "Latin");
    const res = hilf.newDictionary();
    const fd = hilf.newDictionary();
    fd.put("F", ref);
    res.put("Font", fd);
    const inhalt = "BT /F 10 Tf " + [...new Set(texte)].map((t, i) => `1 0 0 1 10 ${10 + i * 12} Tm ${pdfString(t)} Tj`).join(" ") + " ET";
    hilf.insertPage(-1, hilf.addPage([0, 0, 595, 842], 0, res, inhalt));
    try { hilf.subsetFonts(); } catch (_) { /* ohne Reduktion weiter: volle Schrift */ }
    const quelle = hilf.findPage(0).get("Resources").get("Font").get("F");
    return doc.graftObject(quelle);
  } finally {
    try { hilf.destroy(); } catch (_) {}
  }
}

// Lage des Stempels im Seitenraum (oben links, y nach unten), wie ihn stempleSeite zeichnet.
//   rect: Fläche, die der Stempel bedeckt (Kasten bzw. Text mit Unterlänge)
function stempelGeometrie(page, font, text, e, versal) {
  const [bx0, by0, bx1, by1] = page.getBounds();
  const w = bx1 - bx0, h = by1 - by0;
  const s = Math.max(1, Math.min(w, h) / A4_KURZ);   // übergroße Seiten (Fotos, A3) proportional
  const fs = e.schriftgroesse * s;
  const breite = textBreite(font, text, fs);
  const rand = e.randSeiteMm * MM * s;
  const oben = by0 + e.randObenMm * MM * s;
  if (!e.rahmen && !e.weissesFeld) {
    // ohne Kasten: Abstände gelten für den Text selbst (Oberkante Großbuchstaben, Textende)
    const x = e.position === "rechts" ? bx1 - rand - breite : bx0 + rand;
    const grund = oben + versal * fs;
    return { s, fs, kasten: false, textX: x, grund, rect: [x, oben, x + breite, grund + 0.22 * fs] };
  }
  const padX = 0.22 * fs;
  const kb = breite + 2 * padX;
  const kh = 1.72 * fs;
  const x0 = e.position === "rechts" ? bx1 - rand - kb : bx0 + rand;
  return { s, fs, kasten: true, textX: x0 + padX, grund: oben + 1.06 * fs, rect: [x0, oben, x0 + kb, oben + kh] };
}

function stempleSeite(mupdf, doc, page, fontRef, font, text, e, versal) {
  const g = stempelGeometrie(page, font, text, e, versal);
  const rgb = farbeRgb(e.farbe);
  const inv = mupdf.Matrix.invert(page.getTransform());   // Seitenraum (oben links, y nach unten) -> PDF-Raum
  let ops = "Q\nq\n" + inv.map(zahl).join(" ") + " cm\n";
  if (g.kasten) {
    const [x0, y0, x1, y1] = g.rect;
    ops += `${zahl(x0)} ${zahl(y0)} ${zahl(x1 - x0)} ${zahl(y1 - y0)} re\n`;
    if (e.weissesFeld) ops += "1 1 1 rg\n";
    if (e.rahmen) ops += `${rgb} RG ${zahl(1.0 * g.s)} w\n`;
    ops += e.weissesFeld && e.rahmen ? "B\n" : e.weissesFeld ? "f\n" : "S\n";
  }
  ops += `BT /FStmp ${zahl(g.fs)} Tf ${rgb} rg 1 0 0 -1 ${zahl(g.textX)} ${zahl(g.grund)} Tm ${pdfString(text)} Tj ET\nQ\n`;
  seiteErgaenzen(doc, page, fontRef, ops);
}

// ---------- Überdeckung: liegt im Stempelbereich schon Inhalt? ----------
function schneiden(a, b) {
  return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
}

// Anteil dunkler Bildpunkte in einem Bereich der Seite (für Bilder und Grafiken, z.B. Scans mit weißem Rand)
function dunkelAnteil(mupdf, page, r) {
  const k = 2;   // 2 Pixel je Punkt genügen
  const bbox = [Math.floor(r[0] * k), Math.floor(r[1] * k), Math.ceil(r[2] * k), Math.ceil(r[3] * k)];
  if (bbox[2] <= bbox[0] || bbox[3] <= bbox[1]) return 0;
  const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceGray, bbox, false);
  try {
    pix.clear(255);
    const dev = new mupdf.DrawDevice(mupdf.Matrix.scale(k, k), pix);
    try { page.run(dev, mupdf.Matrix.identity); dev.close(); } finally { try { dev.destroy(); } catch (_) {} }
    const px = pix.getPixels();
    let dunkel = 0;
    for (let i = 0; i < px.length; i++) if (px[i] < 170) dunkel++;
    return dunkel / px.length;
  } finally {
    try { pix.destroy(); } catch (_) {}
  }
}

// Prüft die Seite auf Text, Bilder oder Grafiken im Stempelbereich (mit 1 mm Luft).
function seiteUeberdeckt(mupdf, page, font, text, e, versal) {
  const g = stempelGeometrie(page, font, text, e, versal);
  const luft = 1 * MM * g.s;
  const r = [g.rect[0] - luft, g.rect[1] - luft, g.rect[2] + luft, g.rect[3] + luft];
  let text_ = false, grafik = false;
  const st = page.toStructuredText("preserve-images,vectors");
  try {
    st.walk({
      beginLine(bbox) { if (!text_ && schneiden(bbox, r)) text_ = true; },
      onImageBlock(bbox) { if (schneiden(bbox, r)) grafik = true; },
      onVector(bbox) { if (schneiden(bbox, r)) grafik = true; },
    });
  } finally {
    try { st.destroy(); } catch (_) {}
  }
  if (text_) return true;
  // Bilder und Grafiken nur zählen, wenn dort wirklich etwas zu sehen ist (nicht nur weißer Rand)
  return grafik && dunkelAnteil(mupdf, page, r) > 0.004;
}

// Erste gestempelte Seite (1-basiert), auf der der Stempel Inhalt überdecken würde, sonst 0.
// Geprüft werden die ersten maxSeiten gestempelten Seiten.
function pruefeUeberdeckung(mupdf, bytes, nr, e, schriftBytes, versatzMm = 0, maxSeiten = 3) {
  const doc = new mupdf.PDFDocument(bytes);
  try {
    if (doc.needsPassword()) return 0;
    const e2 = mitVersatz(e, versatzMm);
    const texte = stempelTexteFuerDokument(e2, nr, doc.countPages()).slice(0, maxSeiten);
    if (!texte.length) return 0;
    const schrift = SCHRIFTEN[e2.schrift] || SCHRIFTEN.sans;
    const font = new mupdf.Font((e2.fett ? schrift.fett : schrift.normal).replace(/\.ttf$/, ""), schriftBytes);
    for (let i = 0; i < texte.length; i++) {
      if (seiteUeberdeckt(mupdf, doc.loadPage(i), font, texte[i], e2, schrift.versal)) return i + 1;
    }
    return 0;
  } finally {
    try { doc.destroy(); } catch (_) {}
  }
}

// ---------- Schon gestempelt? ----------
// „Beilage ./A“, „./A“ bzw. „./12“, „Anlage K 1“ bzw. „Anlage 3“ im oberen Bereich der ersten Seite
// oder in einem Kommentar der ersten Seite (FreeText usw. im selben oberen Bereich, Stamp-Annotation überall)
const STEMPEL_MUSTER = [
  /Beilage\s*\.\/\s?[A-Z0-9]/,
  /(?:^|[\s(])\.\/\s?(?:[A-Z]{1,3}|\d{1,4}(?:-\d{1,4})?)(?=$|[\s,.;:)])/,
  /(?:^|[^A-Za-zÄÖÜäöüß])[Aa]nlage\s+(?:[A-Z]{1,3}\s?\d{1,4}|\d{1,4}|[A-Z]{1,2})(?=$|[\s,.;:)])/,
];

// Gibt die gefundene Zeile zurück (gekürzt) oder null. anteil: wie viel der Seitenhöhe von oben geprüft wird
function vorhandenerStempel(doc, anteil = 0.2) {
  if (!doc.countPages()) return null;
  const page = doc.loadPage(0);
  const [, y0, , y1] = page.getBounds();
  const grenze = y0 + (y1 - y0) * anteil;
  const zeilen = [];
  let akt = null;
  const st = page.toStructuredText();
  try {
    st.walk({
      beginLine(bbox) { akt = { oben: bbox[1], text: "" }; },
      onChar(c) { if (akt) akt.text += c; },
      endLine() { if (akt && akt.oben < grenze) zeilen.push(akt.text); akt = null; },
    });
  } finally {
    try { st.destroy(); } catch (_) {}
  }
  // Kommentare gehören nicht zum Seiteninhalt und fehlen daher im Structured Text: ihren Inhalt eigens prüfen.
  // Gewertet werden Kommentare im selben oberen Bereich, Stamp-Kommentare überall.
  // getRect() liefert in MuPDF.js schon Seitenkoordinaten wie getBounds() und der Structured Text
  // (Ursprung oben links, y nach unten, Drehung berücksichtigt), nicht das rohe /Rect des PDF.
  if (page.getAnnotations) {
    for (const a of page.getAnnotations()) {
      let text = "", oben = Infinity, stamp = false;
      try {
        text = a.getContents() || "";
        stamp = a.getType() === "Stamp";
        oben = a.getRect()[1];
      } catch (_) { continue; }
      if (!stamp && !(oben < grenze)) continue;
      for (const z of text.split(/\r\n?|\n/)) zeilen.push(z);
    }
  }
  for (const z of zeilen) if (STEMPEL_MUSTER.some(m => m.test(z))) return z.trim().replace(/\s+/g, " ").slice(0, 40);
  return null;
}

// Versatz nach unten (mm) für einzelne Dateien
function mitVersatz(e, versatzMm) {
  const v = Number(versatzMm) || 0;
  return v ? { ...e, randObenMm: e.randObenMm + v } : e;
}

function seiteErgaenzen(doc, page, fontRef, ops) {
  const seitenObj = page.getObject();
  let res = seitenObj.get("Resources");
  if (res.isNull()) {
    const geerbt = seitenObj.getInheritable("Resources");
    res = geerbt.isNull() ? doc.newDictionary() : geerbt;
    seitenObj.put("Resources", res);
  }
  let fonts = res.get("Font");
  if (fonts.isNull()) {
    fonts = doc.newDictionary();
    res.put("Font", fonts);
  }
  fonts.put("FStmp", fontRef);

  // Original-Inhalt in q … Q einschließen, damit seine Grafikeinstellungen den Stempel nicht beeinflussen
  const inhalt = seitenObj.get("Contents");
  const neu = doc.newArray();
  neu.push(doc.addStream("q\n", doc.newDictionary()));
  if (inhalt.isArray()) {
    for (let i = 0; i < inhalt.length; i++) neu.push(inhalt.get(i));
  } else if (!inhalt.isNull()) {
    neu.push(inhalt);
  }
  neu.push(doc.addStream(ops, doc.newDictionary()));
  seitenObj.put("Contents", neu);
}

// bytes: PDF als Uint8Array, nr: Bezeichnung, e: Einstellungen, schriftBytes: TTF als Uint8Array
// versatzMm (optional): Stempel dieser Datei um so viele mm tiefer setzen
function bearbeitePdf(mupdf, bytes, nr, e, schriftBytes, versatzMm = 0) {
  e = mitVersatz(e, versatzMm);
  const doc = new mupdf.PDFDocument(bytes);
  try {
    if (doc.needsPassword()) throw new Error("PDF ist passwortgeschützt – bitte zuerst entsperren");

    let nAnnots = 0;
    if (e.einbrennen) {
      const n0 = doc.countPages();
      for (let i = 0; i < n0; i++) {
        const p = doc.loadPage(i);
        nAnnots += p.getAnnotations().length + p.getWidgets().length;
      }
      doc.bake(true, true);
      for (const k of ["Title", "Author", "Subject", "Keywords", "Creator", "Producer"]) {
        try { doc.setMetaData("info:" + k, ""); } catch (_) {}
      }
      try { doc.getTrailer().get("Root").delete("Metadata"); } catch (_) {}
    }

    const n = doc.countPages();
    const texte = stempelTexteFuerDokument(e, nr, n);
    if (!texte.length) {
      const out = doc.saveToBuffer("garbage=4,compress");
      return { bytes: out.asUint8Array().slice(), seiten: n, gestempelt: 0, annots: nAnnots };
    }
    const schrift = SCHRIFTEN[e.schrift] || SCHRIFTEN.sans;
    const font = new mupdf.Font((e.fett ? schrift.fett : schrift.normal).replace(/\.ttf$/, ""), schriftBytes);
    const fontRef = eingebetteteSchrift(mupdf, doc, font, texte);
    texte.forEach((text, i) => {
      stempleSeite(mupdf, doc, doc.loadPage(i), fontRef, font, text, e, schrift.versal);
    });
    const out = doc.saveToBuffer("garbage=4,compress");
    return { bytes: out.asUint8Array().slice(), seiten: n, gestempelt: texte.length, annots: nAnnots };
  } finally {
    try { doc.destroy(); } catch (_) {}
  }
}

// Vorschau: erste Seite genau so gestempelt wie in bearbeitePdf (gleicher Stempelcode), als PNG.
// Bearbeitet wird eine Kopie im Speicher; nichts wird gespeichert, das Original bleibt unberührt.
// breitePx: Breite des Bildes in Pixeln
function vorschauPng(mupdf, bytes, nr, e, schriftBytes, breitePx, versatzMm = 0) {
  e = mitVersatz(e, versatzMm);
  const doc = new mupdf.PDFDocument(bytes);
  try {
    if (doc.needsPassword()) throw new Error("PDF ist passwortgeschützt");
    if (e.einbrennen) doc.bake(true, true);
    const n = doc.countPages();
    const text = nr && schriftBytes ? stempelTexteFuerDokument(e, nr, n)[0] : null;
    if (text) {
      const schrift = SCHRIFTEN[e.schrift] || SCHRIFTEN.sans;
      const font = new mupdf.Font((e.fett ? schrift.fett : schrift.normal).replace(/\.ttf$/, ""), schriftBytes);
      const fontRef = eingebetteteSchrift(mupdf, doc, font, [text]);
      stempleSeite(mupdf, doc, doc.loadPage(0), fontRef, font, text, e, schrift.versal);
    }
    const page = doc.loadPage(0);
    const [x0, , x1] = page.getBounds();
    const k = breitePx / Math.max(1, x1 - x0);
    const pix = page.toPixmap(mupdf.Matrix.scale(k, k), mupdf.ColorSpace.DeviceRGB, false, true);
    try { return { png: pix.asPNG(), seiten: n }; }
    finally { try { pix.destroy(); } catch (_) {} }
  } finally {
    try { doc.destroy(); } catch (_) {}
  }
}

// ---------- Voreinstellungen ----------
const VOREINSTELLUNG = {
  at: {
    recht: "at", vorsatz: "Beilage ./", schrift: "sans", fett: true, schriftgroesse: 22, farbe: "#000000",
    position: "rechts", randObenMm: 18, randSeiteMm: 8, rahmen: true, weissesFeld: false,
    seiten: "nummeriert", einseitigOhneNummer: true, einbrennen: true, dateinamen: false, zielordner: "gestempelt",
  },
  de: {
    recht: "de", vorsatz: "Anlage ", schrift: "sans", fett: true, schriftgroesse: 18, farbe: "#000000",
    position: "rechts", randObenMm: 10, randSeiteMm: 10, rahmen: true, weissesFeld: true,
    seiten: "alle", einseitigOhneNummer: true, einbrennen: true, dateinamen: false, zielordner: "gestempelt",
  },
};

if (typeof module !== "undefined") {
  module.exports = { RECHTSRAUM, trefferNummer, erkenneNummer, vergleiche, SCHRIFTEN, MM, stempelText,
                     stempelTexteFuerDokument, bearbeitePdf, vorschauPng, pruefeUeberdeckung, vorhandenerStempel, VOREINSTELLUNG };
}

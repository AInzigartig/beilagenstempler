// Beilagenstempler – PDF-Aufgaben (MuPDF)
// Laufen im Web Worker (js/arbeiter.js), damit die Seite nie einfriert; notfalls im Hauptthread.
// Gelesen werden nur die gewählten Dateien und eigene Dateien vom selben Server (Schriften). Keine Übertragung.
//
// SPDX-License-Identifier: AGPL-3.0-or-later

const aufgabenCache = new Map();

// Basis für eigene Dateien: im Worker liegt das Skript unter js/, in der Seite gilt die Adresse der Seite
function aufgabenBasis() {
  return typeof document !== "undefined" ? document.baseURI : new URL("../", self.location.href).href;
}

function ladeBytes(pfad) {
  if (!aufgabenCache.has(pfad)) {
    aufgabenCache.set(pfad, fetch(new URL(pfad, aufgabenBasis()).href, { credentials: "same-origin" })
      .then(r => { if (!r.ok) throw new Error(`${pfad} (${r.status})`); return r.arrayBuffer(); })
      .then(b => new Uint8Array(b))
      .catch(err => { aufgabenCache.delete(pfad); throw err; }));
  }
  return aufgabenCache.get(pfad);
}

// Datei (File) oder Datei-Zugriff aus einem Ordner (FileSystemFileHandle) lesen
async function quelleBytes(quelle) {
  const datei = quelle && quelle.getFile ? await quelle.getFile() : quelle;
  return new Uint8Array(await datei.arrayBuffer());
}

const AUFGABEN = {
  // Engine ist geladen; alle Schriften in den Speicher, damit danach auch ohne Netz alles geht
  async bereit() {
    const pfade = [];
    for (const s of Object.values(SCHRIFTEN)) pfade.push("fonts/" + s.normal, "fonts/" + s.fett);
    await Promise.all(pfade.map(ladeBytes));
    return true;
  },

  // Seitenzahl, Kennwortschutz und „bereits gestempelt?“
  async lesen(mupdf, { quelle }) {
    let doc = null;
    try {
      doc = new mupdf.PDFDocument(await quelleBytes(quelle));
      if (doc.needsPassword()) return { fehler: "passwortgeschützt" };
      const seiten = doc.countPages();
      let gestempelt = null;
      try { gestempelt = vorhandenerStempel(doc); } catch (_) { gestempelt = null; }
      return { seiten, gestempelt };
    } catch (_) {
      return { fehler: "nicht lesbar" };
    } finally {
      try { if (doc) doc.destroy(); } catch (_) {}
    }
  },

  async vorschau(mupdf, { quelle, nr, e, schriftPfad, breitePx, versatz }) {
    const schrift = schriftPfad ? await ladeBytes(schriftPfad) : null;
    return vorschauPng(mupdf, await quelleBytes(quelle), nr, e, schrift, breitePx, versatz || 0);
  },

  async ueberdeckung(mupdf, { quelle, nr, e, schriftPfad, versatz }) {
    return pruefeUeberdeckung(mupdf, await quelleBytes(quelle), nr, e, await ladeBytes(schriftPfad), versatz || 0);
  },

  async stempeln(mupdf, { quelle, nr, e, schriftPfad, versatz }) {
    const schrift = schriftPfad ? await ladeBytes(schriftPfad) : null;
    return bearbeitePdf(mupdf, await quelleBytes(quelle), nr, e, schrift, versatz || 0);
  },

  async vzPdf(mupdf, { art, werte, liste, nrVorsatz }) {
    const [normal, fett] = await Promise.all([ladeBytes("fonts/" + SCHRIFTEN.sans.normal), ladeBytes("fonts/" + SCHRIFTEN.sans.fett)]);
    return erstelleVerzeichnisPdf(mupdf, { normal, fett }, art, werte, liste, nrVorsatz);
  },
};

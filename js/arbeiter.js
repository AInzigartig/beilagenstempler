// Beilagenstempler – Web Worker für die PDF-Arbeit (MuPDF)
// Hier laufen Lesen, Vorschau, Prüfen, Stempeln und das PDF-Verzeichnis, damit die Seite bedienbar bleibt.
// Für den Worker gilt die Content-Security-Policy aus dem Header der .htaccess (nicht die Meta-CSP der Seite).
// Geladen werden nur Dateien vom selben Server; die PDFs kommen von der Seite und gehen nur an sie zurück.
//
// SPDX-License-Identifier: AGPL-3.0-or-later
"use strict";

importScripts("kern.js", "verzeichnis.js", "aufgaben.js");

let engine = null;
function engineLaden() {
  if (!engine) engine = import("../vendor/mupdf/mupdf.js").catch(err => { engine = null; throw err; });
  return engine;
}

// Ergebnis-Puffer übertragen statt kopieren (PDFs, Vorschaubilder)
function uebertragbar(erg) {
  const liste = [];
  const pruefen = v => { if (v instanceof Uint8Array && v.byteOffset === 0 && v.byteLength === v.buffer.byteLength && !liste.includes(v.buffer)) liste.push(v.buffer); };
  if (erg instanceof Uint8Array) pruefen(erg);
  else if (erg && typeof erg === "object") Object.values(erg).forEach(pruefen);
  return liste;
}

self.onmessage = async ev => {
  const { id, art, daten } = ev.data || {};
  let mupdf;
  try {
    mupdf = await engineLaden();
  } catch (_) {
    self.postMessage({ id, ok: false, engine: true, fehler: "Die PDF-Engine konnte im Hintergrund nicht geladen werden." });
    return;
  }
  try {
    if (!AUFGABEN[art]) throw new Error("unbekannte Aufgabe");
    const erg = await AUFGABEN[art](mupdf, daten || {});
    self.postMessage({ id, ok: true, erg }, uebertragbar(erg));
  } catch (err) {
    self.postMessage({ id, ok: false, fehler: (err && err.message) || String(err) });
  }
};

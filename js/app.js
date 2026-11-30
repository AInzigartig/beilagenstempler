// Beilagenstempler – Oberfläche
// Alles läuft im Browser. Dateien werden nur gelesen, bearbeitet und lokal gespeichert oder heruntergeladen.
//
// SPDX-License-Identifier: AGPL-3.0-or-later

(() => {
"use strict";

const K = window.KONFIG || {};
const $ = id => document.getElementById(id);
const istDeHost = (K.deHosts || []).includes(location.hostname);
const APP_NAME = (istDeHost && K.nameDe) || K.name || "Beilagenstempler";

// ---------- Begriffe je Rechtsraum ----------
const BEGRIFFE = {
  at: {
    einzahl: "Beilage", mehrzahl: "Beilagen", verzeichnis: "Beilagenverzeichnis",
    gzLabel: "GZ", gzKurz: "GZ", intern: "Interne GZ", ortVerbinder: ", am ",
    anzeige: nr => "./" + nr, beispielNr: "A", gegnerPlatzhalter: "./",
    gerichtPlatzhalter: "z.B. Landesgericht für Zivilrechtssachen Wien\nSchmerlingplatz 11\n1011 Wien",
    ortPlatzhalter: "z.B. Wien", gzPlatzhalter: "z.B. 12 Cg 34/26k",
    untertitelPlatzhalter: "z.B. der von der klagenden Partei vorgelegten Urkunden",
    benennung: "Die Bezeichnung steht am Anfang des Dateinamens, danach folgt ein Leerzeichen, Unterstrich, Punkt oder Bindestrich. Zum Beispiel „A Kaufvertrag.pdf“, „BU_2021-03-03 E-Mail.pdf“, „12 Rechnung.pdf“ oder „Beilage 3 Gutachten.pdf“.",
    beispiele: [
      { name: "A_2021-03-03 Kaufvertrag.pdf", nr: "A", seiten: 4 },
      { name: "B Mailverkehr.pdf", nr: "B", seiten: 12 },
      { name: "12 Kontoauszug.pdf", nr: "12", seiten: 1 },
    ],
    vzBeispiele: [
      { nr: "A", inhalt: "Kaufvertrag vom 03.03.2021" },
      { nr: "B", inhalt: "Mailverkehr" },
    ],
    gegnerBeispiele: [
      { nr: "1", inhalt: "Firmenbuchauszug" },
      { nr: "2", inhalt: "E-Mail vom 30.11.2021" },
    ],
    bereichBeispiel: "./1 bis ./15",
    bereichFehler: "Bitte einen Bereich wie 1 bis 15 oder A bis K angeben.",
    bereichVon: "1", bereichBis: "15",
    namenBeispiel: "Beilage_A_Kaufvertrag_2021-03-03.pdf",
    stempelBeispiel: "Beilage ./A, 1",
  },
  de: {
    einzahl: "Anlage", mehrzahl: "Anlagen", verzeichnis: "Anlagenverzeichnis",
    gzLabel: "Aktenzeichen", gzKurz: "Az.", intern: "Internes Zeichen", ortVerbinder: ", den ",
    anzeige: nr => nr, beispielNr: "K 1", gegnerPlatzhalter: "B 1",
    gerichtPlatzhalter: "z.B. Landgericht München I\nPrielmayerstraße 7\n80335 München",
    ortPlatzhalter: "z.B. München", gzPlatzhalter: "z.B. 12 O 345/26",
    untertitelPlatzhalter: "z.B. zum Schriftsatz der Klägerin",
    benennung: "Die Bezeichnung steht am Anfang des Dateinamens, danach folgt ein Leerzeichen, Unterstrich, Punkt oder Bindestrich. Zum Beispiel „K1 Kaufvertrag.pdf“, „K 12_Gutachten.pdf“, „Anlage B3 Schreiben.pdf“ oder „1 Rechnung.pdf“.",
    beispiele: [
      { name: "K1 Kaufvertrag.pdf", nr: "K 1", seiten: 4 },
      { name: "K2_Mailverkehr.pdf", nr: "K 2", seiten: 12 },
      { name: "Anlage K3 Rechnung.pdf", nr: "K 3", seiten: 1 },
    ],
    vzBeispiele: [
      { nr: "K 1", inhalt: "Kaufvertrag vom 03.03.2021" },
      { nr: "K 2", inhalt: "Mailverkehr" },
    ],
    gegnerBeispiele: [
      { nr: "B 1", inhalt: "Handelsregisterauszug" },
      { nr: "B 2", inhalt: "E-Mail vom 30.11.2021" },
    ],
    bereichBeispiel: "B 1 bis B 15",
    bereichFehler: "Bitte einen Bereich wie B 1 bis B 15, 1 bis 15 oder A bis K angeben.",
    bereichVon: "B 1", bereichBis: "B 15",
    namenBeispiel: "01_Anlage_K1_Kaufvertrag_2021-03-03.pdf",
    stempelBeispiel: "Anlage K 1",
  },
};

// Abstand der Grundlinie vom oberen Rand einer Zeile mit line-height 1 (für die Vorschau)
const GRUNDLINIE = { sans: 0.8465, serif: 0.8375, mono: 0.7665 };
const CSS_SCHRIFT = { sans: '"Stempel Sans", Arial, sans-serif', serif: '"Stempel Serif", "Times New Roman", serif', mono: '"Stempel Mono", "Courier New", monospace' };
const DOCX_TYP = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

// ---------- Symbole (eigene SVGs, per DOM erzeugt, kein innerHTML) ----------
const SVG_NS = "http://www.w3.org/2000/svg";
const SYMBOLE = {
  fehler: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M5.6 5.6l12.8 12.8" }]],
  warnung: [["path", { d: "M12 3.5 22 20H2z" }], ["path", { d: "M12 10v4.5" }], ["circle", { cx: 12, cy: 17.3, r: 0.6, fill: "currentColor" }]],
  ok: [["path", { d: "M5 12.5l4.5 4.5L19 7.5" }]],
  info: [["circle", { cx: 12, cy: 12, r: 9 }], ["path", { d: "M12 11v6" }], ["circle", { cx: 12, cy: 7.6, r: 0.6, fill: "currentColor" }]],
  schloss: [["rect", { x: 5, y: 11, width: 14, height: 10, rx: 2 }], ["path", { d: "M8 11V8a4 4 0 0 1 8 0v3" }]],
};
function symbol(name, klasse) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.setAttribute("class", "sym" + (klasse ? " " + klasse : ""));
  for (const a of ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"]) svg.setAttribute(a, { fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" }[a]);
  for (const [tag, attr] of SYMBOLE[name] || []) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attr)) el.setAttribute(k, String(v));
    svg.appendChild(el);
  }
  return svg;
}
// Chip mit Symbol und Text (Farbe ist nie der einzige Bedeutungsträger)
function chip(art, text, sym) {
  const c = document.createElement("span");
  c.className = `chip mit-symbol ${art}`;
  c.append(symbol(sym || ({ warn: "warnung", fehler: "fehler", ok: "ok" }[art] || "info")), document.createTextNode(text));
  return c;
}

// ---------- Speichern nur nach Zustimmung (localStorage, nur auf diesem Gerät) ----------
const S = { merken: "beilagenstempler.merken", einst: "beilagenstempler.einstellungen", vz: "beilagenstempler.verzeichnis" };
function lsLesen(k) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } catch (_) { return null; } }
function lsSchreiben(k, v) { if (!zustand.merken) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
function allesVergessen() { try { for (const k of Object.values(S)) localStorage.removeItem(k); } catch (_) {} }
function merkenGesetzt() { try { return localStorage.getItem(S.merken) === "1"; } catch (_) { return false; } }

const zustand = {
  recht: "at",
  einst: { at: { ...VOREINSTELLUNG.at }, de: { ...VOREINSTELLUNG.de } },
  merken: false,
  eintraege: [],        // { name, nr, manuell, aktiv, seiten, quelle, fehler }
  modus: null,          // "ordner" (direkt in den Ordner schreiben) oder "download"
  ordner: null,         // FileSystemDirectoryHandle
  laeuft: false,
  doppeltBestaetigt: false,
  meine: null,           // „Meine Einstellungen“: gemerkter Stand beim Öffnen bzw. beim ausdrücklichen Merken
  quelleGewaehlt: false, // Ordner oder Dateien gewählt (auch wenn keine PDF dabei war)
  ansicht: null,         // "leer", "geladen" oder "fertig"
  vz: {
    art: "eigen", gespeichert: new Map(), bekannt: new Set(), gegner: [], quelle: null, quelleGegner: null,
    kopf: { at: { gericht: "", ort: "", untertitel: "" }, de: { gericht: "", ort: "", untertitel: "" } },
  },
};
const B = () => BEGRIFFE[zustand.recht];

function bereinigen(e, recht) {
  const v = { ...VOREINSTELLUNG[recht] };
  if (!e || typeof e !== "object") return v;
  if (typeof e.vorsatz === "string") v.vorsatz = e.vorsatz.slice(0, 40);
  if (SCHRIFTEN[e.schrift]) v.schrift = e.schrift;
  for (const k of ["fett", "rahmen", "weissesFeld", "einseitigOhneNummer", "einbrennen", "dateinamen"]) if (typeof e[k] === "boolean") v[k] = e[k];
  if (/^#[0-9a-f]{6}$/i.test(e.farbe || "")) v.farbe = e.farbe;
  if (e.position === "links" || e.position === "rechts") v.position = e.position;
  if (["nummeriert", "alle", "erste", "keine"].includes(e.seiten)) v.seiten = e.seiten;
  for (const [k, lo, hi] of [["schriftgroesse", 6, 72], ["randObenMm", 0, 100], ["randSeiteMm", 0, 100]]) {
    if (Number.isFinite(e[k])) v[k] = Math.min(hi, Math.max(lo, e[k]));
  }
  if (typeof e.zielordner === "string" && e.zielordner.trim()) v.zielordner = e.zielordner.trim().slice(0, 60);
  v.recht = recht;
  return v;
}

function startRecht() {
  if (istDeHost) return "de";
  const sprache = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  return /^de-DE/i.test(sprache) ? "de" : "at";
}

// ---------- Laden der Bausteine (alles vom eigenen Server) ----------
let mupdf = null, mupdfVersprechen = null;
function ladeMupdf() {
  if (!mupdfVersprechen) {
    mupdfVersprechen = import(new URL("vendor/mupdf/mupdf.js", document.baseURI).href)
      .then(m => (mupdf = m))
      .catch(err => { mupdfVersprechen = null; throw err; });
  }
  return mupdfVersprechen;
}
const dateiCache = new Map();
function ladeDatei(pfad) {
  if (!dateiCache.has(pfad)) {
    dateiCache.set(pfad, fetch(pfad, { credentials: "same-origin" })
      .then(r => { if (!r.ok) throw new Error(`${pfad} (${r.status})`); return r.arrayBuffer(); })
      .then(b => new Uint8Array(b))
      .catch(err => { dateiCache.delete(pfad); throw err; }));
  }
  return dateiCache.get(pfad);
}
function schriftPfad(e) {
  const s = SCHRIFTEN[e.schrift] || SCHRIFTEN.sans;
  return "fonts/" + (e.fett ? s.fett : s.normal);
}
// ---------- PDF-Arbeit im Hintergrund (Web Worker js/arbeiter.js) ----------
// Eine Warteschlange mit Vorrang: 0 = Stempeln und Großansicht, 1 = Lesen, 2 = Vorschaubilder, 3 = Überdeckung.
// Startet kein Worker oder lädt die Engine dort nicht, laufen dieselben Aufgaben (js/aufgaben.js) im Hauptthread,
// Datei für Datei mit Pausen fürs Zeichnen.
const arbeit = { w: null, lokal: false, schlange: [], aktiv: null, id: 0, engineBereit: false };

function arbeiterHolen() {
  if (arbeit.lokal) return null;
  if (!arbeit.w) {
    try {
      arbeit.w = new Worker("js/arbeiter.js");
      arbeit.w.onmessage = ev => arbeitAntwort(ev.data || {});
      arbeit.w.onerror = ev => { if (ev && ev.preventDefault) ev.preventDefault(); aufLokalUmstellen(); };
    } catch (_) {
      arbeit.lokal = true;
      return null;
    }
  }
  return arbeit.w;
}
function aufLokalUmstellen() {
  if (arbeit.lokal) return;
  arbeit.lokal = true;
  try { if (arbeit.w) arbeit.w.terminate(); } catch (_) {}
  arbeit.w = null;
  const j = arbeit.aktiv;
  arbeit.aktiv = null;
  if (j) arbeit.schlange.unshift(j);
  arbeitWeiter();
}
function auftrag(art, daten, vorrang = 2) {
  return new Promise((ok, nein) => {
    const j = { id: ++arbeit.id, art, daten, vorrang, ok, nein };
    let i = arbeit.schlange.findIndex(x => x.vorrang > vorrang);
    if (i < 0) i = arbeit.schlange.length;
    arbeit.schlange.splice(i, 0, j);
    arbeitWeiter();
  });
}
async function arbeitWeiter() {
  if (arbeit.aktiv || !arbeit.schlange.length) return;
  const j = arbeit.schlange.shift();
  arbeit.aktiv = j;
  const w = arbeiterHolen();
  if (w) { w.postMessage({ id: j.id, art: j.art, daten: j.daten }); return; }
  try { await ladeMupdf(); }
  catch (_) { const f = new Error("Die PDF-Engine konnte nicht geladen werden."); f.engine = true; arbeitErledigt(j, false, f); return; }
  arbeit.engineBereit = true;
  try { arbeitErledigt(j, true, await AUFGABEN[j.art](mupdf, j.daten)); }
  catch (err) { arbeitErledigt(j, false, err); }
}
function arbeitAntwort(m) {
  const j = arbeit.aktiv;
  if (!j || j.id !== m.id) return;
  if (!m.ok && m.engine) { aufLokalUmstellen(); return; }   // im Hauptthread erneut versuchen
  if (m.ok) arbeit.engineBereit = true;
  arbeitErledigt(j, m.ok, m.ok ? m.erg : new Error(m.fehler || "Fehler"));
}
function arbeitErledigt(j, ok, x) {
  if (arbeit.aktiv === j) arbeit.aktiv = null;
  if (ok) j.ok(x); else j.nein(x);
  setTimeout(arbeitWeiter, 0);   // Pause fürs Zeichnen zwischen zwei Aufgaben
}

async function vorladen() {
  try {
    // Schriften für die Anzeige (Stempeltext, Vorschau) gleich mitladen: danach braucht die Seite kein Netz mehr
    const anzeige = document.fonts && document.fonts.load
      ? ["Stempel Sans", "Stempel Serif", "Stempel Mono"].flatMap(f => [`400 16px "${f}"`, `700 16px "${f}"`]).map(x => document.fonts.load(x))
      : [];
    await Promise.all([auftrag("bereit", {}, 1), ladeDatei("vorlagen/verzeichnis.docx"), ladeDatei("vorlagen/gegner.docx"), ...anzeige]);
    $("bereit").hidden = false;
    zustand.allesGeladen = true;
    offlineAnzeigen();
  } catch (_) {
    // Fehler zeigen sich erst, wenn etwas gebraucht wird
  }
}

// ---------- Bereiche (#stempeln, #verzeichnis) und Zustände (leer, geladen, fertig) ----------
// In der Adresse stehen nur die beiden Bereichsnamen, nie Dateinamen, Bezeichnungen oder Einstellungen.
function bereichAusAdresse() { return location.hash === "#verzeichnis" ? "verzeichnis" : "stempeln"; }

function bereichZeigen(fokus) {
  const b = bereichAusAdresse();
  $("bereich-stempeln").hidden = b !== "stempeln";
  $("bereich-verzeichnis").hidden = b !== "verzeichnis";
  for (const [id, name] of [["nav-stempeln", "stempeln"], ["nav-verzeichnis", "verzeichnis"]]) {
    if (b === name) $(id).setAttribute("aria-current", "page"); else $(id).removeAttribute("aria-current");
  }
  if (b === "verzeichnis") vzHoehenAnpassen();   // Textfelder erst messen, wenn sichtbar
  if (fokus) {
    window.scrollTo(0, 0);
    const h = b === "verzeichnis" ? $("h-vz") : ueberschriftDerAnsicht();
    if (h) h.focus({ preventScroll: true });
  }
}

function ueberschriftDerAnsicht() {
  return { leer: $("h-leer"), geladen: $("h-geladen"), fertig: $("h-fertig") }[zustand.ansicht] || null;
}

function ansichtSetzen(fokus) {
  const neu = zustand.ergebnis ? "fertig" : (zustand.quelleGewaehlt || zustand.eintraege.length) ? "geladen" : "leer";
  const wechsel = neu !== zustand.ansicht;
  zustand.ansicht = neu;
  $("z-leer").hidden = neu !== "leer";
  $("z-geladen").hidden = neu !== "geladen";
  if (neu !== "geladen") panelSchliessen(false);
  if ($("z-fertig")) $("z-fertig").hidden = neu !== "fertig";
  if (wechsel && fokus && bereichAusAdresse() === "stempeln") {
    window.scrollTo(0, 0);
    const h = ueberschriftDerAnsicht();
    if (h) h.focus({ preventScroll: true });
  }
}

// Zurück zum Anfang: Liste und Ergebnis verwerfen (die Originale bleiben ohnehin unverändert)
function neuBeginnen() {
  if (zustand.laeuft) return;
  for (const d of zustand.eintraege) vbFreigeben(d);
  zustand.eintraege = [];
  zustand.modus = null;
  zustand.ordner = null;
  zustand.quelleGewaehlt = false;
  zustand.ergebnis = null;
  zustand.doppeltBestaetigt = false;
  $("log").textContent = "";
  $("balken").style.width = "0";
  $("balken-box").hidden = true;
  statusSetzen("");
  hinweisWeg();
  tabelleZeichnen();
  vzZeichnen();
  ansichtSetzen(true);
}

// Hinweiskasten für Fehler, die das ganze Werkzeug betreffen (Rahmen, Symbol, fetter Text, kein Rot)
function hinweisZeigen(titel, text) {
  $("hk-titel").textContent = titel;
  $("hk-text").textContent = text || "";
  $("hinweiskasten").hidden = false;
}
function hinweisWeg() { $("hinweiskasten").hidden = true; }

// Ansage für Screenreader (aria-live), auch wenn derselbe Text erneut kommt
function ansage(text) {
  const a = $("ansage");
  a.textContent = "";
  setTimeout(() => { a.textContent = text; }, 50);
}

function offlineAnzeigen() {
  const el = $("offline");
  if (!navigator.onLine) {
    el.hidden = false;
    el.classList.add("ist-offline");
    $("offline-text").textContent = zustand.allesGeladen ? "Sie sind offline. Alles funktioniert weiter." : "Sie sind offline. Die Seite ist noch nicht vollständig geladen.";
    return;
  }
  el.classList.remove("ist-offline");
  el.hidden = !zustand.allesGeladen;
  $("offline-text").textContent = "Offline bereit";
}

// ---------- Panel „Anpassen“ (nicht modal: die Liste bleibt bedienbar) ----------
function panelOffen() { return !$("einst-bereich").hidden; }
function panelOeffnen() {
  if (!panelOffen()) {
    $("einst-bereich").hidden = false;
    document.body.classList.add("panel-offen");
    $("btn-anpassen").setAttribute("aria-expanded", "true");
    schnellwahlSetzen();
    vorschauZeichnen();
  }
  $("h-stempel").focus();
}
function panelSchliessen(fokus) {
  if (!panelOffen()) return;
  $("einst-bereich").hidden = true;
  document.body.classList.remove("panel-offen");
  $("btn-anpassen").setAttribute("aria-expanded", "false");
  if (fokus && !$("z-geladen").hidden) $("btn-anpassen").focus();
}

function meineMerken() {
  zustand.meine = { at: { ...zustand.einst.at }, de: { ...zustand.einst.de } };
}
function schnellwahlSetzen() {
  const da = !!(zustand.meine && zustand.meine[zustand.recht]);
  $("schnell-meine").disabled = !da;
  $("schnell-hinweis").textContent = da ? "" : "„Meine Einstellungen“ gibt es, sobald Sie unter „Erweitert“ „Einstellungen auf diesem Gerät merken“ ankreuzen.";
  $("schnell-hinweis").hidden = da;
}
function schnellwahl(recht, quelle) {
  if (recht !== zustand.recht) rechtSetzen(recht);
  zustand.einst[recht] = quelle === "meine" && zustand.meine && zustand.meine[recht] ? { ...zustand.meine[recht] } : { ...VOREINSTELLUNG[recht] };
  formularSetzen(zustand.einst[recht]);
  for (const d of zustand.eintraege) d.lauf = null;
  einstellungenSichern(); vorschauZeichnen(); tabelleZeichnen(); schnellwahlSetzen();
  ansage(quelle === "meine" ? "Meine Einstellungen übernommen." : `Standard für ${recht === "at" ? "Österreich" : "Deutschland"} übernommen.`);
}

// ---------- Einstellungen ----------
function schriftAuswahlFuellen() {
  const sel = $("f-schrift");
  for (const [k, s] of Object.entries(SCHRIFTEN)) {
    const o = document.createElement("option");
    o.value = k; o.textContent = s.name;
    sel.appendChild(o);
  }
}

function formularSetzen(e) {
  $("f-recht-" + zustand.recht).checked = true;
  $("f-vorsatz").value = e.vorsatz;
  $("f-schrift").value = e.schrift;
  $("f-farbe").value = e.farbe;
  $(e.position === "links" ? "f-pos-links" : "f-pos-rechts").checked = true;
  $("f-groesse").value = e.schriftgroesse;
  $("f-oben").value = e.randObenMm;
  $("f-seite").value = e.randSeiteMm;
  $("f-fett").checked = e.fett;
  $("f-rahmen").checked = e.rahmen;
  $("f-weiss").checked = e.weissesFeld;
  $("f-seiten").value = e.seiten;
  $("f-einseitig").checked = e.einseitigOhneNummer;
  $("f-einbrennen").checked = e.einbrennen;
  $("f-namen").checked = e.dateinamen;
  $("f-ziel").value = e.zielordner;
  abhaengigeFelder();
}

function abhaengigeFelder() {
  const seiten = $("f-seiten").value;
  $("f-einseitig").disabled = seiten !== "nummeriert";
  const nurEinbrennen = seiten === "keine";
  $("f-einbrennen").disabled = nurEinbrennen;
  if (nurEinbrennen) $("f-einbrennen").checked = true;
}

function zahlAus(id, fallback, lo, hi) {
  const v = parseFloat(String($(id).value).replace(",", "."));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : fallback;
}

function formularLesen() {
  const std = VOREINSTELLUNG[zustand.recht];
  const seiten = $("f-seiten").value;
  return {
    recht: zustand.recht,
    vorsatz: $("f-vorsatz").value,
    schrift: SCHRIFTEN[$("f-schrift").value] ? $("f-schrift").value : "sans",
    fett: $("f-fett").checked,
    schriftgroesse: zahlAus("f-groesse", std.schriftgroesse, 6, 72),
    farbe: /^#[0-9a-f]{6}$/i.test($("f-farbe").value) ? $("f-farbe").value : "#000000",
    position: $("f-pos-links").checked ? "links" : "rechts",
    randObenMm: zahlAus("f-oben", std.randObenMm, 0, 100),
    randSeiteMm: zahlAus("f-seite", std.randSeiteMm, 0, 100),
    rahmen: $("f-rahmen").checked,
    weissesFeld: $("f-weiss").checked,
    seiten,
    einseitigOhneNummer: $("f-einseitig").checked,
    einbrennen: seiten === "keine" ? true : $("f-einbrennen").checked,
    dateinamen: $("f-namen").checked,
    zielordner: $("f-ziel").value.trim(),
  };
}

function einstellungenSichern() {
  zustand.einst[zustand.recht] = formularLesen();
  lsSchreiben(S.einst, { recht: zustand.recht, at: zustand.einst.at, de: zustand.einst.de });
}

// ---------- Vorschau (Maßstab 1 pt = 0,5 px) ----------
function vorschauZeichnen() {
  const e = formularLesen();
  const k = 0.5;
  const el = $("v-stempel");
  if (e.seiten === "keine") {
    el.hidden = true;
    $("v-legende").textContent = "Kein Stempel: Es werden nur Markierungen und Kommentare eingebrannt.";
    return;
  }
  el.hidden = false;
  el.textContent = `${e.vorsatz}${B().beispielNr}` + (e.seiten === "nummeriert" ? ", 1" : "");
  const fs = e.schriftgroesse * k;
  const bo = GRUNDLINIE[e.schrift] || GRUNDLINIE.sans;
  const versal = (SCHRIFTEN[e.schrift] || SCHRIFTEN.sans).versal;
  const ohneKasten = !e.rahmen && !e.weissesFeld;
  const st = el.style;
  st.fontFamily = CSS_SCHRIFT[e.schrift] || CSS_SCHRIFT.sans;
  st.fontSize = fs + "px";
  st.fontWeight = e.fett ? "700" : "400";
  st.lineHeight = "1";
  st.color = e.farbe;
  if (ohneKasten) {
    st.height = "auto";
    st.padding = "0";
    st.top = (e.randObenMm * MM * k + (versal - bo) * fs) + "px";
    st.border = "0";
    st.background = "transparent";
  } else {
    st.height = (1.72 * fs) + "px";
    st.padding = `${(1.06 - bo) * fs}px ${0.22 * fs}px 0`;
    st.top = (e.randObenMm * MM * k) + "px";
    st.border = e.rahmen ? `${k}px solid ${e.farbe}` : "0";
    st.background = e.weissesFeld ? "#ffffff" : "transparent";
  }
  st.left = st.right = "auto";
  st[e.position === "links" ? "left" : "right"] = (e.randSeiteMm * MM * k) + "px";
  $("v-legende").textContent = "Vorschau Seite 1 (A4). " + (
    e.seiten === "nummeriert" ? `Seite 2 erhält „${e.vorsatz}${B().beispielNr}, 2“.`
    : e.seiten === "alle" ? "Jede weitere Seite erhält denselben Stempel."
    : "Die übrigen Seiten bleiben ohne Stempel.");
}

// ---------- Begriffe ----------
function begriffeSetzen() {
  const b = B();
  document.querySelectorAll("[data-begriff]").forEach(el => { el.textContent = b[el.dataset.begriff] || el.textContent; });
  $("vz-gz-label").textContent = b.gzLabel;
  $("vz-gz").placeholder = b.gzPlatzhalter;
  $("vz-gericht").placeholder = b.gerichtPlatzhalter;
  $("vz-ort").placeholder = b.ortPlatzhalter;
  $("vz-untertitel").placeholder = b.untertitelPlatzhalter;
  $("vz-von").placeholder = b.bereichVon;
  $("vz-bis").placeholder = b.bereichBis;
  $("erkl-benennung").textContent = b.benennung;
  $("hinweis-erkennung").textContent = b.benennung;
  $("namen-beispiel").textContent = b.namenBeispiel;
  $("nutzen-beispiel").textContent = b.stempelBeispiel;
  vzArtTexte();
}

// ---------- Liste der PDFs ----------
function nrSauber(v) {
  let s = String(v || "").trim().replace(/^\.\/?/, "").replace(/^(?:beilage|anlage|urkunde|anhang)\s*/i, "").trim();
  s = s.replace(/\s+/g, " ");
  if (/^[a-z]{1,3}$/i.test(s)) return s.toUpperCase();
  const m = /^([a-z]{1,3})\s?(\d{1,4})$/i.exec(s);
  if (m && zustand.recht === "de") return `${m[1].toUpperCase()} ${m[2]}`;
  return s;
}

function sortiereEintraege() {
  zustand.eintraege.sort((a, b) => {
    if (!a.nr !== !b.nr) return a.nr ? -1 : 1;
    return vergleiche(a.nr, b.nr) || a.name.localeCompare(b.name, "de");
  });
}

function wirksam(d, e) {
  // bereits gestempelte Dateien sind beim Stempeln abgewählt, beim reinen Einbrennen nicht (bis man selbst wählt)
  if (d.gestempeltAus && e.seiten !== "keine") return false;
  // PDFs früherer Schriftsätze bzw. schon im geöffneten Verzeichnis: nicht vorausgewählt (bis man selbst wählt)
  if (d.frueherAus) return false;
  return d.aktiv && !d.fehler && (e.seiten === "keine" || !!d.nr);
}

function doppelte(e) {
  if (e.seiten === "keine") return new Set();
  const z = {};
  for (const d of zustand.eintraege) if (wirksam(d, e)) z[d.nr] = (z[d.nr] || 0) + 1;
  return new Set(Object.keys(z).filter(k => z[k] > 1));
}

function stempelVorschau(d, e) {
  if (d.fehler) return d.fehler;
  if (e.seiten === "keine") return wirksam(d, e) ? "nur einbrennen" : "";
  if (!wirksam(d, e)) return "";
  const basis = `${e.vorsatz}${d.nr}`;
  if (e.seiten !== "nummeriert") return basis;
  if (d.seiten == null) return `${basis} …`;
  if (d.seiten === 1 && e.einseitigOhneNummer) return basis;
  return `${basis}, 1` + (d.seiten > 1 ? ` bis ${d.seiten}` : "");
}

function zelle(text, klasse) {
  const td = document.createElement("td");
  if (klasse) td.className = klasse;
  if (text != null) td.textContent = text;
  return td;
}

function el(tag, klasse, text) {
  const x = document.createElement(tag);
  if (klasse) x.className = klasse;
  if (text != null) x.textContent = text;
  return x;
}

// Einstellungen in einer Zeile, z.B. „Beilage ./A, 1“ rechts oben, 22 pt fett, jede Seite mit Seitenzahl
function einstText(e) {
  if (e.seiten === "keine") return "kein Stempel, nur Markierungen und Kommentare einbrennen";
  const beispiel = `„${e.vorsatz}${B().beispielNr}${e.seiten === "nummeriert" ? ", 1" : ""}“`;
  const seiten = { nummeriert: "jede Seite mit Seitenzahl", alle: "jede Seite ohne Seitenzahl", erste: "nur erste Seite" }[e.seiten];
  const teile = [`${beispiel} ${e.position} oben`, `${e.schriftgroesse} pt${e.fett ? " fett" : ""}`, seiten];
  if (e.dateinamen) teile.push("Dateinamen vereinheitlicht");
  return teile.join(", ");
}

function tabelleZeichnen() {
  const e = formularLesen();
  const liste = $("zeilen");
  liste.textContent = "";
  $("einst-text").textContent = einstText(e);
  const dop = doppelte(e);
  $("liste-leer").hidden = zustand.eintraege.length > 0 || !zustand.quelleGewaehlt;
  liste.hidden = !zustand.eintraege.length;
  const namen = zielNamen(e);
  zustand.eintraege.forEach((d, i) => liste.appendChild(zeileBauen(d, e, i, namen)));
  vbBeobachten();
  zaehlerSetzen(e);
  $("hinweis-erkennung").hidden = e.seiten === "keine" || zustand.eintraege.every(d => d.nr || d.fehler);
  knopfSetzen(e, dop);
}

function zeileBauen(d, e, i, namen) {
  const li = el("li", "dz");
  if (d.fehler) li.classList.add("ist-fehler");
  else if (!wirksam(d, e)) li.classList.add("aus");

  // Auswahl (Klickfläche 44 × 44 px über das Label)
  const wahl = el("label", "dz-wahl");
  const cb = document.createElement("input");
  cb.type = "checkbox"; cb.id = "akt-" + i;
  cb.checked = wirksam(d, e);
  cb.disabled = zustand.laeuft || !!d.fehler;
  cb.setAttribute("aria-label", `${d.name} ${e.seiten === "keine" ? "einbrennen" : "stempeln"}`);
  cb.addEventListener("change", () => {
    if (cb.checked && !d.nr && formularLesen().seiten !== "keine") { cb.checked = false; $("nr-" + i).focus(); return; }
    d.aktiv = cb.checked; d.gestempeltAus = false; d.frueherAus = false; d.vonHand = true; zustand.doppeltBestaetigt = false; tabelleZeichnen();
    const neu = $("akt-" + zustand.eintraege.indexOf(d)); if (neu) neu.focus();
  });
  wahl.appendChild(cb);

  const vbBox = el("div", "dz-vb");
  vbBox.appendChild(vbZelle(d, e));

  const haupt = el("div", "dz-haupt");
  const kopf = el("div", "dz-kopf");
  const inp = document.createElement("input");
  inp.type = "text"; inp.className = "nr-feld"; inp.id = "nr-" + i; inp.value = d.nr || "";
  inp.placeholder = "–"; inp.disabled = zustand.laeuft;
  inp.setAttribute("aria-label", "Bezeichnung für " + d.name);
  inp.addEventListener("change", () => {
    const v = nrSauber(inp.value);
    d.nr = v || null; d.manuell = true;
    if (v && !d.fehler) d.aktiv = true;
    zustand.doppeltBestaetigt = false;
    sortiereEintraege(); tabelleZeichnen(); vzZeichnen();
  });
  const name = el("span", "dz-name", d.name);
  const seiten = el("span", "dz-seiten");
  if (d.fehler) seiten.textContent = "";
  else if (d.seiten == null) { seiten.appendChild(el("span", "skelett")); seiten.appendChild(el("span", "nur-sr", "Seitenzahl wird gelesen")); }
  else seiten.textContent = `${d.seiten} S.`;
  kopf.append(inp, name, seiten);

  const info = el("div", "dz-info");
  const st = stempelVorschau(d, e);
  if (!d.fehler && st && e.seiten !== "keine") {
    const z = el("span", null, "Stempel: ");
    z.appendChild(el("span", "stempeltext", st));
    info.appendChild(z);
  }
  if (d.schriftsatz) info.appendChild(el("span", "dz-schriftsatz", `Schriftsatz: ${d.schriftsatz}`));
  if (namen.has(d)) {
    const nn = el("span", "neuer-name", "→ " + namen.get(d));
    nn.title = "Name der gestempelten Datei";
    info.appendChild(nn);
  }
  if (!info.childNodes.length) info.hidden = true;

  const zh = el("div", "zh");
  haupt.append(kopf, info, zh);
  zhFuellen(zh, d, e, i);
  li.append(wahl, vbBox, haupt);
  return li;
}

// Hauptknopf: „Stempeln und speichern“ (Ordner) bzw. „… herunterladen“; bei doppelten Bezeichnungen „Trotzdem …“
function knopfSetzen(e, dop) {
  const knopf = $("btn-start");
  const verb = e.seiten === "keine" ? "Einbrennen" : "Stempeln";
  const ziel = zustand.modus === "ordner" ? "speichern" : "herunterladen";
  const aktiv = zustand.eintraege.filter(d => wirksam(d, e)).length;
  if (zustand.laeuft) return;
  knopf.disabled = aktiv === 0;
  knopf.textContent = dop.size && !zustand.doppeltBestaetigt ? `Trotzdem ${verb.toLowerCase()}` : `${verb} und ${ziel}`;
}

// ---------- Vorschaubilder: erste Seite mit Stempel ----------
// Gerendert wird nur, was sichtbar ist, eines nach dem anderen und erst kurz nach der letzten Änderung.
const VB_BREITE = 46;                       // CSS-Pixel in der Liste (wie .vb-knopf)
const vb = { beobachter: null, sichtbar: new Set(), knoepfe: new Map(), hinweise: new Map(), timer: null, laeuft: false, nochmal: false, gross: null, grossEintrag: null };
const pixelDichte = () => Math.min(3, window.devicePixelRatio || 1);

// Stempelnummer, die beim Stempeln tatsächlich gesetzt würde (null: kein Stempel)
function vbNr(d, e) { return wirksam(d, e) && e.seiten !== "keine" ? d.nr : null; }
function vbSchluessel(d, e) {
  return JSON.stringify([vbNr(d, e), d.versatzMm || 0, e.vorsatz, e.schrift, e.fett, e.schriftgroesse, e.farbe, e.position,
    e.randObenMm, e.randSeiteMm, e.rahmen, e.weissesFeld, e.seiten, e.einseitigOhneNummer, e.einbrennen]);
}
function vbFreigeben(d) {
  if (d.vb) URL.revokeObjectURL(d.vb);
  d.vb = null; d.vbKey = null;
}
function vbRendern(d, e, breitePx, vorrang = 2) {
  const nr = vbNr(d, e);
  return auftrag("vorschau", { quelle: d.quelle, nr, e, schriftPfad: nr ? schriftPfad(e) : null, breitePx, versatz: d.versatzMm || 0 }, vorrang);
}

// ---------- Überdeckung: Stempel auf vorhandenem Inhalt ----------
// d.ueber: Seite (1-basiert), auf der der Stempel Inhalt überdeckt, 0 = frei, null = noch nicht geprüft
function ueberSchluessel(d, e) {
  const nr = vbNr(d, e);
  if (!nr || d.fehler) return null;
  return JSON.stringify([nr, d.versatzMm || 0, e.vorsatz, e.schrift, e.fett, e.schriftgroesse, e.position,
    e.randObenMm, e.randSeiteMm, e.rahmen, e.weissesFeld, e.seiten, e.einseitigOhneNummer]);
}
function ueberAktuell(d, e) {
  const k = ueberSchluessel(d, e);
  return k !== null && d.ueberKey === k ? d.ueber : null;
}

function zhFuellen(zh, d, e, i) {
  // Fokus behalten, wenn das Prüfergebnis die Bedienelemente neu aufbaut
  const fokus = zh.contains(document.activeElement) ? document.activeElement.id : null;
  zhAufbauen(zh, d, e, i);
  if (fokus && $(fokus)) $(fokus).focus();
}

const WAS_TUN = {
  "passwortgeschützt": "Öffnen Sie die Datei in Ihrem PDF-Programm, entfernen Sie den Kennwortschutz und speichern Sie eine Kopie. Diese Kopie können Sie hier stempeln.",
  "nicht lesbar": "Die Datei ist beschädigt oder kein PDF. Öffnen Sie sie und speichern Sie sie erneut als PDF (z.B. über „Drucken“ und „Als PDF speichern“).",
};

// Warnungen einer Zeile (für Chips und Zähler)
function zeilenWarnungen(d, e, dop) {
  const w = [];
  if (d.fehler || d.seiten == null) return w;
  const keine = e.seiten === "keine";
  if (d.gestempelt && d.gestempeltAus && !keine) w.push("gestempelt");
  if (!keine && !d.nr) w.push("nr");
  if (!keine && d.nr && wirksam(d, e) && dop.has(d.nr)) w.push("doppelt");
  if (ueberAktuell(d, e)) w.push("ueber");
  return w;
}

function zhAufbauen(zh, d, e, i) {
  zh.textContent = "";
  zh.dataset.i = i;
  const zeile = (...teile) => { const z = el("div", "zh-eintrag"); z.append(...teile); zh.appendChild(z); return z; };
  const aktion = (text, id, label, fn) => {
    const k = el("button", "textknopf klein", text);
    k.type = "button"; k.id = id; k.disabled = zustand.laeuft;
    k.setAttribute("aria-label", label);
    k.addEventListener("click", fn);
    return k;
  };
  // während und nach dem Stempeln: Fortschritt je Datei
  if (d.lauf === "wartet") { zeile(chip("info", "wartet")); return; }
  if (d.lauf === "arbeit") { zeile(chip("info", e.seiten === "keine" ? "wird eingebrannt …" : "wird gestempelt …")); return; }
  if (d.lauf === "fertig") { zeile(chip("ok", e.seiten === "keine" ? "eingebrannt" : "gestempelt")); return; }
  if (d.lauf === "fehler") { zeile(chip("fehler", "nicht verarbeitet, siehe Protokoll")); return; }

  if (d.fehler) {
    zeile(chip("fehler", `${d.fehler}, wird übersprungen`));
    if (WAS_TUN[d.fehler]) {
      const det = el("details", "was-tun");
      det.append(el("summary", null, "Was tun?"), el("p", null, WAS_TUN[d.fehler]));
      zh.appendChild(det);
    }
    return;
  }
  if (d.seiten == null) { zeile(chip("info", "wird gelesen …")); return; }

  const e2 = e, keine = e.seiten === "keine";
  const dop = doppelte(e2);
  const warn = zeilenWarnungen(d, e2, dop);
  const anzeige = d.nr ? B().anzeige(d.nr) : "";

  if (d.frueher) {
    const c = chip("info", d.frueher);
    c.title = d.frueherQuelle ? `Steht schon im bisherigen Verzeichnis „${d.frueherQuelle}“.` : d.schriftsatz ? `Gehört zum älteren Schriftsatz „${d.schriftsatz}“.` : "";
    if (d.frueherAus) zeile(c, aktion(e.seiten === "keine" ? "trotzdem einbrennen" : "trotzdem stempeln", "frueher-" + i, `${d.name} trotzdem ${e.seiten === "keine" ? "einbrennen" : "stempeln"}`, () => {
      d.frueherAus = false; d.vonHand = true; d.aktiv = true; zustand.doppeltBestaetigt = false; tabelleZeichnen();
      const k = $("akt-" + zustand.eintraege.indexOf(d)); if (k) k.focus();
    }));
    else zeile(c);
  }
  if (d.gestempelt) {
    const titel = `Auf Seite 1 steht schon „${d.gestempelt}“ (oben auf der Seite oder als Stempel-Kommentar).`;
    if (warn.includes("gestempelt")) {
      const c = chip("warn", "bereits gestempelt?"); c.classList.add("gestempelt"); c.title = titel;
      zeile(c, aktion("trotzdem stempeln", "trotzdem-" + i, `${d.name} trotzdem stempeln`, () => {
        d.gestempeltAus = false; d.frueherAus = false; d.vonHand = true; d.aktiv = true; zustand.doppeltBestaetigt = false; tabelleZeichnen();
        const k = $("akt-" + zustand.eintraege.indexOf(d)); if (k) k.focus();
      }));
    } else {
      const c = chip("info", keine ? "bereits gestempelt, wird eingebrannt" : "bereits gestempelt?"); c.classList.add("gestempelt"); c.title = titel;
      zeile(c);
    }
  }
  if (warn.includes("nr")) {
    zeile(chip("warn", "Bezeichnung fehlt"), aktion("jetzt eintragen", "eintragen-" + i, `Bezeichnung für ${d.name} jetzt eintragen`, () => $("nr-" + i).focus()));
  }
  if (warn.includes("doppelt")) {
    zeile(chip("warn", `${anzeige} doppelt vergeben`), aktion("ändern", "aendern-" + i, `Bezeichnung ${anzeige} für ${d.name} ändern`, () => { $("nr-" + i).focus(); $("nr-" + i).select(); }));
  }
  const ueber = ueberAktuell(d, e2);
  const versatz = d.versatzMm || 0;
  if (vbNr(d, e2) && (ueber || versatz)) {
    const teile = [];
    if (ueber) { const c = chip("warn", "überdeckt Inhalt"); c.title = `Der Stempel liegt auf Seite ${ueber} über Text oder Grafik.`; teile.push(c); }
    teile.push(aktion("+5 mm", "tiefer-" + i, `Stempel für ${d.name} 5 mm tiefer setzen`, () => versatzSetzen(d, versatz + 5, "tiefer-" + i)));
    const lab = el("label", "versatz");
    lab.append("tiefer ");
    const inp = document.createElement("input");
    inp.type = "number"; inp.min = "0"; inp.max = "150"; inp.step = "1"; inp.id = "versatz-" + i;
    inp.value = String(versatz); inp.disabled = zustand.laeuft;
    inp.setAttribute("aria-label", "Stempel tiefer setzen in mm: " + d.name);
    inp.addEventListener("change", () => versatzSetzen(d, inp.value, inp.id));
    lab.append(inp, " mm");
    teile.push(lab);
    zeile(...teile);
  }
  if (!warn.length) {
    if (wirksam(d, e2)) zeile(chip("ok", "bereit"));
    else if (!d.aktiv) zeile(chip("info", "nicht ausgewählt"));
  }
}

// Zähler in der Aktionsleiste: „7 bereit, 1 Warnung, 1 übersprungen“
function zaehlerSetzen(e) {
  if (zustand.laeuft || $("status").dataset.fest) return;
  if (!zustand.eintraege.length) { statusSetzen(zustand.quelleGewaehlt ? "Keine PDF-Dateien gefunden." : ""); return; }
  const dop = doppelte(e);
  const bereit = zustand.eintraege.filter(d => wirksam(d, e)).length;
  const warn = zustand.eintraege.filter(d => zeilenWarnungen(d, e, dop).length).length;
  const weg = zustand.eintraege.filter(d => d.fehler).length;
  const lesen = zustand.eintraege.filter(d => !d.fehler && d.seiten == null).length;
  const gesamt = zustand.eintraege.length;
  const teile = [`${bereit} von ${gesamt} ${bereit === 1 ? "wird" : "werden"} ${e.seiten === "keine" ? "eingebrannt" : "gestempelt"}`];
  if (warn) teile.push(`${warn} ${warn === 1 ? "Warnung" : "Warnungen"}`);
  if (weg) teile.push(`${weg} übersprungen`);
  if (lesen) teile.push(`${lesen} ${lesen === 1 ? "wird" : "werden"} gelesen`);
  statusSetzen(teile.join(", "));
}

function zeileAktualisieren(d) {
  const zh = vb.hinweise.get(d);
  if (zh && zh.isConnected) zhFuellen(zh, d, formularLesen(), +zh.dataset.i);
}

function versatzSetzen(d, wert, fokusId) {
  const v = Math.round(Math.min(150, Math.max(0, parseFloat(String(wert).replace(",", ".")) || 0)));
  d.versatzMm = v;
  tabelleZeichnen();
  const f = $(fokusId);
  if (f) f.focus();
}

function vbZelle(d, e) {
  const k = document.createElement("button");
  k.type = "button"; k.className = "vb-knopf";
  k.setAttribute("aria-label", "Vorschau vergrößern: " + d.name);
  k.disabled = !!d.fehler;
  const img = document.createElement("img"); img.alt = "";
  k.appendChild(img);
  vbBildSetzen(k, d, e);
  k.addEventListener("click", () => grossZeigen(d));
  return k;
}
function vbBildSetzen(k, d, e) {
  const img = k.firstChild;
  if (d.vb) { if (img.getAttribute("src") !== d.vb) img.src = d.vb; } else img.removeAttribute("src");
  k.classList.toggle("leer", !d.vb);
  k.classList.toggle("veraltet", !!d.vb && d.vbKey !== vbSchluessel(d, e));
}

function vbBeobachten() {
  if (vb.beobachter) vb.beobachter.disconnect();
  vb.sichtbar.clear();
  vb.knoepfe.clear();
  vb.hinweise.clear();
  vb.zuEintrag = new WeakMap();
  const knoepfe = [...document.querySelectorAll("#zeilen .vb-knopf")];
  knoepfe.forEach((k, i) => { const d = zustand.eintraege[i]; if (d) { vb.knoepfe.set(d, k); vb.zuEintrag.set(k, d); } });
  document.querySelectorAll("#zeilen .zh").forEach((zh, i) => { const d = zustand.eintraege[i]; if (d) vb.hinweise.set(d, zh); });
  if (!("IntersectionObserver" in window)) {
    for (const d of vb.knoepfe.keys()) vb.sichtbar.add(d);
    vbPlanen();
    return;
  }
  // ohne eigenes root: Zeilen, die im Tabellen-Rollbereich verdeckt sind, gelten als nicht sichtbar
  vb.beobachter = new IntersectionObserver(eintraege => {
    for (const x of eintraege) {
      const d = vb.zuEintrag.get(x.target);
      if (!d) continue;
      if (x.isIntersecting) vb.sichtbar.add(d); else vb.sichtbar.delete(d);
    }
    vbPlanen();
  }, { rootMargin: "100px 0px" });
  knoepfe.forEach(k => vb.beobachter.observe(k));
}

// Nur eine ersetzte Zeile neu beobachten (statt alle)
function vbZeileBeobachten(d, li) {
  const alt = vb.knoepfe.get(d);
  const k = li.querySelector(".vb-knopf"), zh = li.querySelector(".zh");
  if (k) { vb.knoepfe.set(d, k); if (vb.zuEintrag) vb.zuEintrag.set(k, d); }
  if (zh) vb.hinweise.set(d, zh);
  if (vb.beobachter) {
    if (alt) vb.beobachter.unobserve(alt);
    if (k) vb.beobachter.observe(k);
  } else if (!("IntersectionObserver" in window)) {
    vb.sichtbar.add(d);
    vbPlanen();
  }
}

function vbPlanen(ms = 250) {
  clearTimeout(vb.timer);
  vb.timer = setTimeout(vbAbarbeiten, ms);
}

async function vbAbarbeiten() {
  if (vb.laeuft) { vb.nochmal = true; return; }
  vb.laeuft = true;
  try {
    for (;;) {
      if (zustand.laeuft) break;            // beim Stempeln hat das Stempeln Vorrang
      const e = formularLesen();
      const d = zustand.eintraege.find(x => vb.sichtbar.has(x) && !x.fehler && x.vbKey !== vbSchluessel(x, e));
      if (!d) {
        // danach die Überdeckung für alle Zeilen prüfen (auch nicht sichtbare)
        const u = zustand.eintraege.find(x => { const k = ueberSchluessel(x, e); return k !== null && x.ueberKey !== k; });
        if (!u) break;
        const key = ueberSchluessel(u, e);
        let seite = 0;
        try { seite = await auftrag("ueberdeckung", { quelle: u.quelle, nr: vbNr(u, e), e, schriftPfad: schriftPfad(e), versatz: u.versatzMm || 0 }, 3); }
        catch (_) { seite = 0; }
        if (!zustand.eintraege.includes(u)) continue;
        u.ueber = seite; u.ueberKey = key;
        const zh = vb.hinweise.get(u);
        const jetzt = formularLesen();
        if (zh && zh.isConnected) zhFuellen(zh, u, jetzt, +zh.dataset.i);
        zaehlerSetzen(jetzt);
        await new Promise(r => setTimeout(r, 0));
        continue;
      }
      const key = vbSchluessel(d, e);
      let url = null;
      try {
        const r = await vbRendern(d, e, Math.round(VB_BREITE * pixelDichte()));
        url = URL.createObjectURL(new Blob([r.png], { type: "image/png" }));
      } catch (_) { /* ohne Bild weiter */ }
      if (!zustand.eintraege.includes(d)) { if (url) URL.revokeObjectURL(url); continue; }   // Liste inzwischen ersetzt
      vbFreigeben(d);
      d.vb = url; d.vbKey = key;
      const k = vb.knoepfe.get(d);
      if (k && k.isConnected) vbBildSetzen(k, d, formularLesen());
      await new Promise(r => setTimeout(r, 0));
    }
  } catch (_) {
    // PDF-Engine nicht geladen: keine Vorschau
  } finally {
    vb.laeuft = false;
    if (vb.nochmal) { vb.nochmal = false; vbPlanen(0); }
  }
}

function grossFreigeben() {
  if (vb.gross) URL.revokeObjectURL(vb.gross);
  vb.gross = null;
}
async function grossZeigen(d) {
  const dlg = $("gross"), img = $("gross-bild"), hinweis = $("gross-hinweis");
  vb.grossEintrag = d;
  $("gross-titel").textContent = d.name;
  grossFreigeben();
  if (d.vb) img.src = d.vb; else img.removeAttribute("src");
  hinweis.textContent = "Erstelle Vorschau …";
  if (!dlg.open) { dlg.showModal(); $("gross-zu").focus(); }   // Fokus in den Dialog
  const e = formularLesen();
  try {
    const breite = Math.round(Math.min(860, window.innerWidth - 64) * pixelDichte());
    const r = await vbRendern(d, e, breite, 0);
    if (vb.grossEintrag !== d || !dlg.open) return;
    vb.gross = URL.createObjectURL(new Blob([r.png], { type: "image/png" }));
    img.src = vb.gross;
    hinweis.textContent = !vbNr(d, e)
      ? (e.seiten === "keine" ? `Seite 1 von ${r.seiten}. Es wird kein Stempel gesetzt.` : `Seite 1 von ${r.seiten}. Diese Datei ist nicht ausgewählt und wird nicht gestempelt.`)
      : `Seite 1 von ${r.seiten}, so wie sie mit den aktuellen Einstellungen gestempelt wird.`;
  } catch (err) {
    if (vb.grossEintrag === d) hinweis.textContent = "Keine Vorschau möglich: " + (err.message || err);
  }
}

// Neue Dateinamen für das Ergebnis (nur mit „Dateinamen vereinheitlichen“): Map Eintrag -> Name
// Fortlaufende Nummer (DE) in Sortierreihenfolge der ausgewählten Dateien; ohne Bezeichnung bleibt der Name.
function zielNamen(e) {
  const namen = new Map();
  if (!e.dateinamen) return namen;
  const liste = zustand.eintraege.filter(d => wirksam(d, e) && d.nr);
  const stellen = liste.length > 99 ? 3 : 2;
  const roh = liste.map((d, i) => dateinameVereinheitlicht(d.name, d.nr, zustand.recht, i + 1, stellen));
  namenEindeutig(roh).forEach((n, i) => namen.set(liste[i], n));
  return namen;
}

function statusSetzen(text, art, fest) {
  const s = $("status");
  s.textContent = text;
  s.className = "status" + (art ? " " + art : "");
  if (fest) s.dataset.fest = "1"; else delete s.dataset.fest;
}
function log(text) {
  const l = $("log");
  l.textContent += text + "\n";
  l.scrollTop = l.scrollHeight;
}

// ---------- Dateien übernehmen ----------

async function uebernehmen(liste, modus, ordner, ordnerName) {
  liste.sort((a, b) => a.name.localeCompare(b.name, "de"));
  for (const d of zustand.eintraege) vbFreigeben(d);
  // Unterordner = Schriftsätze, nach Datum bzw. Name; vorausgewählt ist nur der neueste (und lose PDFs im Ordner)
  const ordnerSchriftsatz = new Map();
  for (const x of liste) if (x.unterordner && !ordnerSchriftsatz.has(x.unterordner)) ordnerSchriftsatz.set(x.unterordner, schriftsatzAusOrdner(x.unterordner));
  const neuester = [...ordnerSchriftsatz.entries()].sort((a, b) => (a[1].schluessel < b[1].schluessel ? -1 : a[1].schluessel > b[1].schluessel ? 1 : 0)).map(x => x[0]).pop();
  zustand.eintraege = liste.map(({ name, quelle, unterordner }) => {
    const ss = unterordner ? ordnerSchriftsatz.get(unterordner) : null;
    const frueher = !!unterordner && unterordner !== neuester;
    return {
      name, nr: erkenneNummer(name, zustand.recht), manuell: false, aktiv: true, seiten: null, quelle, fehler: null,
      unterordner: unterordner || null, schriftsatz: ss ? ss.text : null,
      frueher: frueher ? "älterer Schriftsatz" : null, frueherAus: frueher,
    };
  });
  imVerzeichnisMarkieren();
  zustand.modus = modus;
  zustand.ordner = ordner || null;
  zustand.doppeltBestaetigt = false;
  zustand.quelleGewaehlt = true;
  zustand.ergebnis = null;
  zustand.ordnerName = ordnerName || null;
  sortiereEintraege();
  delete $("status").dataset.fest;
  $("balken-box").hidden = true;
  hinweisWeg();
  ansichtSetzen(true);
  ansage(liste.length ? `${liste.length} ${liste.length === 1 ? "PDF" : "PDFs"} geladen.` : "Keine PDF-Dateien gefunden.");

  const z = $("ordnerzeile");
  z.hidden = false;
  z.textContent = "";
  const st = document.createElement("strong");
  st.textContent = ordnerName || `${liste.length} ${liste.length === 1 ? "Datei" : "Dateien"}`;
  z.append(st, document.createTextNode(modus === "ordner"
    ? " – das Ergebnis wird direkt in einem Unterordner dieses Ordners gespeichert."
    : " – das Ergebnis kommt als Download."));
  if (ordnerSchriftsatz.size > 1) {
    z.append(` ${ordnerSchriftsatz.size} Schriftsatz-Ordner erkannt, neuester: „${ordnerSchriftsatz.get(neuester).text}“. PDFs älterer Schriftsätze sind nicht vorausgewählt.`);
  } else if (ordnerSchriftsatz.size === 1) {
    z.append(` Schriftsatz-Ordner „${ordnerSchriftsatz.get(neuester).text}“ erkannt.`);
  }
  quelleZeileSetzen();

  vzZeichnen();
  if (!liste.length) { statusSetzen("Keine PDF-Dateien gefunden.", null, true); tabelleZeichnen(); return; }
  tabelleZeichnen();
  // Die Zeilen stehen sofort da; die Dateien warten in der Warteschlange, bis die PDF-Engine bereit ist.
  const liste0 = zustand.eintraege;
  const warten = setTimeout(() => { if (!arbeit.engineBereit && zustand.eintraege === liste0) statusSetzen("PDF-Engine wird vorbereitet …"); }, 400);
  let engineFehler = false;
  await Promise.all(liste0.map(d => auftrag("lesen", { quelle: d.quelle }, 1).then(r => {
    if (r.fehler) { d.fehler = r.fehler; d.aktiv = false; }
    else {
      d.seiten = r.seiten;
      // schon gestempelt? Dann beim Stempeln standardmäßig abgewählt (siehe wirksam)
      d.gestempelt = r.gestempelt || null;
      d.gestempeltAus = !!d.gestempelt;
    }
  }, err => {
    if (err && err.engine) engineFehler = true;
    else { d.fehler = "nicht lesbar"; d.aktiv = false; }
  }).then(() => { if (zustand.eintraege === liste0) zeileErsetzen(d); })));
  clearTimeout(warten);
  if (zustand.eintraege !== liste0) return;
  if (engineFehler) {
    hinweisZeigen("Die PDF-Engine konnte nicht geladen werden.", "Bitte laden Sie die Seite neu. Ihre Dateien bleiben unverändert.");
    statusSetzen("Die PDF-Engine konnte nicht geladen werden.", "fehler", true);
    return;
  }
  tabelleNeuWennRuhig();
}

// Eine Zeile neu aufbauen, sobald ihre Datei gelesen ist (ohne Eingaben in anderen Zeilen zu stören)
function zeileErsetzen(d) {
  const i = zustand.eintraege.indexOf(d);
  const alt = $("zeilen").children[i];
  if (!alt) return;
  const e = formularLesen();
  if (alt.contains(document.activeElement)) {
    const s = alt.querySelector(".dz-seiten");
    if (s) s.textContent = d.fehler ? "" : (d.seiten != null ? `${d.seiten} S.` : "");
    zeileAktualisieren(d);
  } else {
    const neu = zeileBauen(d, e, i, zielNamen(e));
    alt.replaceWith(neu);
    vbZeileBeobachten(d, neu);
  }
  zaehlerSetzen(e);
  knopfSetzen(e, doppelte(e));
}
// Ganze Liste neu, aber nicht mitten in einer Eingabe
function tabelleNeuWennRuhig() {
  const a = document.activeElement;
  if (a && $("zeilen").contains(a) && a.tagName === "INPUT" && a.type !== "checkbox") {
    a.addEventListener("blur", () => setTimeout(tabelleZeichnen, 0), { once: true });
  } else {
    tabelleZeichnen();
  }
}

// Ordner lesen: PDFs oben und in Unterordnern (je ein Schriftsatz), dazu Word-Dateien (bisheriges Verzeichnis).
// Der Ergebnis-Unterordner (z.B. „gestempelt“) und versteckte Ordner werden ignoriert.
function ordnerIgnorieren(name) {
  const n = String(name).toLowerCase();
  return n.startsWith(".") || n === (formularLesen().zielordner || "").toLowerCase() || n === "gestempelt";
}
const istPdf = n => /\.pdf$/i.test(n);
const istDocx = n => /\.docx$/i.test(n) && !n.startsWith("~$");

async function ordnerLesen(handle) {
  const pdfs = [], docx = [];
  for await (const [name, h] of handle.entries()) {
    if (h.kind === "file") {
      if (istPdf(name)) pdfs.push({ name, quelle: h });
      else if (istDocx(name)) docx.push({ name, quelle: h });
    } else if (h.kind === "directory" && !ordnerIgnorieren(name)) {
      for await (const [n2, h2] of h.entries()) if (h2.kind === "file" && istPdf(n2)) pdfs.push({ name: n2, quelle: h2, unterordner: name });
    }
  }
  return { pdfs, docx };
}

async function ordnerWaehlen() {
  if (!window.showDirectoryPicker) { $("in-ordner").click(); return; }
  let ordner;
  try {
    ordner = await window.showDirectoryPicker({ id: "beilagenstempler", mode: "readwrite" });
  } catch (err) {
    if (err && err.name === "AbortError") return;
    $("in-ordner").click();
    return;
  }
  const { pdfs, docx } = await ordnerLesen(ordner);
  await uebernehmen(pdfs, "ordner", ordner, ordner.name);
  await docxAusOrdner(docx);
}

// Dateien aus einem Eingabefeld; beim Ordner-Feld zählen PDFs oben und eine Ebene tiefer (Schriftsatz-Ordner)
function dateienAusInput(files, ordnerModus) {
  const pdfs = [], docx = [];
  for (const f of files) {
    const teile = f.webkitRelativePath ? f.webkitRelativePath.split("/") : [f.name];
    if (ordnerModus && teile.length > 3) continue;
    const unterordner = ordnerModus && teile.length === 3 ? teile[1] : null;
    if (unterordner && ordnerIgnorieren(unterordner)) continue;
    if (istPdf(f.name)) pdfs.push(unterordner ? { name: f.name, quelle: f, unterordner } : { name: f.name, quelle: f });
    else if (istDocx(f.name) && !unterordner) docx.push({ name: f.name, quelle: f });
  }
  return { pdfs, docx };
}

// Schreibrecht für einen Ordner: beim Ordner-Dialog schon erteilt, beim Hineinziehen fragt der Browser einmal nach
async function ordnerSchreibrecht(fragen) {
  const h = zustand.ordner;
  if (!h) return false;
  try {
    if (!h.queryPermission) return true;
    if (await h.queryPermission({ mode: "readwrite" }) === "granted") return true;
    if (!fragen || !h.requestPermission) return false;
    return (await h.requestPermission({ mode: "readwrite" })) === "granted";
  } catch (_) {
    return false;
  }
}

async function inOrdnerSchreiben(ordner, name, inhalt) {
  const fh = await ordner.getFileHandle(name, { create: true });
  const w = await fh.createWritable();
  await w.write(inhalt);
  await w.close();
}

function herunterladen(inhalt, name, typ) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(inhalt instanceof Blob ? inhalt : new Blob([inhalt], { type: typ }));
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// ---------- Stempeln ----------
async function starten() {
  if (zustand.laeuft) return;
  const e = formularLesen();
  if (!e.zielordner || /[\\/:*?"<>|]/.test(e.zielordner) || /^\.+$/.test(e.zielordner)) {
    statusSetzen("Bitte einen gültigen Namen für den Unterordner angeben.", "warnung", true); return;
  }
  const auftraege = zustand.eintraege.filter(d => wirksam(d, e));
  const namen = zielNamen(e);
  for (const d of zustand.eintraege) d.lauf = null;
  for (const d of auftraege) d.lauf = "wartet";
  if (!auftraege.length) return;
  if (doppelte(e).size) zustand.doppeltBestaetigt = true;

  // zuerst (solange der Klick als Nutzeraktion gilt) das Schreibrecht klären
  const schreiben = zustand.modus === "ordner" && await ordnerSchreibrecht(true);

  zustand.laeuft = true;
  $("btn-start").disabled = true;
  $("btn-ordner").disabled = true;
  tabelleZeichnen();
  $("log").textContent = "";
  $("balken").style.width = "0";
  $("balken-box").hidden = false;

  try {
    await auftrag("bereit", {}, 0);
  } catch (_) {
    hinweisZeigen("Die PDF-Engine oder die Schrift konnte nicht geladen werden.", "Bitte laden Sie die Seite neu. Ihre Dateien bleiben unverändert.");
    statusSetzen("Die PDF-Engine oder die Schrift konnte nicht geladen werden.", "fehler", true);
    fertig(); return;
  }

  let zielOrdner = null;
  if (schreiben) {
    try { zielOrdner = await zustand.ordner.getDirectoryHandle(e.zielordner, { create: true }); }
    catch (err) {
      log(`Kein Schreibzugriff auf den Ordner (${err.message || err}), Ergebnis kommt als Download.`);
      hinweisZeigen("Kein Schreibzugriff auf den Ordner.", "Das Ergebnis kommt deshalb als Download.");
    }
  } else if (zustand.modus === "ordner") {
    hinweisZeigen("Kein Schreibzugriff auf den Ordner.", "Das Ergebnis kommt deshalb als Download.");
  }
  const ergebnisse = [];
  const ergebnisListe = [];   // für den Fertig-Bildschirm

  let ok = 0, fehler = 0;
  for (let i = 0; i < auftraege.length; i++) {
    const d = auftraege[i];
    statusSetzen(`${e.seiten === "keine" ? "Brenne ein" : "Stempele"} ${i + 1} von ${auftraege.length}: ${d.name}`);
    d.lauf = "arbeit"; zeileAktualisieren(d);
    await new Promise(r => setTimeout(r, 0));
    try {
      const r = await auftrag("stempeln", { quelle: d.quelle, nr: d.nr, e, schriftPfad: e.seiten === "keine" ? null : schriftPfad(e), versatz: e.seiten === "keine" ? 0 : (d.versatzMm || 0) }, 0);
      const ziel = namen.get(d) || d.name;
      const pfad = d.unterordner ? `${d.unterordner}/${ziel}` : ziel;
      if (zielOrdner) await inOrdnerSchreiben(d.unterordner ? await zielOrdner.getDirectoryHandle(d.unterordner, { create: true }) : zielOrdner, ziel, r.bytes);
      else ergebnisse.push({ name: pfad, bytes: r.bytes });
      ok++;
      d.lauf = "fertig";
      ergebnisListe.push({ name: pfad, original: d.unterordner ? `${d.unterordner}/${d.name}` : d.name, seiten: r.seiten, annots: r.annots, versatz: e.seiten === "keine" ? 0 : (d.versatzMm || 0) });
      const was = e.seiten === "keine" ? "eingebrannt" : `${e.vorsatz}${d.nr}` + (d.versatzMm ? ` (${d.versatzMm} mm tiefer)` : "");
      log(`${was.padEnd(18)} ${String(r.seiten).padStart(3)} S.${r.annots ? `, ${r.annots} Kommentare eingebrannt` : ""}   ${d.name}${ziel !== d.name ? ` → ${ziel}` : ""}`);
    } catch (err) {
      fehler++;
      d.lauf = "fehler";
      ergebnisListe.push({ original: d.name, fehler: err.message || String(err) });
      log(`FEHLER  ${d.name}: ${err.message || err}`);
    }
    zeileAktualisieren(d);
    $("balken").style.width = `${((i + 1) / auftraege.length) * 100}%`;
  }

  let wo = `im Unterordner „${e.zielordner}“ gespeichert`;
  let download = null;   // für „Erneut herunterladen“, nur im Speicher dieser Seite
  if (!zielOrdner && ergebnisse.length === 1) {
    download = { daten: new Blob([ergebnisse[0].bytes], { type: "application/pdf" }), name: ergebnisse[0].name.split("/").pop() };
    herunterladen(download.daten, download.name, "application/pdf");
    wo = `als „${download.name}“ heruntergeladen`;
  } else if (!zielOrdner && ergebnisse.length) {
    statusSetzen("Erstelle ZIP-Datei …");
    const zip = new JSZip();
    for (const r of ergebnisse) zip.file(r.name, r.bytes);
    download = { daten: await zip.generateAsync({ type: "blob" }), name: `${B().mehrzahl}_${heuteIso()}.zip` };
    herunterladen(download.daten, download.name, "application/zip");
    wo = `als ${download.name} heruntergeladen`;
  }
  ergebnisse.length = 0;

  statusSetzen(`Fertig: ${ok} PDFs ${wo}${fehler ? `, ${fehler} übersprungen (siehe Protokoll)` : ""}.`, fehler ? "warnung" : "ok", true);
  zustand.ergebnis = { ok, fehler, gesamt: auftraege.length, wo, ziel: zielOrdner ? "ordner" : "download", zielordner: e.zielordner,
                       keine: e.seiten === "keine", liste: ergebnisListe, download };
  fertig();
  fertigZeigen();
}

function fertig() {
  zustand.laeuft = false;
  $("btn-ordner").disabled = false;
  tabelleZeichnen();
}

// ---------- Zustand FERTIG ----------
function fertigZeigen() {
  const g = zustand.ergebnis;
  if (!g) return;
  const b = B();
  const was = g.keine ? "eingebrannt" : "gestempelt";
  const wort = n => (n === 1 ? b.einzahl : b.mehrzahl);
  const titel = !g.ok ? `Keine Datei ${was}`
    : g.fehler ? `${g.ok} von ${g.gesamt} ${wort(g.gesamt)} ${was}`
    : `${g.ok} ${wort(g.ok)} ${was}`;
  $("h-fertig").textContent = titel;
  $("fertig-haken").hidden = !g.ok;
  $("fertig-fehlt").hidden = !!g.ok;
  const wo = g.ziel === "ordner"
    ? `Gespeichert im Unterordner „${g.zielordner}“${zustand.ordnerName ? ` von „${zustand.ordnerName}“` : ""}.`
    : g.download ? `${g.download.name.endsWith(".zip") ? "Als ZIP-Datei" : "Als PDF"} „${g.download.name}“ heruntergeladen.` : "";
  $("fertig-wo").textContent = wo + (g.fehler ? ` ${g.fehler} ${g.fehler === 1 ? "Datei wurde" : "Dateien wurden"} übersprungen, siehe unten.` : "");
  $("btn-nochmal").hidden = !g.download;
  merkenKnopfSetzen();

  const ul = $("ergebnisliste");
  ul.textContent = "";
  for (const x of g.liste) {
    const li = el("li", x.fehler ? "erg-fehler" : null);
    if (x.fehler) {
      li.append(chip("fehler", "nicht verarbeitet"), el("span", "erg-name", x.original), el("span", "erg-info", x.fehler));
    } else {
      li.appendChild(el("span", "erg-name", x.name));
      const info = [`${x.seiten} S.`];
      if (x.versatz) info.push(`${x.versatz} mm tiefer`);
      if (x.annots) info.push(`${x.annots} ${x.annots === 1 ? "Kommentar" : "Kommentare"} eingebrannt`);
      if (x.name !== x.original) info.push(`aus „${x.original}“`);
      li.appendChild(el("span", "erg-info", info.join(", ")));
    }
    ul.appendChild(li);
  }
  $("protokoll").open = !!g.fehler;
  ansichtSetzen(true);
  ansage(`${titel}. ${wo}`);
}

function merkenKnopfSetzen() {
  $("btn-merken").hidden = zustand.merken;
  $("fertig-gemerkt").hidden = !zustand.merken;
}

// ---------- Beilagen- bzw. Anlagenverzeichnis ----------
function vzArtTexte() {
  const b = B();
  const gegner = zustand.vz.art === "gegner";
  $("h-vz").textContent = gegner ? "Verzeichnis Gegenseite (intern)" : b.verzeichnis;
  $("vz-zeichen-label").textContent = gegner ? b.intern : "Unser Zeichen";
  $("vz-neu-label").textContent = gegner ? "„Vorgelegt mit“ für neue Zeilen" : `„Vorgelegt mit“ für neue ${b.mehrzahl}`;
  $("vz-hinweis").textContent = gegner
    ? `Für das Verzeichnis der Gegenseite braucht es keine PDFs: Zeilen mit „+ Zeile“ oder als Bereich anlegen (z.B. ${b.bereichBeispiel}) und ausfüllen. Zum Fortschreiben öffnen Sie das bisherige Verzeichnis der Gegenseite (.docx).`
    : `Altes Verzeichnis hinein, neue ${b.mehrzahl} hinein, neues Verzeichnis heraus: Öffnen Sie Ihr bisheriges Word-Verzeichnis oder ziehen Sie es zusammen mit den neuen PDFs auf die Seite. Neue ${b.mehrzahl} werden angehängt und mit „neu“ markiert, alles andere bleibt, wie es ist. Ohne PDFs legen Sie Zeilen mit „+ Zeile“ oder als Bereich an.`;
}

function vzArtSetzen(art) {
  zustand.vz.art = art === "gegner" ? "gegner" : "eigen";
  const gegner = zustand.vz.art === "gegner";
  $("vz-karte").classList.toggle("vz-gegner", gegner);
  $(gegner ? "vz-art-gegner" : "vz-art-eigen").checked = true;
  vzArtTexte();
  vzStatus("");
  vzKopfMerken();
  vzZeichnen();
}

function buchstabenZuZahl(s) { let n = 0; for (const c of s) n = n * 26 + (c.charCodeAt(0) - 64); return n; }
function zahlZuBuchstaben(n) { let s = ""; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; }
function gegnerSortiert() { return [...zustand.vz.gegner].sort((a, b) => vergleiche(a.nr || null, b.nr || null)); }

function naechsteNr() {
  return naechsteNrAus(zustand.vz.gegner.map(e => e.nr), zustand.recht === "at" ? "1" : "");
}
// nächste Bezeichnung nach der höchsten vorhandenen (1, 2 … / K 1, K 2 … / A, B …); leer: Startwert
function naechsteNrAus(nrs, start) {
  const mitNr = nrs.filter(Boolean).sort(vergleiche);
  if (!mitNr.length) return start;
  const letzte = mitNr[mitNr.length - 1];
  let m;
  if (/^\d+$/.test(letzte)) return String(parseInt(letzte, 10) + 1);
  if ((m = /^([A-Z]{1,3}) (\d+)$/.exec(letzte))) return `${m[1]} ${parseInt(m[2], 10) + 1}`;
  if (/^[A-Z]{1,2}$/.test(letzte)) return zahlZuBuchstaben(buchstabenZuZahl(letzte) + 1);
  return "";
}

function beispielZeilen(liste, mitVorgelegt) {
  const tb = $("vz-zeilen");
  const vm = $("vz-neu").value.trim();
  for (const b of liste) {
    const tr = document.createElement("tr"); tr.className = "beispiel";
    const tdM = zelle(null);
    const m = document.createElement("span"); m.className = "marke"; m.textContent = "Beispiel"; tdM.appendChild(m);
    tr.append(zelle(B().anzeige(b.nr)), zelle(b.inhalt), zelle(mitVorgelegt ? vm : ""), tdM);
    tb.appendChild(tr);
  }
  $("vz-zaehler").textContent = "";
  vzKnoepfe(true);
}

function gegnerZeichnen() {
  const tb = $("vz-zeilen");
  tb.textContent = "";
  zustand.vz.gegner = gegnerSortiert();
  if (!zustand.vz.gegner.length) { beispielZeilen(B().gegnerBeispiele, true); return; }
  const z = {};
  for (const e of zustand.vz.gegner) if (e.nr) z[e.nr] = (z[e.nr] || 0) + 1;
  zustand.vz.gegner.forEach((e, i) => {
    const tr = document.createElement("tr");
    if (e.nr && z[e.nr] > 1) tr.classList.add("doppelt");
    const feld = (name, label, extra) => {
      // Inhalt und „Vorgelegt mit“ mehrzeilig (Absätze aus Word bleiben erhalten), die Bezeichnung einzeilig
      const inp = name === "nr" ? document.createElement("input") : vzTextfeld();
      if (name === "nr") inp.type = "text";
      inp.className = "vz-feld" + (name === "nr" ? "" : " mehrzeilig") + (extra ? " " + extra : ""); inp.id = `vzg-${name}-${i}`;
      inp.value = name === "nr" ? (e.nr ? B().anzeige(e.nr) : "") : (e[name] ?? "");
      inp.setAttribute("aria-label", `${label}, Zeile ${i + 1}`);
      if (name === "nr") inp.placeholder = B().gegnerPlatzhalter;
      inp.addEventListener("change", () => {
        if (name === "nr") { e.nr = nrSauber(inp.value); vzAutoSpeichern(); vzZeichnen(); }
        else { e[name] = mehrzeiligSauber(inp.value); vzAutoSpeichern(); }
      });
      const td = document.createElement("td"); td.appendChild(inp); return td;
    };
    const tdS = zelle(null);
    const x = document.createElement("button"); x.type = "button"; x.className = "weg"; x.textContent = "×";
    x.title = "Zeile entfernen"; x.setAttribute("aria-label", `Zeile ${i + 1} entfernen`);
    x.addEventListener("click", () => { zustand.vz.gegner.splice(i, 1); vzAutoSpeichern(); vzZeichnen(); });
    tdS.appendChild(x);
    tr.append(feld("nr", "Bezeichnung", "nr"), feld("inhalt", "Inhalt"), feld("vorgelegtMit", "Vorgelegt mit"), tdS);
    tb.appendChild(tr);
  });
  const doppelt = Object.keys(z).filter(k => z[k] > 1);
  $("vz-zaehler").textContent = `${zustand.vz.gegner.filter(e => e.nr).length} ${B().mehrzahl}` +
    (doppelt.length ? `, doppelt: ${doppelt.map(d => B().anzeige(d)).join(", ")}` : "");
  vzKnoepfe(!zustand.vz.gegner.some(e => e.nr));
  vzHoehenAnpassen();
}

function gegnerZeileNeu() {
  const nr = naechsteNr();
  zustand.vz.gegner.push({ nr, inhalt: "", vorgelegtMit: $("vz-neu").value.trim() });
  vzAutoSpeichern(); vzZeichnen();
  const idx = zustand.vz.gegner.findIndex(e => e.nr === nr && !e.inhalt);
  const ziel = $(`vzg-${nr ? "inhalt" : "nr"}-${idx >= 0 ? idx : zustand.vz.gegner.length - 1}`);
  if (ziel) ziel.focus();
}

function bereichFolge(vonRoh, bisRoh) {
  const von = nrSauber(vonRoh).toUpperCase(), bis = nrSauber(bisRoh).toUpperCase();
  const folge = [];
  let m, n;
  if (/^\d+$/.test(von) && /^\d+$/.test(bis)) {
    for (let i = parseInt(von, 10); i <= parseInt(bis, 10) && folge.length <= 300; i++) folge.push(String(i));
  } else if ((m = /^([A-Z]{1,3}) ?(\d{1,4})$/.exec(von)) && (n = /^(?:([A-Z]{1,3}) ?)?(\d{1,4})$/.exec(bis)) && (!n[1] || n[1] === m[1])) {
    for (let i = parseInt(m[2], 10); i <= parseInt(n[2], 10) && folge.length <= 300; i++) folge.push(`${m[1]} ${i}`);
  } else if (/^[A-Z]{1,2}$/.test(von) && /^[A-Z]{1,2}$/.test(bis)) {
    for (let i = buchstabenZuZahl(von); i <= buchstabenZuZahl(bis) && folge.length <= 300; i++) folge.push(zahlZuBuchstaben(i));
  }
  return folge.length > 300 ? [] : folge;
}

// Eigenes Verzeichnis ohne PDFs: Zeilen von Hand anlegen
function eigenZeileNeu() {
  const vorhanden = vzListe().map(e => e.nr);
  let nr = naechsteNrAus(vorhanden, zustand.recht === "at" ? "A" : "K 1");
  for (let k = 1; !nr || vorhanden.includes(nr); k++) nr = `X${k}`;
  zustand.vz.gespeichert.set(nr, { nr, inhalt: "", vorgelegtMit: $("vz-neu").value.trim(), datei: "" });
  vzAutoSpeichern(); vzZeichnen();
  const ziel = $(`vz-inhalt-${vzListe().findIndex(e => e.nr === nr)}`);
  if (ziel) ziel.focus();
}
function eigenBereich() {
  const folge = bereichFolge($("vz-von").value, $("vz-bis").value);
  if (!folge.length) { vzStatus(B().bereichFehler, "warnung"); return; }
  const vorhanden = new Set(vzListe().map(e => e.nr));
  const vm = $("vz-neu").value.trim();
  let neu = 0;
  for (const nr of folge) if (!vorhanden.has(nr)) { zustand.vz.gespeichert.set(nr, { nr, inhalt: "", vorgelegtMit: vm, datei: "" }); neu++; }
  vzStatus(neu ? `${neu} Zeilen angelegt.` : "Alle Zeilen in diesem Bereich gibt es schon.", neu ? "ok" : null);
  vzAutoSpeichern(); vzZeichnen();
}

function vzQuelleSetzen() {
  const gegner = zustand.vz.art === "gegner";
  $("vz-quelle").hidden = gegner;
  const n = zustand.eintraege.length;
  const q = zustand.vz.quelle ? ` Bisheriges Verzeichnis: „${zustand.vz.quelle}“.` : "";
  $("vz-quelle-text").textContent = (n
    ? `${n} ${n === 1 ? "PDF" : "PDFs"}${zustand.ordnerName ? ` aus „${zustand.ordnerName}“` : ""} übernommen.`
    : `Ohne PDFs: bisheriges Verzeichnis öffnen, Zeilen mit „+ Zeile“ anlegen oder die ${B().mehrzahl} aus einem Ordner übernehmen.`) + q;
  $("vz-ordner").hidden = n > 0 && zustand.modus === "ordner";
}

function gegnerBereich() {
  const folge = bereichFolge($("vz-von").value, $("vz-bis").value);
  if (!folge.length) { vzStatus(B().bereichFehler, "warnung"); return; }
  const vorhanden = new Set(zustand.vz.gegner.map(e => e.nr));
  const vm = $("vz-neu").value.trim();
  let neu = 0;
  for (const nr of folge) if (!vorhanden.has(nr)) { zustand.vz.gegner.push({ nr, inhalt: "", vorgelegtMit: vm }); neu++; }
  vzStatus(neu ? `${neu} Zeilen angelegt.` : "Alle Zeilen in diesem Bereich gibt es schon.", neu ? "ok" : null);
  vzAutoSpeichern(); vzZeichnen();
}

// Mitwachsendes Textfeld für Inhalt und „Vorgelegt mit“: Zeilenumbrüche (Absätze aus Word) bleiben erhalten
function vzTextfeld() {
  const ta = document.createElement("textarea");
  ta.rows = 1;
  ta.addEventListener("input", () => hoeheAnpassen(ta));
  return ta;
}
function hoeheAnpassen(ta) {
  if (!ta.isConnected || !ta.offsetParent) return;   // verborgen: später, wenn sichtbar
  ta.style.height = "auto";
  ta.style.height = ta.scrollHeight + 2 + "px";
}
function vzHoehenAnpassen() {
  document.querySelectorAll("#vz-zeilen textarea.mehrzeilig").forEach(hoeheAnpassen);
}
function mehrzeiligSauber(v) {
  return String(v).replace(/\r\n?/g, "\n").split("\n").map(z => z.trim()).join("\n").replace(/\n{2,}/g, "\n").trim();
}

function vzKopfLesen() {
  return {
    gericht: $("vz-gericht").value, gz: $("vz-gz").value.trim(), zeichen: $("vz-zeichen").value.trim(),
    ort: $("vz-ort").value.trim(), datum: $("vz-datum").value.trim(), untertitel: $("vz-untertitel").value.trim(),
  };
}
function vzKopfSetzen(k) {
  for (const [id, f] of [["vz-gericht", "gericht"], ["vz-gz", "gz"], ["vz-zeichen", "zeichen"], ["vz-ort", "ort"], ["vz-untertitel", "untertitel"]]) {
    if (k[f] != null) $(id).value = k[f];
  }
}
// Gericht, Ort und Untertitel je Rechtsraum (nur mit Zustimmung dauerhaft im Browser)
function vzKopfMerken() {
  const k = vzKopfLesen();
  zustand.vz.kopf[zustand.recht] = { gericht: k.gericht, ort: k.ort, untertitel: k.untertitel };
  lsSchreiben(S.vz, { art: zustand.vz.art, kopf: zustand.vz.kopf });
}

function vzDateien() {
  return zustand.eintraege.filter(d => d.nr).map(d => ({ name: d.name, nr: d.nr, vorgelegtMit: d.schriftsatz || null }));
}
function vzListe() {
  return verzeichnisListe(zustand.vz.gespeichert, vzDateien(), $("vz-neu").value.trim(), zustand.recht)
    .map(e => ({ ...e, neu: !zustand.vz.bekannt.has(e.nr) }));
}

function vzZeichnen() {
  vzQuelleSetzen();
  if (zustand.vz.art === "gegner") { gegnerZeichnen(); return; }
  const tb = $("vz-zeilen");
  const liste = vzListe();
  tb.textContent = "";
  if (!liste.length) { beispielZeilen(B().vzBeispiele, true); return; }
  liste.forEach((e, i) => {
    const tr = document.createElement("tr");
    if (e.datei) tr.title = e.datei;
    const feld = (wert, name, label) => {
      const inp = vzTextfeld();
      inp.className = "vz-feld mehrzeilig"; inp.value = wert ?? ""; inp.id = `vz-${name}-${i}`;
      inp.setAttribute("aria-label", `${label} für ${B().anzeige(e.nr)}`);
      inp.addEventListener("change", () => {
        const alt = zustand.vz.gespeichert.get(e.nr) || { nr: e.nr, inhalt: null, vorgelegtMit: null, datei: e.datei };
        alt[name] = mehrzeiligSauber(inp.value);
        zustand.vz.gespeichert.set(e.nr, alt);
        vzAutoSpeichern();
      });
      const td = document.createElement("td"); td.appendChild(inp); return td;
    };
    const tdS = zelle(null);
    const box = document.createElement("span"); box.className = "vz-status"; tdS.appendChild(box);
    const vonHand = !e.imOrdner && !e.datei && !e.ausDocx;
    if (!e.imOrdner) {
      // Zeilen aus dem bisherigen Verzeichnis bleiben; ein dezenter Hinweis nur, wenn PDFs geladen sind
      if (vonHand || zustand.eintraege.length) {
        const c = document.createElement("span"); c.className = "chip fern";
        c.textContent = vonHand ? "von Hand" : "ohne PDF";
        c.title = vonHand ? "Von Hand angelegt, ohne PDF" : "Steht im bisherigen Verzeichnis, unter den gewählten PDFs ist keine passende";
        box.appendChild(c);
      }
      const x = document.createElement("button"); x.type = "button"; x.className = "weg"; x.textContent = "×";
      x.title = "Aus dem Verzeichnis entfernen"; x.setAttribute("aria-label", `${B().anzeige(e.nr)} aus dem Verzeichnis entfernen`);
      x.addEventListener("click", () => { zustand.vz.gespeichert.delete(e.nr); zustand.vz.bekannt.delete(e.nr); vzAutoSpeichern(); vzZeichnen(); });
      box.appendChild(x);
    } else if (e.neu && zustand.vz.bekannt.size) {
      const c = document.createElement("span"); c.className = "chip neu"; c.textContent = "neu"; box.appendChild(c);
    }
    let tdNr = zelle(B().anzeige(e.nr));
    if (vonHand) {
      // von Hand angelegte Zeilen: Bezeichnung änderbar
      tdNr = document.createElement("td");
      const inp = document.createElement("input");
      inp.type = "text"; inp.className = "vz-feld nr"; inp.id = `vz-nr-${i}`; inp.value = B().anzeige(e.nr);
      inp.setAttribute("aria-label", `Bezeichnung, Zeile ${i + 1}`);
      inp.addEventListener("change", () => {
        const v = nrSauber(inp.value);
        if (v && v !== e.nr && !vzListe().some(x => x.nr === v)) {
          const alt = zustand.vz.gespeichert.get(e.nr) || { nr: e.nr, inhalt: e.inhalt, vorgelegtMit: e.vorgelegtMit, datei: "" };
          zustand.vz.gespeichert.delete(e.nr); zustand.vz.bekannt.delete(e.nr);
          zustand.vz.gespeichert.set(v, { ...alt, nr: v });
          vzAutoSpeichern(); vzZeichnen();
        } else inp.value = B().anzeige(e.nr);
      });
      tdNr.appendChild(inp);
    }
    tr.append(tdNr, feld(e.inhalt, "inhalt", "Inhalt"), feld(e.vorgelegtMit, "vorgelegtMit", "Vorgelegt mit"), tdS);
    tb.appendChild(tr);
  });
  const neu = zustand.vz.bekannt.size ? liste.filter(e => e.neu && e.imOrdner).length : 0;
  $("vz-zaehler").textContent = `${liste.length} ${B().mehrzahl}` + (neu ? `, ${neu} neu` : "");
  vzKnoepfe(false);
  vzHoehenAnpassen();
}

// nach einer Änderung im Verzeichnis: nur Kopfdaten merken (im Browser, nur nach Zustimmung); keine Datei
function vzAutoSpeichern() {
  vzKopfMerken();
}

function vzStatus(text, art) {
  const s = $("vz-status");
  s.textContent = text || "";
  s.className = "status voll" + (art ? " " + art : "");
}

// PDFs, deren Bezeichnung schon im bisherigen Verzeichnis steht, sind beim Stempeln nicht vorausgewählt
function imVerzeichnisMarkieren() {
  for (const d of zustand.eintraege) {
    if (d.nr && zustand.vz.bekannt.has(d.nr) && !d.frueher && !d.vonHand) { d.frueher = "steht schon im Verzeichnis"; d.frueherQuelle = zustand.vz.quelle; d.frueherAus = true; }
  }
}

// Ein früher erstelltes Word-Verzeichnis öffnen: die Tabelle ist die Liste.
// still: beim Ordner-Einlesen Dateien ohne Verzeichnis-Tabelle stillschweigend überspringen
async function verzeichnisOeffnen(datei, still) {
  let erg;
  try {
    erg = await liesVerzeichnisDocx(JSZip, new Uint8Array(await datei.arrayBuffer()));
  } catch (err) {
    if (still) return null;
    hinweisZeigen(`„${datei.name}“ konnte nicht als Verzeichnis gelesen werden.`, `${err.message || err} Bitte wählen Sie ein mit dieser Seite erstelltes Word-Verzeichnis (.docx).`);
    vzStatus(`„${datei.name}“ ist kein lesbares Verzeichnis.`, "fehler");
    return null;
  }
  if (erg.recht && erg.recht !== zustand.recht) rechtSetzen(erg.recht);
  const zeilen = erg.zeilen.map(z => ({ nr: nrSauber(z.nr), inhalt: z.inhalt, vorgelegtMit: z.vorgelegtMit })).filter(z => z.nr);
  const k = erg.kopf;
  if (erg.art === "gegner") {
    zustand.vz.gegner = zeilen;
    zustand.vz.quelleGegner = datei.name;
    if (k.gz) $("vz-gz").value = k.gz;
    if (k.intern) $("vz-zeichen").value = k.intern;
  } else {
    zustand.vz.gespeichert = new Map(zeilen.map(z => [z.nr, { ...z, datei: "", ausDocx: true }]));
    zustand.vz.bekannt = new Set(zeilen.map(z => z.nr));
    zustand.vz.quelle = datei.name;
    const kopf = {};
    for (const f of ["gericht", "gz", "zeichen", "ort", "untertitel"]) if (k[f]) kopf[f] = k[f];
    vzKopfSetzen(kopf);
    imVerzeichnisMarkieren();
    tabelleZeichnen();
  }
  if (zustand.vz.art !== erg.art) vzArtSetzen(erg.art); else vzZeichnen();
  vzKopfMerken();
  const neu = erg.art === "eigen" ? vzListe().filter(e => e.neu).length : 0;
  vzStatus(`${still ? `Bisheriges Verzeichnis „${datei.name}“ aus dem Ordner übernommen` : `„${datei.name}“ geöffnet`}: ${zeilen.length} Einträge${neu ? `, ${neu} ${neu === 1 ? B().einzahl : B().mehrzahl} neu angehängt` : ""}.`, "ok");
  quelleZeileSetzen();
  ansage(`Bisheriges Verzeichnis ${datei.name} ${still ? "aus dem Ordner übernommen" : "geöffnet"}, ${zeilen.length} Einträge.`);
  return erg.art;
}

// Word-Dateien aus einem Ordner: das jeweils jüngste Verzeichnis (eigenes bzw. Gegenseite) übernehmen
async function docxAusOrdner(liste) {
  if (!liste.length) return;
  const dateien = [];
  for (const x of liste) { try { dateien.push(x.quelle.getFile ? await x.quelle.getFile() : x.quelle); } catch (_) {} }
  dateien.sort((a, b) => (a.lastModified || 0) - (b.lastModified || 0));
  const gelesen = [];
  for (const f of dateien) {
    try { gelesen.push({ f, art: (await liesVerzeichnisDocx(JSZip, new Uint8Array(await f.arrayBuffer()))).art }); } catch (_) { /* keine Verzeichnis-Datei */ }
  }
  const juengste = art => gelesen.filter(x => x.art === art).pop();
  const g = juengste("gegner"), e = juengste("eigen");
  if (g) await verzeichnisOeffnen(g.f, true);
  if (e) await verzeichnisOeffnen(e.f, true);
}

// Herkunftszeile im Stempeln-Bereich ergänzen
function quelleZeileSetzen() {
  const z = $("ordnerzeile");
  const alt = z.querySelector(".vz-herkunft");
  if (alt) alt.remove();
  if (zustand.vz.quelle && zustand.quelleGewaehlt) {
    const s = document.createElement("span");
    s.className = "vz-herkunft";
    s.textContent = ` Bisheriges Verzeichnis „${zustand.vz.quelle}“ übernommen.`;
    z.appendChild(s);
  }
}

function vzKnoepfe(gesperrt) {
  $("vz-start").disabled = gesperrt;
  $("vz-pdf").disabled = gesperrt;
}

async function vzDateiSpeichern(bytes, name, typ) {
  const naechstes = typ === DOCX_TYP ? " Beim nächsten Schriftsatz ziehen Sie dieses Verzeichnis einfach wieder hinein." : "";
  if (zustand.modus === "ordner" && await ordnerSchreibrecht(true)) {
    try { await inOrdnerSchreiben(zustand.ordner, name, bytes); }
    catch (err) { throw new Error(`${name} lässt sich nicht speichern. Ist die Datei gerade in einem anderen Programm geöffnet? (${err.message || err})`); }
    return "im Ordner gespeichert." + naechstes;
  }
  herunterladen(bytes, name, typ);
  return "heruntergeladen." + naechstes;
}

// format: "docx" (Word-Vorlage) oder "pdf" (gleiches Layout, mit MuPDF erzeugt)
async function vzErstellen(format) {
  const pdf = format === "pdf";
  const gegner = zustand.vz.art === "gegner";
  const b = B();
  const liste = gegner ? gegnerSortiert().filter(e => e.nr) : vzListe();
  if (!liste.length) return;
  vzKnoepfe(true);
  vzStatus(pdf ? "Erstelle PDF …" : "Erstelle Word-Datei …");
  try {
    const k = vzKopfLesen();
    const gz = k.gz ? `${b.gzKurz}: ${k.gz}` : "";
    let bytes, name, wo;
    if (gegner) {
      const werte = { GZ: gz, INTERN: k.zeichen ? `${b.intern}: ${k.zeichen}` : "" };
      bytes = pdf ? await verzeichnisPdf("gegner", werte, liste)
        : await erstelleVerzeichnisDocx(JSZip, await ladeDatei("vorlagen/gegner.docx"), werte, liste, RECHTSRAUM[zustand.recht].nrVorsatzVerzeichnis);
      name = `Verzeichnis_Gegenseite_${heuteIso()}.${pdf ? "pdf" : "docx"}`;
      wo = await vzDateiSpeichern(bytes, name, pdf ? "application/pdf" : DOCX_TYP);
    } else {
      const werte = {
        ORT_DATUM: k.ort ? `${k.ort}${b.ortVerbinder}${k.datum}` : k.datum,
        GERICHT: k.gericht, GZ: gz, ZEICHEN: k.zeichen ? `Unser Zeichen: ${k.zeichen}` : "",
        TITEL: b.verzeichnis, UNTERTITEL: k.untertitel,
      };
      bytes = pdf ? await verzeichnisPdf("eigen", werte, liste)
        : await erstelleVerzeichnisDocx(JSZip, await ladeDatei("vorlagen/verzeichnis.docx"), werte, liste, RECHTSRAUM[zustand.recht].nrVorsatzVerzeichnis);
      name = `${b.verzeichnis}_${heuteIso()}.${pdf ? "pdf" : "docx"}`;
      wo = await vzDateiSpeichern(bytes, name, pdf ? "application/pdf" : DOCX_TYP);
      // was im Verzeichnis steht, ist ab jetzt nicht mehr „neu“
      zustand.vz.gespeichert = new Map(liste.map(({ nr, inhalt, vorgelegtMit, datei, ausDocx }) => [nr, { nr, inhalt, vorgelegtMit, datei, ausDocx }]));
      zustand.vz.bekannt = new Set(zustand.vz.gespeichert.keys());
      vzZeichnen();
    }
    vzStatus(`Fertig: ${name} mit ${liste.length} Einträgen ${wo}`, "ok");
  } catch (err) {
    vzStatus(err.message || String(err), "fehler");
  } finally {
    vzKnoepfe(gegner ? !zustand.vz.gegner.some(e => e.nr) : !vzListe().length);
  }
}

async function verzeichnisPdf(art, werte, liste) {
  // Nur einfache Werte an den Worker (keine Map/Set)
  const zeilen = liste.map(({ nr, inhalt, vorgelegtMit }) => ({ nr, inhalt, vorgelegtMit }));
  return auftrag("vzPdf", { art, werte, liste: zeilen, nrVorsatz: RECHTSRAUM[zustand.recht].nrVorsatzVerzeichnis }, 0);
}

// ---------- Rechtsraum wechseln ----------
function rechtSetzen(neu, start) {
  if (neu !== "at" && neu !== "de") return;
  if (!start) {
    zustand.einst[zustand.recht] = formularLesen();
    vzKopfMerken();
  }
  zustand.recht = neu;
  formularSetzen(zustand.einst[neu]);
  $("s-recht-" + neu).checked = true;
  const kopf = zustand.vz.kopf[neu] || {};
  vzKopfSetzen({ gericht: kopf.gericht || "", ort: kopf.ort || "", untertitel: kopf.untertitel || "" });
  for (const d of zustand.eintraege) if (!d.manuell) d.nr = erkenneNummer(d.name, neu);
  sortiereEintraege();
  begriffeSetzen();
  vorschauZeichnen();
  tabelleZeichnen();
  vzZeichnen();
  if (!start) einstellungenSichern();
}

// ---------- Ziehen und Ablegen ----------
function eintragDatei(entry) { return new Promise((ok, nein) => entry.file(ok, nein)); }
async function verzeichnisEintraege(dirEntry) {
  const leser = dirEntry.createReader();
  const alle = [];
  for (;;) {
    const teil = await new Promise((ok, nein) => leser.readEntries(ok, nein));
    if (!teil.length) break;
    alle.push(...teil);
  }
  return alle;
}

async function ablegen(handleVersprechen, entries, dateien) {
  // Ein einzelner Ordner: Chromium liefert einen Ordnerzugriff, dann kann das Ergebnis direkt hinein
  if (entries.length === 1 && entries[0] && entries[0].isDirectory) {
    let handle = null;
    try { handle = handleVersprechen[0] ? await handleVersprechen[0] : null; } catch (_) { handle = null; }
    if (handle && handle.kind === "directory") {
      const { pdfs, docx } = await ordnerLesen(handle);
      await uebernehmen(pdfs, "ordner", handle, handle.name);
      await docxAusOrdner(docx);
      return;
    }
    const pdfs = [], docx = [];
    for (const en of await verzeichnisEintraege(entries[0])) {
      if (en.isFile && istPdf(en.name)) pdfs.push({ name: en.name, quelle: await eintragDatei(en) });
      else if (en.isFile && istDocx(en.name)) docx.push({ name: en.name, quelle: await eintragDatei(en) });
      else if (en.isDirectory && !ordnerIgnorieren(en.name)) {
        for (const e2 of await verzeichnisEintraege(en)) if (e2.isFile && istPdf(e2.name)) pdfs.push({ name: e2.name, quelle: await eintragDatei(e2), unterordner: en.name });
      }
    }
    await uebernehmen(pdfs, "download", null, entries[0].name);
    await docxAusOrdner(docx);
    return;
  }
  await dateienUebernehmen(dateien);
}

// Gewählte oder hineingezogene Einzeldateien: PDFs in die Liste, Word-Dateien als bisheriges Verzeichnis
async function dateienUebernehmen(files) {
  const { pdfs, docx } = dateienAusInput(files, false);
  if (pdfs.length) await uebernehmen(pdfs, "download", null, null);
  let art = null;
  for (const f of docx) art = (await verzeichnisOeffnen(f.quelle, false)) || art;
  // nur ein Verzeichnis ohne PDFs: gleich zum Verzeichnis
  if (art && !pdfs.length && bereichAusAdresse() !== "verzeichnis") location.hash = "#verzeichnis";
}

// ---------- Start ----------
function init() {
  document.title = `${APP_NAME} – Beilagen und Anlagen stempeln, ohne Upload`;
  document.querySelectorAll("[data-app-name]").forEach(el => { el.textContent = APP_NAME; });
  for (const id of ["link-quellcode", "link-quellcode2"]) if ($(id) && K.quellcode) $(id).href = K.quellcode;
  schriftAuswahlFuellen();

  zustand.merken = merkenGesetzt();
  $("f-merken").checked = zustand.merken;
  let recht = startRecht();
  if (zustand.merken) {
    const g = lsLesen(S.einst);
    if (g) {
      for (const r of ["at", "de"]) zustand.einst[r] = bereinigen(g[r], r);
      if (g.recht === "at" || g.recht === "de") recht = g.recht;
      meineMerken();
    }
    const v = lsLesen(S.vz);
    if (v && v.kopf) {
      for (const r of ["at", "de"]) {
        const k = v.kopf[r] || {};
        zustand.vz.kopf[r] = { gericht: String(k.gericht || ""), ort: String(k.ort || ""), untertitel: String(k.untertitel || "") };
      }
    }
    if (v && v.art === "gegner") zustand.vz.art = "gegner";
  }

  $("vz-datum").value = heuteText();
  $("vz-neu").value = `Schriftsatz vom ${heuteText()}`;
  rechtSetzen(recht, true);
  vzArtSetzen(zustand.vz.art);

  // Einstellungen
  $("einst").addEventListener("submit", ev => ev.preventDefault());
  $("einst").addEventListener("input", ev => {
    if (ev.target.id === "f-merken") return;
    for (const d of zustand.eintraege) d.lauf = null;
    abhaengigeFelder();
    einstellungenSichern(); vorschauZeichnen(); tabelleZeichnen();
  });
  $("einst").addEventListener("change", ev => {
    if (ev.target.id === "f-merken") return;
    for (const d of zustand.eintraege) d.lauf = null;
    abhaengigeFelder();
    einstellungenSichern(); vorschauZeichnen(); tabelleZeichnen();
  });
  $("f-recht-at").addEventListener("change", () => rechtSetzen("at"));
  $("f-recht-de").addEventListener("change", () => rechtSetzen("de"));
  $("schnell-at").addEventListener("click", () => schnellwahl("at", "standard"));
  $("schnell-de").addEventListener("click", () => schnellwahl("de", "standard"));
  $("schnell-meine").addEventListener("click", () => schnellwahl(zustand.recht, "meine"));
  $("f-merken").addEventListener("change", () => {
    zustand.merken = $("f-merken").checked;
    if (zustand.merken) {
      try { localStorage.setItem(S.merken, "1"); } catch (_) {}
      einstellungenSichern();
      vzKopfMerken();
      meineMerken();
    } else {
      allesVergessen();
      zustand.meine = null;
    }
    schnellwahlSetzen();
  });

  // Groß-Ansicht der Vorschau
  $("gross-zu").addEventListener("click", () => $("gross").close());
  $("gross").addEventListener("click", ev => { if (ev.target === $("gross")) $("gross").close(); });
  $("gross").addEventListener("close", () => {
    const d = vb.grossEintrag;
    vb.grossEintrag = null; $("gross-bild").removeAttribute("src"); grossFreigeben();
    // Fokus zurück auf das Vorschaubild derselben Datei (auch wenn die Zeile inzwischen neu aufgebaut wurde)
    const k = d && vb.knoepfe.get(d);
    if (k && k.isConnected) k.focus();
  });

  // Bereiche, Ansichten, Hinweise
  window.addEventListener("hashchange", () => bereichZeigen(true));
  let groesseTimer = null;
  window.addEventListener("resize", () => { clearTimeout(groesseTimer); groesseTimer = setTimeout(vzHoehenAnpassen, 150); });
  bereichZeigen(false);
  ansichtSetzen(false);
  $("btn-andere").addEventListener("click", neuBeginnen);
  $("btn-weitere").addEventListener("click", neuBeginnen);
  $("btn-zum-vz").addEventListener("click", () => { location.hash = "#verzeichnis"; });
  $("btn-zurueck-liste").addEventListener("click", () => {
    zustand.ergebnis = null;
    for (const d of zustand.eintraege) d.lauf = null;
    delete $("status").dataset.fest;
    $("balken-box").hidden = true;
    tabelleZeichnen();
    ansichtSetzen(true);
  });
  $("btn-nochmal").addEventListener("click", () => {
    const g = zustand.ergebnis;
    if (g && g.download) herunterladen(g.download.daten, g.download.name, g.download.daten.type);
  });
  $("btn-merken").addEventListener("click", () => {
    if (!zustand.merken) $("f-merken").click();
    merkenKnopfSetzen();
    $("fertig-gemerkt").focus();
    ansage("Ihre Einstellungen sind auf diesem Gerät gemerkt.");
  });
  $("btn-nur-vz").addEventListener("click", () => { location.hash = "#verzeichnis"; });
  $("btn-anpassen").addEventListener("click", () => (panelOffen() ? panelSchliessen(true) : panelOeffnen()));
  $("panel-zu").addEventListener("click", () => panelSchliessen(true));
  document.addEventListener("keydown", ev => {
    if (ev.key === "Escape" && panelOffen() && !$("gross").open) { ev.preventDefault(); panelSchliessen(true); }
  });
  $("hk-zu").addEventListener("click", hinweisWeg);
  $("s-recht-at").addEventListener("change", () => rechtSetzen("at"));
  $("s-recht-de").addEventListener("change", () => rechtSetzen("de"));
  window.addEventListener("online", offlineAnzeigen);
  window.addEventListener("offline", offlineAnzeigen);
  offlineAnzeigen();
  // Ablagefeld per Tastatur: Eingabe oder Leertaste öffnet die Dateiauswahl
  $("ablage").addEventListener("keydown", ev => {
    if (ev.target !== $("ablage") || (ev.key !== "Enter" && ev.key !== " ")) return;
    ev.preventDefault();
    $("in-dateien").click();
  });

  // Dateien
  $("btn-ordner").addEventListener("click", ordnerWaehlen);
  $("btn-dateien").addEventListener("click", () => $("in-dateien").click());
  $("btn-start").addEventListener("click", starten);
  $("in-dateien").addEventListener("change", ev => { const f = [...ev.target.files]; ev.target.value = ""; dateienUebernehmen(f); });
  $("in-ordner").addEventListener("change", async ev => {
    const files = [...ev.target.files];
    ev.target.value = "";
    const name = files.length && files[0].webkitRelativePath ? files[0].webkitRelativePath.split("/")[0] : null;
    const { pdfs, docx } = dateienAusInput(files, true);
    await uebernehmen(pdfs, "download", null, name);
    await docxAusOrdner(docx);
  });

  const ablage = $("ablage");
  const ziehenAus = () => { ablage.classList.remove("ziel"); $("zieh-hinweis").hidden = true; };
  ["dragenter", "dragover"].forEach(t => document.addEventListener(t, ev => {
    if (!ev.dataTransfer || ![...ev.dataTransfer.types].includes("Files")) return;
    ev.preventDefault();
    if (zustand.ansicht === "leer" && bereichAusAdresse() === "stempeln") ablage.classList.add("ziel");
    else if (bereichAusAdresse() === "stempeln" && !zustand.laeuft) $("zieh-hinweis").hidden = false;
  }));
  document.addEventListener("dragleave", ev => { if (!ev.relatedTarget) ziehenAus(); });
  document.addEventListener("drop", ev => {
    if (!ev.dataTransfer || ![...ev.dataTransfer.types].includes("Files")) return;
    ev.preventDefault();
    ziehenAus();
    if (zustand.laeuft) return;
    const items = [...(ev.dataTransfer.items || [])].filter(i => i.kind === "file");
    // beides muss noch während des Ereignisses abgefragt werden
    const handles = items.map(i => (i.getAsFileSystemHandle ? i.getAsFileSystemHandle() : null));
    const entries = items.map(i => (i.webkitGetAsEntry ? i.webkitGetAsEntry() : null));
    ablegen(handles, entries, [...ev.dataTransfer.files]);
  });

  // Verzeichnis
  $("vz-kopf").addEventListener("submit", ev => ev.preventDefault());
  $("vz-kopf").addEventListener("input", ev => { if (ev.target.id === "vz-neu") vzZeichnen(); vzAutoSpeichern(); });
  $("vz-start").addEventListener("click", () => vzErstellen("docx"));
  $("vz-pdf").addEventListener("click", () => vzErstellen("pdf"));
  $("vz-art-eigen").addEventListener("change", () => vzArtSetzen("eigen"));
  $("vz-art-gegner").addEventListener("change", () => vzArtSetzen("gegner"));
  $("vz-plus").addEventListener("click", () => (zustand.vz.art === "gegner" ? gegnerZeileNeu() : eigenZeileNeu()));
  $("vz-bereich").addEventListener("click", () => (zustand.vz.art === "gegner" ? gegnerBereich() : eigenBereich()));
  $("vz-ordner").addEventListener("click", ordnerWaehlen);
  ["vz-von", "vz-bis"].forEach(id => $(id).addEventListener("keydown", ev => { if (ev.key === "Enter") { ev.preventDefault(); $("vz-bereich").click(); } }));
  $("vz-oeffnen").addEventListener("click", () => $("vz-in").click());
  $("vz-in").addEventListener("change", async ev => {
    const f = ev.target.files[0]; ev.target.value = "";
    if (f) await verzeichnisOeffnen(f, false);
  });

  vorladen();
}

init();
})();

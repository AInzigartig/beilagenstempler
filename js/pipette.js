// Beilagenstempler – Schriftfarbe mit der Pipette aus einem Bild übernehmen
// Das Bild wird nur im Browser gelesen und auf eine Zeichenfläche gemalt. Es wird nirgends übertragen oder gespeichert.
//
// SPDX-License-Identifier: AGPL-3.0-or-later

(() => {
"use strict";

const $ = id => document.getElementById(id);
const MAX_KANTE = 4096;      // größere Bilder werden verkleinert (Speicher)
const LUPE_PIXEL = 11;       // Bildpunkte je Richtung in der Lupe
const LUPE_FAKTOR = 9;       // Vergrößerung

const farbFeld = $("f-farbe");
const panel = $("pip-panel");
const flaeche = $("pip-flaeche");
const leer = $("pip-leer");
const bild = $("pip-bild");
const lupe = $("pip-lupe");
const muster = $("pip-muster");
const wert = $("pip-wert");
const meldung = $("pip-meldung");
const eingabe = $("pip-in");
if (!farbFeld || !panel || !bild) return;

const bctx = bild.getContext("2d", { willReadFrequently: true });
const lctx = lupe.getContext("2d");
lupe.width = lupe.height = LUPE_PIXEL * LUPE_FAKTOR;

let daten = null;            // ImageData des geladenen Bildes
let cursor = null;           // { x, y } in Bildpunkten, für die Tastatur

const hex2 = n => n.toString(16).padStart(2, "0");

function farbeBei(x, y) {
  const i = (y * daten.width + x) * 4;
  return "#" + hex2(daten.data[i]) + hex2(daten.data[i + 1]) + hex2(daten.data[i + 2]);
}

function anzeigen(hex) {
  muster.style.background = hex;
  wert.textContent = hex;
}

function meldungSetzen(text, art) {
  meldung.textContent = text || "";
  meldung.className = "pip-meldung" + (art ? " " + art : "");
}

// ---------- Bild laden ----------
async function bildLaden(datei) {
  if (!datei || !/^image\//.test(datei.type)) {
    meldungSetzen("Bitte eine Bilddatei wählen (z.B. PNG, JPG, WebP).", "fehler");
    return;
  }
  const url = URL.createObjectURL(datei);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const k = Math.min(1, MAX_KANTE / Math.max(img.naturalWidth, img.naturalHeight));
    const b = Math.max(1, Math.round(img.naturalWidth * k));
    const h = Math.max(1, Math.round(img.naturalHeight * k));
    bild.width = b; bild.height = h;
    // durchsichtige Stellen wie auf weißem Papier
    bctx.fillStyle = "#ffffff";
    bctx.fillRect(0, 0, b, h);
    bctx.drawImage(img, 0, 0, b, h);
    daten = bctx.getImageData(0, 0, b, h);
    cursor = { x: Math.floor(b / 2), y: Math.floor(h / 2) };
    leer.hidden = true;
    bild.hidden = false;
    $("pip-anderes").hidden = false;
    meldungSetzen("Klicken Sie auf die Stelle mit der gewünschten Farbe.");
    anzeigen(farbFeld.value);
  } catch (_) {
    meldungSetzen("Das Bild konnte nicht gelesen werden.", "fehler");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function bildVerwerfen() {
  daten = null; cursor = null;
  bild.width = bild.height = 0;
  bild.hidden = true;
  lupe.hidden = true;
  leer.hidden = false;
  $("pip-anderes").hidden = true;
}

// ---------- Lupe und Auswahl ----------
function bildpunkt(ev) {
  const r = bild.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const x = Math.floor((ev.clientX - r.left) * bild.width / r.width);
  const y = Math.floor((ev.clientY - r.top) * bild.height / r.height);
  if (x < 0 || y < 0 || x >= bild.width || y >= bild.height) return null;
  return { x, y };
}

function lupeZeichnen(p) {
  const n = LUPE_PIXEL, f = LUPE_FAKTOR, h = (n - 1) / 2;
  lctx.imageSmoothingEnabled = false;
  lctx.fillStyle = "#ffffff";
  lctx.fillRect(0, 0, lupe.width, lupe.height);
  lctx.drawImage(bild, p.x - h, p.y - h, n, n, 0, 0, n * f, n * f);
  // Mitte markieren
  lctx.lineWidth = 1;
  lctx.strokeStyle = "#000000";
  lctx.strokeRect(h * f + 0.5, h * f + 0.5, f - 1, f - 1);
  lctx.strokeStyle = "#ffffff";
  lctx.strokeRect(h * f - 0.5, h * f - 0.5, f + 1, f + 1);

  // Lupe neben den Zeiger setzen, innerhalb der Fläche halten
  const fr = flaeche.getBoundingClientRect();
  const br = bild.getBoundingClientRect();
  const px = br.left - fr.left + (p.x + 0.5) * br.width / bild.width;
  const py = br.top - fr.top + (p.y + 0.5) * br.height / bild.height;
  const g = lupe.width, abstand = 18;
  let lx = px + abstand, ly = py - g - abstand;
  if (lx + g > fr.width) lx = px - g - abstand;
  if (ly < 0) ly = py + abstand;
  lupe.style.left = Math.max(0, Math.min(fr.width - g, lx)) + "px";
  lupe.style.top = Math.max(0, Math.min(fr.height - g, ly)) + "px";
  lupe.hidden = false;
}

function vorschau(p) {
  if (!daten || !p) return;
  cursor = p;
  lupeZeichnen(p);
  anzeigen(farbeBei(p.x, p.y));
}

function uebernehmen(p) {
  if (!daten || !p) return;
  const hex = farbeBei(p.x, p.y);
  farbFeld.value = hex;
  // die Oberfläche (app.js) reagiert auf diese Ereignisse wie auf eine Eingabe im Farbfeld
  farbFeld.dispatchEvent(new Event("input", { bubbles: true }));
  farbFeld.dispatchEvent(new Event("change", { bubbles: true }));
  anzeigen(hex);
  meldungSetzen(`Schriftfarbe ${hex} übernommen.`, "ok");
}

bild.addEventListener("pointermove", ev => vorschau(bildpunkt(ev)));
bild.addEventListener("pointerdown", ev => {
  // Touch: ziehen zeigt die Lupe, loslassen übernimmt
  if (ev.pointerType !== "mouse") bild.setPointerCapture(ev.pointerId);
  vorschau(bildpunkt(ev));
});
bild.addEventListener("pointerup", ev => {
  if (ev.pointerType === "mouse" && ev.button !== 0) return;
  uebernehmen(bildpunkt(ev));
  if (ev.pointerType !== "mouse") lupe.hidden = true;
});
bild.addEventListener("pointerleave", () => { lupe.hidden = true; anzeigen(farbFeld.value); });
bild.addEventListener("pointercancel", () => { lupe.hidden = true; });

// Tastatur: Pfeiltasten bewegen die Pipette (mit Umschalt um 10), Eingabe oder Leertaste übernimmt
bild.addEventListener("keydown", ev => {
  if (!daten || !cursor) return;
  const s = ev.shiftKey ? 10 : 1;
  const d = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[ev.key];
  if (d) {
    ev.preventDefault();
    vorschau({
      x: Math.max(0, Math.min(daten.width - 1, cursor.x + d[0])),
      y: Math.max(0, Math.min(daten.height - 1, cursor.y + d[1])),
    });
  } else if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    uebernehmen(cursor);
  }
});
bild.addEventListener("focus", () => { if (cursor) vorschau(cursor); });
bild.addEventListener("blur", () => { lupe.hidden = true; });

// ---------- Öffnen, Schließen, Datei wählen, Ziehen, Einfügen ----------
function oeffnen() {
  panel.hidden = false;
  $("pip-oeffnen").setAttribute("aria-expanded", "true");
  anzeigen(farbFeld.value);
  if (!daten) { meldungSetzen(""); eingabe.click(); }
}
function schliessen() {
  panel.hidden = true;
  $("pip-oeffnen").setAttribute("aria-expanded", "false");
  bildVerwerfen();
  meldungSetzen("");
}

$("pip-oeffnen").addEventListener("click", () => (panel.hidden ? oeffnen() : schliessen()));
$("pip-schliessen").addEventListener("click", schliessen);
$("pip-waehlen").addEventListener("click", () => eingabe.click());
$("pip-anderes").addEventListener("click", () => eingabe.click());
eingabe.addEventListener("change", () => {
  const f = eingabe.files && eingabe.files[0];
  eingabe.value = "";
  if (f) bildLaden(f);
});

// Bilder, die auf die Pipetten-Fläche gezogen werden, gehören nicht in die PDF-Liste
["dragenter", "dragover"].forEach(t => flaeche.addEventListener(t, ev => {
  if (!ev.dataTransfer || ![...ev.dataTransfer.types].includes("Files")) return;
  ev.preventDefault(); ev.stopPropagation();
  flaeche.classList.add("ziel");
}));
flaeche.addEventListener("dragleave", ev => { if (!flaeche.contains(ev.relatedTarget)) flaeche.classList.remove("ziel"); });
flaeche.addEventListener("drop", ev => {
  if (!ev.dataTransfer || ![...ev.dataTransfer.types].includes("Files")) return;
  ev.preventDefault(); ev.stopPropagation();
  flaeche.classList.remove("ziel");
  const ablage = $("ablage");
  if (ablage) ablage.classList.remove("ziel");
  bildLaden([...ev.dataTransfer.files].find(f => /^image\//.test(f.type)) || ev.dataTransfer.files[0]);
});

// Bildschirmfoto mit Strg+V einfügen, solange die Pipette offen ist
document.addEventListener("paste", ev => {
  if (panel.hidden || !ev.clipboardData) return;
  const t = ev.target;
  if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
  const item = [...ev.clipboardData.items].find(i => i.kind === "file" && /^image\//.test(i.type));
  if (!item) return;
  ev.preventDefault();
  bildLaden(item.getAsFile());
});
})();

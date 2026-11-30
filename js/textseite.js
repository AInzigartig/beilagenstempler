// Beilagenstempler – Textseiten: Quellcode-Adresse und Name aus js/konfig.js übernehmen
// SPDX-License-Identifier: AGPL-3.0-or-later
(() => {
  const K = window.KONFIG || {};
  const a = document.getElementById("quellcode");
  if (a && K.quellcode) { a.href = K.quellcode; a.textContent = K.quellcode; }
  const istDe = (K.deHosts || []).includes(location.hostname);
  const name = (istDe && K.nameDe) || K.name;
  if (name && name !== "Beilagenstempler") {
    document.title = document.title.replace("Beilagenstempler", name);
    document.querySelectorAll(".zurueck").forEach(el => { el.textContent = el.textContent.replace("Beilagenstempler", name); });
  }
})();

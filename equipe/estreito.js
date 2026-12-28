/* Norte · App Equipe em tela estreita ou com zoom alto (WCAG 1.4.10).
   O desenho é de 1440 por 900. Abaixo de 1180 px ele já não cabe sem rolar
   para os lados, então a mesma árvore vira fluxo: o que estava lado a lado fica
   em linha e quebra, o que estava empilhado continua empilhado. Os vãos e as
   margens saem das medidas do próprio arquivo. Acima disso nada muda. */
(function () {
  "use strict";
  var raiz = document.documentElement, mesa = document.getElementById("mesa"), caixa = document.getElementById("caixa"), LIMITE = 1180, marcado = null;
  var CLASSES = ["fila", "pilha", "junto", "fixo", "traco", "tira", "folga", "planta", "desliza", "larga", "texto", "dentro"];
  function filhos(el) { return Array.prototype.filter.call(el.children, function (c) { return c._no && !c.hidden; }); }
  function temTexto(no) { return no.t === "TE" || (no.c || []).some(temTexto); }
  function perto(v, min, max) { return Math.max(min, Math.min(max, Math.round(v))); }
  function poe(el, k, v) { el.style.setProperty("--" + k, typeof v === "number" ? v + "px" : v); }
  function limpa(el) { CLASSES.forEach(function (c) { el.classList.remove("e-" + c); }); }

  function fixa(el) { poe(el, "fw", el._no.w); poe(el, "fh", el._no.h); el.querySelectorAll(".no").forEach(function (f) { limpa(f); f.classList.add("e-dentro"); }); }
  function traco(el) {
    /* barra de progresso e afins: a largura vira parte do todo */
    var w = parseFloat(el.style.width) || el._no.w; fixa(el); el.classList.add("e-traco");
    filhos(el).forEach(function (f) { poe(f, "l", (parseFloat(f.style.left) || 0) / w * 100 + "%"); poe(f, "w", (parseFloat(f.style.width) || f._no.w) / w * 100 + "%"); f.classList.add("e-folga"); });
  }
  function arruma(el) {
    var no = el._no; limpa(el);
    if (no.t === "TE") { el.classList.add("e-texto"); return; }
    if (no.g !== undefined || no.gs !== undefined) { fixa(el); el.classList.add("e-fixo"); return; }
    if (no.n === "Planta da loja") { fixa(el); el.classList.add("e-planta"); el.parentNode.classList.add("e-desliza"); marcado = el.parentNode; marcado.tabIndex = 0; marcado.setAttribute("role", "group"); marcado.setAttribute("aria-label", "Planta da loja, role para os lados"); return; }
    if (!temTexto(no) && !el.querySelector("input,textarea")) { if (no.w <= 64) { fixa(el); el.classList.add("e-fixo"); } else traco(el); return; }
    if (/^Avatar/.test(no.n) || (no.w <= 40 && no.h <= 40 && el.tagName !== "BUTTON")) { fixa(el); el.classList.add("e-fixo"); return; }
    var fs = filhos(el).filter(function (f) {
      var n = f._no; limpa(f);
      if (/^(Empurra|Espaço$|Divisória)/.test(n.n)) { f.classList.add("e-larga"); return false; }
      if (!temTexto(n) && n.w <= 8 && n.h >= no.h * .5 && n.x < 24) { fixa(f); f.classList.add("e-tira"); return false; }
      return true;
    });
    if (!fs.length) return;
    var emLinha = false; for (var i = 1; i < fs.length; i++) { var a = fs[i - 1]._no, b = fs[i]._no, cobre = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (cobre > Math.min(a.h, b.h) * .5 && Math.abs(b.x - a.x) > 4) emLinha = true; }
    if (/^Linha · /.test(no.n) && el.classList.contains("linha")) emLinha = false;
    el.classList.add(emLinha ? "e-fila" : "e-pilha");
    var x0 = Math.min.apply(null, fs.map(function (f) { return f._no.x; })), y0 = Math.min.apply(null, fs.map(function (f) { return f._no.y; })), y1 = Math.max.apply(null, fs.map(function (f) { return f._no.y + f._no.h; }));
    var vaos = [], ord = fs.slice().sort(function (p, q) { return emLinha ? p._no.x - q._no.x : p._no.y - q._no.y; });
    for (i = 1; i < ord.length; i++) { var p = ord[i - 1]._no, q = ord[i]._no; vaos.push(emLinha ? q.x - p.x - p.w : q.y - p.y - p.h); }
    vaos.sort(function (p, q) { return p - q; });
    poe(el, "g", perto(vaos[0] || 0, 0, emLinha ? 16 : 24)); /* um filho só, encostado à direita na coluna: aqui ele volta para a margem */
    poe(el, "px", fs.length === 1 && x0 > 24 || /^Coluna · /.test(no.n) ? 0 : perto(x0, 0, 16)); poe(el, "pt", perto(y0, 0, 24)); poe(el, "pb", perto(no.h - y1, 0, 24));
    if (/^Linha · /.test(no.n)) { poe(el, "g", 8); poe(el, "px", 16); poe(el, "pt", 16); poe(el, "pb", 16); }
    var moles = 0;
    if (emLinha) fs.forEach(function (f) { var n = f._no; if (temTexto(n) && f.tagName !== "BUTTON" && !/^(Chip|Avatar)/.test(n.n) && !(n.t === "TE" && n.h < 30 && n.w < 180)) { moles++; poe(f, "b", Math.min(n.w, n.h > 90 ? 280 : 180)); poe(f, "c", String(Math.round(n.w))); f.classList.add("e-junto"); } });
    fs.forEach(function (f) { var m = f.classList.contains("e-junto"); arruma(f); if (m) f.classList.add("e-junto"); });
  }
  function colunas() {
    mesa.querySelectorAll("[role=row].linha").forEach(function (l) {
      var cab = Array.prototype.map.call(l.parentNode.querySelectorAll("[role=columnheader]"), function (c) { return c.textContent; });
      filhos(l).forEach(function (c, i) { c.dataset.coluna = /ação/i.test(c._no.n) ? "" : cab[i] || ""; });
    });
  }
  function aplica() {
    var tela = mesa.firstElementChild; if (!tela || !raiz.classList.contains("estreito")) return;
    arruma(tela); colunas(); caixa.querySelectorAll(".no").forEach(function (e) { if (!e.parentNode._no) arruma(e); });
  }
  function mede() {
    var e = innerWidth < LIMITE, era = raiz.classList.contains("estreito"); if (e === era) return;
    raiz.classList.toggle("estreito", e);
    if (e) aplica(); else if (marcado) { marcado.removeAttribute("tabindex"); marcado.removeAttribute("role"); marcado.removeAttribute("aria-label"); marcado = null; }
  }
  new MutationObserver(aplica).observe(mesa, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  new MutationObserver(aplica).observe(caixa, { childList: true, subtree: true });
  addEventListener("resize", mede); mede(); window.Estreito = { aplica: aplica };
})();

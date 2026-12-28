(function () {
  "use strict";
  var A = window.App, sel = document.getElementById("tela"), sim = document.getElementById("simula");
  Object.keys(A.porCod).forEach(function (c) { sel.appendChild(new Option(A.porCod[c].n, c)); });
  sel.addEventListener("change", function () { if (sel.value === "E4") A.E.varrido = true; A.montar(sel.value); });
  sim.addEventListener("change", function () { var v = sim.value; sim.value = ""; if (v === "novo") A.entrar("lia"); if (v === "vazia") A.vazia(); if (v === "caixa") A.caixa(); if (v === "ler") { A.E.varrido = false; A.ir("E4"); } });
  document.querySelector('[data-a="voltar"]').addEventListener("click", function () { A.voltar(); }); document.querySelector('[data-a="zerar"]').addEventListener("click", function () { A.recomecar(); });
  A.aoMudar = function (c) { sel.value = c; };
  /* Abaixo de 0,82 os alvos ficariam menores que 24 px: a mesa rola em vez de encolher mais. */
  function escala() { var h = innerHeight - document.querySelector(".regua").offsetHeight; document.documentElement.style.setProperty("--escala", Math.max(.819, Math.min(innerWidth / 1440, h / 900, 1.5))); }
  addEventListener("resize", escala); escala();
  Promise.all(["500 14px Inter", "600 12px Inter", "400 14px Inter", '500 13px "Geist Mono"'].map(function (f) { return document.fonts.load(f); })).then(A.comecar, A.comecar);
})();

/* Painel ao lado do aparelho: controles do navegável, não do produto. */
(function () {
  "use strict";
  var N = window.Nav, F = window.Fluxo, dica = document.querySelector(".dica-voz"), p = function (a) { return document.querySelector('[data-a="' + a + '"]'); }, sel = document.getElementById("tela"), sim = document.getElementById("simula"), grupo = {};
  Object.keys(N.porCod).forEach(function (c) {
    var t = N.porCod[c], g = t.pg.replace(/^\d+ · /, "");
    if (!grupo[g]) { grupo[g] = document.createElement("optgroup"); grupo[g].label = g; sel.appendChild(grupo[g]); }
    grupo[g].appendChild(new Option(t.n, c));
  });
  F.simular.forEach(function (s) { sim.appendChild(new Option(s[1], s[0])); });
  sel.addEventListener("change", function () { N.ir(sel.value); });
  sim.addEventListener("change", function () { if (sim.value) N.ir(sim.value); sim.value = ""; });
  p("falar").addEventListener("click", function () { if (Voz.ouvindo) { Voz.parar(); N.fecharFolha(); } else N.ouvir(); });
  p("voz").addEventListener("click", function () {
    Voz.ligada = !Voz.ligada; this.setAttribute("aria-pressed", Voz.ligada); this.textContent = Voz.ligada ? "Voz ligada" : "Voz desligada";
    if (!Voz.ligada) { Voz.calar(); F.pausar(); } else Voz.falar(N.api.falaDaTela() || "Voz ligada.");
  });
  p("escrever").addEventListener("submit", function (e) { e.preventDefault(); var i = document.getElementById("dito"), v = i.value.trim(); if (!v) return; i.value = ""; N.entender(v); });
  p("voltar").addEventListener("click", function () { N.voltar(); });
  p("zerar").addEventListener("click", function () { N.recomecar(); });
  p("eventos").addEventListener("click", function () { N.E.eventos = !N.E.eventos; this.setAttribute("aria-pressed", N.E.eventos); this.textContent = N.E.eventos ? "Avanço sozinho ligado" : "Avanço sozinho desligado"; if (!N.E.eventos) clearTimeout(N.E.relogio); });
  function estado() { dica.hidden = !Voz.bloqueada; p("estado").textContent = Voz.ouvindo ? "Ouvindo você" : Voz.falando ? "O Norte está falando" : Voz.bloqueada ? "Clique em qualquer lugar para liberar a voz" : /^(18|19|20)$/.test(N.E.tela) && N.equipeAberta() ? "O App Equipe está aberto em outra aba: aceite e encerre o chamado por lá" : ""; }
  if (Voz.iphone) dica.textContent += " Sem som? Tire o iPhone do silencioso.";
  Voz.aoMudar = estado; setInterval(estado, 800);
  Voz.aoVibrar = function (q) { p("vibra").textContent = "Vibrou: " + q + "."; };
  N.aoMudar = function (c) { sel.value = c; p("exemplo").textContent = (F.telas[c] || {}).exemplo || ""; };
  function escala() { var baixo = innerHeight <= 500; document.documentElement.classList.toggle("baixo", baixo); if (N.cabecalho) N.cabecalho(); if (innerWidth <= 820 || baixo) { /* com zoom alto ou o celular deitado, a altura é que falta */ var z = Math.min(document.documentElement.clientWidth / 390, baixo ? 1 : 1.6); document.documentElement.style.setProperty("--escala", z); document.documentElement.style.setProperty("--alt", innerHeight / z + "px"); } }
  addEventListener("resize", escala); escala();
  document.fonts.load('700 18px "Atkinson Hyperlegible Next"').then(function () { return document.fonts.ready; }).then(N.comecar, N.comecar);
})();

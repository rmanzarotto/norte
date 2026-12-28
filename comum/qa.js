/* Bateria de conferência. No console: NorteQA.rodar()
   Abre cada tela, compara com os dados do Figma e aciona cada controle. */
(function () {
  "use strict";
  function nome(e) { return e.getAttribute("data-n") || e.tagName; }
  window.NorteQA = {
    /* Tela aberta: quebra de linha, estouro, alvo e travessão. */
    tela: function (raizes, alvoMin) {
      var a = [], solto = document.documentElement.classList.contains("estreito");
      /* No modo estreito o texto quebra onde precisar: a medida é a caixa da tela, não a do Figma. */
      if (solto && document.documentElement.scrollWidth > innerWidth) a.push(["rolagem lateral", document.documentElement.scrollWidth + " em " + innerWidth]);
      raizes.forEach(function (raiz) {
        raiz.querySelectorAll(".tx").forEach(function (t) {
          if (t.closest("[hidden]") || !t._no || !t.offsetParent) return;
          var r = document.createRange(); r.selectNodeContents(t);
          var z = t.getBoundingClientRect().width / t.offsetWidth || 1, h = r.getBoundingClientRect().height / z, w = r.getBoundingClientRect().width / z;
          var alt = solto && !t.closest(".e-dentro") ? t.offsetHeight : t._alt === undefined ? t._no.h : t._alt, larg = solto && !t.closest(".e-dentro") ? t.offsetWidth : t._no.w;
          if (h > alt + Math.max(5, parseFloat(getComputedStyle(t.firstElementChild || t).lineHeight) * 0.5)) a.push(["quebra", nome(t), Math.round(h) + " em " + Math.round(alt), t.textContent.slice(0, 40)]);
          if (w > larg + parseFloat(getComputedStyle(t.firstElementChild || t).fontSize) * 0.32 + 0.5) a.push(["estouro", nome(t), Math.round(w) + " em " + Math.round(larg), t.textContent.slice(0, 40)]);
          if (/[\u2013\u2014]/.test(t.textContent)) a.push(["travessao", nome(t), t.textContent.slice(0, 40)]);
        });
        raiz.querySelectorAll("button,input").forEach(function (b) {
          if (b.closest("[hidden]") || !b.offsetParent) return;
          var h = (b.tagName === "INPUT" ? b.parentNode : b).offsetHeight; if (h < alvoMin) a.push(["alvo", nome(b), h]);
          if (b.tagName === "BUTTON" && !(b.getAttribute("aria-label") || b.textContent).trim()) a.push(["sem nome", nome(b)]);
        });
      });
      return a;
    }
  };
  if (!window.Nav) return;
  var N = window.Nav;
  window.NorteQA.rodar = function () {
    var achados = [], destinos = {}, botoes = 0, telas = Object.keys(N.porCod), falas = 0;
    var lig = Voz.ligada, fala = Voz.falar, ouve = N.ouvir, ev = N.E.eventos, gum = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
    N.E.eventos = false; Voz.falar = function (t) { if (t) { falas++; if (/[\u2013\u2014]/.test(t)) achados.push([N.E.tela, "travessao na fala", t]); } Voz.historico.push(t || ""); return new Promise(function () {}); };
    N.ouvir = function () { Voz.historico.push("[ouvindo]"); };
    var zona = [document.querySelector(".viewport"), document.querySelector(".fixo-topo"), document.querySelector(".fixo-base")];
    N.mudos = [];
    telas.forEach(function (c) {
      N.recomecar(); N.ir(c); destinos[c] = destinos[c] || {};
      NorteQA.tela(zona, 48).forEach(function (x) { achados.push([c].concat(x)); });
      if (!document.querySelector(".viewport [data-titulo]")) achados.push([c, "sem titulo"]);
      if (c !== "40" && !N.api.falaDaTela()) achados.push([c, "sem fala"]);
      var n = N.acionaveis().length;
      for (var i = 0; i < n; i++) {
        N.recomecar(); N.ir(c); var b = N.acionaveis()[i]; if (!b) continue;
        var antes = Voz.historico.length, html = document.querySelector(".aparelho").innerHTML.length, rot = N.rotulo(b); botoes++;
        try { b.click(); } catch (e) { achados.push([c, "erro", rot, e.message]); continue; }
        if (N.E.tela !== c) destinos[c][N.E.tela] = 1;
        else if (Voz.historico.length === antes && html === document.querySelector(".aparelho").innerHTML.length && !/Conceder|ajustes do telefone/.test(rot)) achados.push([c, "acao morta", rot]);
      }
      /* todo rótulo também precisa funcionar falado */
      N.recomecar(); N.ir(c);
      N.acionaveis().filter(function (b) { return b.dataset.papel === "botao" || b.dataset.papel === "aba"; }).map(N.rotulo).forEach(function (r) {
        N.recomecar(); N.ir(c); var alvo = null, ouvinte = function (e) { var b = e.target.closest("button"); alvo = b && b._no ? N.rotulo(b) : null; };
        document.addEventListener("click", ouvinte, true); N.entender(r); document.removeEventListener("click", ouvinte, true);
        if (alvo !== r && N.E.tela === c && !document.querySelector(".folha:not([hidden])")) achados.push([c, "voz nao aciona", r, alvo]);
      });
    });
    N.mudos.forEach(function (m) { achados.push(["", "sem ligacao", m]); });
    Voz.falar = fala; N.ouvir = ouve; N.E.eventos = ev; N.recomecar();
    return { telas: telas.length, controles: botoes, falas: falas, achados: achados, destinos: destinos };
  };
})();
/* App Equipe: aciona cada controle de cada tela e de cada aba. */
(function () {
  "use strict";
  if (!window.App) return; var A = window.App;
  window.NorteQA.rodar = function () {
    var achados = [], destinos = {}, n = 0, telas = Object.keys(A.porCod); A.mudos = []; A.lento = true;
    function abre(c, aba) { A.fechar(); A.recomecar(); if (c === "E4") A.E.varrido = true; if (c === "E11") A.E.perfil = { n: "Marcos Silva", i: "MS", t: "Caixa, 14h às 22h" }; A.montar(c); if (aba) { var t = A.todos(A.palco, function (x) { return /^Aba/.test(x.n) && A.rot(x) === aba; })[0]; if (t) t.click(); } }
    function lista() { return Array.prototype.slice.call(A.palco.querySelectorAll("button")).concat(Array.prototype.slice.call(A.palco.querySelectorAll(".linha:not(.vazia)"))); }
    function foto() { return A.palco.innerHTML; }
    telas.forEach(function (c) {
      destinos[c] = {}; abre(c); var tabs = [null].concat(A.todos(A.palco, function (x) { return /^Aba/.test(x.n); }).slice(1).map(function (e) { return A.rot(e._no); }));
      tabs.forEach(function (aba) {
        abre(c, aba); NorteQA.tela([A.palco], 24).forEach(function (x) { achados.push([c + (aba ? " " + aba : "")].concat(x)); });
        var q = lista().length; for (var i = 0; i < q; i++) {
          abre(c, aba); var b = lista()[i]; if (!b) continue; n++; var antes = A.ditos || 0, h = foto(), r = b._no ? A.rot(b._no) : b.className;
          try { b.click(); } catch (e) { achados.push([c, "erro", r, e.message]); continue; }
          if (A.E.tela !== c) destinos[c][A.E.tela] = 1; else if ((A.ditos || 0) === antes && foto() === h && !/aria-(selected|checked|current)="(true|page)"/.test(b.outerHTML)) achados.push([c, aba || "", "acao morta", r]);
          if (document.getElementById("caixa").open) { var k = document.querySelectorAll("#caixa .pe button").length; for (var j = 0; j < k; j++) { abre(c, aba); lista()[i].click(); var p = document.querySelectorAll("#caixa .pe button")[j]; n++; try { p.click(); } catch (e) { achados.push([c, "erro na caixa", r + " " + p.textContent, e.message]); } if (A.E.tela !== c) destinos[c][A.E.tela] = 1; } }
        }
      });
    });
    A.mudos.forEach(function (m) { achados.push(["", "sem ligacao", m]); }); A.lento = false; A.fechar(); A.recomecar(); return { telas: telas.length, controles: n, achados: achados, destinos: destinos };
  };
})();

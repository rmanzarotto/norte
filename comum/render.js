/* Norte · renderizador.
   Desenha um nó extraído do Figma como árvore de DOM posicionada, nunca
   achatada: a hierarquia de camadas vira a ordem de leitura. Cada elemento
   guarda o nó de origem em el._no, com a medida que veio do arquivo. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var PESO = { Regular: 400, Medium: 500, SemiBold: 600, "Semi Bold": 600, Bold: 700 };

  function px(v) { return Math.round(v * 100) / 100 + "px"; }

  function desenho(no) {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", no.w || 1); svg.setAttribute("height", no.h || 1);
    svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    svg.style.overflow = "visible";
    [["g", no.f], ["gs", no.b && no.b[0]]].forEach(function (par) {
      var i = no[par[0]];
      if (i === null || i === undefined || !par[1]) return;
      window.NORTE.geo[i].split("|").forEach(function (d) {
        var p = document.createElementNS(NS, "path");
        p.setAttribute("d", d.slice(1));
        if (d[0] === "E") p.setAttribute("fill-rule", "evenodd");
        p.setAttribute("fill", par[1]);
        svg.appendChild(p);
      });
    });
    return svg;
  }

  function texto(no, el) {
    var unico = no.s.length === 1, s0 = no.s[0], lh = s0[4] || no.h;
    var umaLinha = no.h < lh * 1.5;
    el.classList.add("tx");
    el.style.whiteSpace = umaLinha ? "pre" : "pre-wrap";
    if (no.al) el.style.textAlign = { C: "center", R: "right", J: "justify" }[no.al] || "left";
    no.s.forEach(function (s) {
      var alvo = el;
      if (!unico) { alvo = document.createElement("span"); el.appendChild(alvo); }
      alvo.textContent = s[0];
      var e = alvo.style;
      e.fontFamily = '"' + s[1] + '", sans-serif'; e.fontWeight = PESO[s[2]] || 400;
      e.fontSize = px(s[3]); e.lineHeight = px(s[4] || no.h);
      if (s[5]) e.letterSpacing = px(s[5]);
      if (s[6]) e.color = s[6];
      if (s[7]) e.textTransform = "uppercase";
      if (s[8]) e.textDecoration = "underline";
    });
    /* rótulo de uma linha, com largura colada no texto: sobra de meio pixel
       entre a métrica do Figma e a do navegador não pode deslocar nada */
    if (umaLinha && no.av === "C" && lh < no.h) el.style.paddingTop = px((no.h - lh) / 2);
  }

  function desenhar(no, tag) {
    var el = document.createElement(tag || (window.Render.tag && window.Render.tag(no)) || "div"), e = el.style;
    if (el.tagName === "BUTTON") el.type = "button";
    el._no = no; el.dataset.n = no.n; el.className = "no";
    e.left = px(no.x); e.top = px(no.y); e.width = px(no.w); e.height = px(no.h);
    if (no.m) {
      e.left = e.top = "0"; e.transformOrigin = "0 0";
      e.transform = "matrix(" + [no.m[0][0], no.m[1][0], no.m[0][1], no.m[1][1], no.m[0][2], no.m[1][2]].join(",") + ")";
    }
    if (no.o !== undefined) e.opacity = no.o;
    if (no.t === "TE") { texto(no, el); return el; }
    if (no.g !== undefined || no.gs !== undefined) { el.appendChild(desenho(no)); return el; }
    if (no.f) e.backgroundColor = no.f;
    var raio = no.el ? "50%" : Array.isArray(no.r) ? no.r.map(px).join(" ") : no.r ? px(no.r) : "";
    if (raio) e.borderRadius = raio;
    if (no.e) e.boxShadow = no.e;
    if (no.cl) e.overflow = "hidden";
    (no.c || []).forEach(function (f) { el.appendChild(desenhar(f)); });
    if (no.b) borda(el, no);
    if (el.tagName === "BUTTON") unir(el);
    return el;
  }

  /* Botão com mais de um texto: o leitor de tela juntaria tudo numa frase só.
     A classe põe uma vírgula que existe para ele e não aparece na tela. */
  function unir(el) {
    var ts = Array.prototype.filter.call(el.querySelectorAll(".tx"), function (t) { return !t.closest("[aria-hidden]"); });
    ts.forEach(function (t, i) { t.classList.toggle("une", i < ts.length - 1); });
  }

  /* A borda é uma camada à parte. Se fosse border do CSS, deslocaria os
     filhos, porque o absoluto se mede a partir de dentro dela. */
  function borda(el, no) {
    var b = document.createElement("i"), w = Array.isArray(no.b[1]) ? no.b[1] : [no.b[1], no.b[1], no.b[1], no.b[1]];
    var fora = no.b[2] === "O" ? 1 : no.b[2] === "C" ? 0.5 : 0;
    b.className = "borda"; b.setAttribute("aria-hidden", "true");
    b.style.inset = w.map(function (v) { return px(-v * fora); }).join(" ");
    b.style.borderWidth = w.map(px).join(" ");
    b.style.borderStyle = no.b[3] ? "dashed" : "solid"; b.style.borderColor = no.b[0];
    var r = no.el ? "50%" : (Array.isArray(no.r) ? no.r : [no.r || 0]).map(function (v) { return px(v ? v + w[0] * fora : 0); }).join(" ");
    b.style.borderRadius = r;
    if (fora) { el.style.overflow = "visible"; }
    el.appendChild(b);
  }

  /* Troca um elemento por outro desenho, no mesmo lugar e com a mesma ordem. */
  function trocar(el, no) {
    var n = Object.assign({}, no, { x: el._no.x, y: el._no.y, n: el._no.n });
    var novo = desenhar(n, el.tagName.toLowerCase());
    Array.prototype.forEach.call(el.attributes, function (a) {
      if (a.name !== "style" && a.name !== "class" && a.name !== "data-n") novo.setAttribute(a.name, a.value);
    });
    el.classList.forEach(function (c) { novo.classList.add(c); });
    el.replaceWith(novo);
    return novo;
  }

  function filhos(el) {
    return Array.prototype.filter.call(el.children, function (c) { return c._no; });
  }

  /* Recalcula uma pilha vertical depois que um filho mudou de altura, saiu ou
     entrou. Usa os vãos do próprio arquivo e sobe até a raiz da tela. */
  function refluir(el) {
    while (el && el._no) {
      var fs = filhos(el), no = el._no;
      if (fs.length && !no.fixa) {
        var pilha = fs.every(function (f, i) { return !i || f._no.y >= fs[i - 1]._no.y + fs[i - 1]._no.h - 0.6; });
        if (pilha) {
          var y = fs[0]._no.y, fim = fs[fs.length - 1]._no, base = no.h - (fim.y + fim.h), antes = 0, primeiro = true, ultimoFim = fs[0]._no.y;
          fs.forEach(function (f, i) {
            var vao = i ? f._no.y - (fs[i - 1]._no.y + fs[i - 1]._no.h) : 0;
            if (f.hidden) return;
            if (!primeiro) y += vao;
            primeiro = false;
            f.style.top = px(y); y += f._alt === undefined ? f._no.h : f._alt; ultimoFim = y;
          });
          el._alt = ultimoFim + base; el.style.height = px(el._alt);
        } else {
          var fundo = 0, orig = 0;
          fs.forEach(function (f) { if (f.hidden) return; orig = Math.max(orig, f._no.y + f._no.h); fundo = Math.max(fundo, f._no.y + (f._alt === undefined ? f._no.h : f._alt)); });
          el._alt = no.h + fundo - orig; el.style.height = px(el._alt);
        }
      }
      if (el.classList.contains("tela")) break;
      el = el.parentNode;
    }
  }

  function achar(raiz, nome) {
    var todos = raiz.querySelectorAll("[data-n]");
    for (var i = 0; i < todos.length; i++) if (todos[i].dataset.n === nome) return todos[i];
    return null;
  }

  /* Troca o texto. Se a frase nova quebra em outro número de linhas, a altura
     é medida no navegador e a pilha inteira se acomoda. */
  function escrever(el, txt) {
    if (!el) return;
    var alvo = el.classList.contains("tx") ? el : el.querySelector(".tx");
    if (!alvo || alvo.textContent === txt) return;
    var dono = alvo.firstElementChild || alvo;
    dono.textContent = txt;
    if (!alvo.isConnected) return;
    alvo.style.whiteSpace = "pre-wrap"; alvo.style.height = "auto";
    var h = alvo.offsetHeight; alvo.style.height = px(h);
    if (Math.abs(h - (alvo._alt === undefined ? alvo._no.h : alvo._alt)) > 0.6) { alvo._alt = h; refluir(alvo.parentNode); }
  }

  window.Render = { unir: unir, desenhar: desenhar, trocar: trocar, refluir: refluir, achar: achar, filhos: filhos, escrever: escrever, px: px };
})();

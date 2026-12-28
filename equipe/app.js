/* Norte · App Equipe. As telas vêm do Figma; aqui ficam as ligações, os
   filtros, o andamento dos chamados e o teclado. */
(function () {
  "use strict";
  var R = window.Render, D = window.NORTE, C = window.CONSOLE, px = R.px;
  var palco = document.getElementById("mesa"), aviso = document.getElementById("aviso"), caixa = document.getElementById("caixa"), brinde = document.getElementById("brinde");
  var calmo = matchMedia("(prefers-reduced-motion: reduce)"), porCod = {}, fichaDe = {};
  function cod(n) { return n.split(" ·")[0]; }
  D.telas.forEach(function (t) { porCod[cod(t.n)] = t; }); Object.keys(D.fichas).forEach(function (k) { fichaDe[cod(k)] = D.fichas[k]; });
  function copia(o) { return JSON.parse(JSON.stringify(o)); }
  function novo() {
    return { tela: null, hist: [], perfil: { n: "Carlos Menezes", i: "CM", t: "Piso, 14h às 22h" }, fila: ["ana", "marcos", "helena"], comigo: ["jorge"], feitos: [], atual: "ana", peca: "7A", ordens: {}, varrido: false, sino: true, rascunho: {}, motivo: {}, relato: {}, resp: 0, lidos: false,
      ronda: { feitos: {}, prox: 0, conf: 7, prob: 1, falta: 4, parada: false, achados: [] } };
  }
  var E = novo(), A = window.App = { E: E, porCod: porCod };

  /* ---------- medir e montar peças ---------- */
  var lapis = document.createElement("canvas").getContext("2d"), PESO = { Regular: 400, Medium: 500, "Semi Bold": 600, Bold: 700 };
  function medir(s, t) { lapis.font = PESO[s[2]] + " " + s[3] + 'px "' + s[1] + '"'; return Math.ceil((lapis.measureText(t).width + (s[5] || 0) * t.length) * 2) / 2; }
  function vari(peca, re) { return D.pecas[peca].filter(function (v) { return re.test(v.v); })[0]; }
  function chip(de, rot, tom) {
    var v = copia(vari("Op/Chip de estado", new RegExp("Tom=" + tom))), t = v.c[1]; t.s[0][0] = rot; t.w = medir(t.s[0], rot); v.w = 28 + t.w;
    return Object.assign(v, { x: de.x, y: de.y, n: de.n, t: "IN" });
  }
  function botao(de, rot, hier, tam, icone) {
    var v = copia(vari("Op/Botão", new RegExp("Hierarquia=" + hier + ", Tamanho=" + tam + ", Estado=Padrão"))), t = v.c[1], m = tam === "Médio" ? 12 : 8;
    if (hier === "Secundário") m += 1; if (icone) { v.c[0] = Object.assign(copia(icone), { x: v.c[0].x, y: v.c[0].y }); (function tinge(n) { if (n.f && n.t !== "IN" && n.t !== "FR") n.f = t.s[0][6]; if (n.b) n.b[0] = t.s[0][6]; (n.c || []).forEach(tinge); })(v.c[0]); } else { v.c.shift(); t.x = m; }
    t.s[0][0] = rot; t.w = medir(t.s[0], rot); v.w = t.x + t.w + m;
    return Object.assign(v, { x: de ? de.x : 0, y: de ? de.y : 0, n: "Botão · " + rot.toLowerCase(), t: "IN", p: { "Rótulo": rot } });
  }
  function achaNo(no, re) { if (re.test(no.n)) return no; for (var i = 0; i < (no.c || []).length; i++) { var a = achaNo(no.c[i], re); if (a) return a; } return null; }
  function mudar(no, textos) { (function a(n) { if (n.s) { var k = n.n.replace(/^Text · /, ""); if (textos[k] !== undefined) n.s[0][0] = textos[k]; } (n.c || []).forEach(a); })(no); return no; }
  function todos(raiz, fn) { return Array.prototype.filter.call(raiz.querySelectorAll("[data-n]"), function (e) { return fn(e._no, e); }); }
  function um(re, raiz) { return todos(raiz || palco, function (n) { return re.test(n.n); })[0]; }
  function txt(nome, t, raiz) { var e = todos(raiz || palco, function (n) { return n.t === "TE" && n.n === "Text · " + nome; })[0]; if (e) (e.firstElementChild || e).textContent = t; return e; }
  function txts(nome, lista, raiz) { todos(raiz || palco, function (n) { return n.t === "TE" && n.n === "Text · " + nome; }).forEach(function (e, i) { if (lista[i] !== undefined) (e.firstElementChild || e).textContent = lista[i]; }); }
  function repor(el, no) { var n = R.trocar(el, no); vida(n); return n; }
  function rot(no) { return (no.p && no.p["Rótulo"]) || (achaNo(no, /rótulo/) || { s: [[no.n]] }).s[0][0]; }
  function chipEm(raiz, t, tom) { var c = todos(raiz, function (n) { return /^Chip · /.test(n.n); })[0]; if (!c) return; var n = chip(c._no, t, tom); if (c.parentNode._no.n === "Cabeçalho do painel" || c._no.x + c._no.w > c.parentNode._no.w - 30) n.x = c._no.x + c._no.w - n.w; repor(c, n); }

  /* ---------- semântica e foco ---------- */
  R.tag = function (no) {
    if (/^Trilha · (fila|console|balizas|norma)/.test(no.n)) return "nav"; if (/^Topo · /.test(no.n)) return "header";
    if (/^(Botão|Button) · /.test(no.n) && no.t === "IN" || (/^Item · /.test(no.n) && no.p && no.p.Estado) || /^Aba · /.test(no.n) || no.n === "Avisos" || no.n === "Quem está no turno") return "button";
    if (/^Escolha · /.test(no.n)) return "button"; if (/^Reporte \d/.test(no.n)) return "button"; return null;
  };
  function vida(raiz) {
    [raiz].concat(todos(raiz, function () { return true; })).forEach(function (el) {
      var n = el._no; if (!n) return;
      if (/^(Icon|Ícone)/.test(n.n) || /^(Barra|Ponto|Marcador)$/.test(n.n)) el.setAttribute("aria-hidden", "true");
      if (/^Trilha · (fila|console|balizas|norma)/.test(n.n)) el.setAttribute("aria-label", "Trilha lateral");
      if (/^Item · /.test(n.n) && n.p && n.p.Estado === "Ativo") el.setAttribute("aria-current", "page");
      if (/^Aba · /.test(n.n)) { el.setAttribute("role", "tab"); el.setAttribute("aria-selected", n.p.Estado === "Ativa"); el.tabIndex = n.p.Estado === "Ativa" ? 0 : -1; el.parentNode && el.parentNode.setAttribute("role", "tablist"); }
      if (/^Escolha · /.test(n.n)) { el.setAttribute("role", "radio"); el.setAttribute("aria-checked", n.p.Estado === "Escolhida"); el.tabIndex = n.p.Estado === "Escolhida" ? 0 : -1; if (el.parentNode) { el.parentNode.setAttribute("role", "radiogroup"); if (!el.parentNode.getAttribute("aria-label")) el.parentNode.setAttribute("aria-label", "Escolha uma opção"); } }
      if (n.t === "TE" && /^Text · (título da página|título do painel)$/.test(n.n)) { el.setAttribute("role", "heading"); el.setAttribute("aria-level", /página/.test(n.n) ? 1 : 2); if (/página/.test(n.n)) el.tabIndex = -1; }
      if (/^Linha · /.test(n.n) && achaNo(n, /^Coluna · quem$/)) { el.setAttribute("role", "row"); el.tabIndex = -1; R.filhos(el).forEach(function (c) { c.setAttribute("role", "cell"); }); if (el.parentNode) el.parentNode.setAttribute("role", "table"); el.classList.add("linha"); }
      if (n.n === "Cabeçalho das colunas") { el.setAttribute("role", "row"); R.filhos(el).forEach(function (c) { c.setAttribute("role", "columnheader"); }); }
      if (/^Linha fantasma/.test(n.n)) { el.setAttribute("aria-hidden", "true"); el.classList.add("fantasma"); }
      if (n.n === "Planta da loja") { el.setAttribute("role", "img"); el.setAttribute("aria-label", "Planta da loja. O mesmo conteúdo está escrito ao lado."); }
      if (n.n === "Avisos") el.setAttribute("aria-haspopup", "dialog"); if (n.n === "Quem está no turno") el.setAttribute("aria-haspopup", "dialog");
    });
    var ls = raiz.querySelectorAll(".linha"); if (ls.length) ls[0].tabIndex = 0;
    nomes();
  }
  /* O que a árvore de acessibilidade do Windows mostrou faltando: linha, tabela
     e abas sem nome, iniciais lidas antes da pessoa e "Abrir ordem" repetido sem
     dizer de quê. Os nomes apontam para o texto da tela, então seguem o andamento. */
  var conta = 0;
  function marca(el) { if (!el.id) el.id = "n" + (++conta); return el.id; }
  function nomes() {
    if (!palco.firstElementChild) return;
    todos(palco, function (n) { return /^Avatar/.test(n.n); }).forEach(function (e) { e.setAttribute("aria-hidden", "true"); });
    palco.querySelectorAll("button,[role=cell]").forEach(R.unir);
    var ts = Array.prototype.slice.call(palco.querySelectorAll("[role=heading]"));
    palco.querySelectorAll("[role=table],[role=tablist]").forEach(function (t) {
      var h = ts.filter(function (x) { return x.compareDocumentPosition(t) & 4; }).pop() || ts[0]; if (h && t.getAttribute("aria-label") !== h.textContent) t.setAttribute("aria-label", h.textContent);
    });
    palco.querySelectorAll("[role=row].linha").forEach(function (l) {
      if (!l.hasAttribute("aria-labelledby")) l.setAttribute("aria-labelledby", R.filhos(l).filter(function (c) { return !/ação$/.test(c._no.n); }).map(marca).join(" "));
    });
    var vezes = {}, bs = Array.prototype.filter.call(palco.querySelectorAll("button"), function (b) { return b._no && /^(Botão|Button) · /.test(b._no.n); });
    bs.forEach(function (b) { var t = b.textContent; vezes[t] = (vezes[t] || 0) + 1; });
    /* Rótulo direto: o NVDA ignora aria-labelledby que soma o botão com outro texto e dizia só "Aceitar". */
    function escrito(e) { return Array.prototype.filter.call(e.matches(".tx") ? [e] : e.querySelectorAll(".tx"), function (t) { return !t.closest("[aria-hidden],[hidden]"); }).map(function (t) { return t.textContent.trim(); }).filter(Boolean).join(", "); }
    function rotula(b, mais) { b.dataset.rotulo = "1"; var t = escrito(b) + (mais ? ", " + escrito(mais) : ""); if (b.getAttribute("aria-label") !== t) b.setAttribute("aria-label", t); }
    palco.querySelectorAll("[data-rotulo]").forEach(function (b) { b.removeAttribute("aria-label"); });
    palco.querySelectorAll("button:not([aria-label]),[role=tab]:not([aria-label])").forEach(function (b) { if (escrito(b).indexOf(", ") > 0 && b.querySelectorAll(".tx").length > 1) rotula(b); });
    bs.forEach(function (b) {
      if (vezes[b.textContent] < 2 && !b.closest("[role=row]") && !/^(Ver|Ver todas|Abrir ordem|Ver nota|Ver ordem|Adiantar|Conferir agora)$/.test(b.textContent)) return;
      for (var p = b.parentNode, c = null; p && p !== palco && !c; p = p.parentNode) c = Array.prototype.filter.call(p.querySelectorAll(".tx"), function (t) { return !t.closest("button,[aria-hidden]"); })[0];
      if (c) rotula(b, c);
    });
  }

  new MutationObserver(nomes).observe(palco, { subtree: true, childList: true, characterData: true });

  /* ---------- montar tela ---------- */
  function montar(c) {
    E.tela = c; clearTimeout(E.relogio); fecharBusca();
    var el = R.desenhar(porCod[c]); el.classList.add("tela"); el.dataset.cod = c; palco.innerHTML = ""; palco.appendChild(el);
    vida(el); busca(); topo(); if (preparar[c]) preparar[c](el);
    if (!calmo.matches) { var ct = um(/^Conteúdo$/); if (ct) ct.classList.add("chega"); }
    var ct2 = um(/^Conteúdo$/); if (ct2) { ct2.id = "conteudo"; ct2.setAttribute("role", "main"); ct2.tabIndex = -1; }
    document.title = porCod[c].n.split(" · ")[1] + " · Norte Equipe"; try { history.replaceState(null, "", "#" + c); } catch (e) {}
    var t = todos(el, function (n) { return n.n === "Text · título da página"; })[0]; if (t && E.andou) t.focus({ preventScroll: true });
    if (window.Estreito) window.Estreito.aplica();
    if (A.aoMudar) A.aoMudar(c);
  }
  function ir(c, recado) {
    if (c === "E1" && !E.fila.length && !E.comigo.length) c = "E9";
    if (c === "E7" && /^Caixa/.test(E.perfil.t)) c = "E11"; if (c === "E4" && !E.varrido) c = "E10";
    if (E.tela) { if (E.tela !== "E10") E.hist.push(E.tela); E.andou = true; } montar(c); if (recado) dizer(recado);
  }
  A.ir = ir; A.montar = function (c) { E.hist.push(E.tela); montar(c); }; A.voltar = function () { var a = E.hist.pop(); if (a) montar(a); else dizer("Esta é a primeira tela."); };
  A.recomecar = function () { var n = novo(); Object.keys(E).forEach(function (k) { delete E[k]; }); Object.assign(E, n); fechar(); montar("E1"); };
  function dizer(t) {
    clearTimeout(E.cala); aviso.textContent = ""; E.cala = setTimeout(function () { aviso.textContent = t; E.cala = setTimeout(function () { aviso.textContent = ""; }, 5000); }, 50); brinde.textContent = t; brinde.hidden = false; A.ultimo = t; A.ditos = (A.ditos || 0) + 1;
    clearTimeout(E.some); E.some = setTimeout(function () { brinde.hidden = true; }, Math.max(4000, t.length * 70));
  }
  function topo() {
    if (E.perfil.n !== "Carlos Menezes") { txt("operador", E.perfil.n); txt("turno", E.perfil.t); txt("iniciais", E.perfil.i, um(/^Avatar · operador/)); }
    if (E.lidos) txt("avisos", "0 avisos");
  }

  /* ---------- caixa de diálogo com as peças do sistema ---------- */
  function abrir(titulo, texto, partes, botoes) {
    caixa.innerHTML = ""; var h = document.createElement("h2"); h.id = "caixa-titulo"; h.textContent = titulo; caixa.appendChild(h);
    if (texto) { var p = document.createElement("p"); p.textContent = texto; caixa.appendChild(p); }
    (partes || []).forEach(function (x) { caixa.appendChild(x); });
    var pe = document.createElement("div"); pe.className = "pe";
    botoes.forEach(function (b, i) { var e = R.desenhar(botao(null, b[0], b[2] || (i ? "Secundário" : "Primário"), "Médio")); solto(e); e.addEventListener("click", function (ev) { ev.stopPropagation(); if (b[1] && b[1]() === false) return; fechar(); }); pe.appendChild(e); });
    caixa.appendChild(pe); if (!caixa.open) caixa.showModal(); A.ditos = (A.ditos || 0) + 1;
  }
  function fechar() { if (caixa.open) caixa.close(); }
  function solto(e) { e.style.position = "relative"; e.style.left = e.style.top = "0"; }
  function escolhas(lista, qual) {
    var g = document.createElement("div"); g.className = "grupo"; g.valor = qual || 0;
    function pinta() { g.innerHTML = ""; lista.forEach(function (o, i) { var n = escolhaNo({ x: 0, y: 0, w: 472, n: "Escolha · " + o[0] }, o[0], o[1], i === g.valor), e = R.desenhar(n); solto(e); g.appendChild(e); vida(e); e.addEventListener("click", function (ev) { ev.stopPropagation(); g.valor = i; pinta(); g.children[i].focus(); }); }); g.setAttribute("role", "radiogroup"); }
    pinta(); return g;
  }
  function escolhaNo(de, titulo, det, sim) {
    var v = copia(vari("Op/Escolha", sim ? /Escolhida/ : /Padrão/)), d = de.w - v.w; mudar(v, { "título da escolha": titulo, "detalhe da escolha": det }); v.w = de.w;
    var t = achaNo(v, /^Texto da escolha/); t.w += d; t.c.forEach(function (x) { x.w += d; }); return Object.assign(v, { x: de.x, y: de.y, n: de.n, t: "IN", p: { "Título": titulo, "Detalhe": det, Estado: sim ? "Escolhida" : "Padrão" } });
  }
  function area(rotulo, valor) { var l = document.createElement("label"); l.className = "area"; l.textContent = rotulo; var t = document.createElement("textarea"); t.rows = 3; t.value = valor || ""; l.appendChild(t); l.campo = t; return l; }

  /* ---------- tabelas ---------- */
  function linha(modelo, d, y) {
    var no = copia(modelo), est = vari("Op/Linha de tabela", new RegExp("Estado=" + (d.estado || "Padrão"))); no.y = y; no.f = est.f; no.b = est.b; no.n = "Linha · " + d.n.toLowerCase();
    mudar(no, { nome: d.n, detalhe: d.d, "o que": d.q, "detalhe do que": d.dq, onde: d.o, tempo: d.t });
    var av = achaNo(no, /^Avatar$/); if (av) { var ini = d.i || d.n.split(" ").map(function (p) { return p[0]; }).slice(0, 2).join(""), a = copia(vari("Op/Avatar", d.estado === "Escolhida" ? /Acento/ : /Neutro/)); a.c[0].s[0][0] = ini; a.c[0].w = medir(a.c[0].s[0], ini); a.c[0].x = (32 - a.c[0].w) / 2; av.f = a.f; av.c = a.c; }
    var ce = achaNo(no, /^Coluna · estado$/); ce.c = [chip(ce.c[0], d.chip[0], d.chip[1])];
    var ca = achaNo(no, /^Coluna · ação$/), b = botao({ x: 0, y: 0 }, d.botao[0], d.botao[1] || "Secundário", "Pequeno", d.botao[2] || (/^Abrir/.test(d.botao[0]) ? achaNo(modelo, /^Icon · botão$/) || E.icone : null)); b.x = ca.w - b.w; ca.c = [b];
    var el = R.desenhar(no); el._acao = d.acao; el._id = d.id; return el;
  }
  function tabela(linhas) {
    var velhas = todos(palco, function (n, e) { return e.classList.contains("linha"); }), corpo = E.corpo && E.corpo.isConnected ? E.corpo : velhas[0].parentNode, m = E.modelo = velhas.length ? velhas[0]._no : E.modelo, cab = um(/^Cabeçalho das colunas/, corpo);
    E.corpo = corpo; if (velhas[0] && velhas[0]._no) E.icone = achaNo(velhas[0]._no, /^Icon · botão$/) || E.icone; velhas.forEach(function (v) { v.remove(); }); var y = cab._no.y + cab._no.h; if (corpo._y0 === undefined) corpo._y0 = Math.min.apply(null, velhas.map(function (v) { return v._no.y; })); y = corpo._y0;
    linhas.forEach(function (d, i) { var e = linha(m, d, y + i * m.h); corpo.appendChild(e); vida(e); e.tabIndex = i ? -1 : 0; });
    if (!linhas.length) { var p = document.createElement("p"); p.className = "linha vazia"; p.style.top = px(y + 24); p.textContent = "Nada nesta aba agora."; corpo.appendChild(p); }
    rolar(corpo, y + linhas.length * m.h);
  }
  function rolar(corpo, alto) { var pai = corpo.parentNode, cabe = pai._no.h - corpo._no.y - 1; corpo.style.height = px(cabe); corpo.classList.toggle("rola", alto > cabe + 1); corpo.scrollTop = 0; var cab = um(/^Cabeçalho das colunas/, corpo); corpo.onscroll = cab && function () { cab.style.transform = "translateY(" + Math.max(0, corpo.scrollTop - cab._no.y) + "px)"; }; if (cab) cab.style.transform = ""; if (window.Estreito) window.Estreito.aplica(); }
  function abas(ativa) {
    var fs = um(/^Filtros$/); if (!fs) return; var x = 0, larg = fs._no.w, ns = R.filhos(fs).map(function (e) { return e; });
    var nova = ns.map(function (e) {
      var r = rot(e._no), k = E.conta && E.conta[r] !== undefined ? String(E.conta[r]) : e._no.p["Contagem"], sim = r === ativa, v = copia(vari("Op/Aba", sim ? /Ativa/ : /Inativa/)), t = v.c[0], ct = v.c[1];
      t.s[0][0] = r; t.w = medir(t.s[0], r); ct.x = t.x + t.w + 6; ct.c[0].s[0][0] = k; ct.c[0].w = medir(ct.c[0].s[0], k); ct.w = 12 + ct.c[0].w; v.w = ct.x + ct.w + (sim ? 13 : 12);
      return Object.assign(v, { n: e._no.n, t: "IN", y: 0, p: { "Rótulo": r, "Contagem": k, Estado: sim ? "Ativa" : "Inativa" } });
    });
    var tot = nova.reduce(function (s, v) { return s + v.w; }, 0) + 6 * (nova.length - 1); x = larg - tot;
    ns.forEach(function (e, i) { nova[i].x = x; x += nova[i].w + 6; repor(e, nova[i]); });
  }

  /* ---------- E1 ---------- */
  function setaDe() { return achaNo(porCod.E1, /^Icon · botão$/); }
  function icAceitar() { return achaNo(achaNo(porCod.E1, /^Linha · ana/), /^Icon · botão$/); }
  function linhaPessoa(k, i) {
    var p = C.pessoas[k], meu = E.comigo.indexOf(k) >= 0;
    return { id: k, i: p.i, n: p.n, d: p.d, q: p.q, dq: p.dq, o: p.o, t: p.t + " min", estado: meu ? "Escolhida" : p.t > 4 ? "Destacada" : "Padrão", chip: meu ? ["COMIGO AGORA", "Acento"] : p.t > 4 ? ["ESPERANDO DEMAIS", "Crítico"] : ["NA FILA", "Neutro"], botao: [meu ? "Estou indo" : "Aceitar", meu || p.t > 4 ? "Primário" : "Secundário", icAceitar()], acao: function () { aceitar(k); } };
  }
  function linhaFeita(f, i) { return { n: f[0], d: "Atendimento de " + f[2], q: f[1], dq: "Encerrado com a pessoa", o: f[3], t: f[4], chip: parseInt(f[4], 10) > 4 ? ["PASSOU DO COMBINADO", "Atenção"] : ["RESOLVIDO", "Ok"], botao: ["Ver", "Secundário"], acao: function () { abrir(f[0], f[1] + ". " + f[3] + ".", [ficha([["Quem atendeu", f[2]], ["Até chegar", f[4]], ["Encerrado", "Com a pessoa, em voz alta"]])], [["Fechar"]]); } }; }
  function feitos() { return E.feitos.map(function (k) { var p = C.pessoas[k]; return [p.n, k === "ana" ? "Achou o leite na gôndola 5A" : p.fim, E.perfil.n, p.o, "4 min"]; }).concat(C.encerrados); }
  function ficha(l) { var d = document.createElement("dl"); l.forEach(function (x) { var a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = x[0]; b.textContent = x[1]; d.appendChild(a); d.appendChild(b); }); return d; }
  function aceitar(k) { E.atual = k; if (E.fila.indexOf(k) >= 0) { E.fila.splice(E.fila.indexOf(k), 1); E.comigo.push(k); if (k === "ana") recado("aceito"); } ir("E2"); }
  function e1() {
    var virgem = E.fila.join() === "ana,marcos,helena" && E.comigo.join() === "jorge" && !E.feitos.length;
    E.conta = { Esperando: E.fila.length, Comigo: E.comigo.length, Encerrados: 11 + E.feitos.length };
    E.aba = "Esperando"; ligarLinhas(["ana", "marcos", "helena", "jorge"].map(function (k) { return linhaPessoa(k); }));
    if (virgem) return; abas("Esperando"); tabela(E.fila.concat(E.comigo).map(linhaPessoa));
    var ms = todos(palco, function (n) { return /^Métrica · /.test(n.n); }), mx = Math.max.apply(null, [0].concat(E.fila.map(function (k) { return C.pessoas[k].t; })));
    txt("número", String(E.fila.length), ms[0]); chipEm(ms[0], E.fila.length > 2 ? "A FILA ESTÁ CRESCENDO" : E.fila.length ? "A FILA ESTÁ ANDANDO" : "NINGUÉM ESPERANDO", E.fila.length > 2 ? "Atenção" : "Ok");
    txt("número", E.fila.length ? mx + " min" : "nenhuma", ms[1]); chipEm(ms[1], mx > 4 ? "PASSOU DO COMBINADO" : "DENTRO DO COMBINADO", mx > 4 ? "Crítico" : "Ok"); txt("número", String(11 + E.feitos.length), ms[2]);
  }
  function ligarLinhas(ds) { todos(palco, function (n, e) { return e.classList.contains("linha"); }).forEach(function (e, i) { if (ds[i]) { e._acao = ds[i].acao; e._id = ds[i].id; } }); }

  /* ---------- E2 e E3 ---------- */
  function e2() {
    var k = E.atual; if (k === "ana") return; var p = C.pessoas[k]; if (!p) return;
    txt("título da página", "A caminho de " + p.n.split(" ")[0]); todos(palco, function (n) { return n.t === "TE" && n.n === "Text · subtítulo da página"; }).forEach(function (e) { e.textContent = p.n + ", " + p.o.toLowerCase(); });
    txts("título do painel", [p.fala[0] === "o" ? "Onde ele está" : undefined, p.fala[0] === "o" ? "O que ele pediu" : undefined, "O que o Norte já tinha tentado antes de chamar você"]);
    chipEm(um(/^Painel · onde ela está/), p.dist, "Acento"); chipEm(um(/^Painel · o que ela pediu/), "COMIGO AGORA", "Acento");
    txt("o pedido", p.pedido); txt("quando pediu", p.quando); txts("rótulo da ficha", ["ONDE", p.fala[0] === "o" ? "A LISTA DELE" : "A LISTA DELA"]); txts("valor da ficha", [p.o, p.lista, p.carrinho]);
    txts("título do aviso", [p.a1[0], p.a2[0]]); txts("texto do aviso", [p.a1[1], p.a2[1]]); txts("item da legenda", [undefined, p.onde]);
    txts("título do passo", [p.passos[0], p.passos[2], p.passos[4], "Você aceitou o chamado"]); txts("detalhe do passo", [p.passos[1], p.passos[3], p.passos[5], p.t + (p.t === 1 ? " minuto" : " minutos") + " depois do pedido"]);
    txts("hora do passo", p.h); txt("nota das ações", (p.fala[0] === "o" ? "Ele" : "Ela") + " ouve o que você responde aqui."); var b = um(/^Botão · cheguei nela/); if (p.fala[0] === "o" && b) txt("rótulo do botão", "Cheguei nele", b);
    /* o losango e o caminho mudam de lugar na planta */
    var ela = um(/^Ela, losango/), h = um(/^Caminho pelo corredor/), v = um(/^Caminho subindo/), voce = um(/^Você, redondo/), g = um(new RegExp("^Gôndola do corredor " + (p.c || 4) + "$"));
    var g3 = um(/^Gôndola do corredor 3$/), dx = ela._no.x - g3._no.x, cx = p.c ? g._no.x + dx : g._no.x, dv = v._no.x - ela._no.x, topoY = p.c ? ela._no.y : voce._no.y + 24;
    ela.style.left = px(cx - ela._no.x); ela.style.top = px(topoY - ela._no.y); var vx = cx + dv, meu = voce._no.x + voce._no.w / 2; h.style.left = px(Math.min(vx, meu)); h.style.width = px(Math.abs(vx - meu)); v.style.left = px(vx); v.style.display = p.c ? "" : "none";
    var quente = g3._no, frio = um(/^Gôndola do corredor 1$/)._no, nums = todos(palco, function (n) { return n.n === "Text · número do corredor"; });
    repor(g3, Object.assign({}, quente, { f: frio.f, b: frio.b })); nums[2].style.color = nums[0].style.color;
    if (p.c) { repor(um(new RegExp("^Gôndola do corredor " + p.c + "$")), Object.assign({}, g._no, { f: quente.f, b: quente.b })); nums[p.c - 1].style.color = "#be123c"; }
  }
  function e3() {
    var k = E.atual, p = C.pessoas[k], g = um(/^Painel · o que você fez/);
    if (k !== "ana" && p) {
      var es = todos(g, function (n) { return /^Escolha/.test(n.n); }), t = [[p.fim, "Resolvido no lugar, com a pessoa"], ["Encaminhei para outra pessoa", "Avisei quem ia continuar o atendimento"], ["Não consegui resolver", "Conte abaixo o que faltou"], ["Foi outra coisa", "Conte abaixo o que aconteceu, com as suas palavras"]];
      es.forEach(function (e, i) { repor(e, escolhaNo(e._no, t[i][0], t[i][1], i === 0)); });
      var m = um(/^Painel · o mapa da loja/); m.hidden = true; txts("valor da ficha", p.v); txts("texto do aviso", [undefined, "Você chegou em três, dentro do combinado."]);
      if (p.fala[0] === "o") { txts("rótulo da ficha", ["ELE PEDIU"]); var pn = um(/^Painel · o que ela vai ouvir/); txt("título do painel", "O que ele vai ouvir quando você encerrar", pn); txt("nota da fala", "Ele ouve isso pelo fone, no ritmo que ele configurou.", pn); }
      txt("fala do norte", "\"" + p.ouvir + "\"");
    } else fala3();
    if (E.rascunho[k]) { var x = todos(g, function (n) { return /^Escolha/.test(n.n); })[E.rascunho[k].i]; if (x) marcar(x); }
    if (E.motivo[k]) motivo3(E.motivo[k]);
  }
  function motivo3(t) { var e = um(/^Escolha · foi outra coisa/i); if (e) txt("detalhe da escolha", t.length > 90 ? t.slice(0, 88) + "..." : t, e); }
  function fala3() {
    if (E.atual !== "ana") return; var i = grupo(um(/^Painel · o que você fez/)), m = um(/^Painel · o mapa da loja/), corr = grupo(m) === 0;
    var f = ["O Carlos encerrou o chamado. O leite integral já está no seu carrinho. Quer continuar a sua lista?", null, "O Carlos encerrou o chamado. O leite integral acabou hoje. Quer que eu procure um parecido?", "O Carlos encerrou o chamado. Quer continuar a sua lista?"][i];
    txt("fala do norte", "\"" + (f || "O Carlos encerrou o chamado. O leite integral estava na gôndola 5A e já está no seu carrinho. Quer continuar a sua lista?") + "\""); m.hidden = i !== 1; E.corrige = i === 1 && corr;
  }
  function grupo(raiz) { return todos(raiz, function (n) { return /^Escolha/.test(n.n); }).findIndex(function (e) { return e.getAttribute("aria-checked") === "true"; }); }
  function marcar(el) {
    var nome = el._no.p["Título"], pai = el.parentNode, foco = null;
    R.filhos(pai).filter(function (e) { return /^Escolha/.test(e._no.n); }).forEach(function (e) { var sim = e === el, det = todos(e, function (n) { return n.n === "Text · detalhe da escolha"; })[0].textContent, n = repor(e, escolhaNo(e._no, e._no.p["Título"], det, sim)); if (sim) foco = n; });
    foco.focus({ preventScroll: true }); return nome;
  }

  /* ---------- E4, E5, E10 ---------- */
  function linhaPeca(n, d, q, dq, o, t, c, k, est) { var ab = k && E.ordens[k]; return { n: n, d: d, q: q, dq: dq, o: o, t: t, estado: est, chip: ab ? ["ORDEM ABERTA", "Acento"] : c, botao: [k ? (ab ? "Ver ordem" : "Abrir ordem") : "Ver", "Secundário"], acao: function () { if (k) { E.peca = k; ir("E5"); } else abrir(n, q + ". " + dq + ".", [ficha([["O que é", d], ["Última resposta", o], ["Bateria", t]])], [["Fechar"]]); } }; }
  function pecasAtencao() { return [linhaPeca("Gôndola 3B, corredor 3", "Baliza de corredor", "A bateria cai mais rápido desde segunda", "Era 60% na quinta passada", "Há 2 minutos", "14%", ["TROCAR HOJE", "Atenção"], "3B", "Destacada"), linhaPeca("Gôndola 7A, corredor 7", "Baliza de corredor", "Parou de responder no meio do turno da tarde", "Ninguém reportou falha de rota ainda", "Há 2h30", "0%", ["SEM RESPOSTA", "Crítico"], "7A"), linhaPeca("Etiqueta do arroz, gôndola 7A", "Etiqueta de produto", "Três leituras seguidas sem resposta", "A Helena Prado esbarrou nisso hoje", "Há 14 minutos", "Não usa", ["TROCAR A ETIQUETA", "Atenção"], "arroz")]; }
  function pecasTodas() {
    var l = pecasAtencao(), n = 0; for (var c = 1; c <= 7; c++) ["A", "B"].forEach(function (s) { var g = c + s; if (g === "3B" || g === "7A") return; n++; l.push(linhaPeca("Gôndola " + g + ", corredor " + c, "Baliza de corredor", "Respondendo normalmente", "Sem falha nesta semana", "Há 2 minutos", (58 + (n * 7) % 40) + "%", ["RESPONDENDO", "Ok"])); });
    C.etiquetas.forEach(function (e, i) { var c = Math.min(7, 1 + Math.floor(i / 4.6)); l.push(linhaPeca(e.charAt(0).toUpperCase() + e.slice(1) + ", gôndola " + c + (i % 2 ? "B" : "A"), "Etiqueta de produto", "Respondendo normalmente", "Lida hoje por clientes", "Há " + (3 + i) + " minutos", "Não usa", ["RESPONDENDO", "Ok"])); }); return l;
  }
  function e4() { E.aba = "Pedindo atenção"; ligarLinhas(pecasAtencao()); if (Object.keys(E.ordens).length) tabela(pecasAtencao()); }
  function e5() {
    var p = C.pecas[E.peca], ct = um(/^Campo · o que você viu/), v = todos(ct, function (n) { return /marcador do campo/.test(n.n); })[0], cx = um(/^Caixa do campo/), t = document.createElement("textarea"), s = v._no.s[0];
    if (p) { chipEm(um(/^Painel · o que precisa/), p.chip[0], p.chip[1]); txts("valor da ficha", p.f); txts("detalhe da escolha", [p.hoje]); v.textContent = p.rel; txts("hora do histórico", p.hist.map(function (h) { return h[0]; })); txts("título do histórico", p.hist.map(function (h) { return h[1]; })); txts("detalhe do histórico", p.hist.map(function (h) { return h[2]; })); txts("valor da ficha", [undefined, p.rep, undefined], um(/^Painel · quem vai fazer/)); }
    var num = E.ordens[E.peca]; if (E.peca !== "7A" || num) { txt("título da página", (num ? "Ordem " + num : E.peca === "3B" ? "Ordem 2026-1185" : "Ordem nova") + ", " + (p ? p.nome : "baliza da gôndola 7A")); txt("subtítulo da página", num ? "Esta ordem está aberta com " + RESP[E.resp][0] : "Ainda não foi aberta. Confira e abra no rodapé"); }
    t.className = "relato"; t.value = E.relato[E.peca] || v.textContent; t.setAttribute("aria-label", "O que você viu na hora"); t.style.cssText = "left:0;top:0;width:" + px(cx._no.w) + ";height:" + px(cx._no.h) + ";padding:12px 13px;font:400 " + s[3] + "px/" + s[4] + "px Inter,sans-serif;color:" + s[6]; v.hidden = true; cx.appendChild(t);
    t.addEventListener("input", function () { E.relato[E.peca] = t.value; });
    if (E.resp) trocarResp(E.resp); if (E.ordens[E.peca]) { var b = um(/^Botão · abrir a ordem/); repor(b, Object.assign(botao(b._no, "Atualizar a ordem", "Primário", "Médio", achaNo(b._no, /^Icon/)), { n: b._no.n })); var s2 = um(/^Botão · salvar sem abrir/); s2.style.left = px(b._no.x + um(/^Botão · abrir a ordem/)._no.w + 12); }
  }
  var RESP = [["Rita Tavares", "Manutenção da loja, turno da noite", "RT", "A Rita recebe"], ["Paulo Neves", "Manutenção da loja, turno da tarde", "PN", "O Paulo recebe"]];
  function trocarResp(i) { E.resp = i; var q = um(/^Painel · quem vai fazer/); txt("responsável", RESP[i][0], q); txt("função", RESP[i][1], q); txt("iniciais", RESP[i][2], q); txt("nota das ações", RESP[i][3] + " no celular assim que você abrir."); }
  function obra(n, det, q, med) { return { nome: n.toLowerCase(), chip: ["PEDE OBRA", "Crítico"], f: [n + ", " + det.toLowerCase(), "Item da vistoria de outubro", q, "Medido hoje: " + med], rel: "Medido na vistoria de hoje. O registro com a foto está anexado ao item.", hoje: "A vistoria continua fora da norma até a obra", hist: [["Hoje", "Medido: " + med, "Vistoria de outubro"], ["Jul/26", "Apontado na vistoria anterior", "Sem obra desde então"], ["Abr/26", "Primeira medição", "Vistoria de abril"]], rep: "Depende de orçamento da obra" }; }

  /* ---------- E6 ---------- */
  var TIPO = { produto: "#b45309", sensor: "#be123c", ajuda: "#4f46e5" };
  function reportes(aba) {
    var o = porCod.E6, cinco = [1, 2, 3, 4, 5].map(function (i) { return { no: achaNo(o, new RegExp("^Reporte " + i + "$")), m: achaNo(o, new RegExp("^Marca " + i + "$")), k: ["sensor", "sensor", "produto", "ajuda", "ajuda"][i - 1], a: i }; });
    if (aba === "Tudo") return cinco; var k = { "Produto fora do lugar": "produto", Sensor: "sensor", "Pedido de ajuda": "ajuda" }[aba];
    return cinco.filter(function (x) { return x.k === k; }).concat(C.reportes.filter(function (x) { return x[1] === k; }).map(function (x) {
      var no = copia(cinco[2].no), c = achaNo(no, /^Chip/), pai = achaNo(no, /^Texto do reporte/), g = achaNo(o, new RegExp("^Gôndola do corredor " + x[5] + "$")), m = copia(cinco[0].m);
      mudar(no, { "título do reporte": x[0], "detalhe do reporte": x[2] }); pai.c[pai.c.indexOf(c)] = chip(c, x[3], x[4]); m.x = g.x + g.w + 30; if (m.x > 740) m.x = g.x - 50.5; m.y = g.y + g.h * x[6]; return { no: no, m: m, k: k, txt: x };
    }));
  }
  function e6(aba) {
    var l = reportes(aba), corpo = um(/^Painel · o que foi reportado/), ct = todos(corpo, function (n) { return n.n === "Conteúdo do painel"; })[0], pl = um(/^Planta da loja/);
    if (aba !== E.aba6) {
      todos(ct, function (n) { return /^Reporte/.test(n.n); }).forEach(function (e) { e.remove(); }); todos(pl, function (n) { return /^Marca \d/.test(n.n); }).forEach(function (e) { e.remove(); });
      l.forEach(function (r, i) {
        var no = Object.assign(copia(r.no), { y: i * 102, n: "Reporte " + (i + 1) }), nu = achaNo(no, /^Número$/), m = Object.assign(copia(r.m), { n: "Marca " + (i + 1) }); nu.f = m.f = TIPO[r.k]; [nu, m].forEach(function (x) { x.c[0].s[0][0] = String(i + 1); x.c[0].w = medir(x.c[0].s[0], String(i + 1)); x.c[0].x = (24 - x.c[0].w) / 2; });
        var e = R.desenhar(no); ct.appendChild(e); vida(e); pl.appendChild(R.desenhar(m));
      });
      chipEm(corpo, aba === "Tudo" ? "OS CINCO MAIS RECENTES" : l.length + " REPORTES", "Neutro"); if (l.length) rolar(ct, l.length * 102); E.aba6 = aba;
    }
    todos(ct, function (n) { return /^Reporte/.test(n.n); }).forEach(function (e, i) { var r = l[i]; e._acao = function () {
      if (r.a === 1 || r.a === 2) { E.peca = r.a === 1 ? "7A" : "3B"; return ir("E5"); }
      if (r.a === 5) return ir("E1", E.comigo.indexOf("jorge") >= 0 ? "O chamado do Jorge Simões está com você." : "O chamado do Jorge Simões já foi encerrado.");
      var t = textoDe(e, "título do reporte"), d = textoDe(e, "detalhe do reporte"); abrir(t, d + ".", [], [["Fechar"]]);
    }; });
  }
  function textoDe(raiz, nome) { var e = todos(raiz, function (n) { return n.n === "Text · " + nome; })[0]; return e ? e.textContent : ""; }

  /* ---------- E7 ---------- */
  function linhasNorma(aba) {
    var f = []; achaNo(porCod.E7, /^Conteúdo do painel$/).c.filter(function (n) { return /^Linha · /.test(n.n); }).forEach(function (n, i) { var g = function (k) { return achaNo(n, new RegExp("^Text · " + k + "$")).s[0][0]; }, c = achaNo(n, /^Chip/); f.push([g("nome"), g("detalhe"), g("o que"), g("detalhe do que"), g("onde"), g("tempo"), c.p["Rótulo"], c.p.Tom]); });
    C.norma.forEach(function (x) { if (!f.some(function (y) { return y[0] === x[0]; })) f.push(x); }); f = f.filter(function (x) { return x[6] !== "EM ORDEM"; });
    var ok = C.emOrdem.map(function (x) { return [x[0], x[1], x[2], "Conferido na vistoria de hoje", "Hoje", x[3], "EM ORDEM", "Ok"]; });
    return (aba === "Em ordem" ? ok : aba === "Todos" ? f.concat(ok) : f).map(function (x, i) {
      var k = "norma " + x[0], ruim = x[7] === "Crítico", ab = E.ordens[k];
      return { n: x[0], d: x[1], q: x[2], dq: x[3], o: x[4], t: x[5], estado: !i && aba !== "Em ordem" ? "Destacada" : "Padrão", chip: ab ? ["OBRA PEDIDA", "Acento"] : [x[6], x[7]], botao: [x[7] === "Ok" ? "Ver medição" : ab ? "Ver ordem" : ruim ? "Abrir obra" : "Abrir ordem", !i && !ab && ruim ? "Primário" : "Secundário"], acao: function () {
        if (x[7] === "Ok") return abrir(x[0], x[2] + ".", [ficha([["Onde", x[1]], ["Medido", x[5]], ["Situação", "Em ordem"]])], [["Fechar"]]);
        C.pecas[k] = obra(x[0], x[1], x[2], x[5]); E.peca = k; ir("E5"); } };
    });
  }
  function e7() { E.aba = "Precisam de ação"; var l = linhasNorma(E.aba); ligarLinhas(l); if (l.some(function (x) { return x.chip[0] === "OBRA PEDIDA"; })) tabela(l); }

  /* ---------- E8 ---------- */
  var PONTOS = [["Frente de caixa", "Aviso sonoro em todos os seis caixas", "Fila preferencial sinalizada e livre", "Dez minutos, mais se achar problema"], ["Estacionamento e rampa", "Vagas reservadas livres e pintadas", "Rampa da entrada norte sem obstáculo", "Oito minutos"], ["Sanitário acessível", "Barras firmes e porta destravada", "Campainha de emergência tocando", "Cinco minutos"], ["Entrada norte", "Porta automática e tapete preso", "Aviso sonoro de chegada", "Cinco minutos"]];
  function e8() {
    var r = E.ronda, ps = todos(palco, function (n) { return /^Ponto · /.test(n.n); });
    ps.forEach(function (e, i) {
      var f = i >= 4 && r.feitos[i - 4]; if (f) { chipEm(e, f === "ok" ? "CONFERIDO" : "PROBLEMA ACHADO", f === "ok" ? "Ok" : "Crítico"); bt(e, "Ver nota", "Fantasma"); txt("hora do ponto", "16h5" + (i - 2), e); }
      else if (i === 4 && r.prox !== 0) { chipEm(e, "AINDA NÃO", "Neutro"); bt(e, "Adiantar", "Secundário"); } else if (i === 5 && r.prox === 1) { chipEm(e, "PRÓXIMO", "Acento"); bt(e, "Conferir agora", "Primário"); }
    });
    if (r.parada) { var pb = um(/^Botão · pausar/); repor(pb, Object.assign(botao(pb._no, "Retomar a ronda", "Secundário", "Médio", achaNo(pb._no, /^Icon/)), { n: "Botão · retomar a ronda" })); var ps2 = um(/^Botão · passar este/), nb = um(/^Botão · retomar/); ps2.style.left = px(nb._no.x + nb._no.w + 12); }
    if (r.conf === 7 && r.prob === 1 && r.prox === 0) return;
    var N = ["Zero", "Um", "Dois", "Três", "Quatro", "Cinco", "Seis", "Sete", "Oito", "Nove", "Dez", "Onze", "Doze"], q = PONTOS[r.prox], pn = um(/^Painel · próximo ponto/);
    chipEm(um(/^Painel · como vai a ronda/), N[r.conf].toUpperCase() + " DE DOZE", "Acento"); txts("legenda do progresso", [N[r.conf] + " conferidos", N[r.prob] + " com problema", r.falta ? N[r.falta] + " ainda não" : "Nenhum faltando"]); um(/^Já conferido/).style.width = px(1282 * r.conf / 12);
    if (q) { txt("nome do próximo ponto", q[0], pn); txts("valor da ficha", q.slice(1), pn); } else { txt("nome do próximo ponto", "A ronda terminou", pn); txts("valor da ficha", ["Nada mais nesta ronda", "Relatório pronto para o turno", "Já pode encerrar"], pn); }
    txt("nota das ações", r.falta ? "Falta" + (r.falta > 1 ? "m " : " ") + N[r.falta].toLowerCase() + (r.falta > 1 ? " pontos" : " ponto") + ". Encerrar antes deixa a ronda incompleta no relatório do turno." : "Todos os pontos foram vistos. Pode encerrar.");
  }
  function bt(e, t, h) { var b = todos(e, function (n) { return /^Botão/.test(n.n); })[0], n = botao(b._no, t, h, "Pequeno"); n.x = b.parentNode._no.w - n.w; repor(b, n); }
  function conferir() {
    var r = E.ronda, q = PONTOS[r.prox]; if (!q) return dizer("Todos os pontos foram vistos. Pode encerrar a ronda.");
    var g = escolhas([["Tudo em ordem", q[1]], ["Achei um problema", "Vira uma ordem de manutenção ou entra na vistoria"]]), a = area("Nota deste ponto", "");
    abrir(q[0], q[1] + ". " + q[2] + ".", [g, a], [["Registrar", function () { r.feitos[r.prox] = g.valor ? "problema" : "ok"; r["nota" + r.prox] = a.campo.value; if (g.valor) r.prob++; else r.conf++; r.falta--; seguinte(); montar("E8"); dizer(q[0] + (g.valor ? ": problema registrado." : ": conferido.")); }], ["Cancelar"]]);
  }
  function seguinte() { var r = E.ronda, i; for (i = 1; i <= 4; i++) { var k = (r.prox + i) % 4; if (!r.feitos[k]) { r.prox = k; return; } } r.prox = 9; }

  /* ---------- botões ---------- */
  var preparar = { E1: e1, E2: e2, E3: e3, E4: e4, E5: e5, E6: function () { E.aba6 = "Tudo"; e6("Tudo"); }, E7: e7, E8: e8, E10: function () { E.relogio = setTimeout(function () { if (E.tela === "E10") { E.varrido = true; montar("E4"); } }, A.lento ? 1e9 : 3500); },
    E11: function () {}, E9: function () { txt("número", String(11 + E.feitos.length), todos(palco, function (n) { return /^Métrica/.test(n.n); })[2]); } };
  /* chamado que saiu das mãos de quem atende não volta pelo histórico */
  function largar() { E.hist = E.hist.filter(function (t) { return t !== "E2" && t !== "E3"; }); E.tela = null; }
  function devolver(msg) { var k = E.atual, i = E.comigo.indexOf(k); if (i >= 0) E.comigo.splice(i, 1); if (E.fila.indexOf(k) < 0) E.fila.unshift(k); largar(); ir("E1", msg); }
  function quem() { return C.pessoas[E.atual].fala; }
  var B = {
    "Ver todas": function () { ir("E4"); }, "Ver": function (el) { abrir("Leite integral na gôndola 5A", "O produto saiu da 3B e o mapa já foi corrigido. Quem pedir leite integral vai direto à 5A.", [], [["Ver no mapa", function () { ir("E6"); }], ["Fechar"]]); },
    "Abrir ordem": function (el) { var l = el.parentNode._no.n; E.peca = /3b/.test(l) ? "3B" : "7A"; ir("E5"); },
    "Cheguei nela": function () { ir("E3"); }, "Avisar que estou chegando": function () { recado("caminho"); dizer("Aviso enviado. " + quem()[0].toUpperCase() + quem().slice(1) + " ouviu que você está a caminho."); },
    "Não consigo chegar": function () { devolver("O chamado voltou para a fila, com a hora do pedido mantida."); },
    "Encerrar o chamado": function () {
      var k = E.atual; if (E.comigo.indexOf(k) >= 0) E.comigo.splice(E.comigo.indexOf(k), 1); if (E.fila.indexOf(k) >= 0) E.fila.splice(E.fila.indexOf(k), 1); if (E.feitos.indexOf(k) < 0) E.feitos.unshift(k); delete E.rascunho[k]; if (k === "ana") recado("encerrado"); largar();
      ir("E1", "Chamado encerrado." + (k === "ana" && E.corrige ? " O mapa já leva à gôndola 5A." : ""));
    },
    "Salvar e terminar depois": function () { E.rascunho[E.atual] = { i: grupo(um(/^Painel · o que você fez/)) }; if (E.fila.indexOf(E.atual) < 0 && E.comigo.indexOf(E.atual) < 0) E.comigo.push(E.atual); ir("E1", "Rascunho guardado. O chamado continua com você."); },
    "Passar para outra pessoa": function () { var g = escolhas([["Bianca Alves", "Piso, livre agora"], ["Voltar para a fila", "Quem estiver livre aceita"]]); abrir("Passar o chamado para quem?", "", [g], [["Passar", function () { fechar(); if (g.valor) devolver("O chamado voltou para a fila."); else { var i = E.comigo.indexOf(E.atual); if (i >= 0) E.comigo.splice(i, 1); largar(); ir("E1", "A Bianca Alves aceitou o chamado."); } }], ["Cancelar"]]); },
    "Trocar": function () { var g = escolhas(RESP.map(function (r) { return [r[0], r[1]]; }), E.resp); abrir("Quem vai fazer", "Quem está na manutenção hoje.", [g], [["Confirmar", function () { trocarResp(g.valor); dizer(RESP[g.valor][0] + " ficou com esta ordem."); }], ["Cancelar"]]); },
    "Abrir a ordem": abreOrdem, "Atualizar a ordem": abreOrdem,
    "Salvar sem abrir": function () { ir(/^norma/.test(E.peca) ? "E7" : "E4", "Rascunho guardado. A ordem ainda não foi aberta."); }, "Descartar": function () { abrir("Descartar esta ordem?", "O que você escreveu aqui se perde.", [], [["Descartar", function () { delete E.relato[E.peca]; ir(/^norma/.test(E.peca) ? "E7" : "E4", "Ordem descartada."); }, "Crítico"], ["Continuar escrevendo"]]); },
    "Ver nota": function (el) { var p = el.closest('[data-n^="Ponto"]'), i = todos(palco, function (n) { return /^Ponto · /.test(n.n); }).indexOf(p); abrir(textoDe(p, "nome do ponto"), i === 3 ? "O balcão não tem trecho rebaixado. O item entrou na vistoria de outubro." : i >= 4 && E.ronda["nota" + (i - 4)] || textoDe(p, "o que conferir") + ". Tudo em ordem.", [ficha([["Conferido", textoDe(p, "hora do ponto")], ["Por", E.perfil.n]])], [["Fechar"]]); },
    "Ver ordem": function () { E.peca = "7A"; ir("E5"); }, "Conferir agora": conferir, "Começar a conferir": conferir, "Adiantar": function (el) { var p = el.closest('[data-n^="Ponto"]'), i = todos(palco, function (n) { return /^Ponto · /.test(n.n); }).indexOf(p); E.ronda.prox = i - 4; montar("E8"); dizer(PONTOS[i - 4][0] + " é o próximo ponto."); },
    "Pausar a ronda": function () { E.ronda.parada = true; montar("E8"); dizer("Ronda pausada às 16h50."); }, "Retomar a ronda": function () { E.ronda.parada = false; montar("E8"); dizer("Ronda retomada."); },
    "Passar este ponto": function () { var q = PONTOS[E.ronda.prox]; seguinte(); montar("E8"); dizer(q ? q[0] + " ficou para depois." : "Não há ponto para passar."); },
    "Encerrar mesmo assim": function () { var f = E.ronda.falta; abrir(f ? "Encerrar a ronda incompleta?" : "Encerrar a ronda?", f ? "O relatório do turno vai mostrar os pontos que ficaram sem conferir." : "Todos os pontos foram vistos.", [], [["Encerrar a ronda", function () { E.ronda = novo().ronda; ir("E1", "Ronda encerrada. O relatório do turno já mostra o resultado."); }, f ? "Crítico" : "Primário"], ["Continuar a ronda"]]); },
    "Pedir acesso ao gerente": function () { dizer("Pedido enviado ao gerente. A resposta chega no sino de avisos."); }, "Voltar para a fila": function () { ir("E1"); }, "Botão com o foco em cima": function () { dizer("Esta é uma prancha de referência."); }
  };
  function abreOrdem() { var ja = E.ordens[E.peca], n = E.peca === "7A" ? "2026-1184" : E.peca === "3B" ? "2026-1185" : "2026-" + (1186 + Object.keys(E.ordens).length); E.ordens[E.peca] = ja || n; ir(/^norma/.test(E.peca) ? "E7" : "E4", "Ordem " + (ja || n) + (ja ? " atualizada. " : " aberta. ") + RESP[E.resp][0] + " já recebeu."); }
  var TRILHA = { FILA: "E1", MAPA: "E6", BALIZAS: "E4", NORMA: "E7", RONDA: "E8" };
  function ajustes() { var g = escolhas([["Tocar o sino", "O tablet toca quando entra um chamado"], ["Só mostrar na tela", "O chamado aparece no topo, sem som"]], E.sino ? 0 : 1); abrir("Ajustes", "O que acontece quando entra um chamado novo.", [g], [["Salvar", function () { E.sino = !g.valor; dizer(E.sino ? "O sino vai tocar." : "O sino ficou mudo."); }], ["Cancelar"]]); }
  function turno() { var g = escolhas([["Carlos Menezes", "Piso, 14h às 22h"], ["Marcos Silva", "Caixa 4, 14h às 22h"]], E.perfil.i === "CM" ? 0 : 1); abrir("Quem está no turno", "Cada perfil abre só o que usa. O de caixa não abre a vistoria.", [g], [["Trocar de turno", function () { E.perfil = g.valor ? { n: "Marcos Silva", i: "MS", t: "Caixa, 14h às 22h" } : { n: "Carlos Menezes", i: "CM", t: "Piso, 14h às 22h" }; ir("E1", "Turno de " + E.perfil.n + "."); }], ["Sair", function () { A.recomecar(); dizer("Você saiu. O próximo turno começa na fila."); }]]); }
  function avisos() { abrir("Avisos do turno", "", [ficha([["16h41", "A baliza da 3B está com 14% de bateria"], ["14h10", "A baliza da 7A parou de responder"]])], [["Ver as balizas", function () { E.lidos = true; ir("E4"); }], ["Marcar como lidos", function () { E.lidos = true; topo(); }]]); }

  document.addEventListener("click", function (e) {
    if (!palco.contains(e.target)) return;
    var b = e.target.closest("button"), l = e.target.closest(".linha");
    if (b && palco.contains(b)) {
      var n = b._no; if (!n) return;
      if (/^Item · /.test(n.n)) { var r = rot(n); if (r === "AJUSTES") return ajustes(); return ir(TRILHA[r]); }
      if (n.n === "Avisos") return avisos(); if (n.n === "Quem está no turno") return turno();
      if (/^Aba · /.test(n.n)) return trocarAba(rot(n)); if (/^Reporte/.test(n.n)) return b._acao && b._acao();
      if (/^Escolha · /.test(n.n)) { var t = marcar(b); if (E.tela === "E3") { fala3(); if (t === "Foi outra coisa") { var a = area("Conte o que aconteceu", E.motivo[E.atual] || ""); abrir("Foi outra coisa", "", [a], [["Guardar", function () { E.motivo[E.atual] = a.campo.value; if (a.campo.value) motivo3(a.campo.value); }], ["Cancelar"]]); } } return; }
      if (l && l._acao) return l._acao(); var f = B[rot(n)] || B[textoDe(b, "rótulo do botão")]; if (/^Cheguei ne/.test(textoDe(b, "rótulo do botão"))) f = B["Cheguei nela"];
      if (f) f(b); else { (A.mudos = A.mudos || []).push(E.tela + " " + rot(n)); } return;
    }
    if (l && l._acao) l._acao();
  });
  function trocarAba(r) {
    abas(r); E.aba = r; if (E.tela === "E1") tabela(r === "Comigo" ? E.comigo.map(linhaPessoa) : r === "Encerrados" ? feitos().map(linhaFeita) : E.fila.concat(E.comigo).map(linhaPessoa));
    if (E.tela === "E4") tabela(r === "Todas" ? pecasTodas() : r === "Trocadas no mês" ? C.trocadas.map(function (x) { return linhaPeca(x[0], x[1], x[2], x[3], x[4], x[5], ["TROCADA", "Ok"]); }) : pecasAtencao());
    if (E.tela === "E6") e6(r); if (E.tela === "E7") tabela(linhasNorma(r));
    var a = todos(palco, function (n) { return /^Aba/.test(n.n) && rot(n) === r; })[0]; if (a) a.focus({ preventScroll: true });
  }

  /* ---------- busca ---------- */
  function norm(t) { return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function indice() {
    var l = []; E.fila.concat(E.comigo).forEach(function (k) { var p = C.pessoas[k]; l.push([p.n, p.q, function () { aceitar(k); }]); }); feitos().forEach(function (f) { l.push([f[0], f[1], linhaFeita(f).acao]); });
    pecasTodas().forEach(function (p) { l.push([p.n, p.d, p.acao]); }); return l;
  }
  function busca() {
    var b = um(/^Busca$/); if (!b) return; var t = todos(b, function (n) { return n.t === "TE"; })[0], i = document.createElement("input"); i.type = "search"; i.className = "campo-busca"; i.placeholder = t.textContent; i.setAttribute("aria-label", t.textContent); i.setAttribute("role", "combobox"); i.setAttribute("aria-expanded", "false"); i.setAttribute("aria-controls", "achados"); i.autocomplete = "off";
    i.style.cssText = "left:0;top:0;width:" + px(b._no.w) + ";height:" + px(b._no.h) + ";padding:0 12px 0 " + px(t._no.x) + ";"; t.hidden = true; b.appendChild(i); b.classList.add("busca");
    var u = document.createElement("div"); u.id = "achados"; u.hidden = true; u.setAttribute("role", "listbox"); b.appendChild(u); var sel = -1, os = [];
    function pinta() { var q = norm(i.value.trim()); u.innerHTML = ""; os = q ? indice().filter(function (x) { return q.split(/\s+/).every(function (p) { return norm(x[0] + " " + x[1]).indexOf(p) >= 0; }); }).slice(0, 6) : []; sel = os.length ? 0 : -1; os.forEach(function (o, k) { var d = document.createElement("div"); d.id = "achado" + k; d.setAttribute("role", "option"); d.setAttribute("aria-selected", k === sel); d.innerHTML = "<b></b><span></span>"; d.children[0].textContent = o[0]; d.children[1].textContent = o[1]; d.addEventListener("mousedown", function (ev) { ev.preventDefault(); o[2](); }); u.appendChild(d); }); if (q && !os.length) u.innerHTML = "<p>Nada com esse nome no turno.</p>"; u.hidden = !q; i.setAttribute("aria-expanded", !!q); if (sel >= 0) i.setAttribute("aria-activedescendant", "achado0"); }
    i.addEventListener("input", pinta); i.addEventListener("blur", function () { u.hidden = true; });
    i.addEventListener("keydown", function (e) { if (/^Arrow(Up|Down)$/.test(e.key) && os.length) { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + os.length) % os.length; Array.prototype.forEach.call(u.children, function (c, k) { c.setAttribute("aria-selected", k === sel); }); i.setAttribute("aria-activedescendant", "achado" + sel); } if (e.key === "Enter" && os[sel]) { e.preventDefault(); os[sel][2](); } if (e.key === "Escape") { i.value = ""; pinta(); e.stopPropagation(); } });
  }
  function fecharBusca() {}

  /* ---------- teclado ---------- */
  document.addEventListener("keydown", function (e) {
    var a = document.activeElement, tx = /INPUT|TEXTAREA|SELECT/.test(a.tagName);
    if (!caixa.open && e.altKey && e.key.toLowerCase() === "p") { e.preventDefault(); var i = palco.querySelector(".campo-busca"); if (i) i.focus(); return; }
    if (e.altKey && !caixa.open) { var t = { f: "E1", m: "E6", b: "E4", n: "E7", r: "E8" }[e.key.toLowerCase()]; if (t) { e.preventDefault(); ir(t); return; } }
    if (a.classList.contains("linha")) { if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); var ls = Array.prototype.slice.call(palco.querySelectorAll(".linha")), k = ls.indexOf(a) + (e.key === "ArrowDown" ? 1 : -1); if (ls[k]) { a.tabIndex = -1; ls[k].tabIndex = 0; ls[k].focus(); } } if (e.key === "Enter" && a._acao) { e.preventDefault(); a._acao(); } return; }
    var papel = a.getAttribute && a.getAttribute("role"), item = a._no && /^Item · /.test(a._no.n); if ((papel === "tab" || papel === "radio" || item) && /^Arrow/.test(e.key)) {
      e.preventDefault(); var g = Array.prototype.filter.call(a.parentNode.children, function (x) { return x.getAttribute("role") === papel && x.tagName === "BUTTON"; }), j = (g.indexOf(a) + (/Down|Right/.test(e.key) ? 1 : -1) + g.length) % g.length; if (item) g[j].focus(); else g[j].click();
    }
  });

  /* ---------- conversa com o App Cliente aberto em outra aba ---------- */
  function recado(q) { try { localStorage.setItem("norte-equipe", q + "|" + Date.now()); } catch (e) {} }
  function sino() { if (!E.sino) return; try { var c = new (window.AudioContext || window.webkitAudioContext)(), t = c.currentTime; [784, 1047].forEach(function (f, i) { var o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.0001, t + i * .16); g.gain.exponentialRampToValueAtTime(.12, t + i * .16 + .02); g.gain.exponentialRampToValueAtTime(.0001, t + i * .16 + .3); o.connect(g); g.connect(c.destination); o.start(t + i * .16); o.stop(t + i * .16 + .32); }); } catch (e) {} }
  A.entrar = function (k) { if (k === "ana" && E.comigo.indexOf(k) >= 0) recado("aceito"); if (E.fila.indexOf(k) < 0 && E.comigo.indexOf(k) < 0) { E.fila.push(k); var f = E.feitos.indexOf(k); if (f >= 0) E.feitos.splice(f, 1); } sino(); if (/^E[19]$/.test(E.tela)) montar("E1"); dizer(C.pessoas[k].n + " entrou na fila: " + C.pessoas[k].q.toLowerCase() + "."); };
  window.addEventListener("storage", function (e) { if (e.key === "norte-cliente" && e.newValue) { if (/^chamou/.test(e.newValue)) A.entrar("ana"); if (/^cancelou/.test(e.newValue)) { var i = E.fila.indexOf("ana"); if (i >= 0) { E.fila.splice(i, 1); if (E.tela === "E1") ir("E1"); dizer("A Ana Lúcia Ferreira cancelou o chamado."); } } } });
  A.vazia = function () { E.feitos = ["ana", "marcos", "helena", "jorge"]; E.fila = []; E.comigo = []; ir("E1"); };
  A.caixa = function () { E.perfil = { n: "Marcos Silva", i: "MS", t: "Caixa, 14h às 22h" }; ir("E7"); };
  A.fechar = fechar; A.rot = rot; A.todos = todos; A.palco = palco;
  A.comecar = function () { var h = location.hash.slice(1); E.varrido = h === "E4"; montar(porCod[h] ? h : "E1");
    function vivo() { try { localStorage.setItem("norte-equipe-viva", Date.now()); } catch (e) {} } vivo(); setInterval(vivo, 5000);
    window.addEventListener("pagehide", function () { try { localStorage.removeItem("norte-equipe-viva"); } catch (e) {} });
    try { history.replaceState({ guarda: true }, ""); history.pushState(null, "", "#" + E.tela); } catch (e) { return; }
    window.addEventListener("popstate", function (e) {
      if (e.state && e.state.guarda) { if (caixa.open) fechar(); else if (!E.hist.length) return history.back(); else A.voltar(); history.pushState(null, "", "#" + E.tela); return; }
      var h2 = location.hash.slice(1); if (porCod[h2] && h2 !== E.tela) ir(h2);
    }); };
})();

/* Norte · motor do App Cliente.
   Monta a tela a partir dos dados do Figma, dá semântica a cada peça com base
   na ficha de leitura (página 14 do arquivo) e resolve toque, teclado e voz
   pela mesma porta: acionar(). */
(function () {
  "use strict";
  var R = window.Render, D = window.NORTE, $ = function (s, r) { return (r || document).querySelector(s); };
  var viewport = $(".viewport"), topo = $(".fixo-topo"), base = $(".fixo-base"), folhaEl = $(".folha"), aviso = $("#aviso");
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)");
  var porCod = {}, fichaDe = {};
  D.telas.forEach(function (t) { porCod[cod(t.n)] = t; });
  Object.keys(D.fichas).forEach(function (k) { fichaDe[cod(k)] = D.fichas[k]; });
  function cod(n) { return n.split(" ·")[0]; }

  function novoEstado() {
    return {
      tela: null, hist: [], eventos: true, offline: false, microfone: true, leitor: "", simples: false,
      destino: "laticinios", secao: "laticinios", produto: null, escolha: {}, chave: {}, extras: [], tirados: [],
      lista: [], motivo: "", loja: "Mercado Vitória, Loja 12"
    };
  }
  var E = novoEstado();
  var Nav = window.Nav = { E: E, porCod: porCod, fichaDe: fichaDe };

  /* ---------- nomes e papéis ---------- */
  function norm(t) { return (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function textoDe(no, re) {
    var achou = null;
    (function a(n) { if (achou !== null) return; if (n.s && (!re || re.test(n.n))) { achou = n.s.map(function (s) { return s[0]; }).join(""); return; } (n.c || []).forEach(a); })(no);
    return achou;
  }
  function nomeDe(no) {
    var p = no.p || {};
    return p["Rótulo"] || p["Título"] || textoDe(no, /título da ação|nome do produto|nome na cesta|título/) || textoDe(no) || no.n;
  }
  function papel(no) {
    var n = no.n, p = no.p || {};
    if (no.t === "TE") return null;
    if (/^(Tabs|TabBar)/.test(n)) return "nav";
    if (/^Aba · /.test(n)) return "aba";
    if (/^Header/.test(n)) return "cabecalho";
    if (/^(Button|Action) ·/.test(n)) return "botao";
    if (/^(Product|Produto|Item|Cesta) ·/.test(n) && no.t === "IN") return "botao";
    if (/^(VoiceCaptionCard|Voice)\b/.test(n) && p["Transcrição"] !== undefined) return "voz";
    if (p.Ligado !== undefined) return "chave";
    if (p["Explicação"] !== undefined && p["Número"] !== undefined) return E.tela === "26" ? "botao" : "opcao";
    if (/^(Field|Campo) ·/.test(n)) return "campo";
    if ((E.montando === "5" || E.montando === "8") && /^Card ·/.test(n) && !/nada de digitar|treino/.test(n)) return "frase";
    return null;
  }
  R.tag = function (no) {
    switch (papel(no)) {
      case "botao": case "opcao": case "chave": case "voz": case "frase": case "aba": return "button";
      case "nav": return "nav"; case "cabecalho": return "header";
      default: return null;
    }
  };

  function todos(raiz, fn) { return Array.prototype.filter.call(raiz.querySelectorAll("[data-n]"), function (e) { return fn(e._no, e); }); }

  /* Ordem da ficha de leitura: o estado, o nome com o preço e o resto. */
  function rotula(b) {
    var est = [], nome = [], preco = [], resto = [], num = "";
    b.querySelectorAll(".tx").forEach(function (t) {
      if (t.closest("[aria-hidden],[hidden]")) return; var n = t._no ? t._no.n : "", s = t.textContent.trim(); if (!s) return;
      if (/número$/.test(n)) num = "Opção " + s + ", "; else if (/estado em palavra|marca de escolhido/.test(n)) est.push(s.charAt(0) + s.slice(1).toLowerCase()); else if (/preço$/.test(n)) preco.push(s); else if (/nome|título/.test(n)) nome.push(s); else resto.push(s);
    });
    var r = est.map(ponto).concat(ponto(num + nome.concat(preco).join(", ")), resto.map(ponto)).filter(function (x) { return x !== "."; }).join(" ");
    if (b.getAttribute("aria-label") !== r) b.setAttribute("aria-label", r);
  }
  new MutationObserver(function () { viewport.querySelectorAll("[data-rotulo]").forEach(rotula); }).observe(viewport, { subtree: true, childList: true, characterData: true });
  function ponto(t) { t = String(t).trim(); return /[.?!]$/.test(t) ? t : t + "."; }
  Nav.ponto = ponto;
  /* O aviso some depois de dito. Parado na página, o leitor o encontrava no fim de toda tela seguinte. */
  var some; function avisar(t) { clearTimeout(some); aviso.textContent = ""; some = setTimeout(function () { aviso.textContent = t; some = setTimeout(function () { aviso.textContent = ""; }, 5000); }, 60); }
  function semantica(raiz, c) {
    var fic = fichaDe[c], linhas = fic ? fic.l : [];
    function fichaCamada(nome) {
      return linhas.filter(function (l) { return norm(l[2]).indexOf(norm(nome)) === 0 || norm(nome).indexOf(norm(l[2])) === 0; })[0];
    }
    todos(raiz, function () { return true; }).forEach(function (el) {
      var no = el._no, pp = papel(no), l;
      if (/^(Icon|Ícone)/.test(no.n) || (no.c && no.c.length === 1 && no.c[0].t === "VE")) el.setAttribute("aria-hidden", "true");
      if (!pp) return;
      el.dataset.papel = pp;
      if (pp === "botao" || pp === "frase") {
        l = linhas.filter(function (x) { return x[0] === "Botão" && norm(x[1]).indexOf(norm(nomeDe(no))) === 0; })[0];
        var dep = l && l[1].split(/, botão\.?/)[1];
        if (dep && dep.trim()) el.setAttribute("aria-description", dep.trim());
      }
      if (pp === "opcao") { el.setAttribute("role", "radio"); el.setAttribute("aria-checked", no.p.Estado === "Escolhido"); el.tabIndex = 0; el.dataset.num = no.p["Número"]; el.setAttribute("aria-label", "Opção " + no.p["Número"] + ", " + no.p["Título"] + ". " + no.p["Explicação"]); }
      if (pp === "chave") { el.setAttribute("role", "switch"); el.setAttribute("aria-checked", no.p.Ligado === "Sim"); el.setAttribute("aria-label", no.p["Rótulo"]); }
      if (pp === "voz") { el.setAttribute("aria-label", "Norte diz: " + ponto(falaDe(no)) + " Tocar repete."); }
      if (pp === "nav") el.setAttribute("aria-label", "Seções do app");
      if (pp === "aba" && no.c.some(function (f) { return f.n === "Marca da aba ativa"; })) el.setAttribute("aria-current", "page");
      if (pp === "campo") campo(el, no);
    });
    /* grupos de opção: vizinhas viram um radiogroup nomeado pelo título acima */
    var ops = todos(raiz, function (n, e) { return e.dataset.papel === "opcao"; });
    if (ops.length) {
      /* O grupo contém só as opções. No pai, ele abraçava a tela inteira e o leitor o dizia antes do título. */
      var g = document.createElement("div"); g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", "Opções");
      g.setAttribute("aria-owns", ops.map(function (o, i) { o.setAttribute("aria-posinset", i + 1); o.setAttribute("aria-setsize", ops.length); return o.id = "op" + c + "-" + i; }).join(" "));
      ops[0].before(g);
    }
    /* Botão com vários textos é uma parada só no leitor: sem um nome declarado, o NVDA lia cada linha como outro botão. */
    raiz.querySelectorAll("button:not([aria-label])").forEach(function (b) { if (b.querySelectorAll(".tx").length > 1) { b.dataset.rotulo = "1"; rotula(b); } });
    /* títulos, na ordem da ficha */
    var nivel = 1;
    linhas.forEach(function (li) {
      if (li[0] !== "Título") return;
      var el = todos(raiz, function (n) { return n.t === "TE" && norm(n.n) === norm(li[2]); })[0];
      if (!el) return;
      el.setAttribute("role", "heading"); el.setAttribute("aria-level", nivel); if (nivel === 1) { el.tabIndex = -1; el.dataset.titulo = "1"; } nivel = 2;
    });
    if (!raiz.querySelector("[data-titulo]")) {
      var t = todos(raiz, function (n) { return /^Marca do Norte$/.test(n.n) || (n.t === "TE" && /título|pergunta|saudação|nome/.test(n.n)); })[0];
      if (t) { t.setAttribute("role", "heading"); t.setAttribute("aria-level", 1); t.tabIndex = -1; t.dataset.titulo = "1"; }
    }
  }

  function campo(el, no) {
    var valor = todos(el, function (n) { return n.n === "Text · valor"; })[0], rot = textoDe(no, /rótulo/);
    if (!valor) return;
    var i = document.createElement("input"), v = textoDe(valor._no), dica = /^Fale ou digite|____/.test(v), s = valor._no.s[0];
    i.className = "entrada"; i.setAttribute("aria-label", rot); i.type = /celular/i.test(rot) ? "tel" : "text"; i.autocomplete = "off";
    if (dica) i.placeholder = v; else i.value = v;
    i.style.cssText = "left:" + R.px(valor._no.x) + ";top:0;height:100%;width:" + R.px(valor._no.w) + ";font:400 " + s[3] + "px/" + s[4] + 'px "' + s[1] + '",sans-serif;color:#14162b';
    valor.hidden = true; valor.parentNode.insertBefore(i, valor);
    i.addEventListener("keydown", function (ev) { if (ev.key === "Enter" && i.value.trim()) { ev.preventDefault(); Nav.procurar(i.value.trim()); } });
  }

  function falaDe(no) { return (no.p && no.p["Transcrição"] || "").replace(/^"|"$/g, ""); }
  /* Tela sem cartão de voz também fala: o título e o parágrafo que o segue. */
  function resumoDaTela() {
    var ts = todos(viewport, function (n, e) { return n.t === "TE" && !e.closest("[hidden]") && !e.closest("button"); });
    var i = ts.findIndex(function (e) { return e.dataset.titulo; }); if (i < 0) return "";
    return ts.slice(i, i + 2).map(function (e) { return e.textContent.trim().replace(/[.?!:]?$/, function (p) { return p || "."; }); }).join(" ");
  }
  function falaDaTela() {
    var v = todos(viewport, function (n, e) { return e.dataset.papel === "voz"; })[0];
    if (!v) return E.tela === "7" ? "Estou ouvindo. Pode falar." : E.tela === "40" ? "" : resumoDaTela();
    return (v._fala || falaDe(v._no));
  }

  /* ---------- estilo de estado ---------- */
  /* Veste um nó com as cores de outra variante, sem mexer em texto e medida. */
  function vestir(no, v) {
    var o = Object.assign({}, no);
    ["f", "b", "e", "r", "o"].forEach(function (k) { if (v[k] === undefined) delete o[k]; else o[k] = v[k]; });
    if (no.s && v.s) o.s = no.s.map(function (s) { var n = s.slice(); n[6] = v.s[0][6]; n[2] = v.s[0][2]; return n; });
    if (no.c && v.c) o.c = no.c.map(function (f, i) {
      var g = v.c[i]; if (!g) return f;
      if (/^(Icon|Ícone)/.test(f.n)) return Object.assign({}, g, { x: f.x, y: f.y });
      return vestir(f, g);
    });
    return o;
  }
  function variante(peca, re) { return D.pecas[peca].filter(function (v) { return re.test(v.v); })[0]; }
  function repor(el, no) {
    var foco = document.activeElement === el, novo = R.trocar(el, no);
    novo._fala = el._fala; if (el._alt !== undefined) { novo._alt = el._alt; novo.style.height = R.px(el._alt); }
    novo.style.top = el.style.top; semanticaDe(novo); if (foco) novo.focus({ preventScroll: true });
    return novo;
  }
  function semanticaDe(el) { todos(el, function (n) { return /^(Icon|Ícone)/.test(n.n); }).forEach(function (i) { i.setAttribute("aria-hidden", "true"); }); }

  function opcoes() { return todos(viewport, function (n, e) { return e.dataset.papel === "opcao" && !e.hidden; }); }
  function marcar(el, sim) {
    var no = Object.assign({}, el._no, { p: Object.assign({}, el._no.p, { Estado: sim ? "Escolhido" : "Padrão" }) });
    no = vestir(no, variante("Cartão de escolha", sim ? /Escolhido/ : /Padrão/));
    var n = repor(el, no); n.setAttribute("aria-checked", !!sim); return n;
  }
  function escolher(el) {
    var num = el.dataset.num;
    opcoes().forEach(function (o) {
      var era = o.getAttribute("aria-checked") === "true", vai = o.dataset.num === num;
      if (era !== vai) marcar(o, vai);
    });
    E.escolha[E.tela] = +num;
    return opcoes().filter(function (o) { return o.dataset.num === num; })[0];
  }
  function chave(el, sim) {
    var no = el._no, v = variante("Interruptor", sim ? /Ligado=Sim, Estado=Padrão/ : /Ligado=Não, Estado=Padrão/);
    var n = Object.assign({}, no, { p: Object.assign({}, no.p, { Ligado: sim ? "Sim" : "Não" }) });
    n.c = no.c.map(function (f, i) {
      if (i === 0) return Object.assign({}, f, { w: v.c[0].w });
      return Object.assign({}, v.c[i], { n: f.n, y: f.y });
    });
    var novo = repor(el, n); novo.setAttribute("aria-checked", !!sim); return novo;
  }

  /* ---------- montagem ---------- */
  function montar(c, volta) {
    var no = porCod[c]; if (!no) return;
    Voz.calar(); Voz.parar(); Voz.proximidade(false); fecharFolha(true); clearTimeout(E.relogio);
    E.montando = c; E.tela = c;
    var el = R.desenhar(no); el.classList.add("tela"); el.dataset.cod = c;
    topo.innerHTML = ""; base.innerHTML = "";
    var velha = viewport.querySelector(".tela"); if (velha) velha.remove();
    viewport.appendChild(el);
    var cab = R.filhos(el).filter(function (f) { return /^Header/.test(f._no.n); })[0], abas = R.filhos(el).filter(function (f) { return /^(Tabs|TabBar)/.test(f._no.n); })[0];
    var hTopo = cab ? cab._no.h : 0, hBase = abas ? abas._no.h : 0;
    if (cab) { if (E.offline && /loja/.test(cab._no.n)) { cab = R.trocar(cab, variante("Cabeçalho", /Offline/)); R.escrever(cab, E.loja); } topo.appendChild(cab); }
    if (abas) { abas.style.top = "0"; base.appendChild(abas); }
    topo.style.height = hTopo + "px"; base.style.height = hBase + "px"; viewport.style.bottom = hBase + "px";
    viewport.style.scrollPaddingTop = hTopo + 12 + "px";
    if (hBase) { el._no = Object.assign({}, el._no, { h: no.h - hBase }); el.style.height = R.px(no.h - hBase); }
    semantica(viewport, c); if (abas) semantica(base, c); if (cab) semanticaDe(cab);
    viewport.scrollTop = 0;
    if (window.Fluxo.preparar) window.Fluxo.preparar(c);
    if (!calmo.matches) el.classList.add(volta ? "volta" : "entra");
    document.title = nomeTela(c) + " · Norte";
    try { history.replaceState(null, "", "#" + c); } catch (e) {}
    var t = viewport.querySelector("[data-titulo]"); if (t) t.focus({ preventScroll: true });
    if (Nav.aoMudar) Nav.aoMudar(c);
    var f = window.Fluxo.telas[c] || {}, minha = {}; E.passe = minha;
    var fala = E.abertura || falaDaTela(); E.abertura = "";
    var quieta = c === "40" || (E.leitor === "dividir" && !/^(10|11|37|38|18|19|20|21|23|15|12b|30)$/.test(c));
    (quieta || !fala ? Promise.resolve(true) : dizer(fala)).then(function () {
      if (E.passe !== minha) return;
      if (f.depois && E.eventos) E.relogio = setTimeout(function () { if (E.passe === minha && !Voz.ouvindo && folhaEl.hidden) f.depois(); }, f.espera || 4000);
    });
    if (f.entrar) f.entrar();
  }
  /* Em janela baixa (zoom alto, celular deitado) o cabeçalho sai junto com a
     rolagem, para sobrar tela para o conteúdo. */
  Nav.cabecalho = function () { topo.style.transform = document.documentElement.classList.contains("baixo") ? "translateY(" + -Math.min(viewport.scrollTop, topo.offsetHeight) + "px)" : ""; };
  viewport.addEventListener("scroll", Nav.cabecalho, { passive: true });
  function nomeTela(c) { return porCod[c].n.split(" · ").slice(1).join(" · "); }

  /* Telas de passagem (espera, escuta, falha, senha) não entram na volta: voltar
     para elas repetiria o evento. Chamado enviado e compra paga também não
     voltam para o formulário que os criou. */
  var PASSAGEM = /^(7|18|19|20|30|34|40|48|49|50|51|52)$/;
  function guardar(c) {
    if (E.tela && E.tela !== c && !PASSAGEM.test(E.tela) && !(E.tela === "17" && c === "18")) E.hist.push(E.tela);
    if (c === "25") E.hist = E.hist.filter(function (t) { return !/^(22|23|24|39)$/.test(t); });
  }
  Nav.ir = function (c, fala) {
    guardar(c);
    if (fala) E.abertura = fala;
    montar(c);
  };
  Nav.voltar = function (fala) { var a = E.hist.pop(); while (a && a === E.tela) a = E.hist.pop(); if (!a) return dizer("Esta é a primeira tela."); if (fala) E.abertura = fala; montar(a, true); };
  Nav.nome = nomeTela;

  /* Fala e, na mesma hora, mostra escrito no cartão de voz da tela. */
  function dizer(t, opc) {
    opc = opc || {};
    var cartao = todos(viewport, function (n, e) { return e.dataset.papel === "voz"; })[0];
    if (cartao && !opc.semTexto) {
      var tx = todos(cartao, function (n) { return n.n === "Text · transcrição"; })[0];
      cartao._fala = t; if (norm(tx.textContent) !== norm(t)) R.escrever(tx, t);
      cartao.setAttribute("aria-label", "Norte diz: " + ponto(t) + " Tocar repete.");
    }
    if (!cartao || opc.anunciar) avisar(t);
    if (!cartao && !opc.semFolha && opc.anunciar) mostrarFala(t);
    return Voz.falar(t, opc);
  }
  Nav.dizer = function (t, o) { return dizer(t, Object.assign({ anunciar: true }, o)); };

  /* ---------- folha de voz, com as peças do sistema ---------- */
  function cartaoVoz(estado, texto) {
    var el = R.desenhar(variante("VoiceCaptionCard", new RegExp(estado)), "div");
    el.style.position = "relative"; el.style.left = "0"; el.style.top = "0"; el.removeAttribute("data-papel");
    semanticaDe(el); el._tx = todos(el, function (n) { return n.n === "Text · transcrição"; })[0];
    return el;
  }
  function botaoPeca(rotulo, hier, fn) {
    var v = JSON.parse(JSON.stringify(variante("Botão", new RegExp("Hierarquia=" + hier + ", Estado=Padrão"))));
    v.c = v.c.filter(function (f) { return f.s; }); v.c[0].x = 20; v.c[0].w = 310; v.c[0].s[0][0] = rotulo; v.n = "Button · " + rotulo;
    var b = R.desenhar(v, "button"); b.type = "button"; b.style.position = "relative"; b.style.left = b.style.top = "0";
    b.addEventListener("click", function (e) { e.stopPropagation(); fn(); });
    return b;
  }
  function abrirFolha(estado, texto, botoes, extra) {
    clearTimeout(E.somefolha); folhaEl.innerHTML = ""; folhaEl.hidden = false;
    E.antesFolha = E.antesFolha || document.activeElement;
    var c = cartaoVoz(estado); folhaEl.appendChild(c); R.escrever(c._tx, texto);
    if (extra) folhaEl.appendChild(extra);
    (botoes || []).forEach(function (b, i) { folhaEl.appendChild(botaoPeca(b[0], b[2] || (i ? "Secundário" : "Primário"), b[1])); });
    return c;
  }
  function fecharFolha(calado) {
    clearTimeout(E.somefolha); if (folhaEl.hidden) return; folhaEl.hidden = true; folhaEl.innerHTML = "";
    var a = E.antesFolha; E.antesFolha = null; if (!calado && a && a.isConnected) a.focus({ preventScroll: true });
  }
  function mostrarFala(t) {
    if (!folhaEl.hidden && folhaEl.querySelector("button,input")) return;
    abrirFolha("Falando", t); E.somefolha = setTimeout(function () { if (!folhaEl.querySelector("button,input")) fecharFolha(); }, Math.max(3500, t.length * 75));
  }
  /* Pergunta com botões: também se responde pela voz, pelos rótulos. */
  Nav.perguntar = function (t, botoes) {
    var b = botoes.map(function (x) { return [x[0], function () { fecharFolha(); if (x[1]) x[1](); else Nav.dizer("Certo, nada mudou.", { semTexto: true, semFolha: true }); }, x[2]]; });
    abrirFolha("Falando", t, b); E.pergunta = b;
    avisar(t); var p = folhaEl.querySelector("button"); if (p) p.focus({ preventScroll: true });
    return Voz.falar(t);
  };
  Nav.fecharFolha = fecharFolha;

  /* ---------- escuta ---------- */
  Nav.ouvir = function (ao) {
    if (!E.microfone && !ao) { return Nav.perguntar("O microfone está desligado neste modo. Quer ligar?", [["Ligar e falar", function () { E.microfone = true; Nav.ouvir(); }], ["Continuar no toque", null]]); }
    if (!Voz.temEscuta) return escrita("Este navegador não reconhece a fala. Escreva o que você diria.", ao);
    var c = abrirFolha("Ouvindo você", exemplo(), [["Parar de ouvir", function () { Voz.parar(); fecharFolha(); }, "Secundário"]]);
    avisar("Ouvindo");
    Voz.vibrar(60, "o microfone abriu");
    Voz.ouvir(function (t) { if (c.isConnected) R.escrever(c._tx, "\u201C" + t + "\u201D"); }).then(function (t) {
      fecharFolha(); Voz.bipe(1175, 0.08); E.mudo = 0; if (ao) ao(t); else Nav.entender(t, Voz.outras);
    }, function (e) {
      if (e.message === "sem-toque") { fecharFolha(true); return abrirFolha("Falando", "Toque em falar e diga o que você quer.", [["Falar", function () { fecharFolha(true); Nav.ouvir(ao); }], ["Agora não", function () { fecharFolha(); }]]); }
      if (/service-not-allowed|nao-abriu/.test(e.message)) return escrita("Este navegador não abriu o reconhecimento de fala. Tente no Safari ou no Chrome, com o ditado do celular ligado. Ou escreva o que você diria.", ao);
      if (/not-allowed/.test(e.message)) { fecharFolha(true); E.microfone = false; return Nav.ir("50"); }
      if (/aborted/.test(e.message)) return;
      if (/network|audio-capture|language/.test(e.message)) return escrita(/audio/.test(e.message) ? "Não achei um microfone neste aparelho. Escreva o que você diria." : "O reconhecimento de fala não respondeu. Escreva o que você diria.", ao);
      /* Palavra de uma sílaba, como "sim" ou "dois", costuma voltar vazia. O
         microfone reabre sozinho uma vez, com a dica de falar a frase. */
      if (!E.mudo) { E.mudo = 1; var ali = E.tela, dica = "Não ouvi. Fale a frase inteira, por exemplo: opção dois. Estou ouvindo de novo."; fecharFolha(true); mostrarFala(dica); return Voz.falar(dica).then(function (ok) { if (ok && E.tela === ali) Nav.ouvir(ao); }); }
      E.mudo = 0; fecharFolha(); Nav.dizer("Não ouvi nada. Fale mais perto do aparelho, ou use os botões da tela.", { semTexto: true, semFolha: false }); mostrarFala("Não ouvi nada. Fale mais perto do aparelho, ou use os botões da tela.");
    });
  };
  function exemplo() {
    var l = (window.Fluxo.telas[E.tela] || {}).exemplo || "Pode falar. Diga ajuda, repetir ou o nome de uma seção.";
    return l;
  }
  function escrita(t, ao) {
    var f = document.createElement("form"); f.className = "escrita";
    f.innerHTML = '<label class="so-leitor" for="dizer-aqui">O que você diria</label><input id="dizer-aqui" autocomplete="off" placeholder="Por exemplo, chamar ajuda">';
    f.addEventListener("submit", function (e) { e.preventDefault(); var v = f.querySelector("input").value.trim(); if (!v) return; fecharFolha(); if (ao) ao(v); else Nav.entender(v); });
    abrirFolha("Falando", t, [["Enviar", function () { f.requestSubmit(); }], ["Fechar", function () { fecharFolha(); }]], f);
    Voz.falar(t); f.querySelector("input").focus({ preventScroll: true });
  }

  /* ---------- acionar: toque, teclado e voz pela mesma porta ---------- */
  Nav.acionaveis = function () {
    var onde = !folhaEl.hidden && folhaEl.querySelector("button") ? [folhaEl] : [viewport, base];
    var o = []; onde.forEach(function (r) { o = o.concat(Array.prototype.filter.call(r.querySelectorAll("button"), function (b) { return !b.closest("[hidden]"); })); });
    return o;
  };
  Nav.rotulo = function (el) { return nomeDe(el._no); };
  function acionar(el) {
    var pp = el.dataset.papel, nome = nomeDe(el._no), f = window.Fluxo.telas[E.tela] || {};
    if (pp === "aba") { var alvo = window.Fluxo.abas[nome]; if (alvo && alvo !== E.tela) Nav.ir(alvo); else dizer(falaDaTela() || nome); return; }
    if (pp === "voz") { Voz.falar(el._fala || falaDe(el._no), { pedido: true }); return; }
    if (pp === "chave") {
      var lig = el.getAttribute("aria-checked") !== "true"; el = chave(el, lig); E.chave[E.tela + nome] = lig;
      if (f.chave) f.chave(nome, lig); Nav.dizer(nome + ", " + (lig ? "ligado." : "desligado."), { semTexto: true, semFolha: true }); return;
    }
    if (pp === "opcao") {
      el = escolher(el); if (f.opcao) return f.opcao(+el.dataset.num, nome, el);
      Nav.dizer(nome + ", escolhido.", { semTexto: true, semFolha: true }); return;
    }
    if (pp === "frase") { Nav.entender(nome); return; }
    var fn = f.botoes && (f.botoes[nome] || f.botoes[el._no.n.replace(/^\w+ · /, "")]) || (f.qualquer && function () { f.qualquer(nome, el); });
    if (fn) fn(el); else if (nome === "Voltar") Nav.voltar();
    else { (Nav.mudos = Nav.mudos || []).push(E.tela + " " + nome); Nav.dizer(nome + "."); }
  }
  Nav.acionar = function (rotulo) {
    var iguais = Nav.acionaveis().filter(function (b) { return b._no && nomeDe(b._no) === rotulo; }), alvo = iguais.filter(function (b) { return b.dataset.papel === "botao"; })[0] || iguais[0];
    if (alvo) { alvo.click(); return true; } return false;
  };

  /* ---------- entender o que foi dito ---------- */
  var NUM = { um: 1, uma: 1, primeiro: 1, primeira: 1, dois: 2, duas: 2, segundo: 2, segunda: 2, tres: 3, terceiro: 3, terceira: 3, quatro: 4, quarto: 4, quarta: 4, cinco: 5, quinto: 5, quinta: 5, seis: 6, sexto: 6, sexta: 6 };
  var VAZIAS = /^(o|a|os|as|de|do|da|e|um|uma|para|pra|por|que|em|no|na|me|eu|quero|quer|ao|com|ei|norte|favor)$/;
  function palavras(t) { return norm(t).split(" ").filter(function (p) { return p && !VAZIAS.test(p); }); }
  function limpa(d) { return norm(d).replace(/^(ei |oi |ola )?norte /, "").replace(/\bna sexta( feira)?$/, "na cesta"); }
  /* O quanto a tela entende uma frase, sem agir: 2 é comando, opção ou botão
     daqui; 1 vale no app inteiro; 0 é não entendi. */
  function entendo(t) {
    if (/^(voltar|volta|volte|repetir|repita|repete)$/.test(t)) return 2;
    if (((window.Fluxo.telas[E.tela] || {}).cmds || []).some(function (c) { return c[0].test(t); })) return 2;
    var m = t.match(/^(?:opcao |numero |a |o |escolho |quero )*(\d|[a-z]+)$/), n = m && (+m[1] || NUM[m[1]]);
    if (n && opcoes().some(function (x) { return +x._no.p["Número"] === n; })) return 2;
    if (parecido(t)) return 2;
    var gs = window.Fluxo.globais; return gs.slice(0, -1).some(function (g) { return g[0].test(t); }) || window.Fluxo.secaoDe(t) ? 1 : 0;
  }
  /* Na hora de pagar só vale o que foi ouvido primeiro. */
  function melhorHipotese(dito, outras) {
    if (!outras || !outras.length || /^(24|40)$/.test(E.tela)) return dito;
    var ts = [dito].concat(outras), ns = ts.map(function (x) { return entendo(limpa(x)); }), k = ns.indexOf(2); if (k < 0) k = ns.indexOf(1);
    return k < 0 ? dito : ts[k];
  }
  Nav.entender = function (dito, outras) {
    dito = melhorHipotese(dito, outras);
    var t = limpa(dito), f = window.Fluxo.telas[E.tela] || {}, i;
    if (Nav.aoDizer) Nav.aoDizer(dito);
    var naFolha = !folhaEl.hidden && folhaEl.querySelector("button");
    if (naFolha) { var b0 = parecido(t); if (b0) { b0.click(); return true; } fecharFolha(); }
    /* Estes valem igual em toda tela e ganham de qualquer rótulo parecido:
       "voltar" não pode virar "Voltar ao padrão", nem "repetir" uma compra. */
    if (/^(voltar|volta|volte|tela anterior|voltar uma tela)$/.test(t)) { Nav.voltar(); return true; }
    if (/^(repet\w*|repita|repete)( por favor| a frase)?$/.test(t)) { Voz.falar(falaDaTela(), { pedido: true }); return true; }
    if (/^(quero |preciso de |chama\w* |pedir |me da )?(uma )?ajuda$|^socorro$/.test(t) && E.tela !== "17") { Nav.ir("17"); return true; }
    var cs = f.cmds || [];
    for (i = 0; i < cs.length; i++) if (cs[i][0].test(t)) { if (typeof cs[i][1] === "string") { if (Nav.acionar(cs[i][1])) return true; } else { cs[i][1](t, dito); return true; } }
    var ops = opcoes().concat(E.tela === "26" ? todos(viewport, function (n) { return n.p && n.p["Número"]; }) : []);
    var m = t.match(/^(?:opcao |numero |a |o |escolho |quero )*(\d|[a-z]+)$/), n = m && (+m[1] || NUM[m[1]]);
    if (n && ops.length) { var o = ops.filter(function (x) { return +x._no.p["Número"] === n; })[0]; if (o) { o.click(); return true; } }
    var b = parecido(t); if (b) { b.click(); return true; }
    var gs = window.Fluxo.globais;
    for (i = 0; i < gs.length; i++) if (gs[i][0].test(t)) { gs[i][1](t, dito); return true; }
    Nav.dizer("Não entendi. Ouvi: " + dito + ". Diga comandos para ouvir o que dá para falar aqui.", { semTexto: true });
    mostrarFala("Não entendi. Ouvi: \u201C" + dito + "\u201D. Diga comandos para ouvir o que dá para falar aqui.");
    return false;
  };
  function parecido(t) {
    var ps = palavras(t), melhor = null, nota = 0; if (!ps.length) return null;
    Nav.acionaveis().forEach(function (b) {
      if (!b._no || b.dataset.papel === "voz" || b.dataset.papel === "frase") return;
      var q = palavras(nomeDe(b._no)); if (!q.length) return;
      var c = ps.filter(function (p) { return q.some(function (z) { return z === p || (p.length > 4 && z.length > 4 && (z.indexOf(p.slice(0, 5)) === 0)); }); }).length;
      var s = (c / ps.length + c / q.length) / 2; if (c === ps.length && c) s += 0.2; if (norm(nomeDe(b._no)) === t) s = 3;
      if (b.dataset.papel === "botao") s += 0.01; if (s > nota) { nota = s; melhor = b; }
    });
    return nota >= 0.7 ? melhor : null;
  }

  /* ---------- entradas ---------- */
  /* O toque é ouvido no documento. Ouvido na moldura, o NVDA dizia "clicável" numa parada só dele. */
  var aparelho = document.querySelector(".aparelho");
  document.addEventListener("click", function (e) {
    if (!aparelho.contains(e.target)) return;
    if (topo.contains(e.target)) { if (Voz.solta) Voz.solta(); } else if (viewport.contains(e.target)) vazio(e);
    var b = e.target.closest("button"); if (!b || !b.dataset.papel) return;
    acordar(); if (!folhaEl.hidden && !folhaEl.contains(b)) fecharFolha(true);
    acionar(b);
  });
  /* Toque duplo em qualquer lugar vazio liga o microfone. Na abertura, um só. */
  var ultimo = 0;
  function vazio(e) {
    if (e.target.closest("button,input,a")) return;
    var agora = Date.now(), duplo = agora - ultimo < 450; ultimo = agora;
    if (Voz.solta) { ultimo = 0; Voz.solta(); return; }
    if (E.tela === "40") return;
    if (duplo || E.tela === "1") { ultimo = 0; Nav.ouvir(); }
  }
  function acordar() { if (Voz.bloqueada && Voz.pendente) { Voz.bloqueada = false; Voz.pendente = null; } }
  ["pointerdown", "keydown"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (!Voz.bloqueada || Voz.solta) { if (Voz.solta && ev === "keydown" && !/Tab|Shift/.test(e.key)) Voz.solta(); return; } Voz.bloqueada = false; var p = Voz.pendente; Voz.pendente = null;
      if (p && !(e.target.closest && e.target.closest("button,input,select,.viewport"))) Voz.falar(p);
    }, true);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (!folhaEl.hidden) { Voz.parar(); fecharFolha(); } else if (Voz.falando) Voz.calar(); else Nav.voltar(); }
    if (e.ctrlKey && e.code === "Space") { e.preventDefault(); if (Voz.ouvindo) { Voz.parar(); fecharFolha(); } else Nav.ouvir(); }
    var op = document.activeElement; if (op && op.dataset && op.dataset.papel === "opcao" && /^Arrow(Up|Down)$/.test(e.key)) {
      e.preventDefault(); var os = opcoes(), k = os.indexOf(op) + (e.key === "ArrowDown" ? 1 : -1); (os[(k + os.length) % os.length]).focus();
    }
  });
  window.addEventListener("offline", function () { E.offline = true; if (E.tela) Nav.ir("30"); });
  window.addEventListener("online", function () { if (E.offline) { E.offline = false; Nav.dizer("A internet voltou."); } });

  Nav.api = { todos: todos, opcoes: opcoes, escolher: escolher, marcar: marcar, chave: chave, variante: variante, vestir: vestir, repor: repor, norm: norm, nomeDe: nomeDe, textoDe: textoDe, dizer: dizer, viewport: viewport, topo: topo, falaDaTela: falaDaTela, semantica: semantica };
  Nav.comecar = function () { var h = decodeURIComponent(location.hash.slice(1)); montar(porCod[h] ? h : "1"); vigiarVolta(); };
  /* O botão voltar do navegador e o gesto do Android fazem o mesmo que Voltar. */
  function vigiarVolta() {
    try { history.replaceState({ guarda: true }, ""); history.pushState(null, "", "#" + E.tela); } catch (e) { return; }
    window.addEventListener("popstate", function (e) {
      if (e.state && e.state.guarda) { if (!E.hist.length) return history.back(); history.pushState(null, "", "#" + E.tela); return Nav.voltar(); }
      var h = decodeURIComponent(location.hash.slice(1)); if (porCod[h] && h !== E.tela) Nav.ir(h);
    });
  }
  Nav.recomecar = function () { var n = novoEstado(); Object.keys(E).forEach(function (k) { if (!(k in n)) delete E[k]; }); n.eventos = E.eventos; Object.keys(n).forEach(function (k) { E[k] = n[k]; }); Voz.ritmo = 1; Voz.timbre = 0; montar("1"); };
})();

/* A tela não estica: no iPhone, puxar além do começo ou do fim arrasta a página
   inteira, e o menu de baixo sobe junto. O gesto só passa se houver algo para
   rolar naquela direção. Com zoom de pinça ou teclado aberto, passa sempre. */
(function () {
  var dedo = null;
  function livre() { var v = window.visualViewport; return v && (v.scale > 1.01 || v.height * v.scale < window.innerHeight * 0.8); }
  function rola(alvo, dx, dy) {
    var deitado = Math.abs(dx) > Math.abs(dy), raiz = document.scrollingElement;
    for (var q = alvo; q && q.nodeType === 1; q = q.parentElement) {
      var c = getComputedStyle(q), max = deitado ? q.scrollWidth - q.clientWidth : q.scrollHeight - q.clientHeight;
      if (max <= 1 || !(q === raiz ? c.overflowY !== 'hidden' : /auto|scroll/.test(deitado ? c.overflowX : c.overflowY))) continue;
      var pos = deitado ? q.scrollLeft : q.scrollTop;
      if ((deitado ? dx : dy) > 0 ? pos > 0 : pos < max - 1) return true;
    }
    return false;
  }
  document.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    dedo = e.touches.length === 1 && !(e.target.closest && e.target.closest('input,textarea,select')) ? { x: t.clientX, y: t.clientY, vale: null } : null;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!dedo || e.touches.length > 1 || !e.cancelable || livre()) return;
    var t = e.touches[0];
    /* Dedo que treme alguns pixels ainda é toque, e barrar o gesto cancelaria o clique. */
    if (dedo.vale === null && Math.abs(t.clientX - dedo.x) < 6 && Math.abs(t.clientY - dedo.y) < 6) return;
    if (dedo.vale === null) dedo.vale = rola(e.target, t.clientX - dedo.x, t.clientY - dedo.y);
    if (!dedo.vale) e.preventDefault();
  }, { passive: false });
})();

/* Norte · as ligações das 57 telas.
   Cada destino vem da ficha da tela (página 14) e do grafo (página 15). */
(function () {
  "use strict";
  var N = window.Nav, E = N.E, A = N.api, R = window.Render, L = window.LOJA;
  function vai(c, fala) { return function () { N.ir(c, fala); }; }
  function relê() { Voz.falar(A.falaDaTela(), { pedido: true }); }
  function diz(t) { return function () { return N.dizer(t); }; }
  function volta() { N.voltar(); }
  function reais(v) { return "R$ " + v.toFixed(2).replace(".", ","); }
  function depoisDe(t, fn) { var tela = E.tela; N.dizer(t).then(function (ok) { if (ok && E.tela === tela) fn(); }); }
  function txt(nome, novo, raiz) { var el = A.todos(raiz || A.viewport, function (n) { return n.t === "TE" && n.n === "Text · " + nome; })[0]; if (el) R.escrever(el, novo); return el; }
  function peca(re) { return A.todos(A.viewport, function (n) { return re.test(n.n) && n.t !== "TE"; })[0]; }
  function botao(rot) { return A.todos(A.viewport, function (n, e) { return e.dataset.papel === "botao" && A.nomeDe(n) === rot; })[0]; }
  function esconder(el, sim) { if (!el) return; el.hidden = sim !== false; R.refluir(el.parentNode); }
  function cartao(re, titulo, texto) { var c = peca(re); if (!c) return; if (titulo) txt("título", titulo, c); if (texto) txt("texto", texto, c); }
  function fala(t) { var v = A.todos(A.viewport, function (n, e) { return e.dataset.papel === "voz"; })[0]; if (!v) return; v._fala = t; txt("transcrição", t, v); v.setAttribute("aria-label", "Norte diz: " + N.ponto(t) + " Tocar repete."); }
  function rotulo(el, t) { txt("rótulo", t, el); el._no = Object.assign({}, el._no, { p: Object.assign({}, el._no.p, { "Rótulo": t }) }); }

  /* ---------- cesta e lista ---------- */
  var BASE = [["Leite Integral Bela Vista", 1], ["Iogurte Zero Lactose", 1], ["Arroz branco Bela Vista", 1], ["Banana prata", 1]];
  function pôr(prod) {
    var nome = prod.curto || prod.n, ja = E.extras.filter(function (x) { return x.nome === nome; })[0];
    if (ja) ja.q++; else E.extras.push({ nome: nome, p: prod.p, q: 1, sec: E.secao });
    Voz.vibrar([60, 60, 60], "item na cesta"); Voz.bipe(988, 0.1);
  }
  function precoBase(c) { return +(A.textoDe(c._no, /preço/) || "0").replace(/[^\d,]/g, "").replace(",", "."); }
  function montarCesta() {
    var linhas = A.todos(A.viewport, function (n) { return /^Cesta · /.test(n.n); }), soma = 40.1, qtd = 4, ult = linhas[linhas.length - 1];
    linhas.forEach(function (l) { var nome = A.nomeDe(l._no); if (E.tirados.indexOf(nome) >= 0) { soma -= precoBase(l); qtd--; l.hidden = true; } });
    E.extras.forEach(function (x) {
      var no = JSON.parse(JSON.stringify(linhas[0]._no)); no.n = "Cesta · " + x.nome;
      no.y = ult._no.y + ult._no.h + 16; var el = R.desenhar(no); el.dataset.papel = "botao"; ult.after(el);
      /* o vão entre linhas é lido do próprio arquivo na hora de reempilhar */
      R.filhos(ult.parentNode).forEach(function (f) { if (f !== el && f._no.y >= no.y) f._no = Object.assign({}, f._no, { y: f._no.y + no.h + 16 }); });
      ult.parentNode._no = Object.assign({}, ult.parentNode._no, { h: ult.parentNode._no.h + no.h + 16 });
      txt("nome na cesta", x.nome, el); txt("onde foi pego", "Pego agora, com a sua leitura", el); txt("quantidade", x.q + (x.q > 1 ? " unidades" : " unidade"), el); txt("preço", reais(x.p * x.q), el);
      el._no.p = Object.assign({}, el._no.p); delete el._no.p["Título"]; el.setAttribute("aria-label", x.nome + ", " + x.q + (x.q > 1 ? " unidades, " : " unidade, ") + reais(x.p * x.q));
      el._extra = x; soma += x.p * x.q; qtd += x.q; ult = el;
    });
    R.refluir(ult.parentNode);
    if (!E.extras.length && !E.tirados.length) return { soma: soma, qtd: qtd };
    var v = reais(soma); txt("resumo da cesta", (qtd === 1 ? "Um item" : qtd + " itens") + " na cesta, somando " + v + ".");
    txt("lista da cesta", qtd === 1 ? "O item" : "Os " + qtd + " itens");
    A.todos(A.viewport, function (n) { return n.n === "Text · valor da linha"; }).forEach(function (e, i) { if (i !== 1) e.textContent = v; });
    var r = A.todos(A.viewport, function (n) { return n.n === "Text · rótulo da linha"; })[0]; if (r) r.textContent = "Soma dos " + qtd + " itens";
    fala("Você tem " + qtd + (qtd === 1 ? " item" : " itens") + ", somando " + v + ". Quer conferir um por um ou que eu te leve ao caixa?");
    return { soma: soma, qtd: qtd };
  }
  function total() { var s = 40.1, q = 4; E.extras.forEach(function (x) { s += x.p * x.q; q += x.q; }); (E.tirVal || []).forEach(function (v) { s -= v; q--; }); return { v: reais(Math.max(0, s)), q: q, mudou: !!(E.extras.length || E.tirados.length) }; }
  function abrirLinha(nome, el) {
    if (!/^Cesta/.test(el._no.n)) return;
    var n = el._extra ? el._extra.nome : A.nomeDe(el._no), v = A.textoDe(el._no, /preço/);
    if (el._extra) v = reais(el._extra.p * el._extra.q);
    N.perguntar(n + ", " + v + ". Quer tirar da cesta?", [["Deixar na cesta", null], ["Tirar da cesta", function () {
      if (el._extra) E.extras.splice(E.extras.indexOf(el._extra), 1); else { E.tirados.push(n); (E.tirVal = E.tirVal || []).push(precoBase(el)); }
      N.ir("22", "Tirei " + n + ". Agora são " + total().q + " itens, somando " + total().v + ".");
    }, "Perigo"]]);
  }
  function lerCesta() {
    N.dizer(A.todos(A.viewport, function (n, e) { return /^Cesta · /.test(n.n) && !e.hidden; }).map(function (l) {
      var x = l._extra; return x ? x.nome + ", " + reais(x.p * x.q) : A.nomeDe(l._no) + ", " + A.textoDe(l._no, /preço/);
    }).join(". ") + ". Total de " + total().v + ".");
  }
  function lerFicha() { var f = Array.prototype.slice.call(arguments)[0]; return A.todos(f || peca(/^Ficha/), function (n) { return /^Linha · /.test(n.n); }).map(function (l) { return l.innerText.replace(/\n+/g, ": "); }).join(". ") + "."; }

  function novoItem(t) {
    var limpo = A.norm(t).replace(/^(poe|poem|coloca|colocar|adiciona|acrescenta|quero|bota|preciso de|compra)( mais)? /, "").replace(/ (na|a) (minha )?lista$/, "").replace(/^(um|uma|o|a) /, "");
    var achado = null; Object.keys(L.produtos).forEach(function (s) { L.produtos[s].forEach(function (p) { if (!achado && A.norm(p.n).indexOf(limpo.split(" ")[0]) === 0) achado = { n: p.n, s: s }; }); });
    var orig = t.replace(/^\s*(p[õo]e|coloca|adiciona|acrescenta|quero|bota|compra)\s+/i, "").replace(/\s+na\s+(minha\s+)?lista\s*$/i, "");
    return { nome: achado ? achado.n : orig.charAt(0).toUpperCase() + orig.slice(1), sec: achado && achado.s, dito: t };
  }
  function ouvirItem() { N.ouvir(function (t) {
    if (/^(sim|isso|esta certo|certo)$/.test(A.norm(t))) return N.acionar("Sim, põe na lista");
    E.item = novoItem(t); mostrarItem(); var s = L.secoes[E.item.sec];
    N.dizer("Entendi " + E.item.nome + ". " + (s ? "Esta loja tem, " + lugar(s) + ". " : "Não achei no estoque desta loja, mas posso guardar. ") + "Está certo?", { semTexto: true, semFolha: true });
  }); }
  function lugar(s) { return s.onde ? s.onde.toLowerCase() : "no corredor " + s.corredor; }
  function mostrarItem() {
    if (!E.item) return; var s = L.secoes[E.item.sec]; fala("\u201C" + E.item.dito + "\u201D");
    cartao(/^Card · o que eu entendi/, null, E.item.nome + ". " + (s ? "Esta loja tem, " + lugar(s) + "." : "Não achei no estoque desta loja."));
  }
  function montarLista() {
    if (E.simples || !E.lista.length) return;
    var itens = A.todos(A.viewport, function (n) { return /^Item · /.test(n.n); }), alvo = itens[1];
    if (E.semBase) itens.forEach(function (i) { i.hidden = true; });
    E.lista.forEach(function (x) {
      var no = JSON.parse(JSON.stringify(itens[0]._no)); no.n = "Item · " + x.nome; no.y = alvo._no.y + alvo._no.h + 16;
      var el = R.desenhar(no); el.dataset.papel = "botao"; alvo.after(el); el._item = x;
      R.filhos(alvo.parentNode).forEach(function (f) { if (f !== el && f._no.y >= no.y) f._no = Object.assign({}, f._no, { y: f._no.y + no.h + 16 }); });
      alvo.parentNode._no = Object.assign({}, alvo.parentNode._no, { h: alvo.parentNode._no.h + no.h + 16 });
      var s = L.secoes[x.sec]; txt("título do item", x.nome, el); txt("onde achar", s ? (s.onde || "Corredor " + s.corredor + ", gôndola " + s.pos) : "Não achei nesta loja. Aviso se aparecer.", el);
      el._no.p = Object.assign({}, el._no.p, { "Título": x.nome }); alvo = el;
    });
    R.refluir(alvo.parentNode);
    if (E.semBase) { var q = E.lista.length, tem = E.lista.filter(function (x) { return x.sec; }).length; txt("resumo da lista", (q === 1 ? "1 item" : q + " itens") + ". Esta loja tem " + tem + "."); return; }
    txt("resumo da lista", (4 + E.lista.length) + " itens. Esta loja tem " + (3 + E.lista.filter(function (x) { return x.sec; }).length) + ".");
  }

  /* ---------- rota ---------- */
  function secaoDe(t) { t = A.norm(t); var k = Object.keys(L.secoes); for (var i = 0; i < k.length; i++) if (L.secoes[k[i]].ache.test(t)) return k[i]; return null; }
  N.irPara = function (k, fala) { if (k !== "laticinios") E.certo = false; E.destino = k; var s = L.secoes[k]; if (s.lista !== false && L.produtos[k]) E.secao = k; N.ir("10", fala || undefined); };
  function montarRota(c) {
    var s = L.secoes[E.destino]; if (E.destino === "laticinios" && !E.certo) return;
    if (E.certo) { s = Object.assign({}, L.secoes.laticinios, { corredor: 5, pos: "5A", nome: "o leite integral" }); }
    var agora = s.corredor ? "corredor " + s.corredor : "corredor central", passos = Math.round(s.m * 1.34);
    if (c === "10") {
      txt("título", "Indo para " + s.nome); txt("distância", s.m + " metros, cerca de " + passos + " passos"); txt("agora", s.corredor ? "Entrada do " + agora : "Corredor central"); txt("destino", s.gondola);
      fala("Siga em frente pelo piso tátil por mais " + Math.round(s.m * 0.65) + " metros. " + s.gondola + (s.fim ? " fica logo à frente." : " fica à sua direita."));
      var ps = A.todos(A.viewport, function (n) { return n.n === "Text · título do passo"; }); if (ps[2]) R.escrever(ps[2], s.pos ? "Vire à direita na gôndola " + s.pos : "Pare na faixa de alerta");
    } else { txt("subtítulo", s.gondola); txt("agora", s.corredor ? "Final do " + agora : "Corredor central"); txt("destino", s.gondola);
      if (s.fim) { fala("Você está a três passos. " + s.gondola + " fica logo à frente. Pare sobre o piso de pastilhas."); esconder(peca(/altura da prateleira/)); esconder(peca(/leitor de etiqueta/)); var b = botao("Cheguei, ouvir os produtos"); if (b) rotulo(b, "Cheguei"); var q = botao("Não achei a prateleira"); if (q) rotulo(q, "Preciso de ajuda"); }
      else fala("Você está a três passos. " + s.gondola + " fica à sua direita. Pare sobre o piso de pastilhas e estenda a mão direita na altura do seu quadril."); }
  }
  function chegou() { var s = L.secoes[E.destino]; if (s.fim) return N.ir("6", s.fim); if (E.certo) { E.certo = false; E.produto = null; return N.ir("38"); } N.ir("12"); }

  /* ---------- gôndola e produto ---------- */
  function montarGondola() {
    var k = E.secao, s = L.secoes[k], ps = L.produtos[k], els = A.todos(A.viewport, function (n) { return /^Product · /.test(n.n); });
    if (k !== "laticinios") {
      txt("título", s.gondola); txt("onde fica", s.onde || "Corredor " + s.corredor + ", do lado direito");
      fala("Você chegou. " + s.gondola + ", com 4 produtos na altura das suas mãos.");
      var limpo = els[1]._no; els[2] = R.trocar(els[2], Object.assign(JSON.parse(JSON.stringify(limpo)), {})); els[2]._no = Object.assign({}, els[2]._no, { y: els[2]._no.y });
      els.forEach(function (el, i) {
        var p = ps[i]; txt("nome do produto", p.n, el); txt("preço", reais(p.p), el); txt("validade", p.v, el); txt("posição na prateleira", p.o, el);
        el._no = Object.assign({}, el._no, { n: "Product · " + p.n, p: { "Título": p.n, Estado: "Padrão" } }); el.removeAttribute("aria-description");
      });
      reempilhar(els);
    }
    els.forEach(function (el, i) { el._prod = ps[i]; });
  }
  /* depois de trocar uma peça por outra de altura diferente, a posição de
     origem dos vizinhos continua valendo: só a altura atual muda */
  function reempilhar(els) { var pai = els[0].parentNode, orig = N.porCod["12"]; (function a(n) { if (n.c) n.c.forEach(a); if (/^Product · iogurte/.test(n.n)) { els[2]._alt = els[2]._alt || els[2]._no.h; els[2]._no = Object.assign({}, els[2]._no, { h: n.h }); } })(orig); R.refluir(pai); }
  function abrirProduto(p) {
    E.produto = p && !p.original ? p : null; E.lido = p || L.produtos.laticinios[0];
    Voz.vibrar(120, "etiqueta lida"); Voz.bipe(1320, 0.08);
    N.ir(p && p.gluten ? "15" : "13");
  }
  function montarProduto() {
    var p = E.produto; if (!p) return;
    txt("nome do produto", p.curto); txt("descrição", p.n); var val = p.v.toLowerCase(), v = reais(p.p), alim = E.secao !== "limpeza";
    fala(p.n + ". " + v + ". " + p.v + ". " + (alim ? p.a + ", e não tem glúten." : p.a + "."));
    cartao(/^Card · quanto custa/, null, v + " a unidade."); cartao(/^Card · até quando dura/, null, p.v + ".");
    cartao(/^Card · contém leite/, p.a, alim ? "Não contém glúten, que é a sua restrição registrada." : "Não há o que conferir contra a sua restrição.");
    var s = L.secoes[E.secao]; cartao(/^Card · onde ele está/, "Onde ele está", (s.onde || "Corredor " + s.corredor) + ", gôndola " + s.pos + ". " + p.o + ".");
    var b = botao("Comparar com o desnatado"); if (E.secao !== "laticinios" || /desnatado/i.test(p.n)) esconder(b);
  }
  function naCesta(p) { return function () { pôr(p); N.ir("12", p.curto + " na cesta. Agora são " + total().q + " itens, somando " + total().v + "."); }; }
  var LEITE = L.produtos.laticinios[0], DESN = L.produtos.laticinios[1];

  /* ---------- as telas ---------- */
  var T = {
    "1": { exemplo: "Diga começar, ou já uso o Norte.", botoes: { "Começar": vai("1b"), "Já uso o Norte": function () { N.perguntar("Achei a sua conta neste celular, Ana Lúcia Ferreira. Entro com ela?", [["Entrar", vai("6")], ["Usar outra conta", vai("1b")]]); } } },
    "1b": { exemplo: "Diga opção um, opção dois ou opção três.", botoes: { "Continuar": function () { var e = E.escolha["1b"] || 1; E.modo = e; E.microfone = e !== 2; N.ir(e === 2 ? "1c" : "2"); } } },
    "1c": { exemplo: "Diga dividir, ou só o Norte.", opcao: function (n, nome) { N.dizer(nome + ", escolhido.", { semTexto: true, semFolha: true }); }, botoes: { "Continuar": function () { E.leitor = (E.escolha["1c"] || 1) === 1 ? "dividir" : "norte"; N.ir("2"); }, "Ouvir a diferença": diz("Dividido, eu falo só isto: siga em frente por oito metros. Sozinho, eu falo também os botões e os títulos.") } },
    "2": { exemplo: "Diga conceder, ou detalhes.", botoes: { "Conceder as três": function () {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { E.microfone = Voz.temEscuta; return N.ir("3"); }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); E.microfone = true; if (E.tela === "2") N.ir("3"); }, function (e) { if (E.tela !== "2") return; if (e.name === "NotFoundError") return N.ir("3"); E.microfone = false; N.ir("50"); });
    }, "Ouvir os detalhes": function () { N.dizer("Bluetooth mede a distância até a gôndola. Localização na loja segue a rota do piso tátil. Microfone ouve os seus comandos. E fica no aparelho: nada disso sai do seu celular."); } }, cmds: [[/detalhe/, "Ouvir os detalhes"], [/conced|permit|aceit/, "Conceder as três"]] },
    "3": { exemplo: "Diga: Ei, Norte!", entrar: function () { esconder(peca(/^Card · microfone pronto/)); esconder(peca(/^Card · não ouvi/)); }, qualquer: function () {},
      botoes: { "Confirmar": vai("48"), "Tentar de novo": testar, "Seguir só pelo toque": function () { E.microfone = false; N.ir("4", "Tudo certo, seguimos pelo toque. Você está no Mercado Vitória, Loja 12."); } }, cmds: [[/ei norte|^norte|^ei/, function () { calibrou(true); }], [/de novo/, "Tentar de novo"]] },
    "4": { exemplo: "Diga confirmar, ou o número da outra loja.", opcao: function (n, nome) { E.lojaNova = nome; N.dizer(nome + ", escolhida. Diga confirmar para entrar.", { semTexto: true, semFolha: true }); },
      botoes: { "Confirmar esta loja": function () { if (E.escolha["4"] === 2) return N.ir("32"); N.ir("6"); }, "Minha loja não está na lista": vai("48") }, cmds: [[/nao e essa|nao esta/, "Minha loja não está na lista"], [/confirm|essa mesm|^(sim|isso|e essa)/, "Confirmar esta loja"]] },
    "5": { exemplo: "Diga onde eu estou, ir para laticínios, chamar ajuda ou repetir.", botoes: { "Começar a usar": vai("6"), "Ouvir os quatro comandos": diz("São quatro. Onde eu estou. Ir para laticínios. Chamar ajuda. Repetir instrução."), "Rever depois nas configurações": vai("6", "Guardei o lembrete nos ajustes. O que você quer comprar?") } },
    "33": { exemplo: "Diga põe café na lista, ou começar a compra.", botoes: { "Dizer um item": vai("34"), "Começar a compra": vai("49") }, qualquer: function (nome, el) {
        if (el._item) return N.perguntar(el._item.nome + ". O que você quer fazer?", [["Ir até ele", function () { if (el._item.sec) N.irPara(el._item.sec); else N.ir("35"); }], ["Tirar da lista", function () { E.lista.splice(E.lista.indexOf(el._item), 1); N.ir("33", "Tirei " + el._item.nome + " da lista."); }, "Perigo"]]);
        if (/Iogurte/.test(nome)) return N.ir("35"); if (/Leite/.test(nome)) return abrirProduto(LEITE); if (/Arroz/.test(nome)) return N.irPara("mercearia");
        N.dizer(nome + ". Você já pegou no hortifrúti, às 15h42."); },
      cmds: [[/^(poe|coloca|adiciona|acrescenta|bota)/, function (t, d) { E.item = novoItem(d); N.ir("34"); }], [/corrigir|apaga/, tirarUltimo], [/iogurte/, function () { N.ir("35"); }]] },
    "34": { exemplo: "Diga o item. Por exemplo, põe café torrado na lista.", entrar: function () { mostrarItem(); }, depois: function () { if (!E.item && E.microfone && Voz.temEscuta) ouvirItem(); }, espera: 300,
      botoes: { "Sim, põe na lista": function () { var i = E.item; E.item = null; if (!i || /^Leite integral/.test(i.nome)) return N.ir("33", "Leite integral já estava na sua lista."); E.lista.push(i); N.ir("33", i.nome + " entrou na lista."); }, "Não, falei outra coisa": ouvirItem }, cmds: [[/^(sim|isso|certo)/, "Sim, põe na lista"], [/^nao/, "Não, falei outra coisa"], [/corrigir|apaga/, tirarUltimo], [/^(poe|coloca|adiciona|bota)/, function (t, d) { E.item = novoItem(d); mostrarItem(); relê(); }]] },
    "35": { exemplo: "Diga opção um, opção dois ou opção três.", botoes: { "Continuar com a lista": function () { var n = E.escolha["35"] || 1; N.ir("36", ["", "Troquei pelo parecido, da marca da casa.", "O iogurte ficou para a próxima.", "Guardei o iogurte para a Loja 7."][n] + " Três itens em três paradas, cerca de nove minutos a pé."); } } },
    "36": { exemplo: "Diga começar, ou mudar a ordem.", botoes: { "Começar por aqui": function () { E.primeira = E.ordemPar || "horti"; N.ir("9", "Primeira parada: " + L.secoes[E.primeira].nome + "."); }, "Mudar a ordem": function () { N.perguntar("Qual vem primeiro?", [["Banana, no corredor 1", ordem("horti")], ["Leite, no corredor 3", ordem("laticinios"), "Secundário"], ["Arroz, no corredor 5", ordem("mercearia"), "Secundário"]]); } } },
    "6": { exemplo: "Diga ir para laticínios, minha lista ou chamar ajuda.", botoes: { "Falar agora": function () { N.ir("7"); }, "Lista de compras": vai("33"), "Andar pela loja": vai("9"), "Ler o produto": function () { E.produto = null; abrirProduto(LEITE); }, "Chamar ajuda": vai("17"), "Ajustes do Norte": vai("26") } },
    "7": { exemplo: "Pode falar. Por exemplo, onde fica o café torrado.", depois: function () { if (E.microfone && Voz.temEscuta) escutar7(); }, espera: 300, botoes: { "Confirmar e ir": function () { E.primeira = E.pedido || "cafe"; var s = L.secoes[E.primeira]; if (E.escolha["7"] === 2) E.primeira = "laticinios"; N.ir("9", "Vou marcar " + L.secoes[E.primeira].nome + "."); }, "Falar de novo": escutar7, "Parar de ouvir": vai("6", "Parei de ouvir. O que você quer comprar?") }, cmds: [[/nao foi isso|errad/, "Falar de novo"]] },
    "8": { exemplo: "Diga qualquer uma das frases desta tela.", botoes: { "Voltar": volta, "Treinar os comandos": function () { N.ouvir(function (t) { N.dizer("Ouvi: " + t + ". No treino eu só repito, nada vai para a cesta."); }); } } },
    "8b": { exemplo: "Diga modo experiente, ou modo normal.", botoes: { "Voltar": volta, "Ligar o modo experiente": function () { E.experiente = true; Voz.ritmo = Math.max(Voz.ritmo, 1.4); N.voltar("Modo experiente ligado."); }, "Ouvir como fica": function () { var r = Voz.ritmo; Voz.ritmo = 1.4; N.dizer("Corredor 3. Direita. Leite, seis e oitenta.").then(function () { Voz.ritmo = r; }); } }, cmds: [[/modo normal/, function () { normal(); }]] },
    "9": { exemplo: "Diga o nome da seção. Por exemplo, padaria.", entrar: function () { if (E.primeira) { var k = E.primeira; E.primeira = null; var i = ["laticinios", "cafe", "horti", "padaria", "limpeza"].indexOf(k); if (i >= 0) { var o = A.opcoes()[i]; if (o) A.escolher(o); } T["9"].proxima = k; } }, depois: function () { var k = T["9"].proxima; T["9"].proxima = null; if (k) N.irPara(k); }, espera: 900,
      opcao: function (n, nome) { T["9"].proxima = null; var k = ["laticinios", "cafe", "horti", "padaria", "limpeza"][n - 1]; depoisDe("Indo para " + L.secoes[k].nome + ".", function () { N.irPara(k); }); }, botoes: { "Voltar": vai("6"), "Falar o nome da seção": function () { N.ouvir(); } }, cmds: [[/olhar|em volta|corredor de longe/, vai("37")]] },
    "10": { exemplo: "Diga repetir, parar ou ajuda.", entrar: function () { Voz.vibrar([40, 200, 40], "caminho livre"); }, depois: vai("11"), espera: 7000, botoes: { "Repetir a instrução": relê, "Chamar atendente aqui": vai("17"), "Parar a rota": function () { E.certo = false; N.ir("9", "Rota encerrada. Para onde vamos?"); } }, cmds: [[/^(repet|de novo)/, "Repetir a instrução"], [/^para/, "Parar a rota"], [/ajuda|atendente/, "Chamar atendente aqui"], [/olhar|em volta/, vai("37")], [/cheguei/, vai("11")]] },
    "11": { exemplo: "Diga cheguei, ou não achei.", entrar: function () { Voz.vibrar([200, 100, 200], "piso de alerta à frente"); }, botoes: { "Cheguei, ouvir os produtos": chegou, "Cheguei": chegou, "Não achei a prateleira": vai("17"), "Preciso de ajuda": vai("17") }, cmds: [[/nao achei/, vai("17")], [/cheguei|ouvir/, chegou]] },
    "12": { exemplo: "Diga o nome do produto, ou preços.", qualquer: function (nome, el) { if (!el._prod) return; if (el._prod === LEITE && E.eventos && !E.mudou && !E.certo) { E.mudou = true; return N.ir("12b"); } abrirProduto(el._prod); }, botoes: { "Ouvir todos os preços": function () { N.dizer(L.produtos[E.secao].map(function (p) { return p.n + ", " + reais(p.p); }).join(". ") + "."); }, "Chamar atendente para escolher": vai("17"), "Chamar atendente para ajudar": vai("17") }, cmds: [[/preco/, "Ouvir todos os preços"], [/./, null]] },
    "12b": { exemplo: "Diga opção um, opção dois ou opção três.", botoes: { "Procurar na loja toda": function () { var n = E.escolha["12b"] || 1; if (n === 2) return N.ir("17"); if (n === 3) return N.dizer("Creme de leite em caixa, 200 gramas. Contém leite e lactose, e não tem glúten."); E.certo = true; E.primeira = "laticinios"; N.ir("9", "Achei. O leite integral está no corredor 5, gôndola 5A."); }, "Avisar que a etiqueta está errada": diz("Avisei a loja. A etiqueta da 3B entrou no mapa da equipe para correção.") }, cmds: [[/procura/, function () { E.escolha["12b"] = 1; N.acionar("Procurar na loja toda"); }], [/avisa/, "Avisar que a etiqueta está errada"]] },
    "13": { exemplo: "Diga põe na cesta, comparar ou de novo.", botoes: { "Ouvir de novo": relê, "Pôr na cesta": function () { naCesta(E.produto || LEITE)(); }, "Comparar com o desnatado": vai("14") }, cmds: [[/^(poe|coloca|bota|leva)/, "Pôr na cesta"], [/compar/, "Comparar com o desnatado"], [/gluten/, function () { N.dizer(E.secao === "limpeza" ? "Não é alimento." : "Não tem glúten."); }]] },
    "14": { exemplo: "Diga desnatado, integral ou de novo.", qualquer: function (nome) { E.secao = "laticinios"; abrirProduto(/Desnatado/.test(nome) ? DESN : LEITE); }, botoes: { "Levar o desnatado": naCesta(DESN), "Levar o integral mesmo assim": naCesta(LEITE), "Ouvir a comparação de novo": relê }, cmds: [[/desnatado/, "Levar o desnatado"], [/integral/, "Levar o integral mesmo assim"], [/de novo|repet/, "Ouvir a comparação de novo"]] },
    "15": { exemplo: "Diga sem glúten, mesmo assim ou devolver.", entrar: function () { Voz.vibrar([150, 80, 150], "alerta de alérgeno"); Voz.bipe(440, 0.15); Voz.bipe(440, 0.15, 0.22); E.secao = "padaria"; }, botoes: { "Levar o sem glúten": function () { naCesta(L.produtos.padaria[1])(); }, "Levar este mesmo assim": function () { naCesta(L.produtos.padaria[0])(); }, "Devolver para a prateleira": vai("12", "Devolvido. Quer ouvir outro produto?") }, cmds: [[/sem gluten|^sim/, "Levar o sem glúten"], [/mesmo assim/, "Levar este mesmo assim"], [/devolv|nao/, "Devolver para a prateleira"]] },
    "16": { exemplo: "Diga tentar de novo, ou chamar alguém.", opcao: function (n, nome, el) { N.dizer(el._no.p["Explicação"] + ".", { semTexto: true, semFolha: true }); }, botoes: { "Tentar ler de novo": function () { depoisDe("Lendo de novo. Encoste o celular na borda da prateleira.", function () { abrirProduto(LEITE); }); }, "Chamar alguém da loja": vai("17"), "Ditar o código de barras": ditar } },
    "37": { exemplo: "Diga ir até os laticínios, ou olhar de novo.", botoes: { "Ir até os laticínios": function () { E.certo = true; N.irPara("laticinios"); }, "Olhar de novo": diz("Nada mudou. Laticínios a quatro passos à direita, mercearia a nove, bebidas a doze passos à esquerda, e o caixa a vinte passos em frente.") } },
    "38": { exemplo: "Diga cheguei, ou parar.", entrar: function () { Voz.proximidade(true); Voz.vibrar([40, 160, 40, 120, 80], "mão chegando perto"); }, botoes: { "Cheguei, ler a etiqueta": function () { E.secao = "laticinios"; abrirProduto(LEITE); }, "Parar a aproximação": vai("12") }, cmds: [[/^para/, "Parar a aproximação"], [/cheguei/, "Cheguei, ler a etiqueta"]] },
    "17": { exemplo: "Diga o motivo, ou o número. Por exemplo, opção um.", opcao: function (n, nome) { E.motivo = nome; N.dizer(nome + ", escolhido. Diga enviar para mandar o chamado.", { semTexto: true, semFolha: true }); }, botoes: { "Enviar o chamado": vai("18"), "Chamar sem dizer o motivo": function () { E.motivo = ""; N.ir("18"); } }, cmds: [[/^(ajuda|chamar)$|sem dizer/, "Chamar sem dizer o motivo"], [/enviar|manda/, "Enviar o chamado"], [/video|voluntari/, vai("44")]] },
    "18": { exemplo: "Diga estado, ou cancelar.", depois: function () { if (!equipeAberta()) return N.ir("19"); E.relogio = setTimeout(function () { if (E.tela === "18") N.ir("20"); }, 45000); }, espera: 6000, botoes: { "Ouvir o estado do chamado": function () { N.dizer("Ninguém aceitou ainda. O tempo médio deste turno é de menos de dois minutos."); }, "Cancelar o chamado": vai("6", "Chamado cancelado. Avisei a equipe.") }, cmds: [[/estado|andamento/, "Ouvir o estado do chamado"], [/cancel/, "Cancelar o chamado"], [/video|voluntari/, vai("44")]] },
    "19": { exemplo: "Diga de novo, ou cancelar.", entrar: function () { Voz.vibrar([300, 120, 300], "chamado aceito"); }, depois: function () { if (!equipeAberta()) N.ir("21"); }, espera: 9000, botoes: { "Ouvir de novo": relê, "Cancelar o chamado": vai("6", "Chamado cancelado. Avisei o Carlos.") }, cmds: [[/cancel/, "Cancelar o chamado"]] },
    "20": { exemplo: "Diga esperar, balcão ou cancelar.", opcao: function (n, nome) { N.dizer(nome + ", escolhido.", { semTexto: true, semFolha: true }); }, botoes: { "Continuar esperando aqui": function () { depoisDe("Certo. Você continua em primeiro, e eu aviso assim que alguém aceitar.", function () { if (equipeAberta()) return; setTimeout(function () { if (E.tela === "20") N.ir("19"); }, 5000); }); }, "Me leve ao balcão central": function () { N.irPara("balcao"); }, "Cancelar e tentar depois": vai("6", "Chamado cancelado.") }, cmds: [[/esper/, "Continuar esperando aqui"], [/balcao/, "Me leve ao balcão central"], [/video|voluntari/, vai("44")]] },
    "21": { exemplo: "Diga continuar, caixa ou avaliar.", botoes: { "Continuar comprando": vai("6", "Vamos lá. O que falta comprar?"), "Ir para o caixa": vai("22"), "Avaliar o atendimento por voz": function () { N.perguntar("De um a cinco, como foi o atendimento do Carlos?", [["Cinco, foi ótimo", nota(5)], ["Três, foi bom", nota(3)], ["Um, não resolveu", nota(1)]]); } }, cmds: [[/caixa/, "Ir para o caixa"], [/avalia/, "Avaliar o atendimento por voz"]] },
    "44": { exemplo: "Diga opção um, opção dois ou opção três, ou chamar.", botoes: { "Chamar um voluntário": function () { var q = ["", "um voluntário do Norte", "um atendente desta loja", "a Marina"][E.escolha["44"] || 1]; N.perguntar("Chamando " + q + ". Quando atenderem, eu aviso e a câmera liga.", [["Encerrar a chamada", function () { N.dizer("Chamada encerrada. A câmera está desligada."); }, "Perigo"]]); }, "Prefiro alguém aqui do lado": vai("17") }, cmds: [[/voluntari/, "Chamar um voluntário"]] },
    "22": { exemplo: "Diga caixa, ouvir a lista ou continuar.", qualquer: abrirLinha, botoes: { "Ir ao caixa preferencial": vai("23"), "Ouvir a lista inteira": lerCesta, "Continuar comprando": vai("6", "Vamos lá. O que falta comprar?") }, cmds: [[/caixa/, "Ir ao caixa preferencial"], [/lista|um por um|conferir/, "Ouvir a lista inteira"]] },
    "23": { exemplo: "Diga cheguei, ou repetir.", botoes: { "Cheguei ao caixa": vai("24"), "Repetir a orientação": relê, "Chamar apoio no caixa": function () { E.escolha["17"] = 4; N.ir("17"); } }, cmds: [[/cheguei/, "Cheguei ao caixa"], [/apoio|ajuda/, "Chamar apoio no caixa"]] },
    "24": { exemplo: "Diga opção um, opção dois ou opção três, ou pagar.", botoes: { "Confirmar e pagar": function () { var n = E.escolha["24"] || 1; if (n === 2) return N.ir("40"); Voz.vibrar([100, 60, 100], "pagamento aprovado"); N.ir("25"); }, "Ouvir como aproximar": diz("Encoste o celular na parte de cima da maquininha, a dez centímetros da sua mão direita. Eu vibro duas vezes quando aprovar."), "Chamar o Marcos": diz("Avisei o Marcos. Ele está na sua frente, do outro lado da esteira.") }, cmds: [[/dinheiro|cedula|troco/, forma(3)], [/cartao|debito|credito/, forma(2)], [/como aproxim/, "Ouvir como aproximar"], [/celular|aproxima/, forma(1)], [/paga|confirm/, "Confirmar e pagar"], [/marcos/, "Chamar o Marcos"]] },
    "25": { exemplo: "Diga recibo, porta ou sacola.", botoes: { "Me leve até a porta": function () { N.irPara("porta"); }, "Ouvir o recibo item por item": function () { N.dizer("O recibo. " + lerFicha()); }, "Voltar ao início": vai("6", "Compra guardada no seu histórico. O que mais você precisa?") }, cmds: [[/recibo/, "Ouvir o recibo item por item"], [/porta|saida/, "Me leve até a porta"], [/sacola|conferir/, vai("41")]] },
    "39": { exemplo: "Diga opção um, opção dois ou opção três.", opcao: function (n, nome) { var b = A.todos(A.viewport, function (x, e) { return e.dataset.papel === "botao" && /Escolher a opção/.test(A.nomeDe(x)); })[0]; rotulo(b, "Escolher a opção " + n); N.dizer(nome + ", escolhido.", { semTexto: true, semFolha: true }); }, botoes: { "Escolher a opção 1": function () { N.perguntar("Passo um. Toque no meio da tela para começar. Depois passe cada item no leitor, embaixo à direita. Eu aviso a cada bipe.", [["Terminei de passar", vai("24")], ["Chamar alguém", vai("17")]]); }, "Escolher a opção 2": vai("17"), "Escolher a opção 3": vai("23"), "Ouvir as opções de novo": relê }, cmds: [[/caixa/, vai("23")]] },
    "40": { exemplo: "Modo privado. Diga confirmar, ou cancelar.", entrar: function () { Voz.calar(); Voz.vibrar([30, 90, 30, 90, 30, 90, 30], "quatro dígitos registrados"); }, botoes: { "Já digitei, confirmar": vai("25"), "Cancelar e pagar de outro jeito": vai("24") }, cmds: [[/confirm|digitei/, "Já digitei, confirmar"]] },
    "41": { exemplo: "Diga está aqui, ou de novo.", qualquer: function (nome, el) { N.dizer(nome + ". " + (A.textoDe(el._no, /onde foi pego/) || "") + "."); }, botoes: { "Está aqui, pode fechar": vai("25", "Sacola conferida, com os quatro itens. Quer que eu te leve até a porta?"), "Não achei, chamar alguém": function () { E.escolha["17"] = 4; N.ir("17"); }, "Conferir de novo": diz("Li de novo. Leite, iogurte e arroz responderam. A banana continua sem resposta, porque a etiqueta da balança é só papel.") }, cmds: [[/esta aqui|fechar/, "Está aqui, pode fechar"], [/de novo/, "Conferir de novo"]] },
    "26": { exemplo: "Diga o ajuste, ou o número. Por exemplo, opção dois.", depois: function () { if (!E.convite) return; E.convite = false; if (!/marina/i.test(E.convidada)) return N.dizer(E.convidada + " aceitou o convite."); N.perguntar("A Marina aceitou o convite. Quer saber o que ela está vendo?", [["Mostrar a tela dela", vai("43")], ["Agora não", null]]); }, espera: 3000, botoes: { "Como eu falo": vai("27"), "Escolher a voz": vai("28"), "O que eu vigio": function () { N.perguntar("Hoje eu vigio glúten: trigo, centeio e cevada. Quer que eu vigie lactose também?", [["Só glúten", diz("Certo, continuo vigiando só glúten.")], ["Glúten e lactose", diz("Certo. Vou interromper a leitura também quando houver lactose.")]]); }, "Perfil e compras": vai("29"), "Rever os comandos": vai("5"), "Sair desta conta": function () { N.perguntar("Sair da conta da Ana Lúcia neste celular? A lista fica guardada.", [["Continuar na conta", null], ["Sair da conta", function () { N.recomecar(); }, "Perigo"]]); }, "Voltar tudo como vinha de fábrica": function () { N.perguntar("Voltar todos os ajustes ao padrão? Isso não tem como desfazer.", [["Deixar como está", null], ["Voltar ao padrão", function () { Voz.ritmo = 1; Voz.timbre = 0; E.chave = {}; E.escolha = {}; E.experiente = false; N.dizer("Pronto. Tudo voltou como vinha de fábrica."); }, "Perigo"]]); } }, cmds: [[/\bvoz(es)?\b/, vai("28")], [/velocidade|devagar|rapido|contraste/, vai("27")], [/convida|acompanha/, vai("42")], [/marina/, vai("43")], [/experiente/, vai("8b")]] },
    "27": { exemplo: "Diga devagar, normal ou rápido.", opcao: function (n) { Voz.ritmo = [0.8, 1, 2][n - 1]; Voz.falar(A.falaDaTela(), { pedido: true }); }, botoes: { "Ouvir como está agora": relê, "Salvar e ouvir o resultado": vai("26", "Ajustes salvos. É assim que eu falo a partir de agora.") } },
    "28": { exemplo: "Diga opção um, opção dois ou opção três.", opcao: function (n, nome) { Voz.timbre = n - 1; N.dizer("Esta é a voz " + nome + ". É assim que eu falo os corredores e os preços."); }, botoes: { "Ouvir a voz escolhida": relê, "Confirmar esta voz": vai("26", "Voz trocada. Vou falar assim daqui para a frente.") } },
    "29": { exemplo: "Diga sim, ler o resumo, para ouvir a última compra.", botoes: { "Sim, ler o resumo": function () { N.dizer("Hoje, 16h48. Quatro itens na Loja 12, quarenta reais e dez centavos, por aproximação."); }, "Agora não": function () { var f = peca(/^Card · o que eu vigio/); if (f) { f.tabIndex = -1; f.focus(); f.scrollIntoView({ block: "center" }); } }, "Ouvir a nota de hoje": function () { N.dizer("A nota de hoje. " + lerFicha()); }, "Exportar os recibos em áudio": diz("Os três recibos em áudio estão prontos, com um minuto e meio ao todo."), "Mudar os seus dados": function () { N.perguntar("O que você quer mudar?", [["A loja preferida", vai("4")], ["Quem acompanha você", vai("42"), "Secundário"], ["Nada agora", null]]); } }, cmds: [[/^sim|resumo/, "Sim, ler o resumo"], [/nota/, "Ouvir a nota de hoje"], [/^nao/, "Agora não"]] },
    "42": { exemplo: "Diga o nome de quem você quer convidar.", botoes: { "Enviar o convite": function () { var n = A.viewport.querySelector("input").value.trim() || "Marina Ferreira"; E.convidada = n; E.convite = true; N.ir("26", "Convite enviado para " + n + ". Eu aviso quando ela aceitar."); }, "Cancelar": vai("26", "Nada foi enviado.") }, cmds: [[/enviar|manda/, "Enviar o convite"], [/^cancel/, "Cancelar"], [/./, null]] },
    "43": { exemplo: "Diga pão na lista, responder ou parar de compartilhar.", botoes: { "Pôr o pão na lista": function () { E.lista.push({ nome: L.produtos.padaria[1].n, sec: "padaria" }); N.ir("33", "O pão sem glúten entrou na lista. Avisei a Marina."); }, "Responder por voz": function () { N.ouvir(function (t) { N.dizer("Mandei para a Marina: " + t + "."); }); }, "Parar de compartilhar agora": vai("26", "Parei de compartilhar. A Marina já foi avisada.") }, cmds: [[/pao/, "Pôr o pão na lista"], [/respond/, "Responder por voz"], [/parar/, "Parar de compartilhar agora"]] },
    "30": { exemplo: "Diga continuar, ou reconectar.", entrar: function () { E.offline = true; }, botoes: { "Continuar sem internet": vai("6", "Seguimos com o mapa salvo. Os preços são de 16h40."), "Tentar reconectar agora": function () { if (navigator.onLine === false) return N.dizer("Ainda sem internet. Tento de novo sozinho a cada minuto."); E.offline = false; N.ir("6", "A internet voltou, e os preços estão atualizados."); }, "Chamar alguém da loja": vai("17") }, cmds: [[/reconect|tentar/, "Tentar reconectar agora"], [/continu|segui/, "Continuar sem internet"]] },
    "31": { exemplo: "Diga entendi, ou código.", botoes: { "Entendi, vou aproximar": vai("12"), "Ler o código de barras": ditar, "Chamar alguém para ler": vai("17") }, cmds: [[/codigo/, "Ler o código de barras"], [/entendi/, "Entendi, vou aproximar"]] },
    "32": { exemplo: "Diga modo simples, ou me leve.", entrar: function () { E.loja = "Supermercado Alvorada"; }, botoes: { "Usar o modo simples aqui": vai("6", "Modo simples. Aqui eu leio a sua lista e o código de barras, sem guiar pelos corredores."), "Me leve ao Mercado Vitória": function () { E.loja = "Mercado Vitória, Loja 12"; N.perguntar("São 450 metros, uns seis minutos a pé. Aviso quando você chegar à porta.", [["Cheguei", vai("6", "Você chegou ao Mercado Vitória. O que você quer comprar?")], ["Cancelar", null]]); }, "Sugerir o Norte para esta loja": diz("Sugestão registrada. Eu aviso se esta loja começar a usar o Norte.") } },
    "45": { exemplo: "Diga me leve, quero este ou devolver.", botoes: { "Me leve até o certo": vai("38"), "Quero este mesmo assim": naCesta(DESN), "Devolver para a prateleira": vai("12", "Devolvido. Quer ouvir outro produto?") }, cmds: [[/leve|certo/, "Me leve até o certo"], [/quero este|mesmo assim|levar este/, "Quero este mesmo assim"]] },
    "46": { exemplo: "Diga um item, ou repetir a compra.", botoes: { "Dizer um item": vai("34"), "Repetir minha última compra": vai("33", "Trouxe os quatro itens da sua última compra. Esta loja tem três.") } },
    "47": { exemplo: "Diga começar uma compra.", botoes: { "Começar uma compra": vai("33") } },
    "48": { exemplo: "Diga o nome da loja.", depois: vai("4"), espera: 3500, botoes: { "Cancelar a busca": vai("4", "Parei a busca. Diga ou digite o bairro.") }, cmds: [[/vitoria|loja|mercado/, vai("4")]] },
    "49": { exemplo: "Diga começar.", depois: vai("36"), espera: 3500, botoes: { "Começar sem esperar": function () { E.primeira = "horti"; N.ir("9", "Vamos começar pela mais perto: hortifruti."); } } },
    "50": { exemplo: "Use os botões da tela.", botoes: { "Abrir os ajustes do telefone": function () { navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); E.microfone = true; if (E.tela === "50") N.voltar("Microfone liberado. Pode falar."); }, function () { if (E.tela === "50") N.dizer("O microfone continua bloqueado. Libere no cadeado, ao lado do endereço da página."); }) : N.dizer("Este navegador não oferece o microfone."); }, "Continuar sem o microfone": function () { E.microfone = false; N.ir("6", "Seguimos pelo toque. O que você quer comprar?"); } } },
    "51": { exemplo: "Diga o corredor em que você está.", botoes: { "Abrir os ajustes do telefone": function () { N.perguntar("Nos ajustes do telefone, procure Norte e ligue a localização.", [["Já liguei", vai("9", "Achei você, no corredor principal. Para onde vamos?")], ["Agora não", null]]); }, "Escolher o corredor na mão": vai("9", "Diga ou toque na seção para onde você quer ir.") }, cmds: [[/corredor/, vai("9")]] },
    "52": { exemplo: "Diga tentar de novo, ou usar a cópia.", botoes: { "Tentar de novo": vai("33", "Consegui. Sua lista está aqui, com quatro itens."), "Usar a cópia salva no celular": vai("33", "Esta é a cópia de ontem, com quatro itens.") }, cmds: [[/copia/, "Usar a cópia salva no celular"]] },
    "53": { exemplo: "Esta é uma prancha de referência.", qualquer: function (nome) { N.dizer(nome + "."); } }
  };
  /* o App Equipe deixa a hora gravada enquanto está aberto em outra aba */
  function equipeAberta() { if (window.Nav.ensaio) return false; try { return Date.now() - (+localStorage.getItem("norte-equipe-viva") || 0) < 70000; } catch (e) { return false; } }
  N.equipeAberta = equipeAberta;
  /* dizer a forma de pagar só escolhe: quem confirma é a pessoa, numa segunda fala */
  function forma(n) { return function () { A.escolher(A.opcoes()[n - 1]); N.dizer(A.nomeDe(A.opcoes()[n - 1]._no) + ", escolhido. Diga pagar para confirmar.", { semTexto: true, semFolha: true }); }; }
  function ordem(k) { return function () { E.ordemPar = k; N.dizer("Certo, começamos por " + L.secoes[k].nome + "."); }; }
  function nota(n) { return function () { N.dizer(n === 1 ? "Sinto muito. Vou passar para a gerência da loja." : "Obrigado. A nota " + n + " foi para o Carlos."); }; }
  function normal() { E.experiente = false; Voz.ritmo = 1; N.dizer("Modo normal. Volto a explicar tudo."); }
  function tirarUltimo() { var x = E.lista.pop(); if (E.tela === "33") N.ir("33", x ? "Apaguei " + x.nome + "." : "Não há item novo para apagar."); else N.dizer(x ? "Apaguei " + x.nome + "." : "Não há item novo para apagar."); }
  function ditar() { N.ouvir(function (t) { depoisDe("Li o código. Um instante.", function () { abrirProduto(LEITE); }); }); }
  function calibrou(ok) { esconder(peca(/^Card · microfone pronto/), !ok); esconder(peca(/^Card · não ouvi/), ok); var c = peca(ok ? /^Card · microfone pronto/ : /^Card · não ouvi/); c.scrollIntoView({ block: "center", behavior: "smooth" }); N.dizer(ok ? "Microfone pronto. Ouvi você bem." : "Não ouvi. Fale mais perto do aparelho.", { semTexto: true, semFolha: true }); }
  function testar() { E.microfone = true; N.ouvir(function (t) { calibrou(/norte|ei|oi/.test(A.norm(t)) || t.length > 1); }); }
  function escutar7() {
    N.ouvir(function (t) {
      R.escrever(A.todos(A.viewport, function (n) { return n.n === "Text · fala transcrita"; })[0], t.charAt(0).toUpperCase() + t.slice(1));
      var k = secaoDe(t); if (!k || !L.produtos[k]) return N.entender(t);
      E.pedido = k; var s = L.secoes[k], o = A.opcoes()[0], alvo = (s.onde || "Corredor " + s.corredor) + ", " + s.nome;
      txt("título", alvo, o); o._no = Object.assign({}, o._no, { p: Object.assign({}, o._no.p, { "Título": alvo }) }); o.setAttribute("aria-label", "Opção " + o._no.p["Número"] + ", " + alvo);
      A.escolher(o); E.escolha["7"] = 1; N.dizer("Entendi " + s.nome + ". Diga confirmar para ir.", { semTexto: true, semFolha: true });
    });
  }
  /* ---------- o que antes só acontecia pelo menu de simulação ----------
     Os sensores são da loja. Aqui a própria pessoa conta o que aconteceu, e o
     que é do aparelho (localização, lista, primeira compra) é conferido de fato. */
  function tambem(tela, lista) { T[tela].cmds = lista.concat(T[tela].cmds || []); }
  var MUDA = [/etiqueta.*(nao|quebr|muda)|nao (leu|le|le a|esta lendo)( a)?( etiqueta)?$/, function () { N.ir("16"); }];
  function peguei(t) {
    if (/errad/.test(t) || (E.secao === "laticinios" && /desnatado/.test(t))) return N.ir("45");
    var p = (L.produtos[E.secao] || []).filter(function (x) { return A.norm(x.n).split(" ").some(function (w) { return w.length > 4 && t.indexOf(w) >= 0; }); })[0];
    if (p) abrirProduto(p); else N.dizer("Encoste o celular na etiqueta dele e eu confiro.");
  }
  var PEGUEI = [/^(eu )?(peguei|estou com|to com) /, peguei];
  tambem("12", [MUDA, [/baliza.*(fraca|nao|parou|bateria)|sinal (fraco|sumiu)/, function () { N.ir("31"); }], PEGUEI]); tambem("38", [MUDA, PEGUEI]); tambem("13", [PEGUEI]);
  var SOAUTO = [/autoatendimento|(nao tem|nao ha|sem) (ninguem|atendente|gente)/, function () { N.ir("39"); }]; tambem("22", [SOAUTO]); tambem("23", [SOAUTO]);
  tambem("33", [[/(apaga|limpa|esvazia|tira)\w* .*(tud|toda|lista)|(apaga|limpa|esvazia)\w* tudo/, function () {
    N.perguntar("Apago a lista inteira? São " + (E.semBase ? E.lista.length : 4 + E.lista.length) + " itens.", [["Deixar como está", null], ["Apagar tudo", function () { E.lista = []; E.semBase = true; N.ir("46"); }, "Perigo"]]);
  }]]);
  T["46"].botoes["Repetir minha última compra"] = function () { E.semBase = false; N.ir("33", "Trouxe os quatro itens da sua última compra. Esta loja tem três."); };
  T["1"].botoes["Começar"] = (function (f) { return function () { E.novata = true; f(); }; })(T["1"].botoes["Começar"]);
  T["25"].entrar = (function (f) { return function () { E.novata = false; if (f) f(); }; })(T["25"].entrar);
  function depoisDaTela(c, fn) { setTimeout(function () { if (E.tela === c) fn(); }, 0); }
  /* A tela de onde se foi desviado sai do histórico, senão "voltar" cairia nela e desviaria de novo. */
  function desvia(c) { var de = E.tela, h = E.hist; N.ir(c); if (h[h.length - 1] === de) h.pop(); }
  function entrando(c, fn) { var f = T[c].entrar; T[c].entrar = function () { if (f) f(); fn(); }; }
  entrando("29", function () { if (E.novata) depoisDaTela("29", function () { desvia("47"); }); });
  /* Localização: o navegador pergunta de verdade. A posição não é guardada nem enviada. */
  function pedirLocal() { if (N.ensaio || !navigator.geolocation) return; navigator.geolocation.getCurrentPosition(function () { E.semLocal = false; }, function (e) { if (e.code === 1) E.semLocal = true; }, { maximumAge: 6e5, timeout: 8000 }); }
  T["2"].botoes["Conceder as três"] = (function (f) { return function () { pedirLocal(); f(); }; })(T["2"].botoes["Conceder as três"]);
  function negada() { return navigator.permissions && navigator.permissions.query ? navigator.permissions.query({ name: "geolocation" }).then(function (p) { return p.state === "denied"; }, function () { return !!E.semLocal; }) : Promise.resolve(!!E.semLocal); }
  entrando("9", function () { if (N.ensaio || E.naMao || !E.semLocal) return; negada().then(function (nao) { if (nao && E.tela === "9" && !E.naMao) { E.naMao = true; N.ir("51"); } }); });
  /* Lista: vem do servidor. Se não vier, a tela 52 oferece a cópia. */
  function buscarLista() { return fetch("lista.json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { if (!d.itens.length) throw 0; E.listaOk = true; }); }
  entrando("33", function () {
    if (E.semBase && !E.lista.length) return depoisDaTela("33", function () { desvia("46"); });
    if (N.ensaio || E.listaOk || E.copia) return; buscarLista().catch(function () { if (E.tela === "33") N.ir("52"); });
  });
  T["52"].botoes["Tentar de novo"] = (function (f) { return function () { if (N.ensaio) return f(); buscarLista().then(f, function () { N.dizer("Ainda não consegui. Você pode usar a cópia de ontem.", { semTexto: true, semFolha: true }); }); }; })(T["52"].botoes["Tentar de novo"]);
  T["52"].botoes["Usar a cópia salva no celular"] = (function (f) { return function () { E.copia = true; f(); }; })(T["52"].botoes["Usar a cópia salva no celular"]);

  /* cmds com null só existem para documentar que a tela aceita texto livre */
  Object.keys(T).forEach(function (k) { if (T[k].cmds) T[k].cmds = T[k].cmds.filter(function (c) { return c[1]; }); });

  N.procurar = function (t) {
    if (E.tela === "42") return;
    var k = secaoDe(t); if (E.tela === "4") return /paulista|cerqueira|vit[oó]ria|jardins/i.test(t) ? N.dizer("A mais perto é a Loja 12, já escolhida.") : N.ir("48");
    if (k) return depoisDe("Achei em " + L.secoes[k].nome + ".", function () { N.irPara(k); }); N.dizer("Não achei " + t + " nesta loja. Tente o nome da seção.");
  };

  function onde() {
    var s = L.secoes[E.secao], c = E.tela;
    if (/^(1|1b|1c|2|3|4|48)$/.test(c)) return "Você está na entrada do Mercado Vitória, Loja 12.";
    if (/^(12|12b|13|14|15|16|31|45)$/.test(c)) return "Você está em frente à " + s.gondola.toLowerCase() + (s.onde ? ", no fundo da loja." : ", no corredor " + s.corredor + ".");
    if (/^(17|18|19|20|21|44)$/.test(c)) return "Você está no corredor 3, em frente à gôndola 3B.";
    if (/^(23|24|25|39|40|41)$/.test(c)) return "Você está na frente de caixa, perto do caixa 4.";
    if (c === "10") return "Você está na entrada do corredor, no caminho para " + L.secoes[E.destino].nome + ".";
    return "Você está no corredor principal, a doze metros dos laticínios.";
  }

  window.Fluxo = {
    secaoDe: secaoDe, telas: T, abas: { Assistente: "6", Corredores: "9", Carrinho: "22", Ajuda: "17" },
    globais: [
      [/(loja|mercado).* (sem|nao tem|nao usa)( o)? norte/, vai("32")], [/(outra|trocar de|mudar de) loja/, vai("4")],
      [/onde (eu )?(estou|to)/, function () { N.dizer(onde()); }],
      [/^(repet|de novo|fala de novo|como\b)|ultima instrucao/, relê],
      [/video|voluntari/, vai("44")],
      [/ajuda|atendente|socorro|chamar alguem|funcionario/, vai("17")],
      [/^(voltar|volta|anterior)/, volta],
      [/comandos|o que (eu )?posso|o que da para/, vai("8")],
      [/modo experiente/, vai("8b")], [/modo normal/, normal],
      [/^(poe|coloca|adiciona|acrescenta|bota) .*(cesta|carrinho)/, function () { if (E.lido) naCesta(E.lido)(); else N.dizer("Aproxime o celular de um produto primeiro."); }],
      [/^(poe|coloca|adiciona|acrescenta|bota) /, function (t, d) { E.item = novoItem(d); N.ir("34"); }],
      [/sacola/, vai("41")], [/cesta|carrinho/, vai("22")], [/\blista\b/, vai("33")],
      [/ajustes|configurac/, vai("26")], [/convida|acompanha/, vai("42")], [/marina/, vai("43")], [/perfil|minhas compras/, vai("29")],
      [/mais devagar/, function () { Voz.ritmo = 0.8; relê(); }], [/mais rapido/, function () { Voz.ritmo = Math.min(2, Voz.ritmo + 0.4); relê(); }],
      [/caixa|pagar/, vai("23")], [/inicio|comeco/, vai("6")],
      [/compara/, vai("14")], [/gluten|lactose/, function () { if (E.lido) N.dizer(E.lido.gluten ? "Este tem glúten." : E.lido.curto + " não tem glúten."); else N.dizer("Aproxime o celular de um produto e eu leio os alérgenos."); }],
      [/olhar|em volta/, vai("37")],
      [/preco|validade|etiqueta|ler (o )?produto/, function () { abrirProduto(LEITE); }],
      [/silencio|calar|^para(r)?$/, function () { Voz.calar(); }],
      [/./, function (t, d) { var k = secaoDe(t); if (k) return depoisDe("Indo para " + L.secoes[k].nome + ".", function () { N.irPara(k); }); naoEntendi(d); }]
    ],
    preparar: function (c) {
      if (E.loja !== "Mercado Vitória, Loja 12" && c !== "32") { var h = A.topo.querySelector(".no"); if (h) R.escrever(h, E.loja); }
      if (c === "10" || c === "11") montarRota(c);
      if (c === "12") montarGondola(); if (c === "13") montarProduto(); if (c === "22") montarCesta(); if (c === "33") montarLista();
      if (c === "42" && E.convidada) A.viewport.querySelector("input").value = E.convidada;
      if (c === "24" && total().mudou) { txt("total a pagar", "Total de " + total().v + ", com " + total().q + " itens."); fala("O total é " + total().v + ". Diga opção um, dois ou três, ou toque na que você quiser."); }
      if (c === "25" && total().mudou) { fala("Seu pagamento de " + total().v + " foi aprovado. Os " + total().q + " itens estão ensacados. Quer que eu te leve até a porta?"); var v = A.todos(A.viewport, function (n) { return n.n === "Text · valor da linha"; }); if (v.length) v[v.length - 1].textContent = total().v; }
      var e = E.escolha[c]; if (e && c !== "26") { var o = A.opcoes().filter(function (x) { return +x.dataset.num === e; })[0]; if (o) A.escolher(o); }
      A.todos(A.viewport, function (n, el) { return el.dataset.papel === "chave"; }).forEach(function (el) { var k = E.chave[c + A.nomeDe(el._no)]; if (k !== undefined && k !== (el.getAttribute("aria-checked") === "true")) A.chave(el, k); });
      if (!Voz.ligada) pausar();
    },
    simular: [["30", "A internet caiu"], ["12b", "O produto mudou de lugar"], ["45", "Pegou o item errado"], ["15", "Produto com glúten"], ["16", "A etiqueta não responde"], ["31", "Baliza com pouca bateria"], ["37", "Olhar o corredor de longe"], ["20", "O chamado está demorando"], ["44", "Ajuda por vídeo"], ["39", "Só há autoatendimento"], ["41", "Conferir a sacola"], ["43", "A Marina aceitou o convite"], ["32", "Loja sem o Norte"], ["46", "Lista vazia"], ["47", "Perfil sem compras"], ["50", "Microfone bloqueado"], ["51", "Localização bloqueada"], ["52", "Falha ao carregar a lista"]]
  };
  function pausar() { var v = A.todos(A.viewport, function (n, e) { return e.dataset.papel === "voz"; })[0]; if (!v) return; var p = A.todos(v, function (n) { return n.n === "Pílula de estado"; })[0], m = A.variante("VoiceCaptionCard", /Pausado/); if (!p || !m) return; var np = m.c[0].c.filter(function (x) { return x.n === "Pílula de estado"; })[0]; R.trocar(p, Object.assign({}, np)); }
  window.Fluxo.pausar = pausar;
  function naoEntendi(d) { N.perguntar("Não entendi. Ouvi: \u201C" + d + "\u201D. Diga comandos para ouvir o que dá para falar.", [["Falar de novo", function () { N.ouvir(); }], ["Ver os comandos", vai("8")]]); }
})();
/* Com o App Equipe aberto em outra aba, o chamado é de verdade: o cliente pede
   aqui e a tela muda quando alguém aceita e encerra lá. */
(function () {
  function manda(q) { if (window.Nav.ensaio) return; try { localStorage.setItem("norte-cliente", q + "|" + Date.now()); } catch (e) {} }
  var T = window.Fluxo.telas; T["18"].entrar = function () { manda("chamou"); };
  ["18", "19", "20"].forEach(function (c) { var k = c === "20" ? "Cancelar e tentar depois" : "Cancelar o chamado", f = T[c].botoes[k]; T[c].botoes[k] = function () { manda("cancelou"); f(); }; });
  window.addEventListener("storage", function (e) {
    if (e.key !== "norte-equipe" || !e.newValue) return; var q = e.newValue.split("|")[0], c = window.Nav.E.tela;
    if (q === "aceito" && /^(18|20)$/.test(c)) window.Nav.ir("19"); if (q === "encerrado" && c === "19") window.Nav.ir("21"); if (q === "caminho" && c === "19") window.Nav.dizer("O Carlos avisou: está chegando.");
  });
})();

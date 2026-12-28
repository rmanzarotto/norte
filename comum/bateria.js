/* Norte · bateria ampliada. Só confere, não muda o app.
   NorteQA.wcag()      contraste, nome, ordem, foco, alvo coberto, largura
   NorteQA.caminhos()  o grafo da página 15 do Figma contra o que está ligado
   NorteQA.personas()  pessoas sintéticas percorrendo o app do começo ao fim */
(function () {
  "use strict";
  var cliente = !!window.Nav, N = window.Nav, A = window.App, Q = window.NorteQA;

  /* ---------- medidas de cor ---------- */
  function cor(s) { var m = (s || "").match(/[\d.]+/g); if (!m) return null; m = m.map(Number); return { r: m[0], g: m[1], b: m[2], a: m[3] === undefined ? 1 : m[3] }; }
  function lum(c) { return [c.r, c.g, c.b].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function razao(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  /* O fundo é o primeiro sólido debaixo do ponto, inclusive o de um irmão. */
  function fundo(el, x, y, pular) {
    var l = document.elementsFromPoint(x, y), i = l.indexOf(el);
    for (i = i < 0 ? 0 : i + (pular ? 1 : 0); i < l.length; i++) { var c = cor(getComputedStyle(l[i]).backgroundColor); if (c && c.a > 0.99) return c; }
    return { r: 255, g: 255, b: 255, a: 1 };
  }
  function visivel(e) { return !e.closest("[hidden]") && e.offsetParent && getComputedStyle(e).visibility !== "hidden"; }
  function nome(e) { return (e.getAttribute("aria-label") || e.textContent || "").trim(); }

  function telaWcag(zonas, alvo) {
    var a = [], nota = function () { a.push(Array.prototype.slice.call(arguments)); };
    var rolo = zonas[0];
    zonas.forEach(function (z) {
      z.querySelectorAll(".tx").forEach(function (t) {
        if (!visivel(t) || !t.textContent.trim() || t.closest(".fantasma")) return;
        t.scrollIntoView({ block: "center", behavior: "instant" });
        var r = document.createRange(); r.selectNodeContents(t); var b = r.getClientRects()[0]; if (!b) return;
        var dono = t.firstElementChild || t, s = getComputedStyle(dono), px = parseFloat(s.fontSize), grande = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
        var k = razao(cor(s.color), fundo(t, b.left + Math.min(4, b.width / 2), b.top + b.height / 2)), min = grande ? alvo.grande : alvo.texto;
        if (k < min - 0.005) nota("contraste", k.toFixed(2) + " de " + min, t.textContent.slice(0, 40));
      });
      var ids = {}, ultimo = -1e9;
      z.querySelectorAll("button,input,textarea,[tabindex='0']").forEach(function (b) {
        if (!visivel(b)) return;
        if (b.closest('[aria-hidden="true"]')) nota("foco escondido do leitor", nome(b));
        if (!nome(b) && b.tagName === "BUTTON") nota("sem nome", b.dataset.n);
        var vis = b.querySelector(".tx"); vis = vis && vis.textContent.trim();
        if (b.hasAttribute("aria-label") && vis && !/^[\dA-Z]{1,2}$/.test(vis) && b.dataset.papel !== "voz" && nome(b).toLowerCase().indexOf(vis.toLowerCase()) < 0) nota("rótulo diferente do nome", vis, nome(b));
        b.scrollIntoView({ block: "nearest", behavior: "instant" }); if (cliente) Nav.cabecalho();
        var q = b.getBoundingClientRect(), zr = z.getBoundingClientRect(); if (cliente && (q.right > zr.right + 1 || q.left < zr.left - 1)) nota("passa da largura", nome(b).slice(0, 40)); var cx = q.left + q.width / 2, cy = q.top + q.height / 2, topo = document.elementFromPoint(cx, cy);
        if (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight && topo && !b.contains(topo) && !topo.contains(b)) nota("alvo coberto", nome(b).slice(0, 40), topo.dataset.n || topo.className);
        /* limite de componente: 3 para 1, onde a borda é a única pista */
        var bd = b.querySelector(":scope > .borda"); if (bd && /opcao|chave|botao/.test(b.dataset.papel || "")) {
          var cb = cor(getComputedStyle(bd).borderTopColor), pf = b.parentNode, fo = null; while (pf && pf.nodeType === 1 && !fo) { var f = cor(getComputedStyle(pf).backgroundColor); if (f && f.a > 0.99) fo = f; pf = pf.parentNode; }
          var pr = cor(getComputedStyle(b).backgroundColor); if (cb && fo && razao(cb, fo) < 3 && (!pr || pr.a < 1 || razao(pr, fo) < 3)) nota("limite fraco", razao(cb, fo).toFixed(2), nome(b).slice(0, 40)); }
        b.querySelectorAll("svg path").forEach(function (p, i) { if (i || !cliente && !b.offsetWidth) return; var s = p.closest(".no"), w = p.getBoundingClientRect(), c = cor(p.getAttribute("fill").charAt(0) === "#" ? (function (h) { return "rgb(" + parseInt(h.slice(1, 3), 16) + "," + parseInt(h.slice(3, 5), 16) + "," + parseInt(h.slice(5, 7), 16) + ")"; })(p.getAttribute("fill")) : p.getAttribute("fill")); if (!c || !w.width) return;
          var g = null, pai = s; while (pai && pai.nodeType === 1 && !g) { var y = cor(getComputedStyle(pai).backgroundColor); if (y && y.a > 0.99) g = y; pai = pai.parentNode; } if (g && razao(c, g) < 3) nota("ícone fraco", razao(c, g).toFixed(2), nome(b).slice(0, 40)); });
      });
      z.querySelectorAll("[id]").forEach(function (e) { if (ids[e.id]) nota("id repetido", e.id); ids[e.id] = 1; });
      if (z === rolo) {
        var hs = Array.prototype.filter.call(z.querySelectorAll('[role="heading"]'), visivel), h1 = hs.filter(function (h) { return h.getAttribute("aria-level") === "1"; });
        if (h1.length !== 1) nota("título principal", h1.length);
        /* a ordem do Tab segue a ordem de leitura */
        var bs = Array.prototype.filter.call(z.querySelectorAll("button,input"), visivel).map(function (b) { var q = b.getBoundingClientRect(); return { t: q.top + z.scrollTop, l: q.left, b: b }; });
        if (cliente) for (var i = 1; i < bs.length; i++) if (bs[i].t < bs[i - 1].t - 4) nota("ordem do foco", nome(bs[i - 1].b).slice(0, 30), nome(bs[i].b).slice(0, 30));
        if (cliente && z.scrollWidth > z.clientWidth + 1) nota("passa da largura", z.scrollWidth + " em " + z.clientWidth);
        /* rolando até o fim, a última linha fica acima da barra de abas */
        z.scrollTop = z.scrollHeight; if (cliente && bs.length) { var u = bs[bs.length - 1].b.getBoundingClientRect(), lim = z.getBoundingClientRect().bottom; if (u.bottom > lim + 1) nota("fim da tela cortado", nome(bs[bs.length - 1].b)); }
      }
    });
    rolo.scrollTop = 0; return a;
  }
  function calmo(fn) { var st = document.createElement("style"); st.textContent = "*{animation:none!important;transition:none!important}"; document.head.appendChild(st); try { return fn(); } finally { st.remove(); } }

  Q.wcag = function () {
    var ach = [], n = 0;
    calmo(function () {
      if (cliente) { var falar = Voz.falar, ev = N.E.eventos; N.E.eventos = false; Voz.falar = function () { return new Promise(function () {}); };
        var z = [".viewport", ".fixo-topo", ".fixo-base"].map(function (s) { return document.querySelector(s); });
        Object.keys(N.porCod).forEach(function (c) { N.recomecar(); N.ir(c); n++; telaWcag(z, { texto: 7, grande: 4.5 }).forEach(function (x) { ach.push([c].concat(x)); }); });
        Voz.falar = falar; N.E.eventos = ev; N.recomecar();
      } else { A.lento = true; Object.keys(A.porCod).forEach(function (c) { A.recomecar(); if (c === "E4") A.E.varrido = true; A.montar(c); n++; telaWcag([A.palco], { texto: 4.5, grande: 3 }).forEach(function (x) { ach.push([c].concat(x)); }); }); A.lento = false; A.recomecar(); }
    });
    return { telas: n, achados: ach };
  };

  /* ---------- preparo comum às jornadas ---------- */
  function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms || 0); }); }
  var ditas = [], respostas = [];
  function palcoDeTeste() {
    var g = { f: Voz.falar, o: N.ouvir, e: N.E.eventos, v: N.equipeAberta }, md = navigator.mediaDevices, tinha = md && Object.prototype.hasOwnProperty.call(md, "getUserMedia");
    N.E.eventos = false; Voz.falar = function (t) { ditas.push(t || ""); return Promise.resolve(true); };
    N.ouvir = function (ao) { var t = respostas.shift(); if (t === undefined) { ditas.push("[ouvindo]"); return; } if (ao) ao(t); else N.entender(t); };
    if (md && !tinha) md.getUserMedia = function () { return Promise.resolve({ getTracks: function () { return []; } }); };
    return function () { Voz.falar = g.f; N.ouvir = g.o; N.E.eventos = g.e; if (md && !tinha) delete md.getUserMedia; N.recomecar(); };
  }

  /* ---------- grafo ---------- */
  if (cliente) {
    var GRAFO = "1>1b;1b>1c,2;1c>2;2>3;3>4;4>6;5>6;6>33,7,9,13,17,26;7>9,6;8>6;8b>6;9>10,6;10>11,9;11>12,17;12>13,17;12b>9,17;13>12,14;14>12;15>12;16>17;17>18;18>19,20;19>21;20>10,6;21>6,22;22>23,6;23>24,17;24>25,40;25>10,6;26>27,28,29,5,42;27>26;28>26;29>26;30>6,17;31>12,17;32>6;33>34,35,36;34>33;35>36;36>9;37>10;38>13,12;39>17,23;40>24,25;41>25,17;42>26;43>33,26;44>17;45>38,12;46>34,33;47>33;48>4;49>36,9;50>6;51>9;52>33;" +
      "7>8;8>8b;12>12b,16,31,45;12b>13;13>15;22>39;23>39;25>41;3>48;33>46,49;29>47;9>51;6>50,52,30,32;42>43;17>44;20>44;9>37;38>16,45;26>43;10>37";
    var POR_VOZ = { "7>8": "comandos", "8>8b": "modo experiente", "9>37": "olhar em volta", "10>37": "olhar em volta", "17>44": "ajuda por vídeo", "20>44": "voluntário", "25>41": "conferir a sacola", "26>42": "convidar quem me acompanha", "29>26": "ajustes", "39>23": "caixa", "8>6": "início", "8b>6": "início", "4>6": "",
      "12>16": "a etiqueta não responde", "38>16": "a etiqueta não responde", "12>31": "a baliza está fraca", "12>45": "peguei o desnatado", "38>45": "peguei o desnatado", "22>39": "só tem autoatendimento", "23>39": "só tem autoatendimento", "33>46": "apagar a lista toda;apagar tudo", "6>32": "esta loja não tem o Norte" };
    var EVENTO = { "18>19": 1, "18>20": 1, "19>21": 1, "12>12b": 1, "26>43": 1, "49>36": 1, "33>36": 1, "48>4": 1, "9>10": 1, "10>11": 1, "1b>1c": 1, "24>40": 1, "2>3": 1, "12b>13": 1, "13>15": 1, "42>43": 1, "29>47": 1, "9>51": 1, "6>50": 1, "6>52": 1, "6>30": 1 };
    Q.caminhos = async function () {
      var ach = [], conta = { toque: 0, voz: 0, evento: 0, simulado: 0 }, base = Q.rodar(), dest = base.destinos, fim = palcoDeTeste(), sim = {}, ida = {};
      window.Fluxo.simular.forEach(function (s) { sim[s[0]] = 1; });
      var arestas = []; GRAFO.split(";").forEach(function (l) { var p = l.split(">"); p[1].split(",").forEach(function (d) { if (arestas.indexOf(p[0] + ">" + d) < 0) arestas.push(p[0] + ">" + d); }); });
      for (var i = 0; i < arestas.length; i++) {
        var a = arestas[i], de = a.split(">")[0], pa = a.split(">")[1], como = null;
        if (dest[de] && dest[de][pa]) como = "toque";
        else {
          N.recomecar(); N.ir(de); if (POR_VOZ[a]) { for (var pv of POR_VOZ[a].split(";")) { N.entender(pv); await espera(); } if (N.E.tela === pa) como = "voz"; }
          if (!como) { N.recomecar(); N.ir(de); N.entender(N.porCod[pa] && ["6", "9", "17", "22"].indexOf(pa) >= 0 ? { 6: "início", 9: "corredores", 17: "ajuda", 22: "carrinho" }[pa] : "-"); await espera(); if (N.E.tela === pa) como = "voz"; }
          if (!como && EVENTO[a]) como = "evento"; if (!como && sim[pa]) como = "simulado";
        }
        if (como) { conta[como]++; (ida[de] = ida[de] || {})[pa] = como; } else ach.push(["aresta do Figma sem caminho", a]);
      }
      /* ida e volta: de cada tela para cada vizinha, e voltar */
      var passagem = /^(7|18|19|20|30|34|40|48|49|50|51|52)$/, voltas = 0;
      Object.keys(ida).forEach(function (de) { Object.keys(ida[de]).forEach(function (pa) {
        N.recomecar(); N.ir("6"); N.ir(de); N.ir(pa); N.voltar(); voltas++;
        var certo = passagem.test(de) || (de === "17" && pa === "18") || (pa === "25" && /^(22|23|24|39)$/.test(de)) ? "6" : de; if (pa === "6" && certo === "6") certo = "1";
        if (N.E.tela !== certo) ach.push(["volta errada", de + ">" + pa, "esperava " + certo, "caiu em " + N.E.tela]);
      }); });
      /* de toda tela se chega ao início, e do início se chega a toda tela */
      function alcance(s, g) { var v = {}, f = [s]; v[s] = 1; while (f.length) Object.keys(g[f.shift()] || {}).forEach(function (d) { if (!v[d]) { v[d] = 1; f.push(d); } }); return v; }
      var g = {}; Object.keys(N.porCod).forEach(function (c) { g[c] = Object.assign({}, dest[c], ida[c]); }); var tudo = alcance("1", g);
      Object.keys(N.porCod).forEach(function (c) { if (c !== "53" && !tudo[c]) ach.push(["sem entrada", c]); if (!alcance(c, g)["6"]) ach.push(["beco", c]); });
      /* pela voz, "voltar", "ajuda", "início" e "repetir" valem em toda tela */
      for (var k = 0, cs = Object.keys(N.porCod); k < cs.length; k++) { var c = cs[k];
        for (var j = 0, gl = [["voltar", "6"], ["quero ajuda", "17"], ["início", "6"]]; j < 3; j++) { N.recomecar(); N.ir("6"); N.ir(c); if (c === "6" && j !== 1) continue; if (c === "17" && j === 1) continue; N.entender(gl[j][0]); await espera(); if (N.E.tela !== gl[j][1]) ach.push(["comando global", c, gl[j][0], "caiu em " + N.E.tela]); }
        N.recomecar(); N.ir(c); ditas.length = 0; N.entender("repetir"); await espera(); if (N.E.tela !== c) ach.push(["repetir saiu da tela", c, N.E.tela]); else if (c !== "40" && !ditas.join("")) ach.push(["repetir mudo", c]); }
      fim(); return { arestas: arestas.length, como: conta, voltas: voltas, achados: base.achados.concat(ach) };
    };

    /* ---------- pessoas sintéticas ----------
       t: toque no rótulo   v: fala   e: o evento acontece   s: situação simulada
       r: o que a pessoa responde quando o microfone abre   <: voltar */
    var GENTE = {
      "Ana Lúcia, cega, leitor de tela, primeira vez, tudo por voz": { regra: "voz", passos: ["v começar>1b", "v um", "v continuar>2", "v conceder>3", "v ei norte", "v confirmar>48", "e>4", "v confirmar>6", "v minha lista>33", "v começar a compra>49", "e>36", "v começar por aqui>9", "e>10", "e>11", "v cheguei>12", "v voltar>11", "v voltar>10", "v parar>9", "v laticínios>10", "e>11", "v cheguei>12", "v leite integral>12b", "v procurar na loja toda>9", "e>10", "e>11", "v cheguei>38", "v cheguei>13", "v tem glúten", "v põe na cesta>12", "v quero ajuda>17", "v um", "v enviar>18", "e>19", "e>21", "v ir para o caixa>22", "v ouvir a lista inteira", "v caixa>23", "v cheguei>24", "v um", "v pagar>25", "v recibo", "v me leve até a porta>10", "e>11", "v cheguei>6"] },
      "Seu Osvaldo, 74, baixa visão, letra grande, só toque, sem microfone": { regra: "toque", passos: ["t Começar>1b", "t Por toque", "t Continuar>1c", "t Só o Norte", "t Continuar>2", "t Conceder as três>3", "t Seguir só pelo toque>4", "t Confirmar esta loja>6", "t Andar pela loja>9", "t Café e matinais>10", "e>11", "t Cheguei, ouvir os produtos>12", "t #0>13", "t Pôr na cesta>12", "t Carrinho>22", "t #0", "t Tirar da cesta>22", "t Ir ao caixa preferencial>23", "t Cheguei ao caixa>24", "t Pagar em dinheiro com o Marcos", "t Confirmar e pagar>25", "t Voltar ao início>6"] },
      "Dona Cida, 68, pouca leitura, erra e se arrepende": { regra: "toque", passos: ["t Já uso o Norte", "t Entrar>6", "t Falar agora>7", "t Parar de ouvir>6", "t Chamar ajuda>17", "<>6", "t Chamar ajuda>17", "t Dúvida sobre produto", "t Enviar o chamado>18", "t Cancelar o chamado>6", "t Lista de compras>33", "t Dizer um item>34", "r põe farinha na lista", "t Não, falei outra coisa", "t Sim, põe na lista>33", "v corrigir>33", "t Assistente>6", "t Ajustes do Norte>26", "t Sair desta conta", "t Continuar na conta", "t Voltar ao padrão", "t Deixar como está", "t Rever os comandos>5", "<>26", "<>6"] },
      "Davi, 29, cego, usuário antigo, com pressa": { regra: "voz", max: 14, passos: ["v já uso o norte", "v entrar>6", "v modo experiente>8b", "v ligar>6", "v ir para padaria>10", "v cheguei>11", "v cheguei>12", "v pão integral>15", "v sem glúten>12", "v caixa>23", "v cheguei>24", "v pagar>25", "v porta>10", "v início>6"] },
      "Renata, 41, celíaca, confere tudo antes de levar": { regra: "voz", passos: ["s 15>15", "v devolver>12", "s 13>13", "v comparar>14", "v de novo", "v desnatado>12", "s 45>45", "v quero este mesmo assim>12", "v carrinho>22", "v conferir um por um", "v caixa>23", "v cheguei>24", "v dois", "v pagar>40", "v cancelar>24", "v dois", "v pagar>40", "v confirmar>25", "v sacola>41", "v de novo", "v está aqui>25"] },
      "Paulo, 52, cego, tudo dá errado no mesmo dia": { regra: "voz", passos: ["s 52>52", "v tentar de novo>33", "s 30>30", "v continuar>6", "s 50>50", "t Continuar sem o microfone>6", "s 51>51", "v escolher o corredor>9", "s 31>31", "v entendi>12", "s 16>16", "r 7891000", "t Ditar o código de barras>13", "s 39>39", "v três", "t Escolher a opção 3>23", "s 20>20", "v balcão>10", "e>11", "v cheguei>6", "s 32>32", "t Me leve ao Mercado Vitória", "t Cheguei>6", "s 20>20", "v cancelar>6"] },
      "Marina, 33, acompanhante, monta a lista de longe": { regra: "toque", passos: ["s 26>26", "v convidar quem me acompanha>42", "t Enviar o convite>26", "e", "t Mostrar a tela dela>43", "t Pôr o pão na lista>33", "t #último-item", "t Tirar da lista>33", "s 43>43", "r obrigada, já peguei", "t Responder por voz", "t Parar de compartilhar agora>26", "t Perfil e compras>29", "t Ouvir a nota de hoje", "t Mudar os seus dados", "t Quem acompanha você>42", "t Cancelar>26"] },
      "Joana, 36, visão normal, braço engessado, fala do seu jeito": { regra: "voz", passos: ["s 6>6", "v ei norte, me leva pro café por favor>10", "v onde eu estou", "v para>9", "v quero comprar sabão em pó>10", "v pode parar a rota>9", "v onde fica o arroz>10", "v socorro>17", "v quero o três", "v manda o chamado>18", "v cancela>6", "v põe café na lista>34", "v sim>33", "v o que eu posso falar>8", "v volta>33", "v fala mais devagar", "v fala mais rápido", "v abacaxi azul", "v ver os comandos>8"] }
    };
    async function passo(p, reg) {
      var alvo = null, m = p.match(/^(.*?)>([0-9a-z]+)$/), corpo = m && p[0] !== "<" ? m[1] : p; if (m) alvo = m[2]; if (p[0] === "<") { corpo = "<"; alvo = p.slice(2); }
      var op = corpo[0], x = corpo.slice(2), f = window.Fluxo.telas[N.E.tela] || {}; ditas.length = 0; var antes = document.querySelector(".aparelho").innerHTML;
      if (op === "v") N.entender(x);
      if (op === "s") N.ir(x);
      if (op === "<") N.voltar();
      if (op === "r") { respostas.push(x); return null; }
      if (op === "e") { if (!f.depois) return "não há evento aqui"; N.E.eventos = true; f.depois(); N.E.eventos = false; }
      if (op === "t") {
        var pode = x.slice(-1) === "!"; if (pode) x = x.slice(0, -1);
        if (x === "#0" || x === "#último-item") { var l = N.acionaveis().filter(function (b) { return /^(Product|Cesta|Item) ·/.test(b._no.n) && (x === "#0" || b._item); }); var b = l[0]; if (!b) return "sem item para tocar"; b.click(); }
        else if (!N.acionar(x) && !pode) return "botão não está na tela";
      }
      await espera(5); await espera(5);
      if (alvo && N.E.tela !== alvo) return "esperava " + alvo + ", caiu em " + N.E.tela;
      if (op !== "r" && !ditas.join("") && N.E.tela !== "40" && corpo.slice(-1) !== "!") return "ficou mudo";
      if (/Não entendi/.test(ditas.join(" ")) && !/abacaxi/.test(corpo)) return "não entendeu";
      if (!alvo && op !== "s" && antes === document.querySelector(".aparelho").innerHTML && !ditas.length) return "nada mudou";
      if (alvo && document.querySelector(".folha").hidden) { var h = document.activeElement; if (!h || !h.dataset.titulo) return "o foco não foi para o título"; }
      return null;
    }
    Q.personas = async function () {
      var fim = palcoDeTeste(), out = { pessoas: 0, passos: 0, achados: [], falas: [] };
      for (var quem in GENTE) {
        var g = GENTE[quem]; N.recomecar(); respostas.length = 0; out.pessoas++; N.E.eventos = false;
        for (var i = 0; i < g.passos.length; i++) {
          var de = N.E.tela, ev = /leite integral>12b/.test(g.passos[i]); N.E.eventos = ev; var e = null; try { e = await passo(g.passos[i], g.regra); } catch (x) { e = "erro: " + x.message; } N.E.eventos = false; out.passos++;
          ditas.forEach(function (t) { var n = t.split(/\s+/).length, maior = Math.max.apply(null, t.split(/[.?!]/).map(function (s) { return s.trim().split(/\s+/).length; })); if (maior > 28) out.falas.push([quem.split(",")[0], maior, t.slice(0, 80)]); if (/undefined|NaN|\[object|null/.test(t)) out.achados.push([quem, "fala quebrada", t]); });
          if (e) { out.achados.push([quem.split(",")[0], "passo " + (i + 1), g.passos[i], "em " + de, e]); var m = g.passos[i].match(/>([0-9a-z]+)$/); if (m && N.E.tela !== m[1]) N.ir(m[1]); }
        }
        if (g.max && g.passos.length > g.max) out.achados.push([quem, "passos demais", g.passos.length]);
      }
      fim(); return out;
    };
  } else {
    /* ---------- equipe ---------- */
    var TURNO = {
      "Carlos, piso, atende a fila inteira": ["b Aceitar>E2", "b Avisar que estou chegando", "b Cheguei nela>E3", "b Encerrar o chamado>E1", "b Aceitar>E2", "b Cheguei nele>E3", "b Encerrar o chamado>E1", "b Aceitar>E2", "b Cheguei nela>E3", "b Encerrar o chamado>E1", "b Estou indo>E2", "b Cheguei nele>E3", "b Encerrar o chamado>E9", "novo lia>E1", "b Aceitar>E2"],
      "Bianca, novata, desiste, volta e troca": ["b Aceitar>E2", "b Não consigo chegar>E1", "b Aceitar>E2", "b Cheguei nela>E3", "b Salvar e terminar depois>E1", "b Estou indo>E2", "<>E1", "<>E3", "b Encerrar o chamado>E1", "b Aceitar>E2", "b Cheguei nele>E3", "b Passar para outra pessoa", "c Cancelar>E3", "b Passar para outra pessoa", "c Passar>E1", "a Encerrados", "b Ver", "c Fechar>E1"],
      "Rita, manutenção, abre, descarta e atualiza ordem": ["m BALIZAS>E10", "ok>E4", "b Abrir ordem>E5", "b Descartar", "c Continuar escrevendo>E5", "b Descartar", "c Descartar>E4", "b Abrir ordem>E5", "b Trocar", "c Confirmar", "b Abrir a ordem>E4", "b Ver ordem>E5", "b Atualizar a ordem>E4", "a Todas", "a Trocadas no mês", "a Pedindo atenção", "m MAPA>E6", "a Sensor", "a Pedido de ajuda", "a Tudo", "r 1>E5", "b Salvar sem abrir>E4", "m NORMA>E7", "b Abrir obra>E5", "b Abrir a ordem>E7", "a Em ordem", "b Ver medição", "c Fechar>E7", "a Todos"],
      "Marcos, caixa, não abre a vistoria": ["p E1", "caixa>E11", "b Pedir acesso ao gerente", "b Voltar para a fila>E1", "m NORMA>E11", "m FILA>E1", "m MAPA>E6", "<>E1"],
      "Tânia, ronda completa até o fim": ["m RONDA>E8", "b Ver nota", "c Fechar>E8", "b Pausar a ronda", "b Retomar a ronda", "b Passar este ponto", "b Começar a conferir", "c Cancelar", "b Começar a conferir", "c Registrar", "b Começar a conferir", "c Registrar", "b Começar a conferir", "c Registrar", "b Começar a conferir", "c Registrar", "b Encerrar mesmo assim", "c Encerrar a ronda>E1", "m RONDA>E8", "b Encerrar mesmo assim", "c Continuar a ronda>E8", "b Ver ordem>E5", "<>E8"]
    };
    Q.personas = async function () {
      var o = { pessoas: 0, passos: 0, achados: [] }; A.lento = true;
      function bot(r) { return Array.prototype.filter.call(A.palco.querySelectorAll("button"), function (b) { return visivel(b) && b._no && (A.rot(b._no) === r || (b.querySelector(".tx") || {}).textContent === r); })[0]; }
      for (var q in TURNO) { A.recomecar(); o.pessoas++; for (var i = 0; i < TURNO[q].length; i++) {
        var p = TURNO[q][i], m = p.match(/^(.*?)>(E\d+)$/), k = m ? m[1] : p, x = k.slice(2), e = null, d = A.ditos || 0, foto = A.palco.innerHTML, de = A.E.tela, b; o.passos++; if (p[0] === "<") { k = "<"; m = [0, 0, p.slice(2)]; }
        try {
          if (k === "ok") { A.E.varrido = true; A.montar("E4"); A.E.hist.pop(); } else if (k === "caixa") A.caixa(); else if (/^novo/.test(k)) A.entrar(k.slice(5)); else if (k === "<") A.voltar(); else if (k[0] === "p") A.ir(x);
          else if (k[0] === "c") { b = Array.prototype.filter.call(document.querySelectorAll("#caixa .pe button"), function (z) { return z.textContent === x; })[0]; if (!b) e = "botão fora da caixa"; else b.click(); }
          else if (k[0] === "r") A.todos(A.palco, function (n) { return n.n === "Reporte " + x; })[0].click();
          else { b = bot(x); if (!b) e = "botão não está na tela"; else b.click(); }
        } catch (z) { e = "erro: " + z.message; }
        await espera(5); if (!e && m && A.E.tela !== m[2]) e = "esperava " + m[2] + ", caiu em " + A.E.tela; if (!e && (A.ditos || 0) === d && A.palco.innerHTML === foto && k[0] !== "c" && k[0] !== "p") e = "nada mudou";
        if (/undefined|NaN/.test(A.palco.textContent + (A.ultimo || ""))) o.achados.push([q, k, "texto quebrado"]);
        if (e) { o.achados.push([q.split(",")[0], "passo " + (i + 1), p, "em " + de, e]); A.fechar(); if (m) { if (m[2] === "E4") A.E.varrido = true; A.montar(m[2]); } }
      } }
      A.lento = false; A.fechar(); A.recomecar(); return o;
    };
  }
  /* ---------- frases do dia a dia: o que se diz, onde, e aonde tem de chegar ---------- */
  if (cliente) {
    var FRASES = [["1", "vamos começar", "1b"], ["1b", "o segundo", "1b"], ["2", "pode conceder", "3"], ["4", "é essa mesma, confirmar", "48|6"], ["6", "quero ir pra padaria", "10"], ["6", "me leva até os laticínios por favor", "10"], ["6", "onde tem banana", "10"], ["6", "cadê o arroz", "10"], ["6", "abre a minha lista", "33"], ["6", "lista de compras", "33"], ["6", "quero pagar", "23"], ["6", "chama um atendente", "17"], ["6", "preciso de ajuda", "17"], ["6", "ajustes", "26"], ["6", "ler o produto", "13"], ["6", "o que tem no meu carrinho", "22"], ["6", "coloca feijão na lista", "34"], ["6", "ver meu perfil", "29"], ["7", "não foi isso", "7"], ["9", "hortifruti", "10"], ["9", "a três", "10"], ["9", "número cinco", "10"], ["9", "limpeza", "10"], ["9", "voltar", "6"], ["10", "de novo", "10"], ["10", "parar", "9"], ["10", "cheguei", "11"], ["10", "ajuda", "17"], ["11", "não achei", "17"], ["11", "cheguei", "12"], ["12", "manteiga", "13"], ["12", "iogurte natural", "13"], ["12", "quanto custa tudo, os preços", "12"], ["13", "pode pôr na cesta", "12"], ["13", "coloca na cesta", "12"], ["13", "compara com o outro", "14"], ["13", "tem lactose", "13"], ["14", "quero o integral", "12"], ["15", "sim", "12"], ["15", "não quero", "12"], ["16", "tentar de novo", "13"], ["17", "três", "17"], ["17", "enviar", "18"], ["17", "ajuda por vídeo", "44"], ["18", "cancelar", "6"], ["20", "me leva pro balcão", "10"], ["20", "vou esperar", "20|19"], ["21", "ir para o caixa", "22"], ["21", "continuar", "6"], ["22", "vamos pro caixa", "23"], ["22", "continuar comprando", "6"], ["23", "cheguei", "24"], ["24", "pagar", "25"], ["24", "quero pagar em dinheiro", "24"], ["25", "me leva pra saída", "10"], ["25", "conferir a sacola", "41"], ["26", "voltar", "6"], ["26", "dois", "28"], ["26", "trocar a voz", "28"], ["27", "rápido", "27"], ["28", "confirmar", "26"], ["30", "continuar", "6"], ["31", "código de barras", "31|13"], ["33", "começar a compra", "49"], ["33", "iogurte", "35"], ["34", "não", "34"], ["35", "continuar", "36"], ["36", "começar", "9"], ["38", "parar", "12"], ["39", "me leva pro caixa quatro", "23"], ["40", "confirmar", "25"], ["40", "cancelar", "24"], ["41", "está aqui", "25"], ["42", "cancelar", "26"], ["43", "parar de compartilhar", "26"], ["44", "prefiro alguém aqui", "17"], ["45", "me leva até o certo", "38"], ["45", "ajuda", "17"], ["46", "repetir a última compra", "33"], ["46", "repetir", "46"], ["47", "começar", "33"], ["52", "usar a cópia", "33"], ["8", "chamar um atendente", "17"], ["8", "qual o caminho do caixa", "23"], ["5", "ir para laticínios", "10"]];
    Q.frases = async function () {
      var fim = palcoDeTeste(), ach = [];
      for (var i = 0; i < FRASES.length; i++) { var f = FRASES[i]; N.recomecar(); N.ir("6"); N.ir(f[0]); ditas.length = 0; N.entender(f[1]); await espera(3); if (f[2].split("|").indexOf(N.E.tela) < 0 || /Não entendi/.test(ditas.join())) ach.push([f[0], f[1], "esperava " + f[2], "caiu em " + N.E.tela, (ditas[0] || "").slice(0, 60)]); }
      fim(); return { frases: FRASES.length, achados: ach };
    };
  }
  /* As conferências rodam com o App Cliente sozinho, mesmo com o App Equipe
     aberto em outra aba, e não mandam chamado de teste para a fila dele. */
  if (window.Nav) ["rodar", "wcag", "caminhos", "frases", "personas"].forEach(function (k) {
    var f = Q[k]; if (!f) return;
    Q[k] = function () { var antes = Nav.ensaio, solta = function () { Nav.ensaio = antes; }, r; Nav.ensaio = true; try { r = f.apply(Q, arguments); } catch (e) { solta(); throw e; } if (r && r.then) return r.finally(solta); solta(); return r; };
  });
  Q.tudo = async function () { var r = { controles: Q.rodar(), wcag: Q.wcag() }; if (Q.caminhos) { r.caminhos = await Q.caminhos(); r.frases = await Q.frases(); } r.personas = await Q.personas(); return r; };
})();

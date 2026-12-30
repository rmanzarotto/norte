/* Norte · voz.
   Fala: speechSynthesis em português do Brasil.
   Escuta: SpeechRecognition onde o navegador tem. Onde não tem, ou quando a
   pessoa nega o microfone, o app oferece o mesmo comando por texto e toque. */
(function () {
  "use strict";
  var sint = window.speechSynthesis, Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  var Voz = window.Voz = {
    ligada: true, ritmo: 1, timbre: 0, falando: false, ouvindo: false, bloqueada: false,
    temEscuta: !!Rec, temFala: !!sint, aoMudar: function () {}, historico: []
  };
  var vozes = [], vez = 0, relogio = null, rec = null;
  /* No celular a fala e a escuta têm regras próprias, tratadas uma a uma abaixo. */
  var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var cel = Voz.celular = ios || /Android/.test(ua), destravada = false; Voz.iphone = ios;
  /* No iPhone, o tipo da sessão diz se o som toca com a chave no silencioso.
     Em "playback" o microfone não abre, por isso a escuta volta para "auto". */
  function sessao(tipo) { try { if (ios && navigator.audioSession) navigator.audioSession.type = tipo; } catch (e) {} }
  /* A primeira fala precisa sair dentro de um toque. Se o toque não falou nada,
     uma fala vazia libera as próximas. */
  if (sint && cel) window.addEventListener("click", function () {
    if (destravada) return; destravada = true;
    if (!sint.speaking && !sint.pending) { var m = new SpeechSynthesisUtterance(" "); m.volume = 0; m.lang = "pt-BR"; Voz.guarda = m; sint.speak(m); }
  });

  function carregar() {
    if (!sint) return;
    var v = sint.getVoices().filter(function (x) { return /^pt/i.test(x.lang); });
    v.sort(function (a, b) { return (/BR/i.test(b.lang) ? 1 : 0) - (/BR/i.test(a.lang) ? 1 : 0); });
    vozes = v;
  }
  carregar();
  if (sint && sint.addEventListener) sint.addEventListener("voiceschanged", carregar);

  /* Três vozes do projeto. Se o aparelho só tem uma em português, a diferença
     vem do tom, que é o que o navegador deixa mudar. */
  var TIMBRE = [{ q: /maria|francisca|luciana|google|female/i, tom: 1 }, { q: /daniel|antonio|ant[oô]nio|felipe|male/i, tom: 0.75 }, { q: /./, tom: 1.35 }];

  function limpar(t) {
    return t.replace(/["“”«»]/g, "").replace(/(\d)([A-Z])\b/g, "$1 $2").replace(/NFC/g, "aproximação").replace(/\bnº/g, "número").trim();
  }

  Voz.calar = function () {
    if (Voz.solta) { Voz.solta = null; Voz.bloqueada = false; Voz.pendente = null; }
    vez++; clearTimeout(relogio);
    /* Só cancela se há o que cancelar: em vários celulares, a fala pedida logo
       depois de um cancelamento some sem aviso. */
    Voz.cancelou = !!(sint && (Voz.falando || sint.speaking || sint.pending)); if (Voz.cancelou) sint.cancel();
    if (Voz.falando) { Voz.falando = false; Voz.aoMudar(); }
  };

  /* Promessa que termina quando a fala termina. Se a voz está desligada ou o
     navegador não fala, termina no tempo que a frase levaria, para os eventos
     encadeados não dispararem todos de uma vez. */
  Voz.falar = function (texto, opc) {
    opc = opc || {};
    var t = limpar(texto || "");
    Voz.calar();
    var depressa = !Voz.cancelou, minha = vez, duracao = Math.max(1200, t.length * 62 / Voz.ritmo);
    if (!t) return Promise.resolve(true);
    Voz.historico.push(t);
    /* Navegador nenhum deixa a página falar antes do primeiro toque. A frase
       fica guardada e sai assim que a pessoa encosta na tela. */
    if (sint && Voz.ligada && navigator.userActivation && !navigator.userActivation.hasBeenActive) { Voz.bloqueada = true; Voz.pendente = texto; Voz.aoMudar(); return new Promise(function (ok) { Voz.solta = function () { Voz.solta = null; Voz.bloqueada = false; Voz.falar(texto, opc).then(ok); }; }); }
    return new Promise(function (ok) {
      function fim(inteira) {
        if (minha !== vez) return ok(false);
        clearTimeout(relogio); Voz.falando = false; Voz.aoMudar(); ok(inteira !== false);
      }
      if (!sint || (!Voz.ligada && !opc.pedido)) { relogio = setTimeout(fim, Math.min(duracao, 2500)); return; }
      if (!vozes.length) carregar();
      var pf = TIMBRE[Voz.timbre], v = vozes.filter(function (x) { return pf.q.test(x.name); })[0] || vozes[0], comecou = false;
      function solta(tentativa) {
        if (minha !== vez) return ok(false);
        var u = new SpeechSynthesisUtterance(t);
        Voz.guarda = u; /* sem esta referência, o navegador pode descartar a fala no meio */
        u.lang = "pt-BR"; u.rate = Voz.ritmo; u.pitch = pf.tom;
        if (v && tentativa === 1) u.voice = v;
        u.onstart = function () { comecou = true; destravada = true; Voz.bloqueada = false; };
        u.onend = function () { fim(); };
        u.onerror = function (e) {
          if (e.error === "not-allowed") { Voz.bloqueada = true; Voz.pendente = texto; }
          if (e.error !== "interrupted" && e.error !== "canceled") fim(false); else ok(false);
        };
        sessao("playback"); sint.speak(u);
        /* Não começou: tenta mais uma vez, com a voz padrão do aparelho. */
        if (cel && tentativa === 1) setTimeout(function () {
          if (minha !== vez || comecou || sint.speaking || Voz.bloqueada) return;
          u.onstart = u.onend = u.onerror = null; sint.cancel(); setTimeout(function () { solta(2); }, 250);
        }, 1500);
      }
      Voz.falando = true; Voz.aoMudar();
      if (cel && !depressa) setTimeout(function () { solta(1); }, 180); else solta(1);
      relogio = setTimeout(function () { if (minha === vez) { sint.cancel(); fim(); } }, duracao * 2.2 + 4000);
    });
  };

  /* Escuta uma frase. parcial recebe o texto enquanto a pessoa fala. */
  Voz.ouvir = function (parcial) {
    Voz.calar();
    if (!Rec) return Promise.reject(new Error("sem-escuta"));
    Voz.parar();
    return new Promise(function (ok, erro) {
      var dito = "", falhou = null, fechou = false, espera = null; rec = new Rec(); Voz.outras = [];
      var este = rec, gesto = !navigator.userActivation || navigator.userActivation.isActive;
      /* No celular o navegador nem sempre avisa que a escuta acabou. Um segundo e
         meio sem palavra nova encerra, e o silêncio tem prazo. */
      function prazo(ms, motivo) {
        if (!cel) return; clearTimeout(espera);
        espera = setTimeout(function () {
          if (fechou || rec !== este) return; if (motivo) falhou = motivo;
          try { este.stop(); } catch (e) {}
          espera = setTimeout(function () { if (!fechou && rec === este) { try { este.abort(); } catch (e) {} acabou(); } }, 500);
        }, ms);
      }
      function acabou() {
        if (fechou) return; fechou = true; clearTimeout(espera);
        /* Quando é o navegador que interrompe, e não o app, a pessoa precisa saber. */
        if (rec === este && falhou === "aborted") falhou = "interrompido";
        if (falhou === "not-allowed" && !gesto) falhou = "sem-toque";
        if (rec === este) { rec = null; Voz.ouvindo = false; Voz.aoMudar(); }
        if (dito) ok(dito.trim());
        else erro(new Error(falhou || "silencio"));
      }
      rec.onstart = function () { prazo(9000, "silencio"); };
      rec.lang = "pt-BR"; rec.interimResults = true; rec.maxAlternatives = 5;
      rec.onresult = function (e) {
        /* O Chrome do Android repete a frase a cada palavra nova. Fica a mais longa. */
        dito = Array.prototype.reduce.call(e.results, function (antes, r) {
          var t = r[0].transcript.trim(), a = antes.toLowerCase(), b = t.toLowerCase();
          if (!cel) return antes ? antes + " " + r[0].transcript : r[0].transcript;
          return !a || b.indexOf(a) === 0 ? t : a.indexOf(b) === 0 ? antes : antes + " " + t;
        }, "");
        prazo(1500);
        /* As outras hipóteses do reconhecedor: "atriz" pode ter sido "a três". */
        if (e.results.length === 1 || cel) Voz.outras = Array.prototype.slice.call(e.results[e.results.length - 1], 1).map(function (a) { return a.transcript.trim(); }).filter(Boolean);
        if (parcial) parcial(dito);
      };
      rec.onerror = function (e) { falhou = e.error; };
      rec.onend = acabou;
      /* No celular, som tocando e microfone disputam o mesmo canal: o áudio do app
         para antes, e quem avisa é a vibração e o som do próprio aparelho. */
      if (cel) { sessao("auto"); if (ctx && ctx.state === "running") ctx.suspend(); }
      try { rec.start(); Voz.ouvindo = true; Voz.aoMudar(); prazo(20000, "nao-abriu"); if (!cel) Voz.bipe(880, 0.09); }
      catch (e) { rec = null; erro(new Error("falhou")); }
    });
  };
  Voz.parar = function () { if (rec) { try { rec.abort(); } catch (e) {} rec = null; } if (Voz.ouvindo) { Voz.ouvindo = false; Voz.aoMudar(); } };

  /* Os outros dois canais do projeto: som curto e vibração. */
  var ctx = null, bipes = null;
  Voz.bipe = function (freq, dur, em) {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + (em || 0);
      o.frequency.value = freq || 660; g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.1));
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + (dur || 0.1) + 0.03);
    } catch (e) {}
  };
  /* Bipe de proximidade da tela 38: quanto mais perto, mais rápido. */
  Voz.proximidade = function (liga) {
    clearTimeout(bipes); if (!liga) return;
    var vao = 900;
    (function bate() { if (Voz.ligada && !Voz.falando) Voz.bipe(740, 0.07); vao = Math.max(170, vao * 0.9); bipes = setTimeout(bate, vao); })();
  };
  Voz.vibrar = function (padrao, porque) {
    try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(padrao); } catch (e) {}
    if (Voz.aoVibrar) Voz.aoVibrar(porque);
  };
})();

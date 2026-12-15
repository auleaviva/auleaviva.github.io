/* ================================================================
   AULEA VIVA · auleaviva.com
   Una marca de Grupo Empresarial Guerrero Herrera S.A.S.
   Diseño y desarrollo: Grupo Empresarial Guerrero Herrera (GEGH).

   Interfaz: entrada, capítulos según el scroll, sonido de mar, pausa del
   movimiento y formulario de la checklist. Todo el contenido es HTML real y
   funciona aunque la escena 3D no cargue. La escena (scene.js) lee este
   estado desde window.__av.
================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };

  var secs = $$('.ch');
  var huds = secs.map(function (s) { return $('.hud', s); });
  var idx = $$('.idx a');
  var tones = secs.map(function (s) {
    return s.classList.contains('t-foam') ? 'foam' : s.classList.contains('t-tide') ? 'tide' : 'abyss';
  });
  var mq = window.matchMedia('(max-width:899px)');
  var reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* estado compartido con la escena */
  var st = window.__av = {
    target: 0, n: secs.length, sticky: !mq.matches, reduce: reduce, paused: reduce,
    tones: tones, o: secs.map(function () { return 0; }), entered: false
  };
  if (window.matchMedia('(pointer:fine)').matches) root.classList.add('fine');

  function ss(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  /* ---------- scroll → capítulo ---------- */
  var tops = [], hs = [], vh = 1, lastK = -1;
  function measure() {
    vh = window.innerHeight || 1;
    var y = window.scrollY || window.pageYOffset || 0;
    st.sticky = !mq.matches;
    tops = secs.map(function (s) { return s.getBoundingClientRect().top + y; });
    hs = secs.map(function (s) { return s.offsetHeight; });
    update();
  }
  function update() {
    var y = window.scrollY || window.pageYOffset || 0, n = secs.length, s = n - 1;
    for (var i = 0; i < n - 1; i++) {
      var end = tops[i + 1], start = end - vh;
      if (y < start) { s = i; break; }
      if (y < end) { s = i + (y - start) / vh; break; }
    }
    st.target = s;
    var k = Math.round(s);
    if (k !== lastK) {
      lastK = k;
      root.setAttribute('data-tone', tones[k]);
      idx.forEach(function (a, j) {
        a.classList.toggle('on', j === k);
        if (j === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    for (var j = 0; j < n; j++) {
      var c = huds[j], o = 1;
      if (st.sticky) {
        var fin = (y - (tops[j] - vh)) / vh, fout = (y - (tops[j] + hs[j] - vh)) / vh;
        var oin = j === 0 ? 1 : ss(0.72, 1, fin), oout = j === n - 1 ? 1 : 1 - ss(0, 0.28, fout);
        o = Math.min(oin, oout);
      }
      st.o[j] = o;
      c.style.opacity = o.toFixed(3);
    }
  }
  /* teclado: al enfocar algo de un capítulo que aún no está en pantalla, se va a ese capítulo */
  document.addEventListener('focusin', function (e) {
    if (!st.sticky || !st.entered || !e.target.closest) return;
    var sec = e.target.closest('.ch'), j = secs.indexOf(sec);
    if (j >= 0 && st.o[j] < 0.95) window.scrollTo({ top: tops[j] + 1, behavior: 'instant' });
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();

  /* ---------- sonido ambiente: olas de mar generadas en el navegador, sin archivos ---------- */
  var ambient = {
    ctx: null, master: null, playing: false,
    start: function () {
      if (this.playing) return;
      if (!this.ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.build();
      }
      if (this.ctx.state === 'suspended') { this.ctx.resume(); }
      var t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(0.4, t + 2.2);
      this.playing = true;
    },
    stop: function () {
      if (!this.ctx || !this.playing) return;
      var t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(0, t + 1.4);
      this.playing = false;
    },
    build: function () {
      var ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);
      /* ruido en bucle de 4 s */
      var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) { d[i] = Math.random() * 2 - 1; }
      /* capa 1: mar de fondo, grave y envolvente */
      var deep = ctx.createBufferSource(); deep.buffer = buf; deep.loop = true;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.5;
      var dg = ctx.createGain(); dg.gain.value = 0.055;
      deep.connect(lp); lp.connect(dg); dg.connect(this.master);
      /* capa 2: espuma, más brillante, que sube con cada ola */
      var foam = ctx.createBufferSource(); foam.buffer = buf; foam.loop = true; foam.playbackRate.value = 0.9;
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = 0.7;
      var fg = ctx.createGain(); fg.gain.value = 0.009;
      foam.connect(bp); bp.connect(fg); fg.connect(this.master);
      /* vaivén: dos osciladores lentos y desiguales, para que ninguna ola suene igual */
      var lfo1 = ctx.createOscillator(); lfo1.frequency.value = 0.06;
      var l1g = ctx.createGain(); l1g.gain.value = 0.028; lfo1.connect(l1g); l1g.connect(dg.gain);
      var lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.091;
      var l2g = ctx.createGain(); l2g.gain.value = 0.018; lfo2.connect(l2g); l2g.connect(dg.gain);
      var l3g = ctx.createGain(); l3g.gain.value = 0.006; lfo1.connect(l3g); l3g.connect(fg.gain);
      var l4g = ctx.createGain(); l4g.gain.value = 140; lfo1.connect(l4g); l4g.connect(lp.frequency);
      deep.start(); foam.start(); lfo1.start(); lfo2.start();
    }
  };

  var sndB = $('#snd');
  function setSnd(on) {
    if (!sndB) return;
    sndB.setAttribute('aria-pressed', on ? 'true' : 'false');
    sndB.textContent = 'Sonido de mar: ' + (on ? 'sí' : 'no');
  }
  if (sndB) sndB.addEventListener('click', function () {
    if (ambient.playing) { ambient.stop(); setSnd(false); } else { ambient.start(); setSnd(ambient.playing); }
  });
  document.addEventListener('visibilitychange', function () {
    if (!ambient.ctx) return;
    if (document.hidden) ambient.ctx.suspend(); else if (ambient.playing) ambient.ctx.resume();
  });

  /* ---------- pausa del movimiento (lo que se mueve solo se puede detener) ---------- */
  var movB = $('#mov');
  function setMov() {
    if (!movB) return;
    movB.setAttribute('aria-pressed', st.paused ? 'true' : 'false');
    movB.textContent = st.paused ? 'Reanudar movimiento' : 'Pausar movimiento';
  }
  if (movB) movB.addEventListener('click', function () { st.paused = !st.paused; setMov(); });
  setMov();

  /* ---------- entrada: con sonido o en silencio ---------- */
  var gate = $('#gate');
  function enter(withSound) {
    if (st.entered) return;
    st.entered = true;
    if (withSound) { ambient.start(); }
    setSnd(ambient.playing);
    root.classList.remove('gated');
    if (gate) {
      gate.classList.add('hide');
      gate.setAttribute('aria-hidden', 'true');
      window.setTimeout(function () { if (gate.parentNode) gate.parentNode.removeChild(gate); }, 800);
    }
    measure();
  }
  if (gate) {
    root.classList.add('gated');
    var bS = $('#gate-audio'), bQ = $('#gate-quiet');
    bS.addEventListener('click', function () { enter(true); });
    bQ.addEventListener('click', function () { enter(false); });
    gate.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { enter(false); return; }
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === bS) { e.preventDefault(); bQ.focus(); }
      else if (!e.shiftKey && document.activeElement === bQ) { e.preventDefault(); bS.focus(); }
    });
    window.setTimeout(function () { bS.focus({ preventScroll: true }); }, 150);
  } else {
    st.entered = true;
  }

  /* ---------- checklist: abre WhatsApp con el correo escrito (el sitio no guarda nada) ---------- */
  var chk = $('#chk-form');
  if (chk) {
    chk.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = $('input[type=email]', chk);
      if (!em.checkValidity()) { em.reportValidity(); return; }
      var txt = 'Hola Aulea Viva, quiero recibir la checklist de calidad de aulas virtuales en mi correo: ' + em.value;
      window.open('https://wa.me/573025280632?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    });
  }

  /* año en el pie */
  var y = $('#y');
  if (y) { y.textContent = new Date().getFullYear(); }
})();

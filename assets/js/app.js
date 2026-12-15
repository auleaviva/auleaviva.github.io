/* ================================================================
   AULEA VIVA · auleaviva.com
   Una marca de Grupo Empresarial Guerrero Herrera S.A.S.
================================================================= */
(function(){
  'use strict';

  /* Checklist: abre WhatsApp con el correo escrito */
  var chk = document.getElementById('chk-form');
  if (chk) {
    chk.addEventListener('submit', function(e){
      e.preventDefault();
      var em = chk.querySelector('input[type=email]');
      if (!em.checkValidity()) { em.reportValidity(); return; }
      var txt = 'Hola Aulea Viva, quiero recibir la checklist de calidad de aulas virtuales en mi correo: ' + em.value;
      window.open('https://wa.me/573025280632?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    });
  }

  var motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* Sombra del header + parallax de orbes al hacer scroll */
  var hdr = document.querySelector('.hdr');
  var orbWs = document.querySelectorAll('.orb-w');
  var ticking = false;
  function onScroll(){
    var sy = window.scrollY;
    hdr.classList.toggle('scrolled', sy > 8);
    if (motionOk) {
      orbWs.forEach(function(w){
        var sp = parseFloat(w.getAttribute('data-speed')) || 0.05;
        w.style.transform = 'translate3d(0,' + (sy * sp).toFixed(1) + 'px,0)';
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, {passive:true});

  /* Menú móvil */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function(e){
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* Aparición al hacer scroll (se orquesta al entrar) */
  var revealStarted = false;
  function initReveal(){
    if (revealStarted) return;
    revealStarted = true;
    var revealed = document.querySelectorAll('.rv');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, {threshold:.12, rootMargin:'0px 0px -8% 0px'});
      revealed.forEach(function(el){ io.observe(el); });
    } else {
      revealed.forEach(function(el){ el.classList.add('in'); });
    }
  }

  /* Tilt 3D de la tarjeta de puntaje (solo puntero fino y sin movimiento reducido) */
  var wrapEl = document.querySelector('[data-tilt]');
  var cardEl = wrapEl && wrapEl.querySelector('.score');
  if (cardEl && fine && motionOk) {
    wrapEl.addEventListener('pointermove', function(e){
      var r = wrapEl.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      var rx = (0.5 - y) * 8;
      var ry = (x - 0.5) * 10;
      cardEl.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
      cardEl.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      cardEl.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    wrapEl.addEventListener('pointerleave', function(){
      cardEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  }

  /* Parallax 3D con el mouse: cada objeto flotante del hero tiene su profundidad */
  var heroEl = document.querySelector('.hero');
  var paras = heroEl ? heroEl.querySelectorAll('.para') : [];
  if (heroEl && paras.length && fine && motionOk) {
    heroEl.addEventListener('pointermove', function(e){
      var r = heroEl.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width - 0.5;
      var ny = (e.clientY - r.top) / r.height - 0.5;
      paras.forEach(function(p){
        var d = parseFloat(p.getAttribute('data-depth')) || 12;
        p.style.transform = 'translate3d(' + (nx * d).toFixed(1) + 'px,' + (ny * d).toFixed(1) + 'px,0)';
      });
    });
    heroEl.addEventListener('pointerleave', function(){
      paras.forEach(function(p){ p.style.transform = 'translate3d(0,0,0)'; });
    });
  }

  /* ===== Constelación interactiva + esfera 3D (canvas del hero) =====
     Partículas que se conectan entre sí y con el cursor al rozar la página,
     y una esfera de puntos girando detrás de la tarjeta de puntaje. ===== */
  var netC = document.getElementById('net');
  var netAnchor = document.querySelector('.score-wrap');
  if (netC && heroEl && netAnchor && netC.getContext) {
    var nctx = netC.getContext('2d');
    var NW = 0, NH = 0, npts = [], nsph = [], ncx = 0, ncy = 0, nrad = 0;
    var nrotY = 0, nmx = -9999, nmy = -9999, nvis = true, nrun = true;
    var C_TEAL = '155,220,226', C_WHITE = '236,248,249', C_EMBER = '234,110,52';

    var netInit = function(){
      var n = Math.round(NW * NH / 16000);
      if (n > 110) { n = 110; }
      if (n < 36) { n = 36; }
      npts = [];
      for (var i = 0; i < n; i++) {
        npts.push({
          x: Math.random() * NW, y: Math.random() * NH,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          s: Math.random() * 1.7 + 0.8,
          q: Math.random() < 0.3,
          c: Math.random() < 0.08 ? C_EMBER : (Math.random() < 0.5 ? C_TEAL : C_WHITE)
        });
      }
      var m = NW < 700 ? 90 : 130;
      nsph = [];
      for (var k = 0; k < m; k++) {
        var t = (k + 0.5) / m;
        var ph = Math.acos(1 - 2 * t);
        var th = Math.PI * (1 + Math.sqrt(5)) * k;
        nsph.push({ x: Math.sin(ph) * Math.cos(th), y: Math.cos(ph), z: Math.sin(ph) * Math.sin(th) });
      }
    };
    var netSize = function(){
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = heroEl.getBoundingClientRect();
      NW = r.width; NH = r.height;
      netC.width = NW * dpr; netC.height = NH * dpr;
      netC.style.width = NW + 'px'; netC.style.height = NH + 'px';
      nctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var a = netAnchor.getBoundingClientRect();
      ncx = a.left - r.left + a.width / 2;
      ncy = a.top - r.top + a.height / 2;
      nrad = Math.min(a.width * 0.62, 300);
      netInit();
    };
    var netDraw = function(){
      nctx.clearRect(0, 0, NW, NH);
      var i, j, p, q, dx, dy, d;
      for (i = 0; i < npts.length; i++) {
        p = npts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) { p.x = NW + 20; } else if (p.x > NW + 20) { p.x = -20; }
        if (p.y < -20) { p.y = NH + 20; } else if (p.y > NH + 20) { p.y = -20; }
      }
      nctx.lineWidth = 1;
      for (i = 0; i < npts.length; i++) {
        p = npts[i];
        for (j = i + 1; j < npts.length; j++) {
          q = npts[j];
          dx = p.x - q.x; dy = p.y - q.y; d = dx * dx + dy * dy;
          if (d < 12100) {
            nctx.strokeStyle = 'rgba(' + C_TEAL + ',' + (0.16 * (1 - d / 12100)).toFixed(3) + ')';
            nctx.beginPath(); nctx.moveTo(p.x, p.y); nctx.lineTo(q.x, q.y); nctx.stroke();
          }
        }
        /* conexión con el cursor + leve repulsión al rozar */
        dx = p.x - nmx; dy = p.y - nmy; d = dx * dx + dy * dy;
        if (d < 25600) {
          nctx.strokeStyle = 'rgba(' + C_WHITE + ',' + (0.4 * (1 - d / 25600)).toFixed(3) + ')';
          nctx.beginPath(); nctx.moveTo(p.x, p.y); nctx.lineTo(nmx, nmy); nctx.stroke();
          if (d < 3600) { p.x += dx * 0.02; p.y += dy * 0.02; }
        }
        nctx.fillStyle = 'rgba(' + p.c + ',0.85)';
        if (p.q) { nctx.fillRect(p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
        else { nctx.beginPath(); nctx.arc(p.x, p.y, p.s, 0, 6.2832); nctx.fill(); }
      }
      /* esfera de puntos girando lentamente */
      nrotY += 0.0035;
      var sy = Math.sin(nrotY), cy2 = Math.cos(nrotY);
      var sx = Math.sin(-0.35), cx2 = Math.cos(-0.35);
      var proj = [], f = 520, v, x1, z1, y1, z2, sc;
      for (i = 0; i < nsph.length; i++) {
        v = nsph[i];
        x1 = v.x * cy2 - v.z * sy;
        z1 = v.x * sy + v.z * cy2;
        y1 = v.y * cx2 - z1 * sx;
        z2 = v.y * sx + z1 * cx2;
        sc = f / (f + z2 * nrad);
        proj.push({ x: ncx + x1 * nrad * sc, y: ncy + y1 * nrad * sc, z: z2, sc: sc });
      }
      var lim = (nrad * 0.42) * (nrad * 0.42), a2, b2, w;
      for (i = 0; i < proj.length; i++) {
        for (j = i + 1; j < proj.length; j++) {
          a2 = proj[i]; b2 = proj[j];
          dx = a2.x - b2.x; dy = a2.y - b2.y; d = dx * dx + dy * dy;
          if (d < lim) {
            w = (2 - (a2.z + b2.z)) / 4;
            nctx.strokeStyle = 'rgba(' + C_TEAL + ',' + (0.16 * (1 - d / lim) * w).toFixed(3) + ')';
            nctx.beginPath(); nctx.moveTo(a2.x, a2.y); nctx.lineTo(b2.x, b2.y); nctx.stroke();
          }
        }
      }
      for (i = 0; i < proj.length; i++) {
        a2 = proj[i];
        w = (1 - a2.z) / 2;
        nctx.fillStyle = 'rgba(' + (i % 9 === 0 ? C_EMBER : C_TEAL) + ',' + (0.15 + 0.55 * w).toFixed(3) + ')';
        nctx.beginPath(); nctx.arc(a2.x, a2.y, 1.1 + 1.6 * w * a2.sc, 0, 6.2832); nctx.fill();
      }
    };
    heroEl.addEventListener('pointermove', function(e){
      var r = heroEl.getBoundingClientRect();
      nmx = e.clientX - r.left; nmy = e.clientY - r.top;
    });
    heroEl.addEventListener('pointerleave', function(){ nmx = -9999; nmy = -9999; });
    var rsT = null;
    window.addEventListener('resize', function(){
      if (rsT) { window.clearTimeout(rsT); }
      rsT = window.setTimeout(netSize, 150);
    });
    window.addEventListener('load', netSize);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(en){ nvis = en[0].isIntersecting; }).observe(heroEl);
    }
    document.addEventListener('visibilitychange', function(){ nrun = !document.hidden; });
    netSize();
    if (motionOk) {
      var netLoop = function(){
        if (nvis && nrun) { netDraw(); }
        window.requestAnimationFrame(netLoop);
      };
      netLoop();
    } else {
      netDraw();
    }
  }

  /* ===== Ambiente sonoro (generado en el navegador, sin archivos externos) =====
     Solo olas de mar: capa grave de fondo + espuma brillante,
     con un vaivén lento y desigual para que ninguna ola suene igual. ===== */
  var ambient = {
    ctx: null, master: null, playing: false,
    start: function(){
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
    stop: function(){
      if (!this.ctx || !this.playing) return;
      var t = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(t);
      this.master.gain.setValueAtTime(this.master.gain.value, t);
      this.master.gain.linearRampToValueAtTime(0, t + 1.4);
      this.playing = false;
    },
    build: function(){
      var ctx = this.ctx;
      this.master = ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(ctx.destination);
      /* fuente de ruido en bucle (4 s) */
      var len = ctx.sampleRate * 4;
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) { d[i] = Math.random() * 2 - 1; }
      /* capa 1: mar de fondo, grave y envolvente */
      var deep = ctx.createBufferSource();
      deep.buffer = buf; deep.loop = true;
      var lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.5;
      var dg = ctx.createGain(); dg.gain.value = 0.055;
      deep.connect(lp); lp.connect(dg); dg.connect(this.master);
      /* capa 2: espuma, más brillante, que sube con cada ola */
      var foam = ctx.createBufferSource();
      foam.buffer = buf; foam.loop = true;
      foam.playbackRate.value = 0.9; /* desincroniza el bucle de la capa 1 */
      var bp = ctx.createBiquadFilter();
      bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = 0.7;
      var fg = ctx.createGain(); fg.gain.value = 0.009;
      foam.connect(bp); bp.connect(fg); fg.connect(this.master);
      /* vaivén: dos LFOs lentos y desiguales = olas orgánicas, nunca idénticas */
      var lfo1 = ctx.createOscillator(); lfo1.frequency.value = 0.06;
      var l1g = ctx.createGain(); l1g.gain.value = 0.028;
      lfo1.connect(l1g); l1g.connect(dg.gain);
      var lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.091;
      var l2g = ctx.createGain(); l2g.gain.value = 0.018;
      lfo2.connect(l2g); l2g.connect(dg.gain);
      /* la espuma respira con la ola principal */
      var l3g = ctx.createGain(); l3g.gain.value = 0.006;
      lfo1.connect(l3g); l3g.connect(fg.gain);
      /* el filtro se abre un poco en la cresta: la ola suena más brillante al romper */
      var l4g = ctx.createGain(); l4g.gain.value = 140;
      lfo1.connect(l4g); l4g.connect(lp.frequency);
      deep.start(); foam.start(); lfo1.start(); lfo2.start();
    }
  };

  /* ===== Portada de entrada + botón de sonido ===== */
  var gate = document.getElementById('gate');
  var sndBtn = document.getElementById('snd');
  function setSnd(on){
    if (!sndBtn) return;
    sndBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    sndBtn.setAttribute('aria-label', on ? 'Silenciar ambiente sonoro' : 'Activar ambiente sonoro');
  }
  if (sndBtn) {
    sndBtn.addEventListener('click', function(){
      if (sndBtn.getAttribute('aria-pressed') === 'true') { ambient.stop(); setSnd(false); }
      else { ambient.start(); setSnd(true); }
    });
  }
  if (gate) {
    document.body.classList.add('gated');
    var enterBtn = document.getElementById('gate-audio');
    var quietBtn = document.getElementById('gate-quiet');
    var gateClosed = false;
    var closeGate = function(withAudio){
      if (gateClosed) return;
      gateClosed = true;
      if (withAudio) { ambient.start(); setSnd(true); } else { setSnd(false); }
      gate.classList.add('hide');
      gate.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('gated');
      initReveal();
      window.setTimeout(function(){
        if (gate.parentNode) { gate.parentNode.removeChild(gate); }
      }, 800);
    };
    enterBtn.addEventListener('click', function(){ closeGate(true); });
    quietBtn.addEventListener('click', function(){ closeGate(false); });
    gate.addEventListener('keydown', function(e){
      if (e.key === 'Escape') { closeGate(false); return; }
      if (e.key !== 'Tab') return;
      if (e.shiftKey && document.activeElement === enterBtn) { e.preventDefault(); quietBtn.focus(); }
      else if (!e.shiftKey && document.activeElement === quietBtn) { e.preventDefault(); enterBtn.focus(); }
    });
    window.setTimeout(function(){ enterBtn.focus(); }, 150);
  } else {
    initReveal();
  }

  /* Año en el pie */
  var y = document.getElementById('y');
  if (y) { y.textContent = new Date().getFullYear(); }
})();

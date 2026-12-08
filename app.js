/* ============================================================
   LIBRO DE JORDI — comportamiento
   ============================================================ */
(function () {
  'use strict';

  var L = window.LIBRO;
  if (!L) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function fmtDur(sec) {
    var m = Math.floor(sec / 60), s = Math.round(sec % 60);
    if (s === 60) { m += 1; s = 0; }
    return m + ':' + pad(s);
  }

  /* ---------- textos editables guardados en el navegador ---------- */
  var STORE = 'jordi_libro_textos_v1';
  var overrides = {};
  try { overrides = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { overrides = {}; }

  function setPath(obj, path, val) {
    var keys = path.split('.'), o = obj, i;
    for (i = 0; i < keys.length - 1; i++) {
      var k = keys[i];
      if (o[k] == null) o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
      o = o[k];
    }
    o[keys[keys.length - 1]] = val;
  }
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  Object.keys(overrides).forEach(function (p) { setPath(L, p, overrides[p]); });

  /* ---------- renders ---------- */
  function renderHero() {
    var h = L.hero;
    $('#heroCollage').innerHTML = h.collage.map(function (p, i) {
      return '<figure class="polaroid hc-' + (i + 1) + '" style="--r:' + esc(p.rot) + '">' +
        '<img src="' + esc(p.src) + '" alt="' + esc(p.alt) + '" loading="eager" decoding="async">' +
        '<figcaption>' + esc(p.caption) + '</figcaption></figure>';
    }).join('');
  }

  function renderMarquee() {
    var items = ['Te extrañamos', 'Feliz cumpleaños', 'Vuelve pronto', '08 · 12 · 2026', '1 / 1', 'Tu sitio sigue ahí'];
    var chunk = items.map(function (t) {
      return '<span class="mq-item">' + t + '</span><span class="mq-star">✦</span>';
    }).join('');
    $('#marqueeTrack').innerHTML = chunk + chunk;
  }

  function renderCarta() {
    var c = L.carta;
    $('#cartaBody').innerHTML =
      '<p class="saludo" data-path="carta.saludo">' + esc(c.saludo) + '</p>' +
      c.parrafos.map(function (p, i) {
        return '<p class="carta-p" data-path="carta.parrafos.' + i + '">' + esc(p) + '</p>';
      }).join('') +
      '<p class="firma"><span data-path="carta.despedida.0">' + esc(c.despedida[0]) + '</span>' +
      '<strong data-path="carta.despedida.1">' + esc(c.despedida[1]) + '</strong></p>' +
      '<p class="posdata" data-path="carta.posdata">' + esc(c.posdata) + '</p>';
  }

  function renderFotos() {
    var years = {};
    L.fotos.forEach(function (f, i) {
      if (!years[f.anio]) years[f.anio] = [];
      years[f.anio].push({ f: f, i: i });
    });
    var notes = {
      2024: 'Cuando todavía estabas para todas las tonterías.',
      2025: 'El año largo. El de las motos, los baños y las camas compartidas.',
      2026: 'El archivo se acaba aquí. No el resto.'
    };
    var rots = [-0.7, 0.45, -0.35, 0.75, -0.55, 0.3, 0.6, -0.8, 0.5, -0.4, 0.65, -0.6];

    var html = Object.keys(years).sort().map(function (y) {
      var list = years[y];
      var cards = list.map(function (item, k) {
        var f = item.f, i = item.i, n = pad(i + 1);
        var rot = rots[i % rots.length];
        return '<article class="foto' + (k % 3 === 0 ? ' taped' : '') + '" role="button" tabindex="0" ' +
          'data-id="' + esc(f.id) + '" style="--rot:' + rot + 'deg" ' +
          'aria-label="Abrir la pieza ' + n + ': ' + esc(f.titulo) + '">' +
          '<div class="foto-frame">' +
          '<img src="' + esc(f.src) + '" alt="' + esc(f.alt) + '" width="' + f.ancho + '" height="' + f.alto + '" loading="lazy" decoding="async">' +
          '<span class="foto-tag">Pieza ' + n + '</span>' +
          '</div>' +
          '<div class="foto-body">' +
          '<div class="foto-meta mono"><span>' + esc(f.fecha) + '</span><span class="ver">ver ↗</span></div>' +
          '<h3 data-path="fotos.' + i + '.titulo">' + esc(f.titulo) + '</h3>' +
          '<p data-path="fotos.' + i + '.texto">' + esc(f.texto) + '</p>' +
          '<p class="nota"><span aria-hidden="true">↳</span> <span data-path="fotos.' + i + '.nota">' + esc(f.nota) + '</span></p>' +
          '</div></article>';
      }).join('');

      return '<div class="year reveal' + (y === '2026' ? ' year-final' : '') + '">' +
        '<div class="year-rail">' +
        '<span class="year-num">' + y + '</span>' +
        '<span class="year-count">' + list.length + (list.length === 1 ? ' pieza' : ' piezas') + '</span>' +
        '<p class="year-note">' + esc(notes[y] || '') + '</p>' +
        '</div>' +
        '<div class="masonry">' + cards + '</div></div>';
    }).join('');

    $('#fotoYears').innerHTML = html;
  }

  function renderVideos() {
    var total = L.videos.reduce(function (a, v) { return a + v.duracion; }, 0);
    $('#videoMeta').textContent = L.videos.length + ' tomas · ' + fmtDur(total);

    $('#videoGrid').innerHTML = L.videos.map(function (v, i) {
      return '<article class="clip" data-id="' + esc(v.id) + '">' +
        '<button class="clip-poster" type="button" data-open-video="' + esc(v.id) + '" aria-label="Reproducir el video: ' + esc(v.titulo) + '">' +
        '<img src="' + esc(v.poster) + '" alt="" loading="lazy" decoding="async">' +
        '<span class="play" aria-hidden="true"></span>' +
        '<span class="dur mono">' + fmtDur(v.duracion) + '</span>' +
        '</button>' +
        '<div class="clip-body">' +
        '<div class="clip-meta mono"><span>Toma ' + pad(i + 1) + '</span><span>' + esc(v.fecha) + '</span></div>' +
        '<h3 data-path="videos.' + i + '.titulo">' + esc(v.titulo) + '</h3>' +
        '<p data-path="videos.' + i + '.texto">' + esc(v.texto) + '</p>' +
        '<p class="nota"><span aria-hidden="true">↳</span> <span data-path="videos.' + i + '.nota">' + esc(v.nota) + '</span></p>' +
        '</div></article>';
    }).join('');
  }

  function renderTimeline() {
    $('#timeline').innerHTML = L.cronologia.map(function (e) {
      var media = e.tipo === 'foto'
        ? L.fotos.filter(function (f) { return f.id === e.id; })[0]
        : L.videos.filter(function (v) { return v.id === e.id; })[0];
      if (!media) return '';
      var src = e.tipo === 'foto' ? media.src : media.poster;
      return '<article class="tl-item" role="button" tabindex="0" data-open-media="' + e.tipo + ':' + esc(e.id) + '" ' +
        'aria-label="Abrir ' + (e.tipo === 'foto' ? 'la foto' : 'el video') + ': ' + esc(media.titulo) + '">' +
        '<div class="tl-month"><b>' + esc(e.mes) + '</b><span>' + esc(e.anio) + '</span></div>' +
        '<h3 class="tl-title">' + esc(e.titulo) + '</h3>' +
        '<p class="tl-text">' + esc(e.texto) + '</p>' +
        '<div class="tl-thumb' + (e.tipo === 'video' ? ' is-video' : '') + '">' +
        '<img src="' + esc(src) + '" alt="' + esc(media.alt || '') + '" loading="lazy" decoding="async">' +
        '</div></article>';
    }).join('');
  }

  function renderCierre() {
    var c = L.cierre;
    var words = String(c.titulo).trim().split(/\s+/);
    $('#cierreTitle').innerHTML =
      '<span>' + esc(words[0] || 'Feliz') + '</span>' +
      '<span>' + esc(words.slice(1, -1).join(' ')) + '</span>' +
      '<em>' + esc(words[words.length - 1] || 'Jordi') + '</em>';

    $('#cierreText').innerHTML = c.texto.map(function (p, i) {
      return '<p data-path="cierre.texto.' + i + '">' + esc(p) + '</p>';
    }).join('');

    $('#cakeHint').textContent = c.velas;
    var parts = String(c.deseo).split('. ');
    var wish = $('#wishMsg');
    if (parts.length > 1) {
      wish.innerHTML = esc(parts[0]) + '.<br><span>' + esc(parts.slice(1).join('. ')) + '</span>';
    } else {
      wish.textContent = c.deseo;
    }
  }

  function hydrate() {
    $$('[data-path]').forEach(function (el) {
      var v = getPath(L, el.dataset.path);
      if (typeof v === 'string' && !el.isContentEditable) el.textContent = v;
    });
  }

  /* ---------- relojes ---------- */
  function initClocks() {
    var fSpain, fHere;
    try {
      fSpain = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hour12: false });
      fHere = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
    } catch (e) {
      fSpain = fHere = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });
    }
    function set(id, val) { var el = document.getElementById(id); if (el) el.textContent = val; }
    function tick() {
      var now = new Date();
      var es = fSpain.format(now), he = fHere.format(now);
      set('clockSpain', es); set('clockSpainBig', es); set('clockSpain2', es);
      set('clockHere', he); set('clockHere2', he);
    }
    tick();
    setInterval(tick, 15000);
  }

  /* ---------- sonido ---------- */
  var audioCtx = null;
  var soundOn = true;
  try { soundOn = localStorage.getItem('jordi_sonido') !== 'off'; } catch (e) {}
  function ac() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function paper() {
    if (!soundOn) return;
    var c = ac(); if (!c) return;
    var dur = 0.18, len = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      var t = i / len;
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 3) * 0.6;
    }
    var src = c.createBufferSource(); src.buffer = buf;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.7;
    var g = c.createGain(); g.gain.value = 0.22;
    src.connect(bp); bp.connect(g); g.connect(c.destination); src.start();
  }
  function pop() {
    if (!soundOn) return;
    var c = ac(); if (!c) return;
    var o = c.createOscillator(); o.type = 'sine';
    var g = c.createGain();
    o.frequency.setValueAtTime(420, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(160, c.currentTime + 0.16);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.08, c.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.2);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + 0.22);
  }
  function initSound() {
    var btn = $('#soundBtn');
    function paint() {
      btn.classList.toggle('off', !soundOn);
      btn.setAttribute('aria-pressed', String(soundOn));
      btn.textContent = soundOn ? '♪ sonido' : '♪ silencio';
    }
    paint();
    btn.addEventListener('click', function () {
      soundOn = !soundOn;
      try { localStorage.setItem('jordi_sonido', soundOn ? 'on' : 'off'); } catch (e) {}
      paint();
      if (soundOn) paper();
    });
  }

  /* ---------- toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 4200);
  }

  /* ---------- confeti ---------- */
  var canvas, ctx, parts = [], raf = 0, dpr = 1;
  var COLORS = ['#a8171a', '#cf3a2b', '#f4ecdc', '#c08a2e', '#e8ddc7', '#2f6b5f'];
  function sizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function confettiBurst(xr, yr, count) {
    if (reduced) return;
    xr = xr == null ? 0.5 : xr;
    yr = yr == null ? 0.55 : yr;
    count = count || 120;
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 2 + Math.random() * 9;
      parts.push({
        x: window.innerWidth * xr + (Math.random() - 0.5) * 60,
        y: window.innerHeight * yr + (Math.random() - 0.5) * 30,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 5,
        g: 0.14 + Math.random() * 0.1,
        w: 4 + Math.random() * 7,
        h: 6 + Math.random() * 10,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.28,
        life: 180 + Math.random() * 90,
        age: 0,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }
    if (!raf) raf = requestAnimationFrame(confettiLoop);
  }
  function confettiLoop() {
    if (!canvas) { raf = 0; return; }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.age++;
      p.vy += p.g;
      p.vx *= 0.995;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      var fade = p.age > p.life - 40 ? Math.max(0, (p.life - p.age) / 40) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      if (p.age >= p.life || p.y > window.innerHeight + 60) parts.splice(i, 1);
    }
    if (parts.length) {
      raf = requestAnimationFrame(confettiLoop);
    } else {
      raf = 0;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }
  function initConfetti() {
    canvas = $('#confetti');
    ctx = canvas.getContext('2d');
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);
  }

  /* ---------- modales ---------- */
  var lastFocus = null;
  var photoIndex = 0;
  var videoIndex = -1;

  function openModal(el) {
    lastFocus = document.activeElement;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('locked');
    paper();
    var x = el.querySelector('.modal-x');
    if (x) setTimeout(function () { x.focus(); }, 40);
  }
  function closeModals() {
    $$('.modal.open').forEach(function (m) {
      m.classList.remove('open');
      m.setAttribute('aria-hidden', 'true');
    });
    var v = $('#lbVideo');
    if (v) { try { v.pause(); } catch (e) {} v.removeAttribute('src'); v.removeAttribute('poster'); v.load(); }
    document.body.classList.remove('locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }
  function renderPhoto() {
    var f = L.fotos[photoIndex];
    if (!f) return;
    var img = $('#lbImg');
    img.src = f.src;
    img.alt = f.alt || '';
    $('#lbNum').textContent = 'Pieza ' + pad(photoIndex + 1);
    $('#lbDate').textContent = f.fecha;
    $('#lbTitle').textContent = f.titulo;
    $('#lbText').textContent = f.texto;
    $('#lbNote').textContent = f.nota;
    $('#lbCount').textContent = (photoIndex + 1) + ' / ' + L.fotos.length;
    [photoIndex - 1, photoIndex + 1].forEach(function (k) {
      var n = L.fotos[(k + L.fotos.length) % L.fotos.length];
      if (n) { var im = new Image(); im.src = n.src; }
    });
  }
  function openPhoto(id) {
    var i = L.fotos.findIndex(function (f) { return f.id === id; });
    if (i < 0) return;
    photoIndex = i;
    renderPhoto();
    openModal($('#lightbox'));
  }
  function stepPhoto(dir) {
    photoIndex = (photoIndex + dir + L.fotos.length) % L.fotos.length;
    renderPhoto();
  }
  function openVideo(id) {
    var i = L.videos.findIndex(function (v) { return v.id === id; });
    if (i < 0) return;
    videoIndex = i;
    var v = L.videos[i];
    var el = $('#lbVideo');
    el.poster = v.poster;
    el.src = v.src;
    el.load();
    $('#vbNum').textContent = 'Toma ' + pad(i + 1) + ' / ' + pad(L.videos.length);
    $('#vbDate').textContent = v.fecha;
    $('#vbTitle').textContent = v.titulo;
    $('#vbText').textContent = v.texto;
    $('#vbNote').textContent = v.nota;
    $('#vbDur').textContent = 'Duración ' + fmtDur(v.duracion);
    openModal($('#videobox'));
    setTimeout(function () { var pr = el.play(); if (pr && pr.catch) pr.catch(function () {}); }, 220);
  }

  function initModals() {
    $('#lbPrev').addEventListener('click', function () { stepPhoto(-1); });
    $('#lbNext').addEventListener('click', function () { stepPhoto(1); });

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { closeModals(); return; }

      var editing = document.body.classList.contains('edit');
      if (editing) {
        var link = e.target.closest('a');
        if (link) e.preventDefault();
        return;
      }
      var fb = e.target.closest('[data-open-video]');
      if (fb) { openVideo(fb.getAttribute('data-open-video')); return; }
      var foto = e.target.closest('.foto');
      if (foto) { openPhoto(foto.getAttribute('data-id')); return; }
      var tl = e.target.closest('.tl-item');
      if (tl) {
        var bits = (tl.getAttribute('data-open-media') || '').split(':');
        if (bits[0] === 'foto') openPhoto(bits[1]); else openVideo(bits[1]);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeModals(); return; }
      var open = $('.modal.open');
      if (!open) return;
      if (e.key === 'Tab') {
        var focusables = $$('button, [href], video, input, [tabindex]:not([tabindex="-1"])', open)
          .filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
        if (!focusables.length) return;
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      if (open.id === 'lightbox' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        stepPhoto(e.key === 'ArrowRight' ? 1 : -1);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var t = e.target;
      if (t.matches('.foto, .tl-item')) {
        e.preventDefault();
        t.click();
      }
    });
  }

  /* ---------- modo edición ---------- */
  var editing = false;
  var saveTimer = null;

  function saveOverrides() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try { localStorage.setItem(STORE, JSON.stringify(overrides)); } catch (e) {}
    }, 350);
  }

  function setEditing(on) {
    editing = on;
    document.body.classList.toggle('edit', on);
    $$('[data-path]').forEach(function (el) {
      if (on) { el.setAttribute('contenteditable', 'true'); el.setAttribute('spellcheck', 'false'); }
      else { el.removeAttribute('contenteditable'); el.removeAttribute('spellcheck'); }
    });
    $('#editBar').hidden = !on;
    $('#editBtn').textContent = on ? '✎ Editando' : '✎ Editar textos';
    if (on) toast('Modo edición: toca los textos. Se guardan solos en este navegador.');
    else toast('Cambios guardados en este navegador.');
  }

  function downloadData() {
    var txt = '/* ============================================================\n' +
      '   LIBRO DE JORDI — textos y datos (versión actualizada)\n' +
      '   Reemplaza recuerdos.js por este archivo.\n' +
      '   ============================================================ */\n\n' +
      'window.LIBRO = ' + JSON.stringify(L, null, 2) + ';\n';
    var blob = new Blob([txt], { type: 'text/javascript;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'recuerdos.js';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
    toast('Descargado. Sustituye recuerdos.js por este archivo para guardarlo para siempre.');
  }

  function initEdit() {
    $('#editBtn').addEventListener('click', function () { setEditing(!editing); });
    $('#exitEdit').addEventListener('click', function () { setEditing(false); });
    $('#downloadBtn').addEventListener('click', downloadData);

    document.addEventListener('input', function (e) {
      if (!editing) return;
      var el = e.target.closest('[data-path]');
      if (!el) return;
      var path = el.getAttribute('data-path');
      var val = (el.innerText || '').replace(/\s+$/, '');
      setPath(L, path, val);
      overrides[path] = val;
      saveOverrides();
    });
  }

  /* ---------- pastel ---------- */
  var celebrated = false;
  function initCake() {
    var candles = $$('.candle');
    var wish = $('#wishMsg');
    var hint = $('#cakeHint');
    var blowAll = $('#blowAll');

    function blow(c) {
      if (c.classList.contains('out')) return;
      c.classList.add('out');
      pop();
      var left = candles.filter(function (x) { return !x.classList.contains('out'); }).length;
      if (left === 0) celebrate();
    }
    function celebrate() {
      if (celebrated) return;
      celebrated = true;
      wish.hidden = false;
      hint.hidden = true;
      blowAll.classList.add('done');
      blowAll.textContent = 'Deseo pedido';
      confettiBurst(0.5, 0.62, 150);
      setTimeout(function () { confettiBurst(0.3, 0.55, 60); }, 220);
      setTimeout(function () { confettiBurst(0.72, 0.55, 70); }, 420);
      toast('Que se cumpla. Nosotros ya hicimos nuestra parte.');
    }

    candles.forEach(function (c) {
      c.addEventListener('click', function () { blow(c); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blow(c); }
      });
    });
    blowAll.addEventListener('click', function () {
      candles.forEach(function (c, i) {
        setTimeout(function () { blow(c); }, i * 170);
      });
    });
  }

  /* ---------- carruseles con pistas de desplazamiento ---------- */
  function initScrollers() {
    setupScroller($('#heroCollage'));
    setupScroller($('#timelineWrap'), {
      prev: $('#tlPrev'), next: $('#tlNext'), progress: $('#tlProgress')
    });

    function setupScroller(el, opts) {
      if (!el) return;
      opts = opts || {};

      function maxScroll() { return Math.max(0, el.scrollWidth - el.clientWidth); }
      function stepSize() {
        var item = el.querySelector('.tl-item, .polaroid');
        return item ? item.getBoundingClientRect().width : el.clientWidth * 0.8;
      }
      function update() {
        var max = maxScroll(), x = el.scrollLeft, eps = 3;
        var ox = window.getComputedStyle(el).overflowX;
        var scrollable = (ox === 'auto' || ox === 'scroll') && max > 8;
        el.classList.toggle('fade-right', scrollable && x < max - eps);
        el.classList.toggle('fade-left', scrollable && x > eps);
        if (opts.prev) opts.prev.disabled = !scrollable || x <= eps;
        if (opts.next) opts.next.disabled = !scrollable || x >= max - eps;
        if (opts.progress) {
          var items = el.querySelectorAll('.tl-item').length;
          var step = stepSize() || 1;
          var first = Math.floor((x + 8) / step) + 1;
          var last = Math.min(items, Math.floor((x + el.clientWidth - 72) / step) + 1);
          first = Math.max(1, Math.min(items, first));
          last = Math.max(first, last);
          opts.progress.textContent =
            (first === last ? pad(first) : pad(first) + '–' + pad(last)) + ' / ' + pad(items);
        }
      }
      function go(dir) {
        el.scrollBy({
          left: Math.max(stepSize(), el.clientWidth * 0.72) * dir,
          behavior: reduced ? 'auto' : 'smooth'
        });
      }

      if (opts.prev) opts.prev.addEventListener('click', function () { go(-1); });
      if (opts.next) opts.next.addEventListener('click', function () { go(1); });
      el.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
      update();
    }
  }

  /* ---------- revelado ---------- */
  function initReveal() {
    var els = $$('.sec-head, .letter-wrap, .year, .end-note, .timeline-wrap, .cierre-head, .cierre-grid, .firma-block');
    els.forEach(function (el) { el.classList.add('reveal'); });
    if (reduced || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -5% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- barra superior ---------- */
  function initTopbar() {
    var bar = $('#topbar');
    function onScroll() { bar.classList.toggle('scrolled', window.scrollY > 30); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- huevo de pascua ---------- */
  function initEgg() {
    var buf = '';
    document.addEventListener('keydown', function (e) {
      if (editing || e.target.isContentEditable) return;
      if (e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-12);
      if (buf.endsWith('jordi')) {
        confettiBurst(0.5, 0.35, 170);
        toast('Siempre serás nuestro, aunque estés en otra hora.');
        buf = '';
      }
    });
  }

  /* ---------- arranque ---------- */
  function init() {
    renderHero();
    renderMarquee();
    renderCarta();
    renderFotos();
    renderVideos();
    renderTimeline();
    renderCierre();
    hydrate();
    initClocks();
    initSound();
    initConfetti();
    initModals();
    initEdit();
    initCake();
    initTopbar();
    initEgg();
    initScrollers();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

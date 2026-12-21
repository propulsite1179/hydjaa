/* ============================================================
   HYDJAA — Orchestrateur
   préchargeur · musique · pétales · curseur · révélations ·
   compteurs · terminal · mots en orbite · enveloppe
   ============================================================ */
(function () {
  "use strict";

  var CFG = window.HYDJAA || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouch = window.matchMedia("(hover: none)").matches;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ============================================================
     PÉTALES — pluie permanente + gerbes
     ============================================================ */
  var Petals = (function () {
    var canvas = $("#petals");
    var ctx = canvas && canvas.getContext("2d");
    var W = 0, H = 0, dpr = 1;
    var list = [];
    var COLORS = ["#ff8fbf", "#ff5fa2", "#ffc2d9", "#ffd9a0", "#ff4d94"];

    function resize() {
      if (!canvas || !ctx) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function make(x, y, opts) {
      opts = opts || {};
      return {
        x: x, y: y,
        vx: opts.vx !== undefined ? opts.vx : (Math.random() - 0.5) * 8,
        vy: opts.vy !== undefined ? opts.vy : 14 + Math.random() * 22,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 2.4,
        size: 4 + Math.random() * 6,
        sway: 0.6 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        color: COLORS[(Math.random() * COLORS.length) | 0],
        alpha: 0.35 + Math.random() * 0.45,
        life: opts.life || 0,
        grav: opts.grav || 0
      };
    }

    function seed() {
      var n = reduceMotion ? 8 : (window.innerWidth < 768 ? 14 : 26);
      list = [];
      for (var i = 0; i < n; i++) {
        var p = make(Math.random() * W, Math.random() * H);
        p.vy = 9 + Math.random() * 15;
        list.push(p);
      }
    }

    function burst(x, y, n) {
      if (reduceMotion) return;
      n = n || 30;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var sp = 90 + Math.random() * 260;
        var p = make(x, y, {
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 60,
          grav: 420,
          life: 1.6 + Math.random() * 0.9
        });
        p.alpha = 0.75;
        list.push(p);
      }
    }

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      var s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.9, -s * 0.45, s * 0.75, s * 0.6, 0, s);
      ctx.bezierCurveTo(-s * 0.75, s * 0.6, -s * 0.9, -s * 0.45, 0, -s);
      ctx.fill();
      ctx.restore();
    }

    var last = 0;
    function loop(now) {
      if (!ctx) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      var t = now * 0.001;
      ctx.clearRect(0, 0, W, H);

      for (var i = list.length - 1; i >= 0; i--) {
        var p = list[i];
        p.phase += dt * p.sway;
        p.x += p.vx * dt + Math.sin(p.phase) * 14 * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.grav) p.vy += p.grav * dt;
        if (p.life) {
          p.life -= dt;
          if (p.life <= 0) { list.splice(i, 1); continue; }
          p.alpha = Math.min(0.85, p.life * 0.6);
        }
        if (p.y > H + 30) {
          if (p.life) { list.splice(i, 1); continue; }
          p.y = -20; p.x = Math.random() * W;
        }
        if (p.x < -30) p.x = W + 20;
        if (p.x > W + 30) p.x = -20;
        drawPetal(p);
      }
      requestAnimationFrame(loop);
    }

    resize();
    seed();
    window.addEventListener("resize", function () { resize(); });
    return { burst: burst, reseed: seed };
  })();

  /* ============================================================
     CURSEUR
     ============================================================ */
  (function () {
    if (isTouch) return;
    var dot = $("#cursor"), glow = $("#cursorGlow");
    if (!dot || !glow) return;
    var tx = -100, ty = -100, gx = -100, gy = -100;
    document.addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.opacity = "1"; glow.style.opacity = "1";
    });
    document.addEventListener("pointerleave", function () {
      dot.style.opacity = "0"; glow.style.opacity = "0";
    });
    var hot = "a, button, .card, .seal-wrap, .envelope";
    document.addEventListener("pointerover", function (e) {
      if (e.target.closest && e.target.closest(hot)) dot.classList.add("big");
    });
    document.addEventListener("pointerout", function (e) {
      if (e.target.closest && e.target.closest(hot)) dot.classList.remove("big");
    });
    (function loop() {
      gx += (tx - gx) * 0.14; gy += (ty - gy) * 0.14;
      dot.style.transform = "translate(" + tx + "px," + ty + "px)";
      glow.style.transform = "translate(" + gx + "px," + gy + "px)";
      requestAnimationFrame(loop);
    })();
  })();

  /* ============================================================
     BARRE DE PROGRESSION
     ============================================================ */
  (function () {
    var bar = $("#progress");
    if (!bar) return;
    function upd() {
      var d = document.documentElement;
      var max = d.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = "scaleX(" + p + ")";
    }
    window.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  })();

  /* ============================================================
     CONTENU INJECTÉ (textes de config)
     ============================================================ */
  (function () {
    var t = $("#siteTitle");
    if (t && CFG.name) t.textContent = CFG.name;
    var eb = $("#heroEyebrow");
    if (eb && CFG.eyebrow) eb.textContent = CFG.eyebrow;
    var sub = $("#heroSub");
    if (sub && CFG.subtitle) sub.innerHTML = "pour <em>" + (CFG.forName || "") + "</em> — " + CFG.subtitle;
    var pre = $("#preName");
    if (pre && CFG.forName) pre.textContent = CFG.forName;

    /* raisons */
    var wrap = $("#reasonsGrid");
    if (wrap && CFG.reasons) {
      CFG.reasons.forEach(function (r, i) {
        var art = document.createElement("article");
        art.className = "card reveal";
        art.style.transitionDelay = (i % 5) * 0.09 + "s";
        art.innerHTML =
          '<span class="card-n">' + r.n + "</span>" +
          '<h3>' + r.title + "</h3>" +
          "<p>" + r.text + "</p>";
        wrap.appendChild(art);
      });
    }

    /* compteurs hommage */
    var cwrap = $("#statsRow");
    if (cwrap && CFG.counters) {
      CFG.counters.forEach(function (c) {
        var d = document.createElement("div");
        d.className = "stat reveal";
        d.innerHTML = '<span class="num" data-count="' + c.value + '">0</span><span class="lbl">' + c.label + "</span>";
        cwrap.appendChild(d);
      });
    }

    /* galaxie */
    var q = $("#galaxyQuote");
    if (q && CFG.quote) {
      q.innerHTML = CFG.quote.map(function (l) { return "<span>" + l + "</span>"; }).join("");
    }
    var qs = $("#galaxySign");
    if (qs && CFG.quoteSign) qs.textContent = CFG.quoteSign;

    /* lettre finale */
    var lt = $("#letterTitle");
    if (lt && CFG.letterTitle) lt.textContent = CFG.letterTitle;
    var lb = $("#letterBody");
    if (lb && CFG.letterBody) {
      lb.innerHTML = CFG.letterBody.map(function (p) { return "<p>" + p + "</p>"; }).join("");
    }
    var sg = $("#letterSign");
    if (sg) sg.innerHTML = (CFG.signature || "") + "<br><span class='author'>" + (CFG.author || "") + "</span>";

    /* terminal : nom du fichier */
    var tf = $("#termFile");
    if (tf && CFG.terminal) tf.textContent = CFG.terminal.file;
  })();


  /* ============================================================
     RÉVÉLATIONS AU SCROLL
     ============================================================ */
  (function () {
    var els = $$(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.18, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ============================================================
     COMPTEURS (data-count)
     ============================================================ */
  (function () {
    var nums = $$("[data-count]");
    if (!nums.length) return;
    function animate(el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      if (reduceMotion) { el.textContent = target.toLocaleString("fr-FR"); return; }
      var dur = 2000, t0 = performance.now();
      (function tick(now) {
        var p = clamp((now - t0) / dur, 0, 1);
        var e = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.round(target * e).toLocaleString("fr-FR");
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    }
    if (!("IntersectionObserver" in window)) { nums.forEach(animate); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { io.observe(n); });
  })();

  /* ============================================================
     TEXTE DÉCODÉ (effet matrix)
     ============================================================ */
  function scramble(el, finalText, dur) {
    if (!el) return;
    if (reduceMotion) { el.textContent = finalText; return; }
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZÀÉÈÊ0123456789#%&*<>/";
    var t0 = performance.now();
    dur = dur || 1700;
    (function tick(now) {
      var p = clamp((now - t0) / dur, 0, 1);
      var revealed = Math.floor(p * p * (3 - 2 * p) * finalText.length + 0.001);
      var out = "";
      for (var i = 0; i < finalText.length; i++) {
        var ch = finalText[i];
        if (i < revealed || ch === " ") out += ch;
        else out += chars[(Math.random() * chars.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = finalText;
    })(t0);
  }

  (function () {
    var el = $("#decodeText");
    if (!el || !("IntersectionObserver" in window)) {
      if (el) el.textContent = "JE T'AIME";
      return;
    }
    var done = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !done) {
          done = true;
          scramble(el, el.getAttribute("data-final") || "JE T'AIME", 1900);
          io.disconnect();
        }
      });
    }, { threshold: 0.4 });
    io.observe(el);
  })();

  /* ============================================================
     TERMINAL — tapage de la lettre
     ============================================================ */
  (function () {
    var out = $("#termOut");
    if (!out || !CFG.terminal) return;
    var lines = CFG.terminal.lines || [];
    var ran = false;

    function classFor(c) {
      return "l-" + (c || "txt");
    }

    function typeLine(idx, done) {
      if (idx >= lines.length) { done(); return; }
      var spec = lines[idx];
      var row = document.createElement("div");
      row.className = classFor(spec.c);
      out.appendChild(row);

      if (spec.c === "art" || !spec.t) {
        row.textContent = spec.t;
        scrollBottom();
        setTimeout(function () { typeLine(idx + 1, done); }, spec.t ? 70 : 110);
        return;
      }
      var i = 0;
      var speed = reduceMotion ? 0 : (spec.c === "cmd" ? 34 : 15);
      if (speed === 0) {
        row.textContent = spec.t;
        scrollBottom();
        setTimeout(function () { typeLine(idx + 1, done); }, 60);
        return;
      }
      (function ch() {
        row.textContent = spec.t.slice(0, ++i);
        scrollBottom();
        if (i < spec.t.length) setTimeout(ch, speed);
        else setTimeout(function () { typeLine(idx + 1, done); }, spec.c === "cmd" ? 240 : 130);
      })();
    }

    function scrollBottom() { out.scrollTop = out.scrollHeight; }

    function run() {
      if (ran) return;
      ran = true;
      typeLine(0, function () {
        var caret = document.createElement("span");
        caret.className = "caret";
        out.appendChild(caret);
      });
    }

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { run(); io.disconnect(); } });
      }, { threshold: 0.35 });
      io.observe(out.closest(".window") || out);
    } else run();
  })();

  /* ============================================================
     COMPTEUR EN DIRECT — depuis la date de début
     ============================================================ */
  (function () {
    var el = $("#liveCounter");
    if (!el) return;
    if (!CFG.since) {
      el.innerHTML = '<span class="lc-big">Toujours</span>';
      var sub = $("#liveSub");
      if (sub) sub.textContent = "depuis le premier jour, et pour toujours — comme il se doit.";
      return;
    }
    var start = new Date(CFG.since + "T00:00:00");
    if (isNaN(start.getTime())) {
      el.innerHTML = '<span class="lc-big">Toujours</span>';
      return;
    }
    function pad(n) { return n < 10 ? "0" + n : "" + n; }
    function tick() {
      var diff = Math.max(0, Date.now() - start.getTime());
      var s = Math.floor(diff / 1000);
      var days = Math.floor(s / 86400);
      var h = Math.floor((s % 86400) / 3600);
      var m = Math.floor((s % 3600) / 60);
      var sec = s % 60;
      el.innerHTML =
        '<span class="lc-big">' + days.toLocaleString("fr-FR") + "</span><span class=\"lc-unit\">jours</span>" +
        '<span class="lc-big">' + pad(h) + "</span><span class=\"lc-unit\">h</span>" +
        '<span class="lc-big">' + pad(m) + "</span><span class=\"lc-unit\">min</span>" +
        '<span class="lc-big">' + pad(sec) + "</span><span class=\"lc-unit\">s</span>";
    }
    tick();
    setInterval(tick, 1000);
  })();

  /* ============================================================
     MOTS EN ORBITE (galaxie)
     ============================================================ */
  (function () {
    var host = $("#orbitWords");
    if (!host || !CFG.orbitWords) return;
    var words = CFG.orbitWords;
    var spans = [], angles = [], speeds = [];
    words.forEach(function (w, i) {
      var s = document.createElement("span");
      s.className = "orbit-w" + (i % 3 === 0 ? " gold" : "");
      s.textContent = w;
      host.appendChild(s);
      spans.push(s);
      angles.push((i / words.length) * Math.PI * 2);
      speeds.push(0.05 + (i % 5) * 0.011);
    });

    var inView = false, rx = 10, ry = 10;
    function measure() {
      rx = host.clientWidth * 0.40;
      ry = host.clientHeight * 0.30;
    }
    measure();
    window.addEventListener("resize", measure);

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { inView = en.isIntersecting; });
      }, { threshold: 0.05 });
      io.observe(host);
    } else inView = true;

    var last = 0;
    function loop(now) {
      requestAnimationFrame(loop);
      if (!inView) { last = now; return; }
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      var cw = host.clientWidth / 2, ch = host.clientHeight / 2;
      for (var i = 0; i < spans.length; i++) {
        if (!reduceMotion) angles[i] += speeds[i] * dt;
        var a = angles[i];
        var x = cw + Math.cos(a) * rx;
        var y = ch + Math.sin(a) * ry;
        var depth = (Math.sin(a) + 1) / 2;
        var sc = 0.7 + depth * 0.55;
        var op = 0.16 + depth * 0.8;
        var el = spans[i];
        el.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%) scale(" + sc.toFixed(3) + ")";
        el.style.opacity = op.toFixed(2);
        el.style.zIndex = String(Math.round(depth * 10));
      }
    }
    requestAnimationFrame(loop);
  })();

  /* ============================================================
     ENVELOPE + REJOUER + TITRE FOLIE
     ============================================================ */
  (function () {
    var env = $("#envelope");
    var flap = $("#envFlap");
    if (env && flap) {
      flap.addEventListener("click", function () {
        if (env.classList.contains("open")) return;
        env.classList.add("open");
        var r = env.getBoundingClientRect();
        Petals.burst(r.left + r.width / 2, r.top + 40, 34);
        setTimeout(function () {
          var letter = $("#letter");
          if (letter) letter.classList.add("show");
        }, 420);
      });
    }

    var replay = $("#replay");
    if (replay) replay.addEventListener("click", function () { window.location.reload(); });

    var title = $("#siteTitle");
    if (title) {
      title.addEventListener("click", function () {
        var r = title.getBoundingClientRect();
        Petals.burst(r.left + r.width / 2, r.top + r.height / 2, 26);
        if (reduceMotion) return;
        for (var i = 0; i < 8; i++) {
          (function (i2) {
            var s = document.createElement("span");
            s.className = "fly-heart";
            s.textContent = "♥";
            s.style.left = (r.left + Math.random() * r.width) + "px";
            s.style.top = (r.top + r.height * 0.4) + "px";
            s.style.color = ["#ff5fa2", "#ffd9a0", "#ff9fc9"][i2 % 3];
            s.style.animationDelay = (i2 * 0.07) + "s";
            document.body.appendChild(s);
            setTimeout(function () { s.remove(); }, 2200);
          })(i);
        }
      });
    }

    var year = $("#year");
    if (year) year.textContent = String(new Date().getFullYear());
  })();

  /* ============================================================
     MUSIQUE — nappe douce générée (WebAudio)
     ============================================================ */
  var Music = (function () {
    var ctx = null, master = null, padBus = null, sparkleBus = null;
    var on = false, chordTimer = null, sparkleTimer = null, chordIdx = 0;

    var DUR = 8.2; /* durée d'un accord */
    var CHORDS = [
      [57, 64, 67, 71],   /* Am9  */
      [53, 60, 65, 69],   /* Fmaj7 */
      [48, 55, 59, 64],   /* Cmaj7 */
      [55, 59, 62, 67]    /* G    */
    ];
    var SCALE = [69, 72, 74, 76, 79, 81, 84]; /* pentatonique lumineuse */

    function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

    function init() {
      if (ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      padBus = ctx.createGain();
      padBus.gain.value = 1;
      var lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 850;
      lp.Q.value = 0.6;
      padBus.connect(lp);
      lp.connect(master);

      sparkleBus = ctx.createGain();
      sparkleBus.gain.value = 1;
      var delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.31;
      var fb = ctx.createGain();
      fb.gain.value = 0.34;
      var wet = ctx.createGain();
      wet.gain.value = 0.32;
      sparkleBus.connect(delay);
      delay.connect(fb); fb.connect(delay);
      delay.connect(wet);
      wet.connect(master);
      sparkleBus.connect(master);
    }

    function playChord(notes, when, hold, release) {
      notes.forEach(function (m, i) {
        var o = ctx.createOscillator();
        o.type = i === 0 ? "sine" : "triangle";
        o.frequency.value = mtof(m);
        o.detune.value = (Math.random() - 0.5) * 7;
        var g = ctx.createGain();
        g.gain.value = 0;
        o.connect(g);
        g.connect(padBus);
        var t = when;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.055 / Math.sqrt(notes.length) * 2.2, t + 2.6);
        g.gain.setValueAtTime(0.055 / Math.sqrt(notes.length) * 2.2, t + hold);
        g.gain.linearRampToValueAtTime(0, t + hold + release);
        o.start(t);
        o.stop(t + hold + release + 0.1);
      });
    }

    function nextChord() {
      if (!ctx || !on) return;
      playChord(CHORDS[chordIdx % CHORDS.length], ctx.currentTime + 0.05, DUR - 2.8, 3.0);
      chordIdx++;
    }

    function sparkle() {
      if (!ctx || !on) return;
      var m = SCALE[(Math.random() * SCALE.length) | 0];
      var o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = mtof(m);
      var g = ctx.createGain();
      var t = ctx.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      o.connect(g);
      g.connect(sparkleBus);
      o.start(t);
      o.stop(t + 2.6);
      sparkleTimer = setTimeout(sparkle, 2600 + Math.random() * 3200);
    }

    function start() {
      init();
      if (!ctx) return false;
      if (ctx.state === "suspended") ctx.resume();
      if (on) return true;
      on = true;
      var vol = (CFG.music && CFG.music.volume !== undefined) ? CFG.music.volume : 0.5;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.12 * vol, ctx.currentTime + 3.5);
      nextChord();
      chordTimer = setInterval(nextChord, DUR * 1000);
      sparkleTimer = setTimeout(sparkle, 3200);
      return true;
    }

    function stop() {
      if (!ctx || !on) return;
      on = false;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      clearInterval(chordTimer);
      clearTimeout(sparkleTimer);
      setTimeout(function () { if (ctx && !on && ctx.state === "running") ctx.suspend(); }, 900);
    }

    function toggle() {
      if (on) { stop(); return false; }
      return start();
    }

    return { start: start, toggle: toggle, isOn: function () { return on; } };
  })();

  (function () {
    var btn = $("#musicToggle");
    if (!btn) return;
    if (CFG.music && CFG.music.enabled === false) { btn.style.display = "none"; return; }
    btn.addEventListener("click", function () {
      var nowOn = Music.toggle();
      btn.classList.toggle("on", nowOn);
      btn.setAttribute("aria-pressed", nowOn ? "true" : "false");
    });
  })();

  /* ============================================================
     PRÉCHARGEUR — maintiens pour ouvrir
     ============================================================ */
  (function () {
    var pre = $("#preloader");
    var seal = $("#sealBtn");
    var ring = $("#holdRing");
    var hint = $("#preHint");
    if (!pre || !seal) return;

    var CIRC = 339.292; /* 2π·54 */
    if (ring) {
      ring.style.strokeDasharray = String(CIRC);
      ring.style.strokeDashoffset = String(CIRC);
    }

    var holding = false, cur = 0, opened = false, lastT = 0;

    function setRing(p) {
      if (ring) ring.style.strokeDashoffset = String(CIRC * (1 - p));
      if (hint) {
        if (p > 0.02 && p < 1) hint.textContent = Math.round(p * 100) + " %";
        else if (p >= 1) hint.textContent = "ouverture…";
      }
    }

    function loop(now) {
      if (opened) return;
      var dt = lastT ? Math.min((now - lastT) / 1000, 0.05) : 0.016;
      lastT = now;
      if (holding) cur = Math.min(1, cur + dt / 1.35);
      else cur = Math.max(0, cur - dt / 0.5);
      setRing(cur);
      if (cur >= 1) { open(); return; }
      requestAnimationFrame(loop);
    }

    function begin(e) {
      if (opened) return;
      if (e && e.type === "keydown" && e.key !== " " && e.key !== "Enter") return;
      if (e && e.preventDefault) e.preventDefault();
      if (!holding) {
        holding = true;
        seal.classList.add("holding");
        lastT = 0;
        requestAnimationFrame(loop);
        /* débloquer l'audio dès le geste */
        if (CFG.music && CFG.music.enabled !== false) {
          Music.start();
          var mb = $("#musicToggle");
          if (mb) mb.classList.add("on");
        }
      }
    }
    function end() {
      holding = false;
      seal.classList.remove("holding");
    }

    seal.addEventListener("pointerdown", begin);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    seal.addEventListener("keydown", begin);
    seal.addEventListener("keyup", end);

    function open() {
      if (opened) return;
      opened = true;
      holding = false;
      seal.classList.add("broke");
      if (hint) hint.textContent = "joyeux Noël, Lucile ♥";
      setTimeout(function () {
        pre.classList.add("done");
        document.body.classList.remove("loading");
        document.body.classList.add("loaded");
        var rr = seal.getBoundingClientRect();
        Petals.burst(rr.left + rr.width / 2, rr.top + rr.height / 2, 44);
        if (window.Hydjaa3D) window.Hydjaa3D.startRose();
        var dec = $("#decodeText");
        if (dec && !dec.textContent) dec.textContent = "JE T'AIME";
      }, 380);
      setTimeout(function () { pre.style.display = "none"; }, 1600);
    }

    /* filet de sécurité : si l'utilisateur n'interagit pas,
       le site reste accessible via le bouton du haut */
    window.__hydjaaOpen = open;
  })();

})();

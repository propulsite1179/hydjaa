/* ============================================================
   HYDJAA — Cœur matrix
   Des « je t'aime » en dizaines de langues tombent en pluie
   et se composent à l'intérieur d'un cœur (hommage aux vidéos
   matrix / Language of Love).
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var WORDS = [
    "je t'aime", "I love you", "ti amo", "te amo", "ich liebe dich",
    "eu te amo", "wo ai ni", "seni seviyorum", "s'agapo", "volim te",
    "jeg elsker dig", "naku penda", "ya tebya lyublyu", "t'estimo",
    "miluji tě", "rwy'n dy garu di", "seno milu", "aku cinta kamu",
    "anh yêu em", "main tumse pyar karta hun", "te iubesc", "ljubim te",
    "kocham cię", "ma nyake ki", "men seni seviyorum", "mi amas vin",
    "eina tebe lyublyu", "ngiyakuthanda", "seno milu", "oko love you",
    "mahal kita", "saya sayang kamu", "kupenda", "rogolihou",
    "shayad", "mi amor", "mon amour", "mon chéri", "für dich", "para ti"
  ];

  var PINKS = ["#ffd9ea", "#ff9fc9", "#ff5fa2", "#8fe8b8"];

  function boot() {
    var canvas = document.getElementById("heartCanvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var W = 0, H = 0, dpr = 1;
    var columns = [];
    var running = false, inView = false;
    var heartPts = [];
    var cx = 0, cy = 0, scale = 10;
    var started = false;

    /* --- géométrie du cœur (équation paramétrique) -------- */
    function buildHeart() {
      var size = Math.min(W, H);
      scale = size / 40;
      cx = W / 2;
      cy = H / 2 + size * 0.03;
      heartPts = [];
      var n = 220;
      for (var i = 0; i <= n; i++) {
        var t = (i / n) * Math.PI * 2;
        var x = 16 * Math.pow(Math.sin(t), 3);
        var y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        heartPts.push([x, y]);
      }
    }

    function heartPath(g, pulse) {
      g.beginPath();
      var minY = -17.5, maxY = 12.5, midY = (minY + maxY) / 2;
      for (var i = 0; i < heartPts.length; i++) {
        var px = heartPts[i][0] * scale * pulse;
        var py = -(heartPts[i][1] - midY) * scale * pulse;
        if (i === 0) g.moveTo(cx + px, cy + py);
        else g.lineTo(cx + px, cy + py);
      }
      g.closePath();
    }

    /* --- colonnes de pluie --------------------------------- */
    var COL_W = 26;
    function buildColumns() {
      columns = [];
      var n = Math.ceil(W / COL_W) + 1;
      for (var i = 0; i < n; i++) {
        columns.push({
          x: i * COL_W + (Math.random() * 6 - 3),
          head: -Math.random() * H * 1.6,
          speed: 26 + Math.random() * 46,
          offset: Math.floor(Math.random() * WORDS.length)
        });
      }
    }

    function resize() {
      var rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(300, rect.width);
      H = Math.max(300, rect.height);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildHeart();
      buildColumns();
    }

    /* --- rendu --------------------------------------------- */
    var last = 0;
    function frame(now) {
      if (!inView) { running = false; return; }
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      var t = now * 0.001;

      /* battement de cœur */
      var beat = Math.pow(Math.max(Math.sin(t * 1.9), 0), 6) +
                 0.55 * Math.pow(Math.max(Math.sin(t * 1.9 - 0.55), 0), 6);
      var pulse = 1 + beat * 0.035;

      ctx.clearRect(0, 0, W, H);

      /* lueur intérieure */
      var grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.min(W, H) * 0.42);
      grd.addColorStop(0, "rgba(255, 70, 140, " + (0.10 + beat * 0.08) + ")");
      grd.addColorStop(1, "rgba(255, 70, 140, 0)");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);

      /* pluie de mots, découpée en cœur */
      ctx.save();
      heartPath(ctx, pulse);
      ctx.clip();

      ctx.fillStyle = "rgba(9, 6, 14, 0.55)";
      ctx.fillRect(0, 0, W, H);

      ctx.font = "600 13px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textAlign = "center";

      var trail = 170;
      for (var i = 0; i < columns.length; i++) {
        var c = columns[i];
        c.head += c.speed * dt * (reduceMotion ? 0.4 : 1);
        if (c.head - trail > H) {
          c.head = -Math.random() * 260;
          c.speed = 26 + Math.random() * 46;
          c.offset = Math.floor(Math.random() * WORDS.length);
        }
        for (var s = 0; s < 14; s++) {
          var wy = c.head - s * 17;
          if (wy < -20 || wy > H + 20) continue;
          var fade = 1 - s / 14;
          var word = WORDS[(c.offset + s) % WORDS.length];
          var col = PINKS[(i + s) % PINKS.length];
          ctx.globalAlpha = (s === 0 ? 1 : 0.16 + fade * 0.55);
          ctx.fillStyle = col;
          /* la première ligne (tête) brille */
          if (s === 0) {
            ctx.shadowColor = col;
            ctx.shadowBlur = 10;
          } else {
            ctx.shadowBlur = 0;
          }
          ctx.fillText(word, c.x, wy);
        }
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.restore();

      /* contour du cœur */
      heartPath(ctx, pulse);
      ctx.strokeStyle = "rgba(255, 120, 175, " + (0.75 + beat * 0.25) + ")";
      ctx.lineWidth = 2;
      ctx.shadowColor = "rgba(255, 80, 150, 0.9)";
      ctx.shadowBlur = 26;
      ctx.stroke();
      ctx.shadowBlur = 0;

      requestAnimationFrame(frame);
    }

    function start() {
      if (running) return;
      running = true;
      last = 0;
      requestAnimationFrame(frame);
    }

    /* --- observers ----------------------------------------- */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            inView = true;
            if (!started) { started = true; }
            start();
          } else {
            inView = false;
          }
        });
      }, { threshold: 0.05 });
      io.observe(canvas.parentElement);
    } else {
      inView = true;
      start();
    }

    window.addEventListener("resize", resize);
    resize();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

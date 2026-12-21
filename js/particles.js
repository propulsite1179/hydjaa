/* ============================================================
   HYDJAA — Scènes 3D (three.js)
   1) Rose en particules qui éclot  (héros)
   2) Galaxie de l'amour + cœur    (finale)
   ============================================================ */
(function () {
  "use strict";

  var isMobile = window.matchMedia("(max-width: 768px)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var TAU = Math.PI * 2;

  /* --- textures ------------------------------------------- */
  function dotTexture() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.4, "rgba(255,255,255,0.5)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 0.9; }

  /* ============================================================
     ROSE
     ============================================================ */
  function RoseScene(canvas) {
    var renderer, scene, camera;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !isMobile });
    } catch (e) { canvas.style.display = "none"; return null; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0.25, 4.9);
    camera.lookAt(0, 0.15, 0);

    var tex = dotTexture();

    /* -- construction de la rose --------------------------- */
    var pos = [], col = [], delays = [];
    var cInner = new THREE.Color("#e01565"),
        cMid   = new THREE.Color("#ff4d94"),
        cOuter = new THREE.Color("#ffa8cc"),
        cGold  = new THREE.Color("#ffd9a0"),
        cWhite = new THREE.Color("#fff3f8");

    function push(x, y, z, c, d) {
      pos.push(x, y, z);
      col.push(c.r, c.g, c.b);
      delays.push(d);
    }

    var rings = isMobile ? [3, 5, 6, 8, 10, 12] : [4, 6, 8, 10, 13, 16];
    var R = rings.length;

    for (var i = 0; i < R; i++) {
      var t = i / (R - 1);
      var nP = rings[i];
      var tilt = (8 + 70 * Math.pow(t, 1.25)) * Math.PI / 180;
      var curl = 0.35 + 1.25 * t;
      var size = 0.55 + 0.78 * t;
      var L = 1.18 * size;
      var cup = 0.45 + 0.65 * t;
      var samples = isMobile ? 42 : 68;
      var ringDelay = i * 0.14;

      for (var p = 0; p < nP; p++) {
        var phi = (p / nP) * TAU + i * 0.37;
        var cp = Math.cos(phi), sp = Math.sin(phi);
        var pv = 0.93 + Math.random() * 0.14;

        for (var s = 0; s < samples; s++) {
          var u = Math.random() * 2 - 1;
          var v = Math.random();
          var w = Math.pow(Math.sin(Math.PI * Math.min(v * 1.06, 1)), 0.72);

          var th0 = tilt, th1 = tilt + curl * v;
          var r = L * (Math.cos(th0) - Math.cos(th1)) / curl;
          var y = L * (Math.sin(th1) - Math.sin(th0)) / curl;

          var halfW = 0.66 * size * w;
          var across = u * halfW;
          var lift = u * u * cup * size * 0.22;
          var radialShift = -(u * u) * cup * size * 0.1;

          var rr = r * pv + radialShift;
          var yy = y * pv + lift;

          var baseY = 0.14 + 0.1 * (1 - t);
          var x = cp * rr - sp * across;
          var z = sp * rr + cp * across;
          var j = 0.014;
          x += (Math.random() - 0.5) * j;
          yy += (Math.random() - 0.5) * j;
          z += (Math.random() - 0.5) * j;

          /* couleur : cœur profond -> pétales clairs */
          var c = new THREE.Color();
          if (t < 0.5) c.copy(cInner).lerp(cMid, t / 0.5);
          else c.copy(cMid).lerp(cOuter, (t - 0.5) / 0.5);
          c.lerp(cWhite, 0.16 * w + Math.random() * 0.1);
          if (Math.random() < 0.02) c.copy(cGold);

          push(x, baseY + yy, z, c, ringDelay + Math.random() * 0.3);
        }
      }
    }

    /* tige */
    var stemN = isMobile ? 130 : 220;
    var gA = new THREE.Color("#3f9e6f"), gB = new THREE.Color("#83e0ab");
    for (var k = 0; k < stemN; k++) {
      var sv = k / (stemN - 1);
      var sy = 0.12 - sv * 2.05;
      var sway = Math.sin(sv * 2.4) * 0.07;
      var sx = sway + (Math.random() - 0.5) * 0.045;
      var sz = Math.cos(sv * 3.1) * 0.03 + (Math.random() - 0.5) * 0.045;
      var sc = new THREE.Color().copy(gA).lerp(gB, Math.random() * 0.7);
      push(sx, sy, sz, sc, 0.75 + sv * 0.45);
    }

    /* feuilles */
    function leaf(ox, oy, oz, dirX, dirZ, len, delayBase) {
      var n = isMobile ? 40 : 70;
      var dx = dirX, dz = dirZ;
      var tx = -dz, tz = dx; /* tangente */
      for (var q = 0; q < n; q++) {
        var lv = Math.random();
        var lw = Math.pow(Math.sin(Math.PI * Math.min(lv * 1.05, 1)), 0.8);
        var lu = Math.random() * 2 - 1;
        var lx = ox + dx * lv * len + tx * lu * lw * 0.17;
        var lz = oz + dz * lv * len + tz * lu * lw * 0.17;
        var ly = oy + Math.sin(lv * Math.PI) * 0.1 - Math.abs(lu) * 0.03 + lv * -0.12;
        var lc = new THREE.Color().copy(gA).lerp(gB, 0.35 + 0.5 * lw + Math.random() * 0.1);
        push(lx, ly, lz, lc, delayBase + lv * 0.3);
      }
    }
    leaf(0.04, -0.55, 0, 0.85, 0.35, 0.72, 1.15);
    leaf(-0.03, -1.05, 0, -0.9, -0.2, 0.66, 1.3);
    /* sépales sous la fleur */
    for (var sep = 0; sep < 5; sep++) {
      var sphi = (sep / 5) * TAU + 0.4;
      leaf(Math.cos(sphi) * 0.05, 0.1, Math.sin(sphi) * 0.05,
           Math.cos(sphi) * 0.7, Math.sin(sphi) * 0.7, 0.4, 0.55);
    }

    var N = pos.length;
    var start = new Float32Array(N * 3);
    var target = new Float32Array(N * 3);
    for (var m = 0; m < N; m++) {
      target[m * 3] = pos[m * 3];
      target[m * 3 + 1] = pos[m * 3 + 1];
      target[m * 3 + 2] = pos[m * 3 + 2];
      /* nuage de départ */
      var a = Math.random() * TAU, b = Math.acos(Math.random() * 2 - 1);
      var rad = 1.6 + Math.random() * 3.2;
      start[m * 3]     = target[m * 3] + Math.sin(b) * Math.cos(a) * rad;
      start[m * 3 + 1] = target[m * 3 + 1] + Math.cos(b) * rad * 0.8 + 0.4;
      start[m * 3 + 2] = target[m * 3 + 2] + Math.sin(b) * Math.sin(a) * rad;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(start.slice(0), 3));
    geo.setAttribute("color", new THREE.Float3BufferAttribute(col, 3));

    var mat = new THREE.PointsMaterial({
      size: isMobile ? 0.05 : 0.04,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var points = new THREE.Points(geo, mat);

    /* étincelles autour de la fleur */
    var spN = isMobile ? 40 : 80;
    var spPos = new Float32Array(spN * 3);
    for (var q2 = 0; q2 < spN; q2++) {
      var sa = Math.random() * TAU, sr = 1.1 + Math.random() * 1.6;
      spPos[q2 * 3] = Math.cos(sa) * sr;
      spPos[q2 * 3 + 1] = -0.4 + Math.random() * 2.0;
      spPos[q2 * 3 + 2] = Math.sin(sa) * sr * 0.7;
    }
    var spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3));
    var spMat = new THREE.PointsMaterial({
      size: 0.07, map: tex, color: 0xfff0f6, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    var sparkles = new THREE.Points(spGeo, spMat);

    var group = new THREE.Group();
    group.add(points);
    group.add(sparkles);
    group.position.y = 0.28;
    scene.add(group);

    /* -- état / animation ---------------------------------- */
    var bloomStart = -1;
    var bloomDur = reduceMotion ? 0.01 : 2.6;
    var visible = false, settled = false;
    var mouse = { x: 0, y: 0 }, camMouse = { x: 0, y: 0 };

    function easeOutCubic(p) { return 1 - Math.pow(1 - p, 3); }

    var api = {};

    api.startBloom = function () { bloomStart = performance.now(); settled = false; };

    api.setVisible = function (v) { visible = v; };

    api.resize = function (w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    api.pointer = function (nx, ny) { mouse.x = nx; mouse.y = ny; };

    api.render = function (now, dt) {
      if (!visible) return;
      var t = now * 0.001;

      /* floraison */
      if (bloomStart >= 0) {
        var arr = geo.attributes.position.array;
        var allDone = true;
        for (var i2 = 0; i2 < N; i2++) {
          var d = delays[i2];
          var p = (now - bloomStart) / 1000 / bloomDur - d * 0.55;
          if (p < 0) p = 0;
          if (p > 1) p = 1; else allDone = false;
          var e = easeOutCubic(p);
          var i3 = i2 * 3;
          arr[i3]     = start[i3] + (target[i3] - start[i3]) * e;
          arr[i3 + 1] = start[i3 + 1] + (target[i3 + 1] - start[i3 + 1]) * e + Math.sin(p * Math.PI) * 0.18;
          arr[i3 + 2] = start[i3 + 2] + (target[i3 + 2] - start[i3 + 2]) * e;
        }
        geo.attributes.position.needsUpdate = true;
        if (allDone && !settled) {
          settled = true;
          arr.set(target);
          geo.attributes.position.needsUpdate = true;
        }
        spMat.opacity = Math.min(1, (now - bloomStart) / 1000 / bloomDur) * (0.55 + 0.35 * Math.sin(t * 2.1));
      }

      /* respiration + rotation */
      if (reduceMotion) {
        group.rotation.y = 0.35;
      } else {
        group.rotation.y += dt * 0.14;
        group.position.y = 0.28 + Math.sin(t * 0.8) * 0.045;
        var beat = Math.pow(Math.max(Math.sin(t * 1.9), 0), 6) + 0.55 * Math.pow(Math.max(Math.sin(t * 1.9 - 0.55), 0), 6);
        group.scale.setScalar(1 + beat * 0.03);
        camMouse.x += (mouse.x - camMouse.x) * 0.04;
        camMouse.y += (mouse.y - camMouse.y) * 0.04;
        camera.position.x = camMouse.x * 0.5;
        camera.position.y = 0.25 - camMouse.y * 0.3;
        camera.lookAt(0, 0.15, 0);
      }

      renderer.render(scene, camera);
    };

    return api;
  }

  /* ============================================================
     GALAXIE
     ============================================================ */
  function GalaxyScene(canvas) {
    var renderer, scene, camera;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !isMobile });
    } catch (e) { canvas.style.display = "none"; return null; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 2.1, 7.2);
    camera.lookAt(0, 1.0, 0);

    var tex = dotTexture();

    /* disque en spirale */
    var N = isMobile ? 3200 : 6500;
    var gpos = new Float32Array(N * 3);
    var gcol = new Float32Array(N * 3);
    var cCore = new THREE.Color("#fff6fa"),
        cPink = new THREE.Color("#ff7ab8"),
        cDeep = new THREE.Color("#d9448b"),
        cGold = new THREE.Color("#ffd9a0");
    var col = new THREE.Color();
    for (var i = 0; i < N; i++) {
      var r = Math.pow(Math.random(), 0.62) * 4.1;
      var arm = i % 2;
      var theta = arm * Math.PI + r * 1.45 + gauss() * 0.24;
      var x = Math.cos(theta) * r;
      var z = Math.sin(theta) * r;
      var y = gauss() * 0.1 * (1 + r * 0.12);
      gpos[i * 3] = x; gpos[i * 3 + 1] = y; gpos[i * 3 + 2] = z;
      var f = Math.min(r / 4.1, 1);
      if (f < 0.35) col.copy(cCore).lerp(cPink, f / 0.35);
      else col.copy(cPink).lerp(cDeep, (f - 0.35) / 0.65);
      if (Math.random() < 0.06) col.copy(cGold);
      col.offsetHSL(0, 0, (Math.random() - 0.5) * 0.12);
      gcol[i * 3] = col.r; gcol[i * 3 + 1] = col.g; gcol[i * 3 + 2] = col.b;
    }
    var gGeo = new THREE.BufferGeometry();
    gGeo.setAttribute("position", new THREE.BufferAttribute(gpos, 3));
    gGeo.setAttribute("color", new THREE.BufferAttribute(gcol, 3));
    var gMat = new THREE.PointsMaterial({
      size: isMobile ? 0.05 : 0.042, map: tex, vertexColors: true,
      transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending
    });
    var disk = new THREE.Points(gGeo, gMat);
    var diskGroup = new THREE.Group();
    diskGroup.add(disk);
    diskGroup.rotation.x = 0.42;
    scene.add(diskGroup);

    /* halo central */
    var haloMat = new THREE.SpriteMaterial({
      map: tex, color: 0xffc4e0, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    var halo = new THREE.Sprite(haloMat);
    halo.scale.set(2.6, 2.6, 1);
    scene.add(halo);

    /* cœur au-dessus de la galaxie */
    var HN = isMobile ? 900 : 1700;
    var hpos = new Float32Array(HN * 3);
    var hcol = new Float32Array(HN * 3);
    var cH1 = new THREE.Color("#ff5fa2"), cH2 = new THREE.Color("#ffd0e4"), cH3 = new THREE.Color("#ffffff");
    var minY = 1e9, maxY = -1e9, boundary = [];
    for (var b2 = 0; b2 < 400; b2++) {
      var tt = (b2 / 400) * TAU;
      var hx = 16 * Math.pow(Math.sin(tt), 3);
      var hy = 13 * Math.cos(tt) - 5 * Math.cos(2 * tt) - 2 * Math.cos(3 * tt) - Math.cos(4 * tt);
      boundary.push([hx, hy]);
      if (hy < minY) minY = hy;
      if (hy > maxY) maxY = hy;
    }
    var midY = (minY + maxY) / 2, hScale = 0.052;
    for (var h = 0; h < HN; h++) {
      var bi = Math.floor(Math.random() * boundary.length);
      var bp = boundary[bi];
      var u = Math.pow(Math.random(), 0.5);
      var px = bp[0] * u, py = midY + (bp[1] - midY) * u;
      hpos[h * 3] = px * hScale;
      hpos[h * 3 + 1] = 1.95 + py * hScale;
      hpos[h * 3 + 2] = (Math.random() - 0.5) * 0.14;
      col.copy(cH1).lerp(cH2, Math.random());
      if (Math.random() < 0.12) col.copy(cH3);
      hcol[h * 3] = col.r; hcol[h * 3 + 1] = col.g; hcol[h * 3 + 2] = col.b;
    }
    var hGeo = new THREE.BufferGeometry();
    hGeo.setAttribute("position", new THREE.BufferAttribute(hpos, 3));
    hGeo.setAttribute("color", new THREE.BufferAttribute(hcol, 3));
    var hMat = new THREE.PointsMaterial({
      size: 0.05, map: tex, vertexColors: true, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    var heart = new THREE.Points(hGeo, hMat);
    scene.add(heart);

    /* étoiles lointaines */
    var SN = 420;
    var spos = new Float32Array(SN * 3);
    for (var s2 = 0; s2 < SN; s2++) {
      var aa = Math.random() * TAU, bb = Math.acos(Math.random() * 2 - 1), rr2 = 13 + Math.random() * 6;
      spos[s2 * 3] = Math.sin(bb) * Math.cos(aa) * rr2;
      spos[s2 * 3 + 1] = Math.cos(bb) * rr2;
      spos[s2 * 3 + 2] = Math.sin(bb) * Math.sin(aa) * rr2;
    }
    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(spos, 3));
    var sMat = new THREE.PointsMaterial({
      size: 0.12, map: tex, color: 0xffffff, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending
    });
    var stars = new THREE.Points(sGeo, sMat);
    scene.add(stars);

    var visible = false, appeared = -1;
    var mouse = { x: 0, y: 0 }, camM = { x: 0, y: 0 };

    var api = {};

    api.setVisible = function (v) {
      visible = v;
      if (v && appeared < 0) appeared = performance.now();
    };
    api.pointer = function (nx, ny) { mouse.x = nx; mouse.y = ny; };
    api.resize = function (w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    api.render = function (now, dt) {
      if (!visible) return;
      var t = now * 0.001;
      if (appeared >= 0) {
        var f = Math.min((now - appeared) / 1600, 1);
        var e = 1 - Math.pow(1 - f, 3);
        gMat.opacity = e * 0.95;
        hMat.opacity = e;
        haloMat.opacity = e * (0.5 + 0.12 * Math.sin(t * 1.6));
        sMat.opacity = e * 0.8;
      }
      if (!reduceMotion) {
        diskGroup.rotation.y += dt * 0.055;
        var beat = Math.pow(Math.max(Math.sin(t * 2.0), 0), 6) + 0.55 * Math.pow(Math.max(Math.sin(t * 2.0 - 0.55), 0), 6);
        heart.scale.setScalar(1 + beat * 0.06);
        heart.position.y = Math.sin(t * 0.9) * 0.05;
        heart.rotation.y = Math.sin(t * 0.35) * 0.25;
        camM.x += (mouse.x - camM.x) * 0.04;
        camM.y += (mouse.y - camM.y) * 0.04;
        camera.position.x = camM.x * 0.7;
        camera.position.y = 2.1 - camM.y * 0.4;
        camera.lookAt(0, 1.0, 0);
      }
      renderer.render(scene, camera);
    };

    return api;
  }

  /* ============================================================
     BOOT
     ============================================================ */
  function boot() {
    if (typeof THREE === "undefined") return;

    var roseCanvas = document.getElementById("roseCanvas");
    var galaxyCanvas = document.getElementById("galaxyCanvas");
    var rose = roseCanvas ? RoseScene(roseCanvas) : null;
    var galaxy = galaxyCanvas ? GalaxyScene(galaxyCanvas) : null;

    function fit(canvas, scene) {
      if (!canvas || !scene) return;
      var w = canvas.clientWidth || canvas.parentElement.clientWidth;
      var h = canvas.clientHeight || canvas.parentElement.clientHeight;
      if (w && h) scene.resize(w, h);
    }
    fit(roseCanvas, rose);
    fit(galaxyCanvas, galaxy);
    window.addEventListener("resize", function () {
      fit(roseCanvas, rose);
      fit(galaxyCanvas, galaxy);
    });

    /* visibilité : ne rendre que la section à l'écran */
    var heroSec = document.getElementById("hero");
    var galSec = document.getElementById("galaxie");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.target === heroSec && rose) rose.setVisible(en.isIntersecting);
          if (en.target === galSec && galaxy) galaxy.setVisible(en.isIntersecting);
        });
      }, { threshold: 0.02 });
      if (heroSec) io.observe(heroSec);
      if (galSec) io.observe(galSec);
    } else {
      if (rose) rose.setVisible(true);
      if (galaxy) galaxy.setVisible(true);
    }

    /* parallaxe souris */
    window.addEventListener("pointermove", function (e) {
      var nx = (e.clientX / window.innerWidth) * 2 - 1;
      var ny = (e.clientY / window.innerHeight) * 2 - 1;
      if (rose) rose.pointer(nx, ny);
      if (galaxy) galaxy.pointer(nx, ny);
    });

    /* boucle unique */
    var last = performance.now();
    function loop(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (rose) rose.render(now, dt);
      if (galaxy) galaxy.render(now, dt);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    window.Hydjaa3D = {
      startRose: function () { if (rose) rose.startBloom(); }
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

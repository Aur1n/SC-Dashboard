// The ship you sit in, as pictures: its hologram (or top-down outline) inside the shield ring, and a hologram
// a finger turns, with its shield bubble (SC-Dashboard hu).
//
// The pictures are the player's own, made on the gaming PC from their game files (see
// tools/ship-models) into the data folder's ships/<entity class>/: top.png, holo.glb and
// meta.json. The server hands them out on paired routes (/ships.json, /ships/<class>/<file>);
// nothing of them is bundled or committed. Without them every cluster looks as before.
//
// Which ship: the one the game's telemetry says you sit in (its entity class, "ANVL_Asgard"),
// kept after you get up; with no telemetry, the one picked on this device. The hologram's
// shield faces follow the game's shield levels where it sends them (5.0); without them the
// bubble stays even and dim. Nothing here presses a key.
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  const DW = window.DeckWidgets || null;
  const hasPage = typeof document !== "undefined";

  // ---------- which ship ----------

  const KEY = "sc-dash-ship";
  const paired = (p) => (window.DeckPaired ? window.DeckPaired(p) : p);
  let list = null, loading = null, shown = undefined, lastGame = "";
  let picked = "";
  try { picked = localStorage.getItem(KEY) || ""; } catch { /* private mode: no memory */ }

  function load() {
    // Not on a deck (the layout editor has no pairing helper): no ships, so no refused request.
    if (!window.DeckPaired) { list = []; return Promise.resolve(); }
    if (!loading) {
      loading = fetch(paired("/ships.json"), { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { ships: [] }))
        .then((d) => { list = Array.isArray(d.ships) ? d.ships : []; })
        .catch(() => { list = []; })
        .then(changed);
    }
    return loading;
  }
  // The ship to show ({ cls, top, holo, size }), or null for the plain silhouette. A ship the
  // game names but that has no pictures shows none, rather than some other ship. A special
  // edition (ANVL_Lightning_F8C_Exec_Stealth) is its base ship in other paint, so it shows that.
  const EDITION = /_(Collector|Exec|Executive|Display|BIS\d+|BTALA|CitizenCon\d*|Teach|Tier|TEMP|Emerald|Pink|Yellow|Dunestalker|Snowblind|Plat|Showdown|FW_\d+|TSG|PIR|Civilian|Pirate|Heartseeker|Wildfire)(_.*)?$/;
  function current() {
    if (!list || !list.length) return null;
    const game = lastGame;
    if (game) return list.find((s) => s.cls === game) || list.find((s) => s.cls === game.replace(EDITION, "")) || null;
    return list.find((s) => s.cls === picked) || list[0];
  }
  function changed() {
    const s = current(), key = s ? s.cls : "";
    if (key === shown) return;
    shown = key;
    window.dispatchEvent(new Event("deck-ship"));
  }
  if (hasPage) {
    window.addEventListener("deck-telemetry", () => {
      const cls = (window.DeckTelemetry && window.DeckTelemetry.shipClass) || "";
      if (cls) lastGame = cls;
      changed();
    });
  }

  const models = new Map();
  function model(cls) {
    if (!models.has(cls)) {
      models.set(cls, fetch(paired(`/ships/${cls}/holo.glb`)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status))))).then(parseGLB));
      models.get(cls).catch(() => models.delete(cls)); // try again next time
    }
    return models.get(cls);
  }

  // Runs fn on each `event` while `el` is on the page. A widget is drawn before the deck puts
  // it on the page, so not being there yet doesn't end it; leaving the page after being there,
  // or never arriving within 10 s, does.
  function whileShown(el, event, fn) {
    const born = Date.now();
    let seen = false;
    const on = () => {
      if (el.isConnected) { seen = true; fn(); return; }
      if (seen || Date.now() - born > 10000) window.removeEventListener(event, on);
    };
    window.addEventListener(event, on);
  }

  const readable = (cls) => cls.replace(/_/g, " ");
  window.DeckShips = {
    load,
    current,
    list: () => list || [],
    fromGame: () => Boolean(lastGame),
    name: (s) => (s ? readable(s.cls) : ""),
    topUrl: (s) => (s && s.top ? paired(`/ships/${s.cls}/top.png`) : ""),
    // The next ship of the list on this device (only while the game names none).
    next() {
      if (!list || !list.length || lastGame) return;
      const i = list.findIndex((s) => s.cls === (current() || {}).cls);
      picked = list[(i + 1) % list.length].cls;
      try { localStorage.setItem(KEY, picked); } catch { /* private mode */ }
      changed();
    },
  };

  // ---------- the model file ----------

  // Our own GLB (tools/ship-models): one mesh with POSITION, NORMAL and indices, Y up, nose
  // toward -Z, centered.
  function parseGLB(buf) {
    const dv = new DataView(buf);
    if (dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a GLB");
    let off = 12, json = null, bin = null;
    while (off + 8 <= buf.byteLength) {
      const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true), start = off + 8;
      if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, start, len)));
      else if (type === 0x004e4942) bin = buf.slice(start, start + len);
      off = start + len;
    }
    const acc = (i) => {
      const a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = a.count * ({ SCALAR: 1, VEC3: 3 }[a.type] || 1);
      const T = { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array, 5121: Uint8Array }[a.componentType];
      return new T(bin, (bv.byteOffset || 0) + (a.byteOffset || 0), n);
    };
    const prim = json.meshes[0].primitives[0];
    return { pos: acc(prim.attributes.POSITION), nrm: acc(prim.attributes.NORMAL), idx: acc(prim.indices) };
  }

  // ---------- the hologram ----------

  const SHIP_VS = `attribute vec3 p; attribute vec3 n; uniform mat4 vp; uniform float sc; uniform vec3 eye;
varying vec3 vn; varying vec3 vv;
void main(){ vec3 w = p * sc; vn = n; vv = eye - w; gl_Position = vp * vec4(w, 1.0); }`;
  const SHIP_FS = `precision mediump float; uniform vec3 col; uniform float t; varying vec3 vn; varying vec3 vv;
void main(){ float f = 1.0 - abs(dot(normalize(vn), normalize(vv)));
  float scan = 0.8 + 0.2 * sin(gl_FragCoord.y * 1.3 - t * 5.0);
  float a = (0.07 + 0.85 * pow(f, 2.2)) * scan; gl_FragColor = vec4(col * a, a); }`;
  // The bubble's four faces (front, right, back, left) blend into each other; a face's color
  // goes from full to empty, and a face that just dropped flashes.
  const SH_VS = `attribute vec3 p; uniform mat4 vp; uniform vec3 rad; uniform vec3 eye; varying vec3 vd; varying vec3 vn; varying vec3 vv;
void main(){ vec3 w = p * rad; vd = p; vn = p / rad; vv = eye - w; gl_Position = vp * vec4(w, 1.0); }`;
  const SH_FS = `precision mediump float; uniform vec4 lv; uniform vec4 fl; uniform float t; uniform float live;
uniform vec3 cFull; uniform vec3 cMid; uniform vec3 cLow; varying vec3 vd; varying vec3 vn; varying vec3 vv;
void main(){ vec4 w = vec4(max(-vd.z, 0.0), max(vd.x, 0.0), max(vd.z, 0.0), max(-vd.x, 0.0)); w = w * w * w; w /= (w.x + w.y + w.z + w.w + 1e-4);
  float L = dot(w, lv); float F = dot(w, fl);
  vec3 c = L > 0.5 ? mix(cMid, cFull, (L - 0.5) * 2.0) : mix(cLow, cMid, L * 2.0);
  float rim = pow(1.0 - abs(dot(normalize(vn), normalize(vv))), 2.5);
  float bands = 0.75 + 0.25 * sin(vd.y * 60.0 + t * 2.0);
  float a = step(0.02, L) * (0.015 + 0.3 * rim) * (0.3 + 0.7 * L) * bands * (0.45 + 0.55 * live) + F * (0.12 + 0.6 * rim);
  gl_FragColor = vec4(mix(c, vec3(1.0), F * 0.6) * a, a); }`;

  // A theme color (--accent...) as [r, g, b] from 0 to 1.
  function themeColor(el, name, fallback) {
    const probe = document.createElement("span");
    probe.style.color = `var(${name}, ${fallback})`;
    el.appendChild(probe);
    const m = getComputedStyle(probe).color.match(/[\d.]+/g);
    probe.remove();
    return m ? m.slice(0, 3).map((v) => Number(v) / 255) : [0.3, 0.7, 1];
  }

  // Matrices, column-major, as WebGL wants them.
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const persp = (f, asp, n, fa) => { const t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; };
  function lookAt(e, up = [0, 1, 0]) {
    const z = norm(e), x = norm(cross(up, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
  }
  function mul(a, b) {
    const r = new Array(16);
    for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + w] * b[c * 4 + k]; r[c * 4 + w] = s; }
    return r;
  }

  // The shields to draw: the game's levels (front, right, back, left) or none.
  // DeckTelemetry.shields.faces comes in the order clusters.js reads it: front, back, left, right.
  function gameShields() {
    const s = window.DeckTelemetry && window.DeckTelemetry.shields;
    if (!s || !Array.isArray(s.faces) || !s.faces.length) return null;
    const f = (i) => (typeof s.faces[i] === "number" ? s.faces[i] : 0);
    return [f(0), f(3), f(1), f(2)];
  }

  // A hologram on `canvas`. It stands still: { interactive } lets a finger turn it (one that
  // turned by itself drew the eye away from the game). view "top" looks straight down, nose up,
  // like the plain silhouette it replaces; bubble draws the shield faces around the ship. fps
  // caps its frame rate. It stops by itself once the canvas leaves the page.
  function create(canvas, { interactive = true, fps = 30, view = "angle", bubble = true } = {}) {
    const gl = canvas.getContext("webgl", { antialias: true, premultipliedAlpha: true, alpha: true });
    if (!gl) return null;
    gl.getExtension("OES_element_index_uint");
    const program = (vs, fs) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      return p;
    };
    const buffer = (data, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
    const shipProg = program(SHIP_VS, SHIP_FS), shProg = program(SH_VS, SH_FS);
    const u = (p, n) => gl.getUniformLocation(p, n);

    const sphere = (() => {
      const P = [], I = [], LA = 32, LO = 48;
      for (let a = 0; a <= LA; a++) for (let b = 0; b <= LO; b++) {
        const th = (a / LA) * Math.PI, ph = (b / LO) * 2 * Math.PI;
        P.push(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph));
      }
      for (let a = 0; a < LA; a++) for (let b = 0; b < LO; b++) { const i = a * (LO + 1) + b; I.push(i, i + LO + 1, i + 1, i + 1, i + LO + 1, i + LO + 2); }
      return { pos: buffer(new Float32Array(P)), idx: buffer(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER), count: I.length };
    })();

    let ship = null, shipCls = "";
    function setShip() {
      const s = current();
      const cls = s && s.holo ? s.cls : "";
      if (cls === shipCls) return;
      shipCls = cls; ship = null;
      if (!cls) return;
      model(cls).then((m) => {
        if (shipCls !== cls) return;
        let max = 0; const half = [0, 0, 0];
        for (let i = 0; i < m.pos.length; i++) { const a = Math.abs(m.pos[i]); half[i % 3] = Math.max(half[i % 3], a); max = Math.max(max, a); }
        const sc = 1 / (max || 1);
        ship = {
          pos: buffer(m.pos), nrm: buffer(m.nrm), idx: buffer(m.idx, gl.ELEMENT_ARRAY_BUFFER), count: m.idx.length,
          type: m.idx instanceof Uint32Array ? gl.UNSIGNED_INT : m.idx instanceof Uint16Array ? gl.UNSIGNED_SHORT : gl.UNSIGNED_BYTE,
          sc, rad: half.map((h) => Math.max(h * sc * 1.2 + 0.1, 0.5)), // a flat ship still gets a round bubble
        };
      }).catch(() => {});
    }

    const START = { yaw: 2.35, pitch: 0.45, dist: 3.6 }; // far enough for the longest bubble (1.3) at any angle
    const cam = { ...START };
    if (interactive) {
      // One finger turns it; data-drag keeps the deck's one-finger page swipe off it.
      canvas.dataset.drag = "";
      let p = null;
      canvas.addEventListener("pointerdown", (ev) => {
        if (p) return;
        p = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
        try { canvas.setPointerCapture(ev.pointerId); } catch { /* gone */ }
      });
      canvas.addEventListener("pointermove", (ev) => {
        if (!p || ev.pointerId !== p.id) return;
        cam.yaw -= (ev.clientX - p.x) * 0.01;
        cam.pitch = Math.max(-1.4, Math.min(1.4, cam.pitch + (ev.clientY - p.y) * 0.01));
        p.x = ev.clientX; p.y = ev.clientY;
      });
      const up = (ev) => { if (p && ev.pointerId === p.id) p = null; };
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
      canvas.addEventListener("dblclick", () => Object.assign(cam, START));
    }

    // Shield levels as drawn, easing toward the game's, and a flash on each drop.
    const level = [1, 1, 1, 1], flash = [0, 0, 0, 0];
    let seen = null;
    function stepShields(dt) {
      const game = gameShields();
      for (let i = 0; i < 4; i++) {
        flash[i] = Math.max(0, flash[i] - dt * 2.5);
        const want = game ? game[i] : 1;
        if (game && seen && game[i] < seen[i] - 0.02) flash[i] = 1;
        level[i] += (want - level[i]) * Math.min(1, dt * 6);
      }
      seen = game;
      return Boolean(game);
    }

    let colors = null;
    const readColors = () => {
      colors = {
        ship: themeColor(canvas.parentNode || document.body, "--accent", "#4fb3ff"),
        full: themeColor(canvas.parentNode || document.body, "--blue", "#4fb3ff"),
        mid: themeColor(canvas.parentNode || document.body, "--amber", "#ffbe55"),
        low: themeColor(canvas.parentNode || document.body, "--red", "#ff5f6d"),
      };
    };

    const attrib = (prog, name, buf) => { const l = gl.getAttribLocation(prog, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0); };
    function draw(now, live) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (!ship) return;
      if (!colors) readColors();
      // From above: straight down with the nose (-Z) at the top, close enough to fill the box.
      const top = view === "top";
      const eye = top ? [0, 2.7, 0] : [cam.dist * Math.cos(cam.pitch) * Math.sin(cam.yaw), cam.dist * Math.sin(cam.pitch), cam.dist * Math.cos(cam.pitch) * Math.cos(cam.yaw)];
      // A wide box shows the whole ship by height, a tall one by width.
      const asp = w / h, fov = asp >= 1 ? 0.75 : 2 * Math.atan(Math.tan(0.375) / asp);
      const vp = mul(persp(fov, asp, 0.1, 50), lookAt(eye, top ? [0, 0, -1] : [0, 1, 0])), t = now / 1000;

      // The ship: a depth pass first, so only its nearest surface glows.
      gl.useProgram(shipProg);
      gl.uniformMatrix4fv(u(shipProg, "vp"), false, vp);
      gl.uniform1f(u(shipProg, "sc"), ship.sc);
      gl.uniform3fv(u(shipProg, "eye"), eye);
      gl.uniform3fv(u(shipProg, "col"), colors.ship);
      gl.uniform1f(u(shipProg, "t"), t);
      for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
      attrib(shipProg, "p", ship.pos); attrib(shipProg, "n", ship.nrm);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ship.idx);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.BLEND);
      gl.colorMask(false, false, false, false); gl.drawElements(gl.TRIANGLES, ship.count, ship.type, 0);
      gl.colorMask(true, true, true, true); gl.depthMask(false);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      gl.drawElements(gl.TRIANGLES, ship.count, ship.type, 0);

      // The bubble, both halves, over the ship.
      if (!bubble) { gl.depthMask(true); return; }
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(shProg);
      gl.uniformMatrix4fv(u(shProg, "vp"), false, vp);
      gl.uniform3fv(u(shProg, "rad"), ship.rad);
      gl.uniform3fv(u(shProg, "eye"), eye);
      gl.uniform4fv(u(shProg, "lv"), level);
      gl.uniform4fv(u(shProg, "fl"), flash);
      gl.uniform1f(u(shProg, "t"), t);
      gl.uniform1f(u(shProg, "live"), live ? 1 : 0);
      gl.uniform3fv(u(shProg, "cFull"), live ? colors.full : colors.ship);
      gl.uniform3fv(u(shProg, "cMid"), colors.mid);
      gl.uniform3fv(u(shProg, "cLow"), colors.low);
      for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);
      attrib(shProg, "p", sphere.pos);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sphere.idx);
      gl.drawElements(gl.TRIANGLES, sphere.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }

    const onShip = () => setShip();
    const onTheme = () => { colors = null; };
    window.addEventListener("deck-ship", onShip);
    window.addEventListener("deck-theme", onTheme);
    const gap = 1000 / fps, born = performance.now();
    let last = 0, stopped = false, onPage = false;
    function stop() {
      if (stopped) return;
      stopped = true;
      window.removeEventListener("deck-ship", onShip);
      window.removeEventListener("deck-theme", onTheme);
      const lose = gl.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext(); // a browser allows only so many
    }
    function frame(now) {
      if (stopped) return;
      if (canvas.isConnected) onPage = true;
      else if (onPage || now - born > 10000) { stop(); return; } // see whileShown
      requestAnimationFrame(frame);
      if (!onPage) return;
      if (now - last < gap) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      // A hidden page or a half paged away draws nothing (kind to the battery).
      if (document.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
      draw(now, stepShields(dt));
    }
    setShip();
    load().then(setShip);
    requestAnimationFrame(frame);
    return { stop, levels: () => level.slice(), live: () => Boolean(gameShields()) };
  }

  window.DeckHolo = { create, whileShown, model };

  // ---------- the hologram widget ----------

  // The ship's hologram, big: a finger turns it. Its name above (tap: the next ship, while the
  // game names none), the four faces' levels below.
  function shipholo(e, ctx) {
    const root = ctx.make("div", "cl-cluster hl-holo");
    root.innerHTML = `<canvas class="hl-canvas"></canvas><button type="button" class="hl-name"></button><div class="hl-faces"></div><div class="hl-none"></div>`;
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", ctx.tr(e.label || "Ship hologram"));
    const name = root.querySelector(".hl-name"), faces = root.querySelector(".hl-faces"), none = root.querySelector(".hl-none");
    const FACES = [["Front", 0], ["Right", 1], ["Back", 2], ["Left", 3]];
    faces.innerHTML = FACES.map(([label]) => `<span><b>${ctx.tr(label)}</b><i></i></span>`).join("");
    const holo = create(root.querySelector("canvas"), { interactive: !ctx.editing, fps: 30 });
    // In the layout editor the ship is only drawn: a click selects the panel, it presses nothing.
    if (ctx.editing) root.querySelector("canvas").style.pointerEvents = "none";
    const paint = () => {
      const s = current();
      name.textContent = s ? DeckShips.name(s) : ctx.tr("No ship pictures");
      name.classList.toggle("auto", DeckShips.fromGame());
      name.disabled = DeckShips.fromGame() || DeckShips.list().length < 2;
      const game = gameShields();
      root.classList.toggle("live", Boolean(game));
      faces.querySelectorAll("i").forEach((el, i) => { el.textContent = game ? `${Math.round(game[FACES[i][1]] * 100)}%` : "–"; });
      none.textContent = !holo ? ctx.tr("This browser can't draw 3D") : !s ? ctx.tr("No ship pictures") : !s.holo ? ctx.tr("No hologram for this ship") : "";
    };
    name.addEventListener("click", () => { if (!ctx.editing) DeckShips.next(); });
    whileShown(root, "deck-ship", paint);
    whileShown(root, "deck-telemetry", paint);
    paint();
    load().then(paint);
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  if (DW) {
    DW.register("shipholo", {
      label: "Ship hologram", category: "shields", icon: "power-shields", spans: { small: [6, 4], large: [6, 6] }, min: [3, 3], max: [12, 8], drag: "",
      buttons: () => [], render: shipholo,
    });
  }
})();

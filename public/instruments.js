// Flight instruments from the game's telemetry: the `instruments` widget (speed arc, heading
// tape, altitude, G, boost, fuel, hull, and where you are or, in quantum travel, where you're
// going). They only show: nothing here presses a key.
//
// The PC sends the numbers ({ t: "flight" }, up to five times a second) only while this
// deck has one of these on screen: the deck asks with { t: "want", flight: true } and takes
// it back when the last one goes (a page swiped away).
//
// What the game doesn't tell reads as a dash, never as zero.
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  const DW = (typeof window !== "undefined" && window.DeckWidgets) || null;
  if (!DW || !DW.kit) return;
  const { clamp, f1, looks, arcPath, segments } = DW.kit;

  // ---------- the numbers ----------

  let data = null;     // the last { t: "flight" } while the game is read, else null
  let link = null;     // app.js's send, while connected
  let wanted = false;  // what the PC was told last
  let ticker = null;
  const views = new Set(); // { root, paint }

  const onScreen = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.right > 1 && r.left < innerWidth - 1 && r.bottom > 1 && r.top < innerHeight - 1;
  };
  function look() {
    for (const v of views) if (!v.root.isConnected) views.delete(v);
    const now = !document.hidden && [...views].some((v) => onScreen(v.root));
    if (link && now !== wanted) { wanted = now; link({ t: "want", flight: now }); }
    if (!views.size && ticker) { clearInterval(ticker); ticker = null; }
  }
  const paintAll = () => { for (const v of views) if (v.root.isConnected) v.paint(data); };
  function watch(v) {
    views.add(v);
    if (!ticker) ticker = setInterval(look, 400);
    v.paint(data);
  }

  window.DeckFlight = {
    online(send) { link = send; wanted = false; look(); },
    offline() { link = null; wanted = false; data = null; paintAll(); },
    update(msg) { data = msg.live ? msg : null; paintAll(); },
  };

  // ---------- drawing ----------

  const has = (n) => typeof n === "number" && isFinite(n);
  const DASH = "—";
  const thousands = (n) => String(Math.abs(n)).replace(/\B(?=(\d{3})+$)/g, " ");
  const whole = (n) => (has(n) ? `${n < 0 ? "−" : ""}${thousands(Math.round(n))}` : DASH);
  const level = (n) => (!has(n) ? "none" : n < 0.1 ? "low" : n < 0.25 ? "warn" : "ok");

  // Writes only what changed: five updates a second shouldn't touch the whole drawing.
  const put = (el, text) => { if (el._t !== text) { el._t = text; el.textContent = text; } };
  const attr = (el, name, value) => { if (el[`_${name}`] !== value) { el[`_${name}`] = value; el.setAttribute(name, value); } };
  const light = (list, n) => list.forEach((s, i) => { const on = i < n; if (s._on !== on) { s._on = on; s.classList.toggle("on", on); } });

  // The speed arc's full scale: what the mode flies at, or the next step up when faster.
  function scaleFor(speed, mode) {
    const top = [300, 600, 1200, 2400, 5000].filter((n) => n >= (mode === "NAV" ? 1200 : 300));
    return top.find((n) => n >= speed) || top[top.length - 1];
  }

  let nth = 0; // clip ids are per drawing: the same instruments sit on two panels

  function instruments(e, ctx) {
    const { w: W, h: H } = ctx.size;
    const tr = ctx.tr;
    const root = ctx.make("div", "cl-cluster cl-inst");
    const lk = looks();
    // Drawn 270 high and as wide as the box is for that (at least 500), then scaled to fit.
    const vh = 270, vw = Math.max(500, (vh * W) / H);
    const k = Math.min(W / vw, H / vh), oy = (H - vh * k) / 2;
    const cx = vw / 2, cy = 138, clip = `in-clip-${++nth}`;
    const tapeW = 190, tx = cx - tapeW / 2, ppd = 2.6; // canvas units per degree
    const rightX = vw - 18;

    let ticks = "";
    for (let d = -60; d <= 420; d += 5) {
      const x = f1(d * ppd), named = d % 15 === 0;
      ticks += `<path class="in-tick" d="M${x} 38v${named ? -9 : -5}"/>`;
      if (named) ticks += `<text class="in-cap" x="${x}" y="24" text-anchor="middle">${(d + 360) % 360}</text>`;
    }
    const arc = { ...lk, gap: 1 + lk.gap * 0.25 };
    const ladder = Array.from({ length: 11 }, (_, i) => `<path class="in-tick" d="M${f1(vw - 122)} ${84 + i * 9}h${i % 5 ? -7 : -13}"/>`).join("");
    const chips = (x, y, w, h, n) => {
      const each = w / n;
      return Array.from({ length: n }, (_, i) => `<path class="in-chip" d="M${f1(x + i * each + 3)} ${y}h${f1(each - 3.5)}l-3 ${h}h${f1(3.5 - each)}z"/>`).join("");
    };
    const barW = (vw - 36 - 40) / 3;
    const bars = ["h2", "qt", "hull"].map((id, i) => {
      const x = 18 + i * (barW + 20);
      return `<g class="in-bar" data-bar="${id}"><text class="in-cap" x="${f1(x)}" y="236">${tr(["Hydrogen", "Quantum fuel", "Hull"][i])}</text>
        <text class="in-num" x="${f1(x + barW)}" y="236" text-anchor="end" font-size="15"></text>${chips(x, 243, barW, 12, 16)}</g>`;
    }).join("");
    const corner = (x, y, dx, dy) => `<path class="in-frame" d="M${f1(x + dx)} ${y}H${f1(x)}V${y + dy}"/>`;

    root.innerHTML = `<svg class="cl-art in-art" viewBox="0 0 ${f1(vw)} ${vh}" aria-hidden="true">
      <defs><clipPath id="${clip}"><rect x="${f1(tx)}" y="8" width="${tapeW}" height="34"/></clipPath></defs>
      ${corner(6, 5, 14, 14)}${corner(vw - 6, 5, -14, 14)}${corner(6, 265, 14, -14)}${corner(vw - 6, 265, -14, -14)}
      <g clip-path="url(#${clip})"><g class="in-tape">${ticks}</g></g>
      <path class="in-frame" d="M${f1(tx)} 41H${f1(tx + tapeW)}"/>
      <path class="in-box" d="M${f1(cx - 25)} 8h50l6 11l-6 11h-50l-6 -11z"/>
      <text class="in-num in-heading" x="${f1(cx)}" y="25" text-anchor="middle" font-size="16"></text>
      <path class="in-frame" d="${arcPath(cx, cy + 4, 93, 152, 270, false)}${arcPath(cx, cy + 4, 93, 270, 388, false)}"/>
      ${segments(cx, cy + 4, 80, 270, 236, 34, arc, "cl-seg in-seg")}
      <text class="in-cap in-mode" x="${f1(cx)}" y="108" text-anchor="middle" font-size="13"></text>
      <text class="in-num in-speed" x="${f1(cx)}" y="155" text-anchor="middle" font-size="46"></text>
      <text class="in-cap" x="${f1(cx)}" y="173" text-anchor="middle">m/s</text>
      <text class="in-cap in-scale" x="${f1(cx + 62)}" y="205" text-anchor="start"></text>
      <text class="in-cap" x="18" y="84">${tr("G-load")}</text>
      <text class="in-num in-g" x="18" y="111" font-size="25"></text>
      <path class="in-track" d="M18 120h96"/><path class="in-gbar" d="M18 120h0"/><path class="in-peak" d="M18 115v10"/>
      <text class="in-cap in-gmax" x="18" y="139"></text>
      <text class="in-cap" x="18" y="172">${tr("Boost")}</text>
      <g class="in-boost">${chips(16, 179, 100, 10, 10)}</g>
      ${ladder}<path class="in-vsi" d="M${f1(vw - 137)} 129l-9 -5v10z"/>
      <text class="in-cap" x="${f1(rightX)}" y="84" text-anchor="end">${tr("Above ground")}</text>
      <path class="in-box" d="M${f1(vw - 118)} 108l9 -13h${f1(95)}v26h-95z"/>
      <text class="in-num in-radar" x="${f1(rightX)}" y="115" text-anchor="end" font-size="19"></text>
      <text class="in-cap in-vs" x="${f1(rightX)}" y="141" text-anchor="end"></text>
      <text class="in-cap" x="${f1(rightX)}" y="172" text-anchor="end">${tr("Sea level")}</text>
      <text class="in-num in-alt" x="${f1(rightX)}" y="190" text-anchor="end" font-size="14"></text>
      ${bars}</svg>`;

    // Place names run long, so the two top corners are text boxes that cut with an ellipsis.
    const place = (side) => {
      const el = ctx.make("div", `in-place in-${side}`, "<b></b><span></span>");
      Object.assign(el.style, { [side]: `${f1(((W - vw * k) / 2) + 18 * k)}px`, top: `${f1(oy + 10 * k)}px`, width: `${f1((tx - 32) * k)}px`, fontSize: `${f1(clamp(12.5 * k, 9, 18))}px` });
      root.appendChild(el);
      return { big: el.querySelector("b"), small: el.querySelector("span"), el };
    };
    const where = place("left"), law = place("right");

    const q = (s) => root.querySelector(s);
    const segs = [...root.querySelectorAll(".in-seg")], boost = [...root.querySelectorAll(".in-boost .in-chip")];
    const tape = q(".in-tape"), gbar = q(".in-gbar"), peak = q(".in-peak"), vsi = q(".in-vsi");
    const els = Object.fromEntries(["heading", "mode", "speed", "scale", "g", "gmax", "radar", "vs", "alt"].map((n) => [n, q(`.in-${n}`)]));
    const bar = [...root.querySelectorAll(".in-bar")].map((g) => ({ id: g.dataset.bar, g, num: g.querySelector(".in-num"), chips: [...g.querySelectorAll(".in-chip")] }));
    const G_FULL = 12; // the G bar's right end

    const paint = (d) => {
      const f = (d && d.flight) || {}, loc = (d && d.location) || null;
      root.classList.toggle("off", !(d && d.flight));
      put(els.heading, has(f.heading) ? `${String(Math.round(f.heading) % 360).padStart(3, "0")}°` : DASH);
      attr(tape, "transform", `translate(${f1(cx - (has(f.heading) ? f.heading : 0) * ppd)} 0)`);
      const top = scaleFor(f.speed || 0, f.mode);
      put(els.speed, whole(f.speed));
      attr(els.speed, "font-size", (f.speed || 0) >= 1000 ? "33" : "46"); // wide display fonts would reach the arc
      put(els.scale, has(f.speed) ? String(top) : "");
      light(segs, has(f.speed) ? Math.round((segs.length * Math.min(f.speed, top)) / top) : 0);
      put(els.mode, !d ? tr("No telemetry") : !d.flight ? tr("No ship") : f.mode || "");
      els.mode.classList.toggle("spooling", Boolean(f.mode) && f.spooled === false);
      put(els.g, has(f.g) ? f.g.toFixed(1) : DASH);
      put(els.gmax, has(f.gMax) ? `${tr("peak")} ${f.gMax.toFixed(1)}` : "");
      attr(gbar, "d", `M18 120h${f1((96 * clamp(f.g || 0, 0, G_FULL)) / G_FULL)}`);
      attr(peak, "transform", `translate(${f1((96 * clamp(f.gMax || 0, 0, G_FULL)) / G_FULL)} 0)`);
      light(boost, has(f.boost) ? Math.round(f.boost * boost.length) : 0);
      // Altitude only means something near a planet or moon; in space the game leaves it out.
      const near = has(f.alt);
      put(els.radar, near && has(f.radar) ? `${whole(f.radar)} m` : DASH);
      put(els.alt, near ? `${whole(f.alt)} m` : DASH);
      const vs = has(f.vs) ? Math.round(f.vs) : null;
      put(els.vs, !near || vs === null ? "" : `${vs > 0 ? "▲ " : vs < 0 ? "▼ " : ""}${thousands(vs)} m/s`);
      attr(vsi, "transform", `translate(0 ${f1(near ? -clamp(vs || 0, -50, 50) * 0.9 : 0)})`);
      for (const b of bar) {
        const n = f[b.id], lv = level(n);
        put(b.num, has(n) ? `${Math.round(n * 100)}%` : DASH);
        if (b.g.dataset.level !== lv) b.g.dataset.level = lv;
        light(b.chips, has(n) ? Math.ceil(n * b.chips.length - 0.01) : 0);
      }
      const names = (loc && loc.places) || [];
      const jump = d && d.quantum && d.quantum.to ? d.quantum : null;
      where.el.classList.toggle("jump", Boolean(jump));
      if (jump) {
        const s = has(jump.eta) ? Math.max(0, Math.round(jump.eta)) : null;
        const far = !has(jump.left) ? "" : jump.left >= 1e9 ? `${(jump.left / 1e9).toFixed(1)} Gm` : `${whole(jump.left / 1000)} km`;
        put(where.big, `▸ ${jump.to}`);
        put(where.small, [s === null ? "" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`, far].filter(Boolean).join(" · ") || tr("Destination"));
      } else {
        put(where.big, names.length ? names[names.length - 1] : "");
        put(where.small, names.slice(0, -1).join(" › "));
      }
      put(law.big, (loc && loc.law) || "");
      put(law.small, loc && loc.armistice ? tr("Armistice zone") : "");
    };
    watch({ root, paint });
    if (ctx.editing) ctx.place(root, e);
    root.setAttribute("role", "img");
    root.setAttribute("aria-label", tr(e.label || "Flight instruments"));
    return root;
  }

  DW.register("instruments", {
    label: "Flight instruments", category: "flight", icon: "speed", spans: { small: [6, 3], large: [6, 3] }, min: [5, 2], max: [12, 6],
    drag: "", buttons: () => [], render: instruments,
  });
})();

// The Pilot screen (layouts/pilot.json): one tablet for flying. The ship's hologram in the
// middle on its compass, with speed, altitude and the shields around it; the reactor's power
// units on the left, gear and the rest on the right.
//
// Buttons are the deck's own (ctx.hudButton, the gear lever, the eject slider). Two parts are
// this file's: the power columns and the shield walls. Both keep the deck's rule: one step the
// finger makes is one tap of one button, through ctx.D.tapStep().
//
// Power: the game tells which systems are on, but not how many units each has, so a column
// shows the units this deck sent, starting from what "Match the game" was told. Coolers, radar
// and life support have no keys in the game: their columns only count toward the reactor.
// How many units a ship's systems take comes from ship-power.json (tools/make-ship-power.js).
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  const DW = (typeof window !== "undefined" && window.DeckWidgets) || null;
  if (!DW) return;

  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const has = (n) => typeof n === "number" && isFinite(n);
  const DASH = "—";
  const whole = (n) => (has(n) ? `${n < 0 ? "−" : ""}${String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g, " ")}` : DASH);
  const put = (el, text) => { if (el && el._t !== text) { el._t = text; el.textContent = text; } };

  // The design's size; the screen is drawn at it and scaled to the box, which may be wider or
  // taller than that (the middle takes the rest).
  const DESIGN = { w: 1312, h: 706 };
  const COLORS = { weapons: "#2f7bff", thrusters: "#5fa8ff", shields: "#6fdcff", coolers: "#3f93d8", radar: "#9fd0ff", life: "#d6ecff" };

  // A color of the design in the maker's two tones, as pilot.css has them (--sh and so on).
  let toned = new Map(), tonedFor = null;
  function tone(hex) {
    const theme = document.documentElement.dataset.theme || "";
    if (theme !== tonedFor) { tonedFor = theme; toned = new Map(); }
    if (toned.has(hex)) return toned.get(hex);
    const css = getComputedStyle(document.documentElement), v = (name, or) => { const n = parseFloat(css.getPropertyValue(name)); return has(n) ? n : or; };
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), lo = Math.min(r, g, b), l = (hi + lo) / 2, d = hi - lo;
    const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0, hue = !d ? 211 : 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4);
    const plate = l <= 0.425 || sat < 0.45;
    const H = ((v(plate ? "--sh" : "--ah", 211) + (hue - 211) * (plate ? 1 : v("--ad", 1))) % 360 + 360) % 360, S = Math.min(1, sat * v(plate ? "--ss" : "--as", 1)), L = Math.min(1, l * (l <= 0.425 ? v("--sl", 1) : !plate && l < 0.9 ? v("--al", 1) : 1));
    const part = (n) => { const k = (n + H / 30) % 12; return L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    const out = `#${[0, 8, 4].map((n) => Math.round(part(n) * 255).toString(16).padStart(2, "0")).join("")}`;
    toned.set(hex, out);
    return out;
  }
  const rgb = (hex) => { const t = tone(hex); return [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16) / 255); };

  let table = null, loading = null;
  const loadTable = () => {
    if (!loading) loading = fetch("ship-power.json").then((r) => (r.ok ? r.json() : null)).then((j) => { table = (j && j.ships) || {}; }).catch(() => { table = {}; loading = null; });
    return loading;
  };
  // A ship with no row (a new one): a middling one, so the columns still step.
  const PLAIN = { total: 20, weapons: [0, 4], thrusters: [1, 6], shields: [1, 6], coolers: [1, 6], radar: [1, 4], life: [1, 2] };

  // How many units each system has, per ship, in the columns' order (the game doesn't tell).
  // Every deck of this PC counts the same: a change goes to the others through it. Kept on the
  // device too, for after a restart.
  const ORDER = ["weapons", "thrusters", "shields", "coolers", "radar", "life"];
  // The stock ship's, from the table, then what the player set for it: modules swapped in the
  // ship give other numbers, which the game doesn't tell (units.lim, set while matching).
  const limits = (cls) => {
    const base = (table && table[cls]) || PLAIN, o = units.lim(cls);
    if (!o) return base;
    const out = { ...base };
    if (Number.isInteger(o.total) && o.total > 0) out.total = o.total;
    for (const k of ORDER) if (Number.isInteger(o[k])) out[k] = [Math.min((base[k] || [0, 0])[0], o[k]), o[k]];
    return out;
  };
  const units = (() => {
    const KEY = "ship-units";
    let all = {}, link = null;
    try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* private mode, or the layout editor */ }
    const tell = () => window.dispatchEvent(new Event("deck-units"));
    return {
      get(cls) {
        const id = cls || "unknown";
        if (!all[id] || !Array.isArray(all[id].lv) || all[id].lv.length !== ORDER.length) all[id] = { lv: ORDER.map((k) => (limits(cls)[k] || [0, 0])[0]), set: false };
        return all[id];
      },
      // What the player set for this ship ({ total, weapons: max, ... }), or null.
      lim(cls) { const u = all[cls || "unknown"]; return (u && u.lim) || null; },
      save(cls) {
        try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* private mode */ }
        const u = all[cls || "unknown"];
        if (link && u) link({ t: "units", ship: cls || "unknown", lv: u.lv, set: u.set, lim: u.lim || null });
        tell();
      },
      update(ships) { for (const [id, u] of Object.entries(ships || {})) if (u && Array.isArray(u.lv)) all[id] = { lv: u.lv.slice(), set: u.set === true, ...(u.lim && typeof u.lim === "object" ? { lim: { ...u.lim } } : {}) }; tell(); },
      link(send) { link = send; },
    };
  })();
  if (typeof window !== "undefined") window.DeckUnits = units;

  const shipClass = () => {
    const t = window.DeckTelemetry;
    const s = window.DeckShips && window.DeckShips.current();
    return (t && t.shipClass) || (s && s.cls) || "";
  };
  const shipOn = (root, event, fn) => { if (window.DeckHolo) window.DeckHolo.whileShown(root, event, fn); };

  // The parts of the screen the player can move (the layout editor's "Parts"): to the other
  // side, up or down, or hidden. The layout keeps them as `arrange`: { left: [ids], right: [ids],
  // hidden: [ids] }; without it every part is where it was drawn. Engage Quantum sits in the
  // Controls page until it's given a side of its own.
  const BLOCKS = [
    { id: "budget", label: "Power units free", side: "left" },
    { id: "columns", label: "Power columns", side: "left" },
    { id: "assists", label: "Flight assists", side: "left" },
    { id: "ready", label: "Flight Ready", side: "right" },
    { id: "controls", label: "Controls", side: "right" },
    { id: "engage", label: "Engage Quantum", side: "right", free: true },
  ];
  function arrangement(e) {
    const a = (e && e.arrange) || {}, sides = { left: [], right: [] }, seen = new Set();
    for (const side of ["left", "right"]) for (const id of Array.isArray(a[side]) ? a[side] : []) {
      if (BLOCKS.some((b) => b.id === id) && !seen.has(id)) { sides[side].push(id); seen.add(id); }
    }
    for (const b of BLOCKS) if (!seen.has(b.id) && !b.free) sides[b.side].push(b.id);
    return { sides, hidden: new Set(Array.isArray(a.hidden) ? a.hidden : []), engage: seen.has("engage") };
  }
  // Puts the drawn parts where the arrangement says: appending a part again moves it.
  function arrange(arr, left, right, engage) {
    const lc = [...left.children], rc = [...right.children];
    const els = { budget: lc.slice(0, 2), columns: lc.slice(2, 4), assists: lc.slice(4), ready: rc.slice(0, 1), controls: rc.slice(1) };
    if (engage) els.engage = [engage];
    for (const [side, box] of [["left", left], ["right", right]]) for (const id of arr.sides[side]) for (const el of els[id] || []) box.appendChild(el);
    for (const [id, list] of Object.entries(els)) for (const el of list) el.style.display = arr.hidden.has(id) ? "none" : "";
  }

  // The deck's button without the theme's animations: the light bar and the word tell enough.
  // Timed and armed buttons keep theirs, which show how long the key is held.
  const makeKey = (ctx) => (def, cls = "") => {
    const s = def.state && def.state.display !== "label" && def.state.set === undefined ? { state: { ...def.state, on: def.state.on || "On", off: def.state.off || "Off" } } : {};
    const anim = def.mode === "timed" || def.mode === "hold" ? {} : { anim: "flash" };
    const b = ctx.hudButton({ ...def, ...anim, ...s }, "std");
    b.classList.add("pl-key", ...cls.split(" ").filter(Boolean));
    return b;
  };
  // The power columns and the shields' + and - in the middle are different layout items now:
  // the columns say how to step the shields, and the middle asks.
  const powerApi = { el: null, step: null };

  function pilot(e, ctx) {
    const { tr, D } = ctx;
    const { w: W, h: H } = ctx.size;
    const k = Math.min(W / DESIGN.w, H / DESIGN.h) || 1;
    const root = ctx.make("div", "pl-root");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", tr(e.label || "Pilot"));
    const stage = ctx.make("div", "pl-stage");
    Object.assign(stage.style, { width: `${W / k}px`, height: `${H / k}px`, transform: `scale(${k})` });
    root.appendChild(stage);
    stage.innerHTML = `<section class="pl-left"></section><section class="pl-mid"></section><section class="pl-right"></section>`;
    const [left, mid, right] = stage.children;
    const mem = ctx.mem(e);

    const key = makeKey(ctx);

    const arr = arrangement(e), apart = arr.engage || arr.hidden.has("engage");
    let engage = null;
    if (apart) { engage = ctx.hudButton({ ...e.engage, anim: "charge" }, "std"); engage.classList.add("pl-engage"); }
    powerPart(e, ctx, left, mem, key);
    middlePart(e, ctx, mid, key);
    rightPart(e, ctx, right, mem, key, apart);
    arrange(arr, left, right, engage);
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  // The Pilot screen's left and middle as one build for splitScreen (the right is its own
  // items: Flight Ready, Engage Quantum and the pages): the power columns, assists and
  // tools, and the compass with its numbers.
  function pilotBase(e, ctx) {
    const root = ctx.make("div", "pl-root");
    const stage = ctx.make("div", "pl-stage");
    Object.assign(stage.style, { width: `${ctx.size.w}px`, height: `${ctx.size.h}px` });
    root.appendChild(stage);
    stage.innerHTML = `<section class="pl-left"></section><section class="pl-mid"></section><section class="pl-right"></section>`;
    const [left, mid] = stage.children;
    const key = makeKey(ctx);
    powerPart(e, ctx, left, ctx.mem(e), key);
    middlePart(e, ctx, mid, key);
    return root;
  }

  // ---------- power ----------

  function powerPart(e, ctx, box, mem, key, opts = {}) {
    const { tr, D } = ctx;
    box.innerHTML = `<div class="pl-budget"><b></b><span></span></div><div class="pl-cells"></div><div class="pl-cols"></div><div class="pl-tools"></div><div class="pl-grid2"></div>`;
    const [budget, cells, cols, tools, assists] = box.children;
    // While matching, the reactor's units and each column's blocks can be set, for a ship whose
    // modules aren't the stock ones. They're kept for this ship, and shared with the other decks.
    const adjust = (label, fewer, more) => {
      const g = ctx.make("span", "pl-lim");
      g.innerHTML = "<button type=\"button\">−</button><button type=\"button\">+</button>";
      const [a, b] = g.children;
      const fw = tr("Fewer units") + (label ? ` (${tr(label)})` : ""), mo = tr("More units") + (label ? ` (${tr(label)})` : "");
      a.title = fw; a.setAttribute("aria-label", fw); b.title = mo; b.setAttribute("aria-label", mo);
      a.addEventListener("click", fewer); b.addEventListener("click", more);
      return g;
    };
    if (opts.assists === false) assists.remove(); else assists.append(...(e.assists || []).map((d) => key(d)));
    const match = ctx.make("button", "pl-tool");
    match.type = "button";
    tools.append(match, key({ ...e.reset, label: "Default" }, "pl-tool"));
    const stockBtn = ctx.make("button", "pl-tool pl-stock");
    stockBtn.type = "button"; stockBtn.textContent = tr("Stock limits");
    tools.appendChild(stockBtn);

    let cls = null, lim = PLAIN, matching = false;
    const defs = e.power;
    const mine = () => units.get(cls);
    const save = () => units.save(cls); // paints too, through "deck-units"
    const used = (p) => p.lv.reduce((n, v) => n + v, 0);
    const columns = [];
    budget.insertBefore(adjust("Reactor units", () => total(-1), () => total(1)), budget.lastChild);

    // The player's own limits for this ship: how many blocks a column has, and the reactor's units.
    const limit = (i, by) => {
      const p = mine(), key = defs[i].key, [min, max] = lim[key] || [0, 0];
      const to = Math.max(Math.max(0, min), Math.min(30, max + by));
      if (to === max) { shake(columns[i]); return; }
      (p.lim = p.lim || {})[key] = to;
      if (p.lv[i] > to) p.lv[i] = to;
      save();
    };
    const total = (by) => { const p = mine(), to = Math.max(1, Math.min(99, lim.total + by)); (p.lim = p.lim || {}).total = to; save(); };
    const stock = () => {
      const p = mine();
      delete p.lim;
      const back = limits(cls);
      defs.forEach((d, i) => { p.lv[i] = Math.min(p.lv[i], (back[d.key] || [0, 0])[1]); });
      save();
    };
    stockBtn.addEventListener("click", stock);

    const paint = () => {
      lim = limits(cls);
      const p = mine(), free = lim.total - used(p);
      stockBtn.hidden = !p.lim || !Object.keys(p.lim).length;
      put(budget.firstChild, free > 0 ? tr("{0} units free", String(free)) : tr("All units in use"));
      put(budget.lastChild, tr("{0} from the reactor", String(lim.total)));
      cells.innerHTML = defs.map((d, i) => `<i style="background:${tone(COLORS[d.key])}"></i>`.repeat(p.lv[i])).join("") + "<i></i>".repeat(Math.max(0, free));
      columns.forEach((c, i) => {
        const [min, max] = lim[defs[i].key] || [0, 0];
        c.num.innerHTML = `${p.lv[i]}<small>/${max}</small>`;
        c.col.hidden = !max && !matching;
        c.stack.setAttribute("aria-valuenow", String(p.lv[i]));
        c.stack.setAttribute("aria-valuemax", String(max));
        if (c.stack.childElementCount !== max) c.stack.innerHTML = "<i></i>".repeat(max);
        [...c.stack.children].forEach((b, n) => { b.className = `${n < p.lv[i] ? "on" : ""}${n < min ? " min" : ""}`; });
        c.col.classList.toggle("fixed", !defs[i].up && !matching);
      });
      box.classList.toggle("matching", matching);
      match.textContent = tr(matching ? "Done" : "Match the game");
      match.classList.toggle("asks", !p.set && !matching);
    };
    const shake = (c) => { c.stack.classList.remove("no"); void c.stack.offsetWidth; c.stack.classList.add("no"); budget.classList.add("no"); setTimeout(() => budget.classList.remove("no"), 600); };

    // One unit up or down: one tap of the column's button. Returns whether it counted.
    const last = {};
    const step = (i, dir) => {
      const p = mine(), d = defs[i], c = columns[i], [min, max] = lim[d.key] || [0, 0];
      const to = clamp(p.lv[i] + dir, min, max);
      if (dir > 0 && to !== p.lv[i] && used(p) >= lim.total) { shake(c); return false; }
      if (matching) { p.lv[i] = to; save(); return true; }
      if (!d.up) { D.toast("Only the game's own screen can change this"); shake(c); return false; }
      const btn = dir > 0 ? d.up : d.down;
      // At the end of the column the tap still goes: if the two had drifted apart, the game
      // catches up there.
      if (!D.tapStep(btn)) return false;
      if (to !== p.lv[i]) { last[btn.id] = { i, dir }; p.lv[i] = to; save(); }
      return true;
    };

    defs.forEach((d, i) => {
      const col = ctx.make("div", "pl-col", `<div class="pl-num"></div><div class="pl-stack" role="slider" tabindex="0"></div>`);
      col.style.setProperty("--c", tone(COLORS[d.key]));
      const stack = col.lastChild;
      col.insertBefore(adjust(d.label, () => limit(i, -1), () => limit(i, 1)), stack);
      stack.setAttribute("aria-label", tr(d.label));
      stack.dataset.drag = "y";
      col.appendChild(d.toggle ? key({ ...d.toggle, label: d.label, icon: undefined, anim: undefined }, "pl-name") : lampName(ctx, d));
      cols.appendChild(col);
      columns.push({ col, num: col.firstChild, stack });
      // A tap steps once toward where it landed; a drag steps once for every block passed.
      let g = null;
      stack.addEventListener("pointerdown", (ev) => {
        if (g || ctx.editing || ctx.swiping()) return;
        g = { id: ev.pointerId, y: ev.clientY, done: 0, at: 0 };
        try { stack.setPointerCapture(ev.pointerId); } catch { /* gone */ }
      });
      stack.addEventListener("pointermove", (ev) => {
        if (!g || ev.pointerId !== g.id) return;
        const per = stack.getBoundingClientRect().height / Math.max(1, stack.childElementCount);
        const want = Math.trunc((g.y - ev.clientY) / per), now = performance.now();
        if (want === g.done || now - g.at < ctx.steps.GAP_MS) return;
        const dir = want > g.done ? 1 : -1;
        g.at = now; g.done += dir; g.moved = true;
        step(i, dir);
      });
      const end = (ev) => {
        if (!g || ev.pointerId !== g.id) return;
        const was = g; g = null;
        if (ev.type !== "pointerup" || was.moved || ctx.swiping()) return;
        const r = stack.getBoundingClientRect();
        const at = Math.ceil(((r.bottom - ev.clientY) / r.height) * stack.childElementCount);
        step(i, at > mine().lv[i] ? 1 : -1);
      };
      stack.addEventListener("pointerup", end);
      stack.addEventListener("pointercancel", end);
      stack.addEventListener("keydown", (ev) => {
        const dir = { ArrowUp: 1, ArrowDown: -1 }[ev.key];
        if (dir && !ev.repeat) { ev.preventDefault(); step(i, dir); }
      });
    });
    // A press the PC skipped (the game not in front) takes its unit back.
    D.bindControl(cols, {
      ids: defs.flatMap((d) => (d.up ? [d.up.id, d.down.id] : [])),
      deny(id) {
        const l = last[id];
        if (!l) return;
        delete last[id];
        mine().lv[l.i] -= l.dir; save(); shake(columns[l.i]);
      },
    });
    match.addEventListener("click", () => { matching = !matching; if (!matching) { mine().set = true; save(); } else paint(); });
    // The game's own default spread isn't known, so after it the columns ask to be matched.
    ctx.follow(e.reset.id, () => { mine().set = false; save(); });

    const ship = () => {
      const now = shipClass();
      if (now === cls && table) return;
      cls = now;
      lim = limits(cls);
      paint();
    };
    powerApi.el = box; powerApi.step = (dir) => step(defs.findIndex((d) => d.key === "shields"), dir);
    shipOn(box, "deck-units", paint);
    shipOn(box, "deck-ship", ship);
    shipOn(box, "deck-telemetry", ship);
    ship();
    loadTable().then(() => { cls = null; ship(); });
  }
  // The name under a column without keys, lit while the game says the system runs.
  function lampName(ctx, d) {
    const el = ctx.make("div", "pl-lamp");
    el.textContent = ctx.tr(d.label);
    if (d.group) ctx.D.bindControl(el, { group: d.group, show: (on) => el.classList.toggle("on", Boolean(on)) });
    return el;
  }

  // ---------- the middle: numbers, hologram, shields ----------

  function middlePart(e, ctx, box, key) {
    const { tr, D } = ctx;
    box.innerHTML = `<canvas class="pl-ov"></canvas><canvas class="pl-gl"></canvas>
      <div class="pl-modes"></div>
      <div class="pl-n tl"><b data-o="speed"></b><span>m/s</span></div>
      <div class="pl-n tr"><b data-o="radar"></b><span>${tr("m above ground")}</span></div>
      <div class="pl-n bl"><b data-o="g"></b><span data-o="gmax"></span></div>
      <div class="pl-n br"><b data-o="vs"></b><span data-o="vsw"></span></div>
      <div class="pl-jump"></div>
      <div class="pl-shp" role="group"><button type="button" aria-label="${tr("Shields −")}">−</button><span>${tr("Shields")} <b></b></span><button type="button" aria-label="${tr("Shields +")}">+</button></div>
      <div class="pl-tanks">${[["h2", "Hydrogen"], ["qt", "Quantum fuel"], ["boost", "Boost"], ["hull", "Hull"]].map(([id, label]) => `<div data-t="${id}"><span>${tr(label)}</span><b></b><i></i></div>`).join("")}</div>`;
    box.querySelector(".pl-modes").append(...e.modes.map((d) => key({ ...d, icon: undefined, anim: undefined }, "pl-mode")));
    // Which mode is on: the same state group lights neither button by itself (SCM is "not NAV").
    const modes = box.querySelector(".pl-modes");
    modes.lastChild.classList.add("nav");
    D.bindControl(modes, { group: "nav-mode", show: (on) => [...modes.children].forEach((b, i) => b.classList.toggle("sel", on === (i === 1))) });
    const [less, more] = box.querySelectorAll(".pl-shp button");
    const stepShield = (dir) => { if (powerApi.step && powerApi.el && powerApi.el.isConnected) powerApi.step(dir); else D.toast("Add the power columns to this screen to use this"); };
    less.addEventListener("click", () => stepShield(-1));
    more.addEventListener("click", () => stepShield(1));
    // The pill: the shields' units, as this deck counts them.
    const pillB = box.querySelector(".pl-shp b");
    const pillPaint = () => { const cls = shipClass(), p = units.get(cls), lim = limits(cls), i = ORDER.indexOf("shields"); put(pillB, `${p.lv[i]} / ${(lim.shields || [0, 0])[1]}`); };
    for (const ev of ["deck-units", "deck-ship", "deck-telemetry"]) shipOn(box, ev, pillPaint);
    loadTable().then(pillPaint); pillPaint();
    const out = Object.fromEntries([...box.querySelectorAll("[data-o]")].map((n) => [n.dataset.o, n]));
    const tanks = [...box.querySelectorAll("[data-t]")], jump = box.querySelector(".pl-jump");
    const flight = { heading: null, speed: null, top: 300, nav: false };

    const paint = (d) => {
      const f = (d && d.flight) || {}, near = has(f.alt);
      flight.heading = has(f.heading) ? f.heading : null;
      flight.speed = has(f.speed) ? f.speed : null;
      flight.nav = f.mode === "NAV";
      flight.top = [300, 600, 1200, 2400, 5000].find((n) => n >= Math.max(f.speed || 0, flight.nav ? 1200 : 300)) || 5000;
      put(out.speed, whole(f.speed));
      put(out.radar, near ? whole(f.radar) : DASH);
      put(out.g, has(f.g) ? `${f.g.toFixed(1)} G` : DASH);
      put(out.gmax, has(f.gMax) ? `${tr("peak")} ${f.gMax.toFixed(1)} G` : tr("G-load"));
      const vs = near && has(f.vs) ? Math.round(f.vs) : null;
      put(out.vs, vs === null ? DASH : `${vs > 0 ? "+" : vs < 0 ? "−" : ""}${Math.abs(vs)} m/s`);
      put(out.vsw, tr(vs === null ? "vertical speed" : vs < 0 ? "descending" : vs > 0 ? "climbing" : "level"));
      for (const t of tanks) {
        const n = f[t.dataset.t];
        put(t.children[1], has(n) ? `${Math.round(n * 100)}%` : DASH);
        t.dataset.level = !has(n) ? "none" : n < 0.1 ? "low" : n < 0.25 ? "warn" : "ok";
        t.style.setProperty("--v", `${has(n) ? Math.round(n * 100) : 0}%`);
      }
      const q = (d && d.quantum) || null, s = q && has(q.eta) ? Math.max(0, Math.round(q.eta)) : null;
      put(jump, q && q.to ? `▸ ${q.to}${s === null ? (has(q.ready) ? `, ${Math.round(q.ready * 100)}%` : "") : `, ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}` : "");
    };
    if (window.DeckFlight) window.DeckFlight.watch({ root: box, paint }); else paint(null);

    // Walls in the order the game sends the faces: front, back, left, right.
    const sh = e.shields, faces = [sh.front, sh.back, sh.left, sh.right], names = ["Front", "Back", "Left", "Right"].map((n) => tr(n));
    const scene = window.DeckHolo ? hologram(box.querySelector(".pl-gl"), box.querySelector(".pl-ov"), { flight, names, compass: ["N", "E", "S", "W"].map((c) => tr(`compass ${c}`).replace("compass ", "")) }) : null;
    // In the layout editor the ship is only drawn: a click selects the panel, it presses nothing.
    if (scene && ctx.editing) for (const c of box.querySelectorAll(".pl-gl, .pl-ov")) c.style.pointerEvents = "none";
    if (!scene || ctx.editing) return;
    D.bindControl(box.querySelector(".pl-gl"), { ids: [...faces, sh.reset].map((b) => b.id), deny: () => scene.hit(-1) });
    scene.onTap((i) => { if (!ctx.swiping() && D.tapStep(i === 4 ? sh.reset : faces[i])) scene.hit(i); });
  }

  // ---------- the hologram on its compass ----------

  const SHIP_VS = "attribute vec3 p,n;uniform mat4 m;uniform vec3 e;varying vec3 vn,vv;varying float y;void main(){vn=n;vv=e-p;y=p.y;gl_Position=m*vec4(p,1.);}";
  const SHIP_FS = "precision mediump float;varying vec3 vn,vv;varying float y;uniform vec3 c;void main(){float f=1.-abs(dot(normalize(vn),normalize(vv)));float a=(.14+.95*pow(f,1.9))*(.84+.16*sin(y*9.));gl_FragColor=vec4(c*a,a*.85);}";
  const WALL_VS = "attribute vec4 p;uniform mat4 m;varying float h;void main(){h=p.w;gl_Position=m*vec4(p.xyz,1.);}";
  const WALL_FS = "precision mediump float;varying float h;uniform vec4 c;void main(){gl_FragColor=vec4(c.rgb*c.a*h,c.a*h);}";
  const FLOOR = -8, RX = 27, RZ = 31, FACE_AT = [0, 180, -90, 90];
  const rad = (d) => (d * Math.PI) / 180;

  // A plain dart for a ship without a model, so the shields and the compass still have a ship.
  function dart() {
    const v = { nose: [0, 0, -24], l: [-14, -1, 16], r: [14, -1, 16], top: [0, 4, 10], tail: [0, 0, 11], bot: [0, -3, 8] };
    const tris = [["nose", "top", "l"], ["nose", "r", "top"], ["top", "tail", "l"], ["top", "r", "tail"], ["nose", "l", "bot"], ["nose", "bot", "r"], ["bot", "l", "tail"], ["bot", "tail", "r"]];
    const pos = [], nrm = [];
    for (const t of tris) {
      const [a, b, c] = t.map((n) => v[n]), u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]);
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
      for (const q of [a, b, c]) { pos.push(...q); nrm.push(...n.map((x) => x / l)); }
    }
    return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx: new Uint16Array(pos.length / 3).map((_, i) => i) };
  }
  // Centered, and as long as the compass has room for.
  function fitted(m) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < m.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], m.pos[i]); hi[i % 3] = Math.max(hi[i % 3], m.pos[i]); }
    const s = 24.2 / Math.max(...hi.map((h, i) => (h - lo[i]) / 2), 1e-6), out = new Float32Array(m.pos.length);
    for (let i = 0; i < out.length; i++) out[i] = (m.pos[i] - (lo[i % 3] + hi[i % 3]) / 2) * s;
    return { ...m, pos: out };
  }

  // With `tactical` it's seen from above, nose up, with the side a hit came from marked on the
  // floor instead of the compass; onHit(i) hears which shield just dropped. With `beams` it's seen
  // from behind, and beams(cx, pj, seconds) draws on the floor in the compass's place.
  function hologram(cv, ov, { flight = {}, names, compass = null, tactical = false, beams = null, onHit = () => {} }) {
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true });
    const cx = ov.getContext("2d");
    if (!gl || !cx) return null;
    gl.getExtension("OES_element_index_uint");
    const program = (vs, fs) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); }
      gl.linkProgram(p);
      return p;
    };
    const shipP = program(SHIP_VS, SHIP_FS), wallP = program(WALL_VS, WALL_FS);
    const buffer = (data, target = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(target, b); gl.bufferData(target, data, gl.STATIC_DRAW); return b; };
    const attrib = (p, name, buf, n) => { const l = gl.getAttribLocation(p, name); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
    const u = (p, n) => gl.getUniformLocation(p, n);
    const walls = FACE_AT.map((at) => {
      const o = [];
      for (let i = 0; i <= 24; i++) { const a = rad(at - 36 + i * 3), x = Math.sin(a) * RX, z = -Math.cos(a) * RZ; o.push(x, -6, z, 1, x * 1.02, 7, z * 1.02, 0.12); }
      return buffer(new Float32Array(o));
    });

    let ship = null, shown = null;
    const use = (m) => {
      const f = fitted(m);
      if (ship) for (const b of [ship.pos, ship.nrm, ship.idx]) gl.deleteBuffer(b);
      ship = { pos: buffer(f.pos), nrm: buffer(f.nrm), idx: buffer(f.idx, gl.ELEMENT_ARRAY_BUFFER), count: f.idx.length, type: f.idx instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
    };
    const setShip = () => {
      const s = window.DeckShips.current(), cls = s && s.holo ? s.cls : "";
      if (cls === shown) return;
      shown = cls;
      if (!cls) { use(dart()); return; }
      window.DeckHolo.model(cls).then((m) => { if (shown === cls) use(m); }).catch(() => { if (shown === cls) use(dart()); });
    };
    window.DeckHolo.whileShown(cv, "deck-ship", setShip);
    setShip();
    window.DeckShips.load().then(setShip);

    // One finger turns the ship; a tap on a wall or the ship goes to onTap.
    const cam = tactical ? { yaw: 0, pitch: 1 } : beams ? { yaw: 0, pitch: 0.52 } : { yaw: 0.62, pitch: 0.5 };
    let drag = null, tap = () => {}, project = null, lit = { i: -1, at: 0 };
    cv.dataset.drag = "";
    cv.addEventListener("pointerdown", (ev) => {
      if (drag) return;
      drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, yaw: cam.yaw, pitch: cam.pitch, moved: false };
      try { cv.setPointerCapture(ev.pointerId); } catch { /* gone */ }
    });
    cv.addEventListener("pointermove", (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 10) return;
      drag.moved = true;
      cam.yaw = drag.yaw + dx * 0.008;
      cam.pitch = clamp(drag.pitch + dy * 0.006, 0.12, 1.45);
    });
    const lift = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const was = drag; drag = null;
      if (was.moved || ev.type !== "pointerup" || !project) return;
      const r = cv.getBoundingClientRect();
      const i = partAt((ev.clientX - r.left) / r.width * cv.clientWidth, (ev.clientY - r.top) / r.height * cv.clientHeight);
      if (i !== null) tap(i);
    };
    cv.addEventListener("pointerup", lift);
    cv.addEventListener("pointercancel", lift);

    // What's under a point: 4 for the ship, a wall's number (the nearest one), or null.
    function partAt(x, y) {
      const c = project(0, 0, 0), size = Math.abs(project(RX, 0, 0)[0] - c[0]) + Math.abs(project(0, 0, RZ)[0] - c[0]);
      if (tactical) {
        // From above the walls are thin: the whole quarter around the ship counts as its side.
        const rx = Math.abs(project(RX, 0, 0)[0] - c[0]), ry = Math.abs(project(0, 0, -RZ)[1] - project(0, 0, RZ)[1]) / 2;
        const px = (x - c[0]) / rx, py = (y - c[1]) / ry, far = Math.hypot(px, py);
        if (far < 0.55) return 4;
        if (far > 1.6) return null;
        return Math.abs(py) > Math.abs(px) ? (py < 0 ? 0 : 1) : px < 0 ? 2 : 3;
      }
      if (Math.hypot(x - c[0], (y - c[1]) * 1.5) < size * 0.32) return 4;
      const found = FACE_AT.map((at, i) => {
        const p = [];
        for (let n = 0; n <= 12; n++) { const a = rad(at - 36 + n * 6); p.push(project(Math.sin(a) * RX, -6, -Math.cos(a) * RZ)); }
        for (let n = 12; n >= 0; n--) { const a = rad(at - 36 + n * 6); p.push(project(Math.sin(a) * RX * 1.02, 7, -Math.cos(a) * RZ * 1.02)); }
        let inside = false;
        for (let m = 0, n = p.length - 1; m < p.length; n = m++) if ((p[m][1] > y) !== (p[n][1] > y) && x < (p[n][0] - p[m][0]) * (y - p[m][1]) / (p[n][1] - p[m][1]) + p[m][0]) inside = !inside;
        return { i, inside, near: project(Math.sin(rad(at)) * RX, 0, -Math.cos(rad(at)) * RZ)[1] };
      }).filter((f) => f.inside).sort((a, b) => b.near - a.near);
      return found.length ? found[0].i : null;
    }

    function camera(w, h) {
      const tall = w / h, d = (tactical ? 156 : beams ? 150 : 124) * Math.max(1, (tactical ? 0.9 : 1.1) / tall);
      const eye = [Math.sin(cam.yaw) * Math.cos(cam.pitch) * d, Math.sin(cam.pitch) * d, Math.cos(cam.yaw) * Math.cos(cam.pitch) * d];
      const f = eye.map((v) => -v / d), s = [Math.cos(cam.yaw), 0, -Math.sin(cam.yaw)];
      const up = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const V = [s[0], up[0], -f[0], 0, s[1], up[1], -f[1], 0, s[2], up[2], -f[2], 0, -dot(s, eye), -dot(up, eye), dot(f, eye), 1];
      const F = 1 / Math.tan(0.335), P = [F / tall, 0, 0, 0, 0, F, 0, 0, 0, tactical ? -0.1 : 0.02, -1.02, -1, 0, 0, -4, 0], M = new Array(16).fill(0);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let n = 0; n < 4; n++) M[c * 4 + r] += P[n * 4 + r] * V[c * 4 + n];
      return { M, eye };
    }

    const level = [1, 1, 1, 1];
    let speed = 0, turn = 0, seen = null, hitAt = -1e9, hitSide = 0;
    function draw(now, dt) {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2, (window.devicePixelRatio || 1));
      for (const c of [cv, ov]) if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const { M, eye } = camera(w, h);
      const pj = (x, y, z) => { const q = M[3] * x + M[7] * y + M[11] * z + M[15]; return [(1 + (M[0] * x + M[4] * y + M[8] * z + M[12]) / q) * w / 2, (1 - (M[1] * x + M[5] * y + M[9] * z + M[13]) / q) * h / 2]; };
      project = pj;
      const game = window.DeckTelemetry && window.DeckTelemetry.shields;
      const ease = Math.min(1, dt * 6);
      // The side whose shield fell the most since the last frame is where the fire comes from.
      const faces = game && Array.isArray(game.faces) ? game.faces : null;
      if (faces && seen) {
        let most = 0.03, side = -1;
        for (let i = 0; i < 4; i++) if (seen[i] - faces[i] > most) { most = seen[i] - faces[i]; side = i; }
        if (side >= 0) { hitAt = now; hitSide = side; onHit(side); }
      }
      if (!faces || !seen || faces.some((f, i) => f !== seen[i])) seen = faces ? faces.slice() : null;
      for (let i = 0; i < 4; i++) level[i] += ((game && has(game.faces[i]) ? game.faces[i] : 1) - level[i]) * ease;

      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (ship) {
        gl.useProgram(shipP);
        attrib(shipP, "p", ship.pos, 3); attrib(shipP, "n", ship.nrm, 3);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ship.idx);
        gl.uniformMatrix4fv(u(shipP, "m"), false, M); gl.uniform3fv(u(shipP, "e"), eye);
        gl.uniform3fv(u(shipP, "c"), flight.nav ? rgb("#b8ebff") : rgb("#5ca8ff"));
        // A depth pass first, so only the nearest surface glows.
        gl.colorMask(false, false, false, false); gl.drawElements(gl.TRIANGLES, ship.count, ship.type, 0);
        gl.colorMask(true, true, true, true); gl.drawElements(gl.TRIANGLES, ship.count, ship.type, 0);
      }
      gl.depthMask(false); gl.useProgram(wallP); gl.uniformMatrix4fv(u(wallP, "m"), false, M);
      walls.forEach((b, i) => {
        attrib(wallP, "p", b, 4);
        const c = game && level[i] < 0.5 ? [1, 0.33, 0.4] : rgb("#70dbff"), hot = lit.i === i && now - lit.at < 500 ? 0.3 : 0;
        gl.uniform4f(u(wallP, "c"), ...c, (game ? 0.16 + 0.5 * level[i] : 0.2) + hot);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 50);
      });
      gl.depthMask(true);

      // Under the ship: the speed arc and the compass, lying flat, turning with the heading.
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, w, h);
      const at = (deg, r) => pj(Math.sin(rad(deg)) * r, FLOOR, -Math.cos(rad(deg)) * r);
      const path = (from, to, r, by) => { cx.beginPath(); for (let a = from; a <= to; a += by) { const q = at(a, r); if (a === from) cx.moveTo(...q); else cx.lineTo(...q); } };
      const face = (px, weight = 600) => { cx.font = `${weight} ${px}px "Saira Condensed", system-ui, sans-serif`; };
      cx.textAlign = "center"; cx.textBaseline = "middle";
      cx.strokeStyle = tone("#2a5a8c"); cx.lineWidth = 1.2; path(0, 360, 36, 5); cx.stroke();
      if (beams) { beams(cx, pj, now / 1000); wallNames(); return; }
      if (tactical) {
        const left = Math.max(0, 1 - (now - hitAt) / 2600), a = FACE_AT[hitSide];
        if (left > 0) { cx.fillStyle = `rgba(255,83,101,${0.42 * left})`; path(a - 26, a + 26, 44, 4); cx.lineTo(...pj(0, FLOOR, 0)); cx.closePath(); cx.fill(); }
        for (let d = 0; d < 360; d += 15) { cx.strokeStyle = tone("#2a5a8c"); cx.lineWidth = d % 90 ? 1 : 2.4; cx.beginPath(); cx.moveTo(...at(d, 36)); cx.lineTo(...at(d, d % 90 ? 37.4 : 40)); cx.stroke(); }
        wallNames(); return;
      }
      speed += ((flight.speed || 0) / flight.top - speed) * ease;
      if (speed > 0.004) { cx.strokeStyle = flight.nav ? tone("#c4e9ff") : tone("#5fa8ff"); cx.lineWidth = 5; path(-135, -135 + 270 * Math.min(1, speed), 33.4, 2); cx.stroke(); }
      const known = flight.heading !== null;
      if (known) { let d = ((flight.heading - turn) % 360 + 540) % 360 - 180; turn += d * ease; }
      for (let d = 0; d < 360; d += 10) {
        const big = d % 30 === 0, a = d - turn;
        cx.strokeStyle = big ? tone("#7fb4e8") : tone("#2f6ea8"); cx.lineWidth = big ? 2 : 1;
        cx.beginPath(); cx.moveTo(...at(a, 36)); cx.lineTo(...at(a, big ? 38.6 : 37.2)); cx.stroke();
        if (!big || !known) continue;
        face(17); cx.fillStyle = d % 90 ? tone("#93b3d3") : tone("#eef6ff"); cx.fillText(d % 90 ? String(d) : compass[d / 90], ...at(a, 42));
      }
      if (known) { face(24, 700); cx.fillStyle = tone("#eef6ff"); cx.fillText(`${((Math.round(turn) % 360) + 360) % 360}°`, ...at(0, 47)); }
      wallNames();
      function wallNames() { FACE_AT.forEach((deg, i) => {
        const a = rad(deg), hot = lit.i === i && now - lit.at < 700;
        face(hot ? 21 : 18, hot ? 700 : 600);
        cx.fillStyle = game && level[i] < 0.5 ? "#ff8a94" : hot ? "#ffffff" : tone("#bfe3ff");
        cx.fillText(game ? `${names[i]} ${Math.round(level[i] * 100)}%` : names[i], ...pj(Math.sin(a) * RX * (tactical ? 1.16 : 1.02), tactical ? 7 : 10.5, -Math.cos(a) * RZ * (tactical ? 1.12 : 1.02)));
      }); }
    }

    const born = performance.now();
    let before = 0, onPage = false;
    requestAnimationFrame(function frame(now) {
      if (cv.isConnected) onPage = true;
      else if (onPage || now - born > 10000) { const lose = gl.getExtension("WEBGL_lose_context"); if (lose) lose.loseContext(); return; }
      requestAnimationFrame(frame);
      if (!onPage || now - before < 33 || document.hidden || !cv.clientWidth) return;
      const dt = Math.min(0.1, (now - before) / 1000); before = now;
      draw(now, dt);
    });
    return { onTap(fn) { tap = fn; }, hit(i) { lit = { i, at: performance.now() }; } };
  }

  // ---------- the right side ----------

  function rightPart(e, ctx, box, mem, key, apart, opts = {}) {
    const { tr } = ctx;
    box.innerHTML = `<div class="pl-ready"></div><div class="pl-tabs" role="tablist"></div><div class="pl-page"></div>`;
    const [ready, tabs, page] = box.children;
    if (opts.ready === false) ready.remove(); else ready.appendChild(key(e.ready));
    // A child the deck draws itself (the gear lever, the eject slider), in a box of its size.
    const child = (def, w, h) => {
      const hold = ctx.make("div", "pl-child");
      Object.assign(hold.style, { width: `${w}px`, height: `${h}px` });
      const el = ctx.renderChild(def, { x: 0, y: 0, w: w / unit[0], h: h / unit[1] });
      if (el) hold.appendChild(el);
      return hold;
    };
    // renderChild works in the layout's own units; on a grid layout those are canvas px.
    const unit = [1, 1];
    const keyOf = (name) => { if (!e.keys[name]) throw new Error(`pilot: no key "${name}"`); return key(e.keys[name], name === "destruct" || name === "emergency" ? "pl-red" : ""); };
    const row = (r) => {
      if (r === "engage") { if (!e.engage) return ctx.make("div"); const b = ctx.hudButton({ ...e.engage, anim: "charge" }, "std"); b.classList.add("pl-engage"); return b; }
      if (r === "eject") return child(e.eject, 262, 62);
      const el = ctx.make("div", "pl-row");
      if (r.gear) {
        el.classList.add("pl-gear");
        const side = ctx.make("div", "pl-side");
        side.append(...r.gear.map(keyOf));
        el.append(child(e.gear, 127, 214), side);
      } else el.append(...r.map(keyOf));
      return el;
    };
    const show = (i) => {
      mem.page = i; ctx.save();
      [...tabs.children].forEach((b, n) => { b.classList.toggle("on", n === i); b.setAttribute("aria-selected", String(n === i)); });
      page.innerHTML = "";
      page.append(...e.pages[i].rows.filter((r) => !(apart && r === "engage")).map(row));
    };
    e.pages.forEach((p, i) => {
      const b = ctx.make("button", "pl-tab");
      b.type = "button"; b.setAttribute("role", "tab"); b.textContent = tr(p.title);
      b.addEventListener("click", () => { if (window.DeckSound) window.DeckSound.play("page"); show(i); });
      tabs.appendChild(b);
    });
    if (e.pages.length) show(clamp(Number(mem.page) || 0, 0, e.pages.length - 1));
  }

  // For the screens built from the same parts (fight.js).
  DW.pilot = { DESIGN, hologram, units, limits, loadTable, shipClass, shipOn, put, whole, has, tone, ORDER };

  DW.register("pilot", {
    label: "Pilot screen", category: "flight", icon: "speed", spans: { small: [12, 8], large: [12, 8] }, min: [10, 6], max: [12, 8], drag: "", screen: true,
    blocks: BLOCKS, arrangement,
    buttons: (e) => {
      const out = [];
      (function walk(n) { if (!n || typeof n !== "object") return; if (typeof n.id === "string" && typeof n.keys === "string") { out.push([n.label, n]); return; } Object.values(n).forEach(walk); })(e);
      return out;
    },
    render: pilot,
  });
  // ---------- the screen as layout items ----------
  // The Pilot screen's parts as items of their own (layouts/pilot.json): each is drawn for
  // `design` px wide and scaled to the width of its cell, so dragging or resizing one in the
  // layout editor keeps its proportions while the height fills.

  // A part is drawn at `design` px wide and scaled to its cell's width; with `designH` (a part
  // of a screen on its own) it is scaled to whichever of width and height is tighter, and
  // stretched the other way, so nothing is cut off.
  function partOf(e, ctx, design, cls, label, designH, keepShape) {
    const { w: W, h: H } = ctx.size, k = (designH ? Math.min(W / design, H / designH) : W / design) || 1;
    const root = ctx.make("div", "pl-root");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", ctx.tr(e.label || label));
    const stage = ctx.make("div", `pl-stage pl-part ${cls}`);
    Object.assign(stage.style, { width: `${W / k}px`, height: `${H / k}px`, transform: `scale(${k})` });
    // A round part (a pad of arrows) keeps its shape, in the middle of its cell.
    if (keepShape && designH) Object.assign(stage.style, { width: `${design}px`, height: `${designH}px`, left: `${(W - design * k) / 2}px`, top: `${(H - designH * k) / 2}px` });
    root.appendChild(stage);
    return { root, stage };
  }
  const finish = (root, e, ctx) => { if (ctx.editing) ctx.place(root, e); return root; };
  const SECTIONS = { left: 326, right: 262, mid: DESIGN.w - 326 - 262 - 36 };

  function partPower(e, ctx) {
    const { root, stage } = partOf(e, ctx, SECTIONS.left, "pp-power", "Power");
    const box = ctx.make("section", "pl-left");
    stage.appendChild(box);
    powerPart(e, ctx, box, ctx.mem(e), makeKey(ctx), { assists: false });
    return finish(root, e, ctx);
  }
  function partAssists(e, ctx) {
    const { root, stage } = partOf(e, ctx, SECTIONS.left, "pp-assists", "Flight assists");
    const key = makeKey(ctx), grid = ctx.make("div", "pl-grid2 pp-fill");
    grid.append(...(e.assists || []).map((d) => key(d)));
    stage.appendChild(grid);
    return finish(root, e, ctx);
  }
  function partCompass(e, ctx) {
    const { root, stage } = partOf(e, ctx, SECTIONS.mid, "pp-compass", "Compass");
    const box = ctx.make("section", "pl-mid");
    stage.appendChild(box);
    middlePart(e, ctx, box, makeKey(ctx));
    return finish(root, e, ctx);
  }
  function partReady(e, ctx) {
    const { root, stage } = partOf(e, ctx, SECTIONS.right, "pp-fill", "Flight Ready");
    const ready = ctx.make("div", "pl-ready pp-fill");
    ready.appendChild(makeKey(ctx)(e.ready));
    stage.appendChild(ready);
    return finish(root, e, ctx);
  }
  function partEngage(e, ctx) {
    const { root, stage } = partOf(e, ctx, SECTIONS.right, "pp-fill", "Engage Quantum");
    const b = ctx.hudButton({ ...e.engage, anim: "charge" }, "std");
    b.classList.add("pl-engage", "pp-fill");
    stage.appendChild(b);
    return finish(root, e, ctx);
  }
  function partControls(e, ctx) {
    const { root, stage } = partOf(e, ctx, SECTIONS.right, "pp-controls", "Controls");
    const box = ctx.make("section", "pl-right");
    stage.appendChild(box);
    rightPart(e, ctx, box, ctx.mem(e), makeKey(ctx), false, { ready: false });
    return finish(root, e, ctx);
  }

  // ---------- a screen shown as several layout items ----------
  // Fight, Industry, On foot, Talk and Systems are built once, by their first item (the one that
  // holds the screen's buttons), and every item of the layout shows a run of one section's
  // parts, drawn for that section's width and scaled to the item's cell. The built screen stays
  // in the first item, empty and invisible, so what watches it (the flight numbers, the units)
  // keeps working while its parts are shown in the others.
  const hosts = new Map(), pending = new Map(), queued = new Set();
  const sliceOf = (kids, from, to) => { const n = kids.length, a = from < 0 ? n + from : from, b = to < 0 ? n + to : to; return kids.slice(a, b + 1); };
  // A part that wouldn't fit its cell's height is scaled down to it (the width follows), so
  // nothing is cut off; the middle parts draw their own height.
  function fitBlock(p) {
    const { stage, sec, spec, size, design } = p;
    if (spec.section === "mid") return;
    const go = (tries) => {
      if (!stage.isConnected) { if (tries > 0) requestAnimationFrame(() => go(tries - 1)); return; }
      stage.style.height = "auto"; sec.style.height = "auto";
      const need = sec.scrollHeight;
      sec.style.height = "";
      const k = Math.min(size.w / design, size.h / (need || 1));
      Object.assign(stage.style, { width: `${size.w / k}px`, height: `${size.h / k}px`, transform: `scale(${k})` });
    };
    go(8);
  }
  // A screen's parts one by one: the first item's build is kept as a tree (taken before anything
  // moves, as moving a part shifts its siblings), and an item of a layout names its part by
  // the section and the path of child numbers. The boxes a part sat in are copied around it
  // (empty, with their classes) so the screen's own styles still reach it.
  const snap = (el, depth) => ({ el, kids: depth > 0 ? [...el.children].map((c) => snap(c, depth - 1)) : [] });
  function leafOf(host, section, path) {
    let node = (host.tree[section] || [])[path[0]];
    const chain = [];
    for (const i of path.slice(1)) { if (!node) break; chain.push(node.el); node = node.kids[i]; }
    return node ? { el: node.el, chain } : null;
  }
  function placeLeaf(host, p) {
    const { spec, sec } = p;
    for (const path of spec.paths || [spec.path]) {
      const leaf = leafOf(host, spec.section, path);
      if (!leaf) continue;
      let into = sec;
      for (const box of leaf.chain) {
        const copy = document.createElement(box.tagName.toLowerCase());
        copy.className = `${box.className} pl-wrapclone`;
        for (const a of box.attributes) if (a.name.startsWith("data-")) copy.setAttribute(a.name, a.value);
        into.appendChild(copy);
        into = copy;
      }
      into.appendChild(leaf.el);
    }
  }
  function flushHost(master) {
    queued.delete(master);
    const host = hosts.get(master), list = pending.get(master) || [];
    if (!host || window.__keepHost) return;
    pending.set(master, []);
    for (const p of list) {
      const { spec, stage, sec } = p;
      for (const c of host.stage.classList) if (c !== "pl-stage") stage.classList.add(c);
      if (host.stage.dataset.pane) stage.dataset.pane = host.stage.dataset.pane;
      if (spec.path || spec.paths) placeLeaf(host, p);
      else { sec.append(...sliceOf(host.kids[spec.section], spec.from, spec.to)); fitBlock(p); }
      host.stages.push(stage);
    }
  }
  function splitScreen({ screen, build, category, icon, blocks }) {
    // One part of the screen as an item of its own: its section and path say which, and
    // `design` is the size it has on the screen as designed (see flushHost).
    const drawPart = (e, ctx, b, design, cls) => {
        const master = e.of || e.id;
        const { root, stage } = partOf(e, ctx, design, cls, e.label || b.label, b.path || b.paths ? (e.design && e.design[1]) : 0, Boolean(e.fit));
        const sec = ctx.make("section", `pl-${b.section}${b.path || b.paths ? " pl-leafsec" : ""}`);
        stage.appendChild(sec);
        if (!e.of) {
          const c2 = Object.create(ctx, { size: { value: { w: DESIGN.w, h: DESIGN.h } }, place: { value: () => {} } });
          const built = build(e, c2), hs = built.querySelector(".pl-stage"), secs = [...hs.children];
          Object.assign(hs.style, { position: "absolute", left: "0", top: "0", width: `${DESIGN.w}px`, height: "1px", transform: "none", opacity: "0", overflow: "hidden", pointerEvents: "none" });
          const kids = { left: [...secs[0].children], mid: [...secs[1].children], right: [...secs[2].children] };
          const tree = Object.fromEntries(Object.entries(kids).map(([k, list]) => [k, list.map((c) => snap(c, 4))]));
          hosts.set(master, { stage: hs, kids, tree, stages: [] });
          root.appendChild(hs);
        }
        if (!pending.has(master)) pending.set(master, []);
        pending.get(master).push({ spec: b, stage, sec, size: ctx.size, design });
        if (!queued.has(master)) { queued.add(master); queueMicrotask(() => flushHost(master)); }
        return finish(root, e, ctx);
    };
    DW.register(`${screen}-part`, {
      label: `${screen}: part`, category, icon, spans: { small: [3, 2], large: [3, 2] }, min: [1, 1], max: [24, 48], drag: "",
      buttons: (e) => (e.of ? [] : buttonsOf(e)),
      render: (e, ctx) => drawPart(e, ctx, e, (e.design && e.design[0]) || 120, "pl-leaf"),
    });
    blocks.forEach((b, i) => {
      const render = (e, ctx) => drawPart(e, ctx, b, SECTIONS[b.section], "");
      DW.register(`${screen}-${b.id}`, {
        label: b.label, category, icon, spans: { small: b.span, large: b.span }, min: b.min || (b.section === "mid" ? [4, 3] : [2, 1]), max: b.max || (b.section === "mid" ? [12, 8] : [6, 8]), drag: "",
        buttons: (e) => (e.of ? [] : buttonsOf(e)), render,
      });
    });
  }
  // The stages that show parts of a screen, for what a screen sets on its stage (industry's pane).
  const hostStages = (id) => (hosts.get(id) || { stages: [] }).stages;
  DW.pilot.splitScreen = splitScreen; DW.pilot.hostStages = hostStages;
  splitScreen({ screen: "pilot", build: pilotBase, category: "flight", icon: "speed", blocks: [] });

  const buttonsOf = (e) => {
    const out = [];
    (function walk(n) { if (!n || typeof n !== "object") return; if (typeof n.id === "string" && typeof n.keys === "string") { out.push([n.label, n]); return; } Object.values(n).forEach(walk); })(e);
    return out;
  };
  const regPart = (type, label, icon, span, min, max, render, more = {}) => DW.register(type, {
    label, category: "flight", icon, spans: { small: span, large: span }, min, max, drag: "", buttons: buttonsOf, render, ...more,
  });
  regPart("pilot-power", "Pilot: power", "power", [3, 6], [2, 4], [6, 8], partPower);
  regPart("pilot-assists", "Pilot: flight assists", "speed", [3, 2], [2, 1], [6, 3], partAssists);
  regPart("pilot-compass", "Pilot: compass", "speed", [6, 8], [4, 5], [12, 8], partCompass);
  regPart("pilot-ready", "Pilot: Flight Ready", "speed", [3, 1], [2, 1], [6, 2], partReady);
  regPart("pilot-engage", "Pilot: Engage Quantum", "speed", [3, 1], [2, 1], [6, 2], partEngage);
  regPart("pilot-controls", "Pilot: controls", "speed", [3, 6], [2, 3], [6, 8], partControls, { pages: true });
})();

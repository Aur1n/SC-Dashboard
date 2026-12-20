// The Fight screen (layouts/fight.json): the Pilot screen's partner for a second tablet. The ship
// from above inside its shields, with the side a hit came from; the target wheel on the left,
// countermeasures and missiles on the right, the guns along the bottom.
//
// What it shows comes from the game's telemetry (guns, countermeasures left, shields, hull) and
// its log (who hit you); the side a hit came from is worked out from which shield just fell.
// The game doesn't tell pins, how many missiles are armed or the decoy burst, so the first two
// are what this deck sent, and the burst is how many decoys the last launch took. Built from pilot.js's parts and the deck's own
// buttons; a step of a finger is one tap of one button, as everywhere.
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  const DW = (typeof window !== "undefined" && window.DeckWidgets) || null;
  if (!DW || !DW.pilot) return;
  const { DESIGN, hologram, units, limits, loadTable, shipClass, shipOn, put, has, ORDER } = DW.pilot;

  const MISSILE = 5, COMBAT = 3, SCANNING = 6; // ActorOperatorMode in the telemetry
  const CHEVRON = { prev: "M28 10 14 23l14 13", next: "M18 10l14 13-14 13" };

  // "CF-337 Panther Repeater" as "Panther": without the maker's code and the kind of gun.
  const shortName = (name) => String(name)
    .replace(/\s+(Laser|Ballistic|Distortion|Neutron|Plasma|Tachyon|Electron|Mass Driver)?\s*(Repeater|Cannon|Gatling|Scattergun|Driver)$/i, "")
    .replace(/^(?=\S*\d)\S+\s+(?=\S)/, "").trim() || String(name);

  // The guns' sizes (tools/make-gun-sizes.js), by full name, else by short name where every gun
  // of it has the same one: the telemetry writes some names longer ("Badger Laser Repeater").
  let sizes = null, sizing = null;
  const loadSizes = () => {
    if (!sizing) sizing = fetch("gun-sizes.json").then((r) => (r.ok ? r.json() : null)).then((j) => {
      const all = (j && j.sizes) || {}, short = {};
      for (const [name, n] of Object.entries(all)) { const s = shortName(name); short[s] = short[s] === undefined || short[s] === n ? n : 0; }
      sizes = { all, short, classes: (j && j.classes) || {} };
    }).catch(() => { sizing = null; });
    return sizing;
  };
  // 5.0 sends a gun's class and number ("KLWE_LaserRepeater_S3_1005230453870"), not its name.
  const nameOf = (name) => {
    const cls = String(name).replace(/_\d{6,}$/, "");
    if (sizes && sizes.classes[cls]) return sizes.classes[cls];
    return /^[A-Z0-9]{3,5}_\w+$/.test(cls) ? cls.replace(/^[A-Z0-9]+_/, "").replace(/_S\d+.*$/, "").replace(/([a-z])([A-Z])/g, "$1 $2") : cls;
  };
  const sizeOf = (name) => { const n = sizes ? sizes.all[name] || sizes.short[shortName(name)] : 0; return n ? `S${n}` : ""; };

  // Every missile's numbers and what each ship is sold with (tools/make-missiles.js). The game
  // tells neither what's on the racks nor which type is picked.
  let missiles = null, fetching = null;
  const loadMissiles = () => {
    if (!fetching) fetching = fetch("missiles.json").then((r) => (r.ok ? r.json() : null)).then((j) => { missiles = j; }).catch(() => { fetching = null; });
    return fetching;
  };
  // A ship's own missiles ({ class: count }); a special edition has its base ship's.
  const soldWith = (cls) => {
    for (let c = cls; c; c = c.includes("_") ? c.slice(0, c.lastIndexOf("_")) : "") if (missiles.ships[c]) return missiles.ships[c];
    return {};
  };

  // Kept while the page lives, as paging to another screen redraws this one.
  const sides = new Map();          // who hit you -> the side it came from
  let lastDrop = null;              // { i, at } the shield that fell last, until a hit claims it
  let pins = ["", "", ""], armed = 1, burst = null, ship = "";
  const NEAR_MS = 3000, ICONS = 6;
  const FROM = ["from the front", "from behind", "from the left", "from the right"];

  function fight(e, ctx) {
    const { tr, D } = ctx;
    const { w: W, h: H } = ctx.size;
    const k = Math.min(W / DESIGN.w, H / DESIGN.h) || 1;
    const root = ctx.make("div", "pl-root");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", tr(e.label || "Fight"));
    const stage = ctx.make("div", "pl-stage fg-stage");
    Object.assign(stage.style, { width: `${W / k}px`, height: `${H / k}px`, transform: `scale(${k})` });
    stage.innerHTML = `<section class="pl-left"></section><section class="pl-mid"></section><section class="pl-right"></section>`;
    root.appendChild(stage);
    const [left, mid, right] = stage.children;
    const mem = ctx.mem(e);

    // A plain plate with the button's label, and a second line that says what it's for.
    const key = (def, { note = "", cls = "" } = {}) => {
      const b = ctx.hudButton({ ...def, anim: def.mode === "timed" || def.mode === "hold" ? def.anim : "flash" }, "std");
      b.classList.add("pl-key", ...cls.split(" ").filter(Boolean));
      if (note) { const n = ctx.make("span", "fg-note"); n.textContent = tr(note); b.appendChild(n); }
      return b;
    };
    const title = (text) => { const h = ctx.make("div", "fg-title"); h.textContent = tr(text); return h; };
    const row = (cls, ...kids) => { const r = ctx.make("div", cls); r.append(...kids); return r; };
    // − label +: two buttons around a word.
    const stepper = (less, more, label) => {
      const mark = (def, sign) => { const b = key(def, { cls: "fg-sign" }); b.querySelector(".hud-lbl").textContent = sign; return b; };
      const word = ctx.make("span", "fg-word");
      word.textContent = tr(label);
      return row("fg-step", mark(less, "−"), word, mark(more, "+"));
    };

    // ---------- left: targets ----------

    const cats = ctx.make("div", "fg-cats"), wheel = ctx.make("div", "fg-wheel");
    const turn = (def, way) => {
      const b = key(def, { cls: "fg-turn" });
      b.querySelector(".hud-lbl").textContent = tr(way === "prev" ? "previous" : "next");
      b.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 46 46" aria-hidden="true"><path d="${CHEVRON[way]}"/></svg>`);
      return b;
    };
    const pick = (i) => {
      mem.cat = i; ctx.save();
      [...cats.children].forEach((b, n) => { b.classList.toggle("on", n === i); b.setAttribute("aria-pressed", String(n === i)); });
      wheel.innerHTML = "";
      const c = e.targets[i];
      wheel.append(turn(c.prev, "prev"), key(c.middle, { cls: "fg-core" }), turn(c.next, "next"));
    };
    e.targets.forEach((c, i) => {
      const b = ctx.make("button", "fg-cat");
      b.type = "button"; b.textContent = tr(c.label);
      b.addEventListener("click", () => { if (window.DeckSound) window.DeckSound.play("page"); pick(i); });
      cats.appendChild(b);
    });
    // A pin: "" (empty), "pinned" or "locked", as sent from here. undo takes back a press the PC
    // skipped.
    const undo = {};
    const change = (def, fn) => ctx.follow(def.id, () => { const was = [pins.slice(), armed]; fn(); undo[def.id] = () => { [pins, armed] = was; }; paintSent(); });
    const pinRow = row("fg-pins", ...e.pins.map((p, i) => {
      const box = row("fg-pin", key(p.lock, { note: "empty", cls: "fg-lock" }), key(p.pin, { cls: "fg-set" }));
      box.firstChild.querySelector(".hud-lbl").textContent = String(i + 1);
      box.lastChild.querySelector(".hud-lbl").textContent = tr("pin");
      change(p.pin, () => { pins[i] = pins[i] ? "" : "pinned"; });
      change(p.lock, () => { if (!pins[i]) return; const on = pins[i] === "locked"; pins = pins.map((s) => (s === "locked" ? "pinned" : s)); if (!on) pins[i] = "locked"; });
      return box;
    }));
    const [unlock, hail, scan] = e.target.map((d, i) => key(d, { note: i < 2 ? "the target" : "Off", cls: i === 2 ? "fg-lamp" : "" }));
    change(e.target[0], () => { pins = pins.map((s) => (s === "locked" ? "pinned" : s)); });
    const hits = ctx.make("ol", "fg-hits");
    left.append(title("Target"), cats, wheel, title("Pinned targets"), pinRow, row("fg-three", unlock, hail, scan), title("Last hits"), hits);
    pick(Math.max(0, Math.min(e.targets.length - 1, Number(mem.cat) || 0)));

    // Who hit you, from where, and how long ago.
    const ago = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? tr("{0} s", s) : tr("{0} min", Math.round(s / 60)); };
    function paintHits() {
      const B = window.DeckBattle, st = B && B.state && B.state(), list = (st && st.recent) || [];
      hits.innerHTML = "";
      const line = (cls, text, when) => { const li = ctx.make("li", cls), a = ctx.make("span"), t = ctx.make("time"); a.textContent = text; t.textContent = when; li.append(a, t); hits.appendChild(li); };
      list.slice(0, 3).forEach((h, i) => line(i === 0 && st.fire ? "now" : "", sides.has(h.from) ? `${tr(h.from)}, ${tr(FROM[sides.get(h.from)])}` : tr(h.from), ago(B.since(h.at))));
      if (!list.length) line("none", tr("No hits yet"), "");
    }

    // ---------- right: countermeasures, missiles ----------

    const count = (def, note) => { const b = key(def, { note, cls: "fg-count" }); b.insertAdjacentHTML("beforeend", "<b></b>"); return b; };
    const decoy = count(e.decoy, "against heat seekers"), noise = count(e.noise, "against radar");
    const gimbal = key(e.gimbal, { note: " ", cls: "fg-lamp" }), stagger = key(e.stagger, { note: " ", cls: "fg-lamp" });
    const lamp = (b, on, yes, no) => { b.classList.toggle("lit", on === true); put(b.querySelector(".fg-note"), on === null ? "" : tr(on ? yes : no)); };
    const bursts = stepper(e.burst[0], e.burst[1], "Decoy burst"), atOnce = stepper(e.missiles[0], e.missiles[1], "Missiles at once");
    for (const s of [bursts, atOnce]) s.children[1].insertAdjacentHTML("beforeend", " <b></b>");
    const rockets = ctx.make("div", "fg-rockets", Array.from({ length: ICONS }, () => `<svg viewBox="0 0 30 62" aria-hidden="true"><path d="M15 2c5 5 6 10 6 16v24l6 10H3l6-10V18c0-6 1-11 6-16Z"/></svg>`).join(""));
    change(e.missiles[0], () => { armed = Math.max(1, armed - 1); });
    change(e.missiles[1], () => { armed = Math.min(ICONS, armed + 1); });
    e.burst.forEach((d, i) => ctx.follow(d.id, () => { if (burst === null) return; const was = burst; burst = Math.max(1, burst + (i ? 1 : -1)); undo[d.id] = () => { burst = was; }; paintSent(); }));
    // The missile card. Until you say what you carry it shows what the ship is sold with; a tap
    // opens the list to mark yours, kept for each ship, and the arrows leaf through the marked
    // ones. All of it stays on the deck: nothing here presses a key.
    const rack = row("fg-rack", ...[["prev", "Previous missile"], ["", "What you carry"], ["next", "Next missile"]].map(([way, label]) => {
      const b = ctx.make("button", way ? "" : "fg-type", way ? `<svg viewBox="0 0 46 46" aria-hidden="true"><path d="${CHEVRON[way]}"/></svg>` : "<b></b><span></span><span></span>");
      b.type = "button"; b.setAttribute("aria-label", tr(label));
      b.addEventListener("click", () => { if (ctx.editing || ctx.swiping()) return; if (way) leaf(way === "next" ? 1 : -1); else pickRack(); });
      return b;
    }));
    const SEEKS = { IR: "heat seeker", EM: "seeks electronics", CS: "radar guided" };
    const km = (m) => `${(m / 1000).toFixed(m < 20000 ? 1 : 0)} km`;
    const mine = (cls) => ((mem.racks && mem.racks[cls]) || []).filter((c) => missiles.types[c]);
    let at = 0, rackOf = null;
    function leaf(by) { at += by; if (window.DeckSound) window.DeckSound.play("page"); paintRack(); }
    function paintRack() {
      const cls = shipClass(), [name, how, far] = rack.children[1].children;
      if (cls !== rackOf) { rackOf = cls; at = 0; }
      const own = missiles ? soldWith(cls) : {}, yours = missiles ? mine(cls) : [], list = yours.length ? yours : Object.keys(own);
      const m = list.length ? missiles.types[list[((at % list.length) + list.length) % list.length]] : null;
      rack.classList.toggle("one", list.length < 2);
      rack.classList.toggle("guess", !yours.length);
      put(name, m ? `${m.name} S${m.size}` : tr(missiles && cls ? "Set your missiles" : "—"));
      put(how, m ? `${tr(SEEKS[m.signal] || "")}${yours.length ? "" : `  ·  ${tr("as sold, tap to change")}`}` : "");
      put(far, m ? `${tr("range {0}", km(m.range))}  ·  ${tr("lock {0}", km(m.lock))}` : "");
    }
    // The list: every missile by size, the marked ones lit.
    function pickRack() {
      const cls = shipClass();
      if (!missiles || !cls || stage.querySelector(".fg-pick")) return;
      const marked = new Set(mine(cls)), own = soldWith(cls), T = missiles.types, seen = new Set();
      const sheet = ctx.make("div", "fg-pick", `<header><b></b><button type="button"></button></header><div></div>`), [head, body] = sheet.children;
      sheet.setAttribute("role", "dialog");
      head.children[0].textContent = tr("What you carry");
      head.children[1].textContent = tr("Done");
      head.children[1].addEventListener("click", () => sheet.remove());
      const all = Object.keys(T).filter((c) => { const k = `${T[c].name} ${T[c].size}`; if (seen.has(k)) return false; seen.add(k); return true; });
      for (const size of [...new Set(all.map((c) => T[c].size))].sort((a, b) => a - b)) {
        body.appendChild(title(`S${size}`));
        const grid = ctx.make("div", "fg-types");
        for (const c of all.filter((x) => T[x].size === size).sort((a, b) => T[a].name.localeCompare(T[b].name))) {
          const b = ctx.make("button", "", "<b></b><span></span>");
          b.type = "button";
          b.children[0].textContent = T[c].name;
          b.children[1].textContent = `${tr(SEEKS[T[c].signal] || "")}  ·  ${km(T[c].range)}`;
          const mark = () => { b.classList.toggle("on", marked.has(c)); b.setAttribute("aria-pressed", String(marked.has(c))); };
          b.addEventListener("click", () => {
            if (marked.has(c)) marked.delete(c); else marked.add(c);
            mem.racks = { ...(mem.racks || {}), [cls]: [...marked] };
            ctx.save(); at = 0; mark(); paintRack();
          });
          mark();
          grid.appendChild(b);
        }
        body.appendChild(grid);
      }
      stage.appendChild(sheet);
      // Opens at the size the ship is sold with.
      const first = Object.keys(own)[0], to = first && [...body.children].find((n) => n.textContent === `S${T[first].size}`);
      if (to) body.scrollTop = to.offsetTop - body.offsetTop;
    }
    for (const ev of ["deck-ship", "deck-telemetry"]) shipOn(stage, ev, paintRack);
    paintRack();
    loadMissiles().then(paintRack);
    let panicAt = -1e9;
    ctx.follow(e.panic.id, () => { panicAt = performance.now(); });
    function paintSent() {
      pinRow.querySelectorAll(".fg-pin").forEach((b, i) => { b.dataset.pin = pins[i]; put(b.querySelector(".fg-note"), tr(pins[i] === "locked" ? "on target" : pins[i] || "empty")); });
      [...rockets.children].forEach((r, i) => r.classList.toggle("on", i < armed));
      put(atOnce.querySelector(".fg-word b"), String(armed));
      put(bursts.querySelector(".fg-word b"), burst === null ? "" : String(burst));
    }
    D.bindControl(stage, {
      ids: [...e.pins.flatMap((p) => [p.pin, p.lock]), e.target[0], ...e.missiles, ...e.burst].map((d) => d.id),
      deny(id) { if (undo[id]) { undo[id](); delete undo[id]; paintSent(); } },
    });
    // One launch takes its decoys within a moment: what went by then is the burst.
    let held = null, gone = 0, settle = null;
    function countDecoys(n) {
      if (has(held) && has(n) && n < held) {
        gone += held - n;
        clearTimeout(settle);
        settle = setTimeout(() => { if (performance.now() - panicAt > 8000 && gone <= 20) { burst = gone; paintSent(); } gone = 0; }, 1500);
      }
      held = n;
    }
    right.append(title("Defense"), row("fg-two", decoy, noise), bursts, key(e.panic, { note: "all decoys at once", cls: "pl-red" }),
      title("Missiles"), rack, rockets, atOnce, key(e.launch, { cls: "fg-launch", note: "hold" }),
      row("fg-two fg-last", gimbal, key(e.aim, { note: "next" }), stagger, key(e.behind, { note: "hold" })));

    // ---------- middle: the ship, modes, guns ----------

    mid.innerHTML = `<canvas class="pl-ov"></canvas><canvas class="pl-gl"></canvas><div class="pl-modes"></div>
      <div class="pl-n tl"><b></b><span>${tr("shields")}</span></div><div class="pl-n tr"><b></b><span>${tr("hull")}</span></div>
      <div class="fg-alarm" role="status"></div>
      <div class="pl-shp"></div><div class="fg-guns"><div class="fg-cap"><span></span><span class="fg-power">${tr("Gun power")}</span><div class="fg-pips"></div></div><div class="fg-row"></div></div>`;
    const modes = mid.querySelector(".pl-modes"), alarm = mid.querySelector(".fg-alarm"), [shieldsN, hullN] = mid.querySelectorAll(".pl-n b");
    modes.append(...e.modes.map((d) => key(d, { cls: "pl-mode" })));
    const mode = (i) => [...modes.children].forEach((b, n) => b.classList.toggle("sel", n === i));
    e.modes.forEach((d, i) => ctx.follow(d.id, () => mode(i)));

    // Units of weapons and shields, shared with the Pilot screen's columns.
    const last = {};
    const step = (name, dir) => {
      const cls = shipClass(), u = units.get(cls), i = ORDER.indexOf(name), lim = limits(cls), [min, max] = lim[name] || [0, 0];
      const to = Math.max(min, Math.min(max, u.lv[i] + dir));
      if (dir > 0 && to !== u.lv[i] && u.lv.reduce((a, b) => a + b, 0) >= lim.total) { D.toast("All units in use"); return; }
      const btn = e.power[name][dir > 0 ? 0 : 1];
      if (!D.tapStep(btn) || to === u.lv[i]) return;
      last[btn.id] = { i, dir }; u.lv[i] = to; units.save(cls);
    };
    const sign = (name, dir, label) => { const b = ctx.make("button", "fg-pm"); b.type = "button"; b.textContent = dir > 0 ? "+" : "−"; b.setAttribute("aria-label", tr(label)); b.addEventListener("click", () => { if (!ctx.editing) step(name, dir); }); return b; };
    const shp = mid.querySelector(".pl-shp"), shpWord = ctx.make("span", "", `${tr("Shields")} <b></b>`);
    shp.append(sign("shields", -1, "Shields −"), shpWord, sign("shields", 1, "Shields +"));
    const pips = mid.querySelector(".fg-pips"), blocks = ctx.make("span", "fg-blocks");
    pips.append(sign("weapons", -1, "Weapons −"), blocks, sign("weapons", 1, "Weapons +"));
    const paintUnits = () => {
      const cls = shipClass(), u = units.get(cls), lim = limits(cls), w = u.lv[ORDER.indexOf("weapons")], max = (lim.weapons || [0, 0])[1];
      put(shpWord.lastChild, `${u.lv[ORDER.indexOf("shields")]} / ${(lim.shields || [0, 0])[1]}`);
      if (blocks._w !== `${w}/${max}`) { blocks._w = `${w}/${max}`; blocks.innerHTML = Array.from({ length: max }, (_, n) => `<i class="${n < w ? "on" : ""}"></i>`).join(""); }
    };
    D.bindControl(pips, {
      ids: Object.values(e.power).flat().map((b) => b.id),
      deny(id) { const l = last[id]; if (!l) return; delete last[id]; const cls = shipClass(); units.get(cls).lv[l.i] -= l.dir; units.save(cls); },
    });
    for (const ev of ["deck-units", "deck-ship", "deck-telemetry"]) shipOn(mid, ev, paintUnits);
    paintUnits();
    loadTable().then(paintUnits);

    // ---------- the game's numbers ----------

    const cap = mid.querySelector(".fg-cap span"), rowEl = mid.querySelector(".fg-row");
    const level = (b, n, low) => { put(b.querySelector("b"), has(n) ? String(n) : "—"); b.classList.toggle("low", has(n) && n <= low); b.classList.toggle("out", n === 0); };
    function guns(list) {
      // Up to eight show one by one; more (a capital ship's) are put together by name.
      const by = new Map();
      for (const [i, raw] of list.entries()) { const g = { ...raw, name: nameOf(raw.name) }, id = list.length > 8 ? shortName(g.name) : String(i); const c = by.get(id) || { name: shortName(g.name), full: g.name, all: 0, ready: 0, power: 0 }; c.all++; if (g.ready) c.ready++; if (g.power) c.power++; by.set(id, c); }
      const cells = [...by.values()].slice(0, 8), text = JSON.stringify(cells);
      if (rowEl._was === text) return;
      rowEl._was = text;
      rowEl.innerHTML = "";
      for (const c of cells) {
        const el = ctx.make("div", `fg-gun ${!c.power ? "off" : c.ready ? "ok" : "wait"}`, "<b></b><span></span><i></i><em></em>");
        el.children[0].textContent = c.name;
        el.children[1].textContent = c.all > 1 ? `${c.ready}/${c.all}` : sizeOf(c.full) || "";
        // The game's "ready to fire" only means the guns are armed: measured live in 5.0, it goes
        // off in missile mode and stays on with the charge shot empty, which it doesn't send.
        const state = tr(!c.power ? "no power" : c.ready ? "armed" : "not armed");
        el.children[3].textContent = state;
        el.title = `${c.full}: ${state}`;
        rowEl.appendChild(el);
      }
    }
    let lastFrame = null, seen = false;
    const paint = (d) => {
      lastFrame = d;
      const f = (d && d.flight) || {}, w = (d && d.weapons) || null;
      put(hullN, has(f.hull) ? `${Math.round(f.hull * 100)}%` : "—");
      level(decoy, w ? w.decoy : null, 6); level(noise, w ? w.noise : null, 3);
      countDecoys(w ? w.decoy : null);
      lamp(gimbal, w && w.gimbalsLocked !== null ? !w.gimbalsLocked : null, "free", "fixed");
      lamp(stagger, w && w.staggered !== null ? w.staggered : null, "On", "Off");
      lamp(scan, d && d.operator ? d.operator === SCANNING : null, "On", "Off");
      // Another ship: its pins and missiles are its own.
      const cls = shipClass();
      if (cls && cls !== ship) { if (ship) { pins = ["", "", ""]; armed = 1; burst = null; } ship = cls; paintSent(); }
      const list = (w && w.guns) || [];
      put(cap, list.length ? `${w.group ? `${tr(w.group)}, ` : ""}${tr("{0} of {1} armed").replace("{0}", String(list.filter((g) => g.ready).length)).replace("{1}", String(list.length))}` : tr(d ? "No weapon data" : "No telemetry"));
      guns(list);
      if (d && d.operator === MISSILE) mode(1); else if (d && d.operator === COMBAT) mode(0);
    };
    if (window.DeckFlight) window.DeckFlight.watch({ root: mid, paint }); else paint(null);
    const shieldLevel = () => { const s = window.DeckTelemetry && window.DeckTelemetry.shields; put(shieldsN, s && has(s.level) ? `${Math.round(s.level * 100)}%` : "—"); };
    shipOn(mid, "deck-telemetry", shieldLevel);
    shieldLevel();

    if (window.DeckHolo) {
      const sh = e.shields, faces = [sh.front, sh.back, sh.left, sh.right], FIRE = ["Fire from the front", "Fire from behind", "Fire from the left", "Fire from the right"];
      const scene = hologram(mid.querySelector(".pl-gl"), mid.querySelector(".pl-ov"), {
        names: ["Front", "Back", "Left", "Right"].map((n) => tr(n)), tactical: true,
        onHit(i) { lastDrop = { i, at: performance.now() }; if (!claim()) warn(tr(FIRE[i])); },
      });
      // In the layout editor the ship is only drawn: a click selects the panel, it presses nothing.
      if (scene && ctx.editing) for (const c of mid.querySelectorAll(".pl-gl, .pl-ov")) c.style.pointerEvents = "none";
      if (scene && !ctx.editing) {
        D.bindControl(mid.querySelector(".pl-gl"), { ids: [...faces, sh.reset].map((b) => b.id), deny: () => scene.hit(-1) });
        scene.onTap((i) => { if (!ctx.swiping() && D.tapStep(i === 4 ? sh.reset : faces[i])) scene.hit(i); });
      }
    }
    // The log names who hit you, the shields tell the side; whichever comes first waits for the
    // other a moment.
    let off = null, hitAt = -1e9;
    function warn(text) { put(alarm, text); alarm.classList.add("show"); clearTimeout(off); off = setTimeout(() => alarm.classList.remove("show"), 3000); }
    function claim() {
      const st = window.DeckBattle && window.DeckBattle.state && window.DeckBattle.state(), h = st && st.fire && st.recent[0], now = performance.now();
      if (!h || !lastDrop || now - lastDrop.at > NEAR_MS || now - hitAt > NEAR_MS) return false;
      sides.set(h.from, lastDrop.i);
      warn(tr("Attack: {0}, {1}", tr(h.from), tr(FROM[lastDrop.i])));
      paintHits();
      return true;
    }
    if (!ctx.editing) {
      shipOn(mid, "deck-battle", () => {
        const st = window.DeckBattle.state && window.DeckBattle.state();
        if (st && st.fire) hitAt = performance.now() - window.DeckBattle.since((st.recent[0] || { at: 0 }).at);
        if (!claim() && st && st.fire && performance.now() - hitAt < NEAR_MS) warn(tr("Attack: {0}", tr(st.recent[0].from)));
        paintHits();
      });
      const tick = setInterval(() => { if (root.isConnected) paintHits(); else if (seen) clearInterval(tick); seen = seen || root.isConnected; }, 1000);
    }
    paintSent();
    paintHits();
    loadSizes().then(() => { rowEl._was = ""; if (lastFrame) paint(lastFrame); });
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  DW.register("fight", {
    label: "Fight screen", category: "combat", icon: "target", spans: { small: [12, 8], large: [12, 8] }, min: [10, 6], max: [12, 8], drag: "", screen: true,
    buttons: (e) => DW.get("pilot").buttons(e),
    render: fight,
  });

  // The screen as items of the layout (layouts/*.json): see splitScreen in pilot.js.
  DW.pilot.splitScreen({ screen: "fight", build: fight, category: "combat", icon: "target", blocks: [
    { id: "target", label: "Fight: target", section: "left", from: 0, to: 2, span: [3, 4] },
    { id: "pinned", label: "Fight: pinned targets", section: "left", from: 3, to: 5, span: [3, 3] },
    { id: "hits", label: "Fight: last hits", section: "left", from: 6, to: 7, span: [3, 1] },
    { id: "ship", label: "Fight: ship", section: "mid", from: 0, to: -1, span: [6, 8] },
    { id: "defense", label: "Fight: defense", section: "right", from: 0, to: 3, span: [3, 3] },
    { id: "missiles", label: "Fight: missiles", section: "right", from: 4, to: 8, span: [3, 3] },
    { id: "aids", label: "Fight: aids", section: "right", from: 9, to: 9, span: [3, 2] }
  ] });
})();

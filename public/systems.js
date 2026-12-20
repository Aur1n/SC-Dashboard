// The Systems screen (layouts/systems.json): what the game's telemetry tells that no other
// screen has a place for. The ship's warning panel and power on the left, every setting of the
// flight computer and the gunsight in the middle, the game, the server and your seat on the
// right. Settings the game has a key for are buttons; the others only show.
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  const DW = (typeof window !== "undefined" && window.DeckWidgets) || null;
  if (!DW || !DW.pilot || !DW.pilot.frame) return;
  const { frame, put, has, whole } = DW.pilot;

  const PANEL = [["pwr", "PWR"], ["wpn", "WPN"], ["thr", "THR"], ["shld", "SHLD"], ["cool", "COOL"], ["qdrv", "QDRV"], ["radr", "RADR"], ["prox", "PROX"], ["hit", "HIT"], ["misl", "MISL"]];
  const STATE = ["", "ok", "off", "minor flash", "minor", "major flash", "major"]; // AnnunciatorState
  const POWER = [["reactor", "Reactor"], ["engines", "Engines"], ["weapons", "Guns"], ["coolers", "Coolers"], ["life", "Life support"], ["gravity", "Gravity"], ["sensors", "Sensors"], ["shields", "Shields"], ["emitters", "Shield emitters"]];
  const MOVES = ["", "in", "moving out", "out", "moving in"]; // VehicleComponentDeploymentState
  const DRIVE = ["", "off", "standing by", "aiming", "traveling", "cooling down"]; // QuantumTravelState
  const ROLE = ["", "Pilot", "Gunner", "Crew"];
  const GAME = ["", "main menu", "loading", "in game"];

  function systems(e, ctx) {
    const { tr, D } = ctx;
    const { root, left, mid, right, key, title, row, watch, gap } = frame(e, ctx, "sy-stage");

    // ---------- left: the ship ----------

    const lamps = PANEL.map(([k, word]) => { const el = ctx.make("div", "sy-lamp"); el.dataset.k = k; el.textContent = word; return el; });
    const power = POWER.map(([k, word]) => { const el = ctx.make("div", "sy-chip"); el.dataset.k = k; el.textContent = tr(word); return el; });
    const bars = ctx.make("div", "pl-tanks sy-bars", ["Boost", "Quantum spool", "Quantum aim", "Stall warning"].map((l) => `<div><span>${tr(l)}</span><b></b><i></i></div>`).join(""));
    const lines = (names) => { const d = ctx.make("dl", "sy-list"); d.innerHTML = names.map((n) => `<dt>${tr(n)}</dt><dd></dd>`).join(""); return d; };
    const parts = lines(["Landing Gear", "VTOL", "Wings", "Quantum drive", "Air density"]);
    left.append(title("Warning panel"), row("sy-lamps", ...lamps), title("Has power"), row("sy-chips", ...power), bars, title("Moving parts"), parts);

    // ---------- the middle: settings ----------

    // The flight computer's core keeps the ship from tumbling, so turning it off asks twice.
    const guard = (def) => {
      const b = ctx.make("button", "hud-btn pl-key fg-lamp", `<span class="hud-lbl"></span><span class="fg-note"></span>`);
      let armed = null;
      b.type = "button"; b.children[0].textContent = tr(def.label);
      b._asks = () => Boolean(armed);
      b.addEventListener("click", () => {
        if (ctx.editing || ctx.swiping()) return;
        if (b.classList.contains("lit") && !armed) { armed = setTimeout(() => { armed = null; b.classList.remove("pl-red"); b.children[1]._t = ""; }, 4000); b.classList.add("pl-red"); put(b.children[1], tr("sure? tap again")); return; }
        clearTimeout(armed); armed = null; b.classList.remove("pl-red");
        D.tapStep(def);
      });
      return b;
    };
    const setting = (s) => {
      const b = !s.button ? ctx.make("div", "pl-key sy-show fg-lamp", `<span class="hud-lbl">${tr(s.label)}</span><span class="fg-note"></span>`)
        : s.guard ? guard(s.button) : key(s.button, { cls: "fg-lamp", note: " " });
      b._k = s.key;
      return b;
    };
    const flight = e.flight.map(setting), sight = e.sight.map(setting);
    mid.append(title("Flight computer"), row("sy-grid", ...flight), title("Gunsight"), row("sy-grid", ...sight));
    const show = (list, from) => {
      for (const b of list) {
        const n = from ? from[b._k] : null;
        b.classList.toggle("lit", n === 2);
        b.classList.toggle("sy-none", n === 0);
        if (!b._asks || !b._asks()) put(b.querySelector(".fg-note"), n === null || n === undefined ? "—" : tr(n === 2 ? "On" : n === 1 ? "Off" : "not on this ship"));
      }
    };

    // ---------- right: you, the game and the server ----------

    const you = lines(["Seat", "Duty", "CrimeStat"]), client = lines(["Game", "Frames a second", "Graphics card", "Video memory", "Game clock"]), net = lines(["Ping", "Lost packets", "Data in / out", "Server frames a second", "Slowest server frame", "Server hitches", "Shard"]);
    // A deck is often in view of a camera, so the balance shows only while you ask.
    const money = ctx.make("button", "hud-btn pl-key", `<span class="hud-lbl">${tr("Balance")}</span><span class="fg-note"></span>`);
    let balance = null, open = null;
    const paintMoney = () => put(money.children[1], open ? (has(balance) ? `${whole(balance)} aUEC` : "—") : tr("tap to show"));
    money.type = "button";
    money.addEventListener("click", () => { clearTimeout(open); open = open ? null : setTimeout(() => { open = null; paintMoney(); }, 8000); paintMoney(); });
    paintMoney();
    const note = ctx.make("p", "sy-note");
    right.append(title("You"), you, money, title("Your PC"), client, title("Server"), net, gap(), note);

    const fill = (list, values) => [...list.querySelectorAll("dd")].forEach((d, i) => put(d, values[i] || "—"));
    const bar = (i, n, text, level = "ok") => { const b = bars.children[i]; put(b.children[1], text); b.dataset.level = has(n) ? level : "none"; b.style.setProperty("--v", `${has(n) ? Math.round(n * 100) : 0}%`); };
    const pc = (n) => (has(n) ? `${Math.round(n * 100)}%` : "—");
    const num = (n, unit, digits = 0) => (has(n) ? `${n.toFixed(digits)} ${unit}`.trim() : "");
    watch(mid, (a, d) => {
      const s = (d && d.systems) || {};
      for (const l of lamps) l.className = `sy-lamp ${s.ann ? STATE[s.ann[l.dataset.k]] || "" : ""}`;
      for (const c of power) c.classList.toggle("on", Boolean(s.power && s.power[c.dataset.k]));
      const b = s.boost, q = s.quantum;
      bar(0, b && b.left, b ? `${pc(b.left)}${b.critical ? ` ${tr("empty")}` : b.on ? ` ${tr("On")}` : ""}` : "—", b && b.critical ? "low" : b && b.left < 0.25 ? "warn" : "ok");
      bar(1, q && q.spool, pc(q && q.spool)); bar(2, q && q.aim, pc(q && q.aim));
      bar(3, s.shake && s.shake.stall, pc(s.shake && s.shake.stall), s.shake && s.shake.stall > 0.5 ? "low" : s.shake && s.shake.stall > 0 ? "warn" : "ok");
      const p = s.parts || {};
      fill(parts, [p.gear, p.vtol, p.shape].map((n) => (n ? tr(MOVES[n]) : "")).concat(q && q.state ? tr(DRIVE[q.state]) : "", num(s.air, "kg/m³", 2)));
      show(flight, s.flight); show(sight, s.sight);
      const y = s.you || {}, g = s.game || {}, c = s.client || {}, n = s.net || {}, h = s.server || {};
      fill(you, [y.seat, y.role ? tr(ROLE[y.role]) : "", a ? String(a.crime || 0) : ""]);
      balance = s.you ? y.balance : null; paintMoney();
      fill(client, [g.state ? `${tr(g.menu ? "paused" : GAME[g.state])}` : "", num(c.fps, ""), num(c.gpu, "ms", 1), c.vram ? `${(c.vram[0] / 1024).toFixed(1)} / ${(c.vram[1] / 1024).toFixed(1)} GB` : "",
        c.clock ? new Date(c.clock).toISOString().slice(0, 16).replace("T", " ") : ""]);
      fill(net, [num(n.ping, "ms"), num(n.loss, "%", 1), has(n.down) ? `${n.down} / ${n.up} kbit/s` : "", num(h.fps, ""), num(h.slowest, "ms"), has(h.hitches) ? String(h.hitches) : "", c.shard]);
      put(note, !d ? tr("No telemetry") : s.client ? "" : tr("The game isn't sending its frame rate and server numbers."));
    });
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  DW.register("systems", {
    label: "Systems screen", category: "systems", icon: "power", spans: { small: [12, 8], large: [12, 8] }, min: [10, 6], max: [12, 8], drag: "", screen: true,
    buttons: (e) => DW.get("pilot").buttons(e), render: systems,
  });

  // The screen as items of the layout (layouts/*.json): see splitScreen in pilot.js.
  DW.pilot.splitScreen({ screen: "systems", build: systems, category: "systems", icon: "power", blocks: [
    { id: "warning", label: "Systems: warning panel", section: "left", from: 0, to: 1, span: [3, 3] },
    { id: "power", label: "Systems: has power", section: "left", from: 2, to: 3, span: [3, 2] },
    { id: "gauges", label: "Systems: gauges", section: "left", from: 4, to: 4, span: [3, 1] },
    { id: "moving", label: "Systems: moving parts", section: "left", from: 5, to: 6, span: [3, 2] },
    { id: "flight", label: "Systems: flight computer", section: "mid", from: 0, to: 1, span: [6, 5] },
    { id: "sight", label: "Systems: gunsight", section: "mid", from: 2, to: 3, span: [6, 3] },
    { id: "you", label: "Systems: you", section: "right", from: 0, to: 2, span: [3, 3] },
    { id: "pc", label: "Systems: your PC", section: "right", from: 3, to: 4, span: [3, 3] },
    { id: "server", label: "Systems: server", section: "right", from: 5, to: 8, span: [3, 2] }
  ] });
})();

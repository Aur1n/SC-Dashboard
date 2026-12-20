// The Industry screen (layouts/industry.json): mining and salvage, beside the Pilot and Fight
// screens. The ship in the middle with its beams, the laser's power lever or the two salvage
// heads around it.
//
// The game's telemetry says whether the seat is in its mining or salvage mode, and nothing else
// about either, so what's lit here (the laser, the heads, the beams and their spacing) is what
// this deck sent. Picking Mining or Salvage again, or leaving the mode, puts it back to off. Shields, hull, speed, height and hydrogen are the game's own.
// Buttons are the deck's; the lever holds a hold button down while a finger pulls it.
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  const DW = (typeof window !== "undefined" && window.DeckWidgets) || null;
  if (!DW || !DW.pilot) return;
  const { DESIGN, hologram, shipOn, put, whole, has, tone } = DW.pilot;

  const MINING = 7, SALVAGE = 11, SCANNING = 6; // ActorOperatorMode in the telemetry
  const GAP = { min: 1, start: 5, max: 11 };
  // What this deck sent, kept while the page lives: paging to another screen doesn't stop a laser.
  const sent = { laser: false, left: false, right: false, fracture: false, disintegrate: false };
  let operator = 0; // the mode the game last told
  // The balance when this screen was opened, or the reset was tapped: only its change is shown,
  // never the balance, since a deck is often in view of a camera. Not saved anywhere.
  let moneyBase = null, moneyNow = null;
  const clear = () => { for (const k of Object.keys(sent)) sent[k] = false; };

  function industry(e, ctx) {
    const { tr, D } = ctx;
    const { w: W, h: H } = ctx.size;
    const k = Math.min(W / DESIGN.w, H / DESIGN.h) || 1;
    const root = ctx.make("div", "pl-root");
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", tr(e.label || "Industry screen"));
    const stage = ctx.make("div", "pl-stage fg-stage in-stage");
    Object.assign(stage.style, { width: `${W / k}px`, height: `${H / k}px`, transform: `scale(${k})` });
    stage.innerHTML = `<section class="pl-left"></section><section class="pl-mid"></section><section class="pl-right"></section>`;
    root.appendChild(stage);
    const [left, mid, right] = stage.children;
    const mem = ctx.mem(e);
    let pull = 0, power = 0.45; // the lever's side now, and the drawn beam's width
    if (!has(mem.gap)) mem.gap = GAP.start;
    if (!has(mem.focus)) mem.focus = 1;

    const key = (def, { note = "", cls = "", label = "" } = {}) => {
      const b = ctx.hudButton({ ...def, anim: "flash" }, "std");
      b.classList.add("pl-key", ...cls.split(" ").filter(Boolean));
      if (label) b.querySelector(".hud-lbl").textContent = label;
      if (note) { const n = ctx.make("span", "fg-note"); n.textContent = tr(note); b.appendChild(n); }
      return b;
    };
    const title = (text) => { const h = ctx.make("div", "fg-title"); h.textContent = tr(text); return h; };
    const row = (cls, ...kids) => { const r = ctx.make("div", cls); r.append(...kids); return r; };
    const gap = () => ctx.make("div", "in-gap");

    // A toggle the game doesn't report: lit, with its second word, while this deck has it on. A
    // press the PC skipped is taken back (undo, below).
    const undo = {}, paints = [];
    const toggle = (def, name, cls) => {
      const b = key(def, { note: "start", cls });
      const note = b.querySelector(".fg-note");
      paints.push(() => { b.classList.toggle("sent", sent[name]); put(note, tr(sent[name] ? "stop" : "start")); });
      ctx.follow(def.id, () => { sent[name] = !sent[name]; undo[def.id] = () => { sent[name] = !sent[name]; }; paint(); });
      return b;
    };
    const paint = () => { for (const f of paints) f(); };

    // ---------- mining ----------

    const mine = e.mining, cut = e.salvage;
    const lever = ctx.make("div", "in-spring", `<div class="in-tx"><b></b><span></span><b></b></div><div class="in-rail" tabindex="0" role="slider" data-drag=""><i aria-hidden="true">↕</i></div><div class="in-tx"><span></span></div>`);
    const words = lever.querySelectorAll("b, span"), rail = lever.querySelector(".in-rail");
    ["stronger", "changes while you pull", "weaker", "stops when you let go"].forEach((t, i) => { words[i].textContent = tr(t); });
    rail.setAttribute("aria-label", tr("Laser power"));
    rail.setAttribute("aria-valuemin", "-1"); rail.setAttribute("aria-valuemax", "1"); rail.setAttribute("aria-valuenow", "0");
    bindLever(rail);

    const type = row("in-two", ...[["Fracturing", "breaks the rock"], ["Extracting", "takes in the ore"]].map(([label, note], i) => {
      const b = ctx.make("button", i ? "ext" : "");
      b.type = "button";
      b.innerHTML = "<b></b><span></span>";
      b.children[0].textContent = tr(label); b.children[1].textContent = tr(note);
      b.addEventListener("click", () => pickType(i));
      return b;
    }));
    // The game has one key that flips the type. The side that isn't lit flips it; the lit one
    // sends the key too, for when the game shows the other, but not on a double tap.
    let typedAt = -1e9;
    function pickType(i) {
      if (ctx.editing || ctx.swiping() || performance.now() - typedAt < 700 || !D.tapStep(mine.type)) return;
      typedAt = performance.now();
      const was = mem.type;
      mem.type = i; ctx.save();
      undo[mine.type.id] = () => { mem.type = was; ctx.save(); };
      paint();
    }
    paints.push(() => [...type.children].forEach((b, n) => { const on = n === (mem.type || 0); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }));

    // The one thing the game does tell about searching: whether the seat is in its scanning mode.
    const scan = key(mine.scan, { note: "mode", cls: "fg-lamp" });
    const mineLeft = row("in-pane", title("Laser power"), lever);
    const mineRight = row("in-pane",
      toggle(mine.laser, "laser", "in-big in-laser"), type,
      title("Modules"), row("in-mods", ...mine.modules.map((d, i) => key(d, { label: String(i + 1), note: "module" }))),
      title("Search"), row("fg-two", scan, key(mine.ping, { note: "hold" })),
      gap(), key(mine.jettison, { note: "only in an emergency", cls: "pl-red" }));

    // ---------- salvage ----------

    const pad = (h, label) => {
      const p = ctx.make("div", "in-pad");
      for (const [way, sign] of [["up", "▲"], ["left", "◀"], ["right", "▶"], ["down", "▼"]]) p.appendChild(key(h[way], { label: sign, cls: `in-${way}` }));
      const s = ctx.make("span"); s.textContent = tr(label); p.appendChild(s);
      return p;
    };
    const head = (h, name, label, aim) => [title(label), toggle(h.fire, name, "in-big"), pad(h, aim), key(h.modifier, { note: "next" })];
    const cutLeft = row("in-pane", ...head(cut.left, "left", "Left head", "move left head"),
      gap(), title("Structure"), row("fg-two", toggle(cut.fracture, "fracture", ""), toggle(cut.disintegrate, "disintegrate", "")));
    const cutRight = row("in-pane", ...head(cut.right, "right", "Right head", "move right head"),
      gap(), title("Beam"), row("fg-two", key(cut.axis, { note: "flat / upright" }), key(cut.gimbal, { note: "on / off" })));

    left.append(mineLeft, cutLeft);
    right.append(mineRight, cutRight);

    // ---------- the middle ----------

    mid.innerHTML = `<canvas class="pl-ov"></canvas><canvas class="pl-gl"></canvas><div class="pl-modes in-modes"></div>
      <div class="pl-n tl"><b></b><span>${tr("shields")}</span></div><div class="pl-n tr"><b></b><span>${tr("hull")}</span></div>
      <div class="in-beams"></div>
      <div class="pl-tanks">${["Speed", "Above ground", "Hydrogen"].map((l) => `<div><span>${tr(l)}</span><b></b><i></i></div>`).join("")}</div>`;
    // The contract you track and what your balance has changed, on the salvage side only.
    const job = ctx.make("div", "tk-card tk-job in-job", `<b></b><small></small><div><i></i><span></span></div><p class="in-change"><span></span><b></b><button type="button">↺</button></p>`);
    mid.appendChild(job);
    const [jobTitle, jobGiver, jobFoot, jobChange] = job.children, [changeWord, changeValue, changeReset] = jobChange.children;
    changeWord.textContent = tr("Change");
    changeReset.title = tr("Count from now"); changeReset.setAttribute("aria-label", tr("Count from now"));
    changeReset.addEventListener("click", () => { if (ctx.editing || ctx.swiping()) return; moneyBase = moneyNow; put(changeValue, has(moneyNow) ? `${whole(0)} aUEC` : "—"); });
    const modes = mid.querySelector(".pl-modes"), [shieldsN, hullN] = mid.querySelectorAll(".pl-n b"), tanks = [...mid.querySelectorAll(".pl-tanks > div")];
    modes.append(...e.modes.map((d) => key(d, { cls: "pl-mode" })));
    const pane = (i) => { stage.dataset.pane = i ? "salvage" : "mining"; if (ctx.setGroup) ctx.setGroup("industry-pane", stage.dataset.pane); for (const s of DW.pilot.hostStages(e.id)) s.dataset.pane = stage.dataset.pane; [...modes.children].forEach((b, n) => b.classList.toggle("sel", n === i)); };
    const turnTo = (i) => { if (i >= 0) { mem.pane = i; ctx.save(); pane(i); } clear(); letGo(); paint(); };
    e.modes.forEach((d, i) => ctx.follow(d.id, () => turnTo(i)));
    pane(mem.pane === 1 ? 1 : 0);

    const sign = (def, s) => key(def, { label: s, cls: "fg-sign" });
    const word = ctx.make("span", "fg-word"); word.textContent = tr("Beam spacing");
    const space = (by) => () => {
      const was = mem.gap;
      mem.gap = Math.max(GAP.min, Math.min(GAP.max, was + by)); ctx.save();
      undo[(by < 0 ? cut.narrower : cut.wider).id] = () => { mem.gap = was; ctx.save(); };
    };
    ctx.follow(cut.narrower.id, space(-1));
    ctx.follow(cut.wider.id, space(1));
    const focus = row("in-focus", ...cut.focus.map((d, i) => {
      ctx.follow(d.id, () => { const was = mem.focus; mem.focus = i; ctx.save(); undo[d.id] = () => { mem.focus = was; ctx.save(); }; paint(); });
      return key(d, { label: tr(["Left", "Both", "Right"][i]) });
    }));
    paints.push(() => [...focus.children].forEach((b, n) => b.classList.toggle("sel", n === mem.focus)));
    mid.querySelector(".in-beams").append(row("fg-step", sign(cut.narrower, "−"), word, sign(cut.wider, "+")), focus);

    const bar = (el, text, part, level = "ok") => { put(el.children[1], text); el.dataset.level = level; el.style.setProperty("--v", `${Math.round(Math.max(0, Math.min(1, part || 0)) * 100)}%`); };
    const numbers = (d) => {
      const op = (d && d.operator) || 0;
      if (op && op !== operator) {
        const was = operator; operator = op;
        if (op === MINING || op === SALVAGE) turnTo(op === SALVAGE ? 1 : 0);
        else if (was === MINING || was === SALVAGE) turnTo(-1);
      }
      const scanning = op === SCANNING;
      scan.classList.toggle("lit", scanning);
      put(scan.querySelector(".fg-note"), tr(scanning ? "On" : "mode"));
      const a = d && d.actor, c = a && a.contract, min = c && c.ends ? Math.max(0, Math.round((c.ends - Date.now()) / 60000)) : null;
      job.classList.toggle("none", !c);
      put(jobTitle, c ? c.title : tr(d ? "No tracked contract" : "No telemetry")); put(jobGiver, c ? c.giver : "");
      jobFoot.style.setProperty("--v", `${c && c.of ? Math.round((c.done / c.of) * 100) : 0}%`);
      put(jobFoot.children[1], !c ? "" : [c.of ? `${c.done} / ${c.of}` : "", min === null ? "" : min >= 60 ? tr("{0} h {1} min left", Math.floor(min / 60), min % 60) : tr("{0} min left", min)].filter(Boolean).join("  ·  "));
      const you = d && d.systems && d.systems.you;
      moneyNow = you && has(you.balance) ? you.balance : null;
      if (moneyBase === null && moneyNow !== null) moneyBase = moneyNow;
      const diff = moneyNow !== null && moneyBase !== null ? moneyNow - moneyBase : null;
      put(changeValue, diff === null ? "—" : `${diff > 0 ? "+" : ""}${whole(diff)} aUEC`);
      const f = (d && d.flight) || {}, near = has(f.alt);
      put(hullN, has(f.hull) ? `${Math.round(f.hull * 100)}%` : "—");
      bar(tanks[0], has(f.speed) ? `${whole(f.speed)} m/s` : "—", f.speed / 300);
      bar(tanks[1], near ? `${whole(f.radar)} m` : "—", near ? f.radar / 500 : 0);
      bar(tanks[2], has(f.h2) ? `${Math.round(f.h2 * 100)}%` : "—", f.h2, !has(f.h2) ? "ok" : f.h2 < 0.1 ? "low" : f.h2 < 0.25 ? "warn" : "ok");
    };
    if (window.DeckFlight) window.DeckFlight.watch({ root: mid, paint: numbers }); else numbers(null);
    const shieldLevel = () => { const s = window.DeckTelemetry && window.DeckTelemetry.shields; put(shieldsN, s && has(s.level) ? `${Math.round(s.level * 100)}%` : "—"); };
    shipOn(mid, "deck-telemetry", shieldLevel);
    shieldLevel();

    if (!ctx.editing && window.DeckHolo) {
      const sh = e.shields, faces = [sh.front, sh.back, sh.left, sh.right];
      const scene = hologram(mid.querySelector(".pl-gl"), mid.querySelector(".pl-ov"), { names: ["Front", "Back", "Left", "Right"].map((n) => tr(n)), beams });
      if (scene) {
        D.bindControl(mid.querySelector(".pl-gl"), { ids: [...faces, sh.reset].map((b) => b.id), deny: () => scene.hit(-1) });
        scene.onTap((i) => { if (!ctx.swiping() && D.tapStep(i === 4 ? sh.reset : faces[i])) scene.hit(i); });
      }
    }

    // ---------- the beams ----------

    const still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Drawn by the hologram on its floor: solid with rings where it lands while on, dashed when off.
    function beams(cx, pj, t) {
      const ray = (x0, x1, on, color, width, idle) => {
        const from = pj(x0, -2, -22), to = pj(x1, -2, -92);
        const line = () => { cx.beginPath(); cx.moveTo(...from); cx.lineTo(...to); cx.stroke(); };
        cx.save();
        if (!on) { cx.setLineDash([4, 9]); cx.strokeStyle = idle; cx.lineWidth = 2; line(); cx.restore(); return; }
        cx.strokeStyle = color; cx.lineCap = "round";
        for (const [a, w] of [[0.16, 4.2], [0.4, 2], [1, 0.7]]) { cx.globalAlpha = a; cx.lineWidth = width * w; line(); }
        for (let i = 0; i < 3; i++) {
          const q = still ? i / 3 : (t * 0.9 + i / 3) % 1, r = 6 + q * width * 4.5;
          cx.globalAlpha = (1 - q) * 0.7; cx.lineWidth = 2;
          cx.beginPath(); cx.ellipse(to[0], to[1], r, r * 0.55, 0, 0, 7); cx.stroke();
        }
        cx.restore();
      };
      if (stage.dataset.pane === "mining") {
        power = Math.max(0.06, Math.min(1, power + pull * 0.012));
        ray(0, 0, sent.laser, mem.type ? "#7fe3b0" : "#ffbe5c", 4 + power * 11, tone("#2f6ea8"));
        return;
      }
      [["left", -1, 0], ["right", 1, 2]].forEach(([name, side, at]) =>
        ray(side * 6, side * mem.gap * 1.6, sent[name], tone("#6fdcff"), 6, tone(mem.focus === 1 || mem.focus === at ? "#8fcbff" : "#24578a")));
    }

    // ---------- the lever ----------

    // Pulling it up or down holds the laser's power button that way until the finger lifts, or
    // until the lever is back in its middle: the same message a held button sends.
    function hold(side) {
      if (side === pull) return;
      if (pull) D.send({ t: "up", id: (pull > 0 ? mine.up : mine.down).id });
      pull = 0;
      if (side && !D.canPress()) D.toast("Not connected to the PC");
      else if (side) { D.send({ t: "down", id: (side > 0 ? mine.up : mine.down).id }); D.buzz(); pull = side; }
      rail.classList.toggle("up", pull > 0); rail.classList.toggle("dn", pull < 0);
      rail.setAttribute("aria-valuenow", String(pull));
    }
    function letGo() { if (rail._drop) rail._drop(); hold(0); }
    function bindLever(el) {
      let finger = null;
      const at = (y) => { el.style.setProperty("--y", `${y}px`); hold(y < -16 ? 1 : y > 16 ? -1 : 0); };
      // The lift is heard on the document: a redraw can take the lever away under the finger.
      const lift = (ev) => { if (finger && ev.pointerId === finger.id) drop(); };
      const listen = (on) => { for (const type of ["pointerup", "pointercancel"]) document[on ? "addEventListener" : "removeEventListener"](type, lift, true); };
      const drop = () => { if (finger) listen(false); finger = null; el.classList.remove("drag"); at(0); };
      el._drop = drop;
      el.addEventListener("pointerdown", (ev) => {
        if (finger || ctx.editing) return;
        finger = { id: ev.pointerId, y: ev.clientY, k: el.getBoundingClientRect().height / el.clientHeight || 1 };
        listen(true);
        try { el.setPointerCapture(ev.pointerId); } catch { /* gone */ }
        el.classList.add("drag");
      });
      el.addEventListener("pointermove", (ev) => {
        if (!finger || ev.pointerId !== finger.id) return;
        const most = el.clientHeight / 2 - 56;
        at(Math.max(-most, Math.min(most, (ev.clientY - finger.y) / finger.k)));
      });
      el.addEventListener("keydown", (ev) => { if (ctx.editing || (ev.key !== "ArrowUp" && ev.key !== "ArrowDown")) return; ev.preventDefault(); at(ev.key === "ArrowUp" ? -90 : 90); });
      el.addEventListener("keyup", () => drop());
      el.addEventListener("blur", () => drop());
      el.addEventListener("contextmenu", (ev) => ev.preventDefault());
    }

    // A press the PC skipped (Star Citizen not in front) did nothing in the game either.
    D.bindControl(stage, {
      ids: DW.get("industry").buttons(e).map(([, b]) => b.id),
      deny(id) {
        if (id === mine.up.id || id === mine.down.id) { letGo(); return; }
        if (undo[id]) { undo[id](); delete undo[id]; paint(); }
      },
    });
    paint();
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  DW.register("industry", {
    label: "Industry screen", category: "mining", icon: "mining", spans: { small: [12, 8], large: [12, 8] }, min: [10, 6], max: [12, 8], drag: "", screen: true,
    buttons: (e) => DW.get("pilot").buttons(e),
    render: industry,
  });

  // The screen as items of the layout (layouts/*.json): see splitScreen in pilot.js.
  DW.pilot.splitScreen({ screen: "industry", build: industry, category: "mining", icon: "mining", blocks: [
    { id: "left", label: "Industry: laser and left head", section: "left", from: 0, to: -1, span: [3, 8] },
    { id: "ship", label: "Industry: ship", section: "mid", from: 0, to: -1, span: [6, 8] },
    { id: "right", label: "Industry: modules and right head", section: "right", from: 0, to: -1, span: [3, 8] }
  ] });
})();

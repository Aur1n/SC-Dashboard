// The On foot and Talk screens (layouts/on-foot.json, layouts/talk.json): you, rather than the
// ship. On foot shows your vital signs and the air outside with your weapons and gear around
// them; Talk has voice, invites and calls beside the emote board and the contract you track.
//
// The numbers come from the game's telemetry ({ t: "flight" }'s `actor`). It doesn't tell which
// weapon is out or whether the helmet is on, so nothing here pretends to.
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  const DW = (typeof window !== "undefined" && window.DeckWidgets) || null;
  if (!DW || !DW.pilot) return;
  const { DESIGN, put, has } = DW.pilot;
  const percent = (n) => (has(n) ? `${Math.round(n * 100)}%` : "—");
  const grade = (n) => (!has(n) ? "none" : n < 0.1 ? "low" : n < 0.25 ? "warn" : "ok");

  // The three columns both screens have, and the small parts they share.
  function frame(e, ctx, cls) {
    const { tr } = ctx, { w: W, h: H } = ctx.size;
    const k = Math.min(W / DESIGN.w, H / DESIGN.h) || 1;
    const root = ctx.make("div", "pl-root"), stage = ctx.make("div", `pl-stage fg-stage ${cls}`);
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", tr(e.label));
    Object.assign(stage.style, { width: `${W / k}px`, height: `${H / k}px`, transform: `scale(${k})` });
    stage.innerHTML = `<section class="pl-left"></section><section class="pl-mid"></section><section class="pl-right"></section>`;
    root.appendChild(stage);
    const key = (def, { note = "", cls: c = "", label = "" } = {}) => {
      const b = ctx.hudButton({ ...def, anim: def.mode === "timed" ? def.anim : "flash" }, "std");
      b.classList.add("pl-key", ...c.split(" ").filter(Boolean));
      if (label) b.querySelector(".hud-lbl").textContent = label;
      if (note) { const n = ctx.make("span", "fg-note"); n.textContent = tr(note); b.appendChild(n); }
      return b;
    };
    const title = (text) => { const h = ctx.make("div", "fg-title"); h.textContent = tr(text); return h; };
    const row = (c, ...kids) => { const r = ctx.make("div", c); r.append(...kids); return r; };
    const watch = (root2, paint) => { if (window.DeckFlight) window.DeckFlight.watch({ root: root2, paint: (d) => paint((d && d.actor) || null, d) }); else paint(null, null); };
    const [left, mid, right] = stage.children;
    return { root, left, mid, right, key, title, row, watch, W: W / k, H: H / k, gap: () => ctx.make("div", "in-gap") };
  }

  DW.pilot.frame = frame; // systems.js

  // ---------- on foot ----------

  // A suited figure in two arcs, health on the left and blood oxygen on the right.
  const ARC = 402; // each arc's length at radius 160 over 144 degrees
  const FIGURE = `<svg class="ft-body" viewBox="0 0 400 400" aria-hidden="true">
    <g class="ft-arc"><path d="M151 352A160 160 0 0 1 151 48"/><path d="M249 352A160 160 0 0 0 249 48"/></g>
    <g class="ft-arc ft-fill"><path data-a="health" d="M151 352A160 160 0 0 1 151 48"/><path data-a="oxygen" d="M249 352A160 160 0 0 0 249 48"/></g>
    <g class="ft-suit">
      <path d="M200 62c21 0 33 14 33 34 0 23-14 38-33 38s-33-15-33-38c0-20 12-34 33-34Z"/><path class="visor" d="M179 91c6-8 36-8 42 0 2 12-4 25-21 25s-23-13-21-25Z"/>
      <path d="M163 140c22 10 52 10 74 0l26 12-12 66-8 34h-86l-8-34-12-66Z"/><path class="line" d="M176 158h48l-6 34h-36Z"/>
      <path d="M134 154l-16 58-8 52 17 5 18-48 5-40Z"/><path d="M266 154l16 58 8 52-17 5-18-48-5-40Z"/>
      <path d="M158 258h40l-5 52-4 42h-31l-4-42Z"/><path d="M202 258h40l4 52-4 42h-31l-4-42Z"/>
    </g></svg>`;

  function onfoot(e, ctx) {
    const { tr, D } = ctx;
    const { root, left, mid, right, key, title, row, watch, gap } = frame(e, ctx, "ft-stage");
    const label = (d, n) => ({ label: String(n), note: d.label });

    left.append(title("Weapons"), row("fg-three ft-guns", ...e.guns.map((d, i) => key(d, label(d, i + 1)))), row("fg-three", ...e.hands.map((d) => key(d))),
      key(e.reload, { cls: "in-big" }), row("fg-two", ...e.handling.map((d) => key(d))),
      gap(), title("Supplies"), row("fg-two ft-tall", ...e.supplies.map((d) => key(d, { note: "take out" }))));

    mid.innerHTML = `<div class="ft-where"><span></span></div>${FIGURE}
      <div class="pl-n tl"><b></b><span>${tr("health")}</span></div><div class="pl-n tr"><b></b><span>${tr("oxygen")}</span></div>
      <div class="pl-n bl"><b></b><span>${tr("heartbeats a minute")}</span></div><div class="pl-n br"><b></b><span>${tr("outside")}</span></div>
      <div class="ft-air" role="status"></div><div class="ft-facts"></div>
      <div class="pl-tanks">${["Food", "Water", "Body temperature"].map((l) => `<div><span>${tr(l)}</span><b></b><i></i></div>`).join("")}</div>`;
    const where = mid.querySelector(".ft-where span"), [health, oxygen, heart, outside] = mid.querySelectorAll(".pl-n b");
    const air = mid.querySelector(".ft-air"), facts = mid.querySelector(".ft-facts"), tanks = [...mid.querySelectorAll(".pl-tanks > div")];
    const arcs = [...mid.querySelectorAll("[data-a]")];
    const HOW = { foot: "On foot", eva: "Weightless", seat: "Seated" };

    // Taking the helmet off where there's nothing to breathe kills you: then it asks for a
    // second tap.
    let breathable = null, armed = null;
    const helmet = ctx.make("button", "hud-btn pl-key ft-helmet", `<span class="hud-lbl"></span><span class="fg-note"></span>`);
    helmet.type = "button";
    helmet.children[0].textContent = tr(e.helmet.label);
    const helmetNote = () => { put(helmet.children[1], tr(armed ? "no air! tap again" : "on / off")); helmet.classList.toggle("pl-red", Boolean(armed)); };
    const disarm = () => { clearTimeout(armed); armed = null; helmetNote(); };
    helmet.addEventListener("click", () => {
      if (ctx.editing || ctx.swiping()) return;
      if (breathable === false && !armed) { armed = setTimeout(disarm, 4000); helmetNote(); D.buzz([30, 60, 30]); return; }
      disarm();
      D.tapStep(e.helmet);
    });
    helmetNote();

    right.append(title("Helmet and light"), row("fg-two", key(e.light, { note: "on / off" }), helmet, key(e.visor), key(e.camera)),
      title("Items"), key(e.inventory, { cls: "in-big" }), row("fg-two", key(e.loot, { note: "open" }), ...e.items.map((d) => key(d))),
      gap(), key(e.rescue, { cls: "pl-red", note: "hold when you're down" }));

    watch(mid, (a) => {
      put(where, a ? tr(HOW[a.move] || "—") : tr("No telemetry"));
      put(health, percent(a && a.health)); put(oxygen, percent(a && a.oxygen));
      put(heart, a && has(a.heart) ? String(a.heart) : "—");
      put(outside, a && has(a.outside) ? `${a.outside < 0 ? "−" : ""}${Math.abs(a.outside)} °C` : "—");
      for (const p of arcs) { const n = a && a[p.dataset.a]; p.style.strokeDasharray = `${has(n) ? Math.max(0, n) * ARC : 0} 999`; p.dataset.level = grade(n); }
      breathable = a ? a.air : null;
      if (breathable !== false && armed) disarm();
      air.classList.toggle("bad", breathable === false); air.classList.toggle("ok", breathable === true);
      put(air, breathable === null ? "" : tr(breathable ? "Breathable air" : "No breathable air"));
      put(facts, a ? [has(a.gravity) && `${a.gravity.toFixed(2)} G`, has(a.pressure) && `${a.pressure.toFixed(2)} atm`, a.radiation > 0 && `${tr("radiation")} ${a.radiation}`, a.drunk > 0 && tr(a.drunk > 2 ? "overdose" : "intoxicated")].filter(Boolean).join("  ·  ") : "");
      [a && a.food, a && a.water].forEach((n, i) => { put(tanks[i].children[1], percent(n)); tanks[i].dataset.level = grade(n); tanks[i].style.setProperty("--v", percent(n).replace("—", "0%")); });
      // The bar runs from 30 to 44 degrees; 37 is the middle.
      const t = a && a.body;
      put(tanks[2].children[1], has(t) && t > 0 ? `${t.toFixed(1)} °C` : "—");
      tanks[2].style.setProperty("--v", `${has(t) ? Math.max(0, Math.min(100, (t - 30) / 0.14)) : 0}%`);
    });
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  // ---------- talk ----------

  function talk(e, ctx) {
    const { tr } = ctx;
    const { root, left, mid, right, key, title, row, watch, gap, W, H } = frame(e, ctx, "tk-stage");

    left.append(title("Voice"), row("tk-mic", key(e.ptt, { cls: "fg-core", note: "hold" })),
      row("fg-two ft-tall", key(e.near, { note: "hold" }), key(e.channel, { note: "next" })), row("fg-two", ...e.face.map((d) => key(d))),
      gap(), title("Invites"), row("fg-two ft-tall", key(e.accept, { cls: "tk-yes" }), key(e.decline, { cls: "pl-red" })),
      title("Calls"), row("fg-three", ...e.calls.map((d) => key(d))));

    // The deck's emote board, with its favorites and groups; emotes play on foot.
    const board = ctx.renderChild(e.emotes, { x: 0, y: 0, w: W - 326 - 270 - 36, h: H });
    if (board) mid.appendChild(board);

    const card = (cls, html) => ctx.make("div", `tk-card ${cls}`, html);
    const contract = card("tk-job", "<b></b><small></small><p></p><div><i></i><span></span></div>"), place = card("tk-place", "<b></b><small></small><p></p><em></em>");
    const [job, giver, goal, foot] = contract.children, [at, way, law, crime] = place.children;
    right.append(title("Tracked contract"), contract, title("Where you are"), place, gap(), row("fg-two", ...e.more.map((d) => key(d))));

    watch(right, (a, d) => {
      const c = a && a.contract, min = c && c.ends ? Math.max(0, Math.round((c.ends - Date.now()) / 60000)) : null;
      contract.classList.toggle("none", !c);
      put(job, c ? c.title : tr(d ? "No tracked contract" : "No telemetry")); put(giver, c ? c.giver : "");
      put(goal, c ? c.goal : "");
      foot.style.setProperty("--v", `${c && c.of ? Math.round((c.done / c.of) * 100) : 0}%`);
      put(foot.children[1], !c ? "" : [c.of ? `${c.done} / ${c.of}` : "", min === null ? "" : min >= 60 ? tr("{0} h {1} min left", Math.floor(min / 60), min % 60) : tr("{0} min left", min)].filter(Boolean).join("  ·  "));
      const w = (d && d.location) || null, p = (w && w.places) || [];
      put(at, p.length ? p[p.length - 1] : "—"); put(way, p.slice(0, -1).join(" › "));
      put(law, w ? [w.law || tr("No law here"), w.armistice ? tr("Armistice zone") : ""].filter(Boolean).join("  ·  ") : "");
      put(crime, a && a.crime ? tr("CrimeStat {0}", a.crime) : "");
    });
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  const reg = (type, label, category, icon, render) => DW.register(type, {
    label, category, icon, spans: { small: [12, 8], large: [12, 8] }, min: [10, 6], max: [12, 8], drag: "", screen: true,
    buttons: (e) => DW.get("pilot").buttons(e), render,
  });
  reg("onfoot", "On foot screen", "onfoot", "inventory", onfoot);
  reg("talk", "Talk screen", "comms", "comms", talk);

  // The screen as items of the layout (layouts/*.json): see splitScreen in pilot.js.
  DW.pilot.splitScreen({ screen: "onfoot", build: onfoot, category: "onfoot", icon: "inventory", blocks: [
    { id: "weapons", label: "On foot: weapons", section: "left", from: 0, to: 4, span: [3, 5] },
    { id: "supplies", label: "On foot: supplies", section: "left", from: 6, to: 7, span: [3, 3] },
    { id: "figure", label: "On foot: you", section: "mid", from: 0, to: -1, span: [6, 8] },
    { id: "helmet", label: "On foot: helmet and light", section: "right", from: 0, to: 1, span: [3, 2] },
    { id: "items", label: "On foot: items", section: "right", from: 2, to: 4, span: [3, 4] },
    { id: "rescue", label: "On foot: rescue", section: "right", from: 6, to: 6, span: [3, 2] }
  ] });

  // The screen as items of the layout (layouts/*.json): see splitScreen in pilot.js.
  DW.pilot.splitScreen({ screen: "talk", build: talk, category: "comms", icon: "comms", blocks: [
    { id: "voice", label: "Talk: voice", section: "left", from: 0, to: 3, span: [3, 4] },
    { id: "invites", label: "Talk: invites", section: "left", from: 5, to: 6, span: [3, 2] },
    { id: "calls", label: "Talk: calls", section: "left", from: 7, to: 8, span: [3, 2] },
    { id: "emotes", label: "Talk: emotes", section: "mid", from: 0, to: -1, span: [6, 8] },
    { id: "contract", label: "Talk: tracked contract", section: "right", from: 0, to: 1, span: [3, 3] },
    { id: "place", label: "Talk: where you are", section: "right", from: 2, to: 3, span: [3, 3] },
    { id: "more", label: "Talk: more", section: "right", from: 5, to: 5, span: [3, 2] }
  ] });
})();

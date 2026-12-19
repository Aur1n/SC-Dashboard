// The Fight screen (layouts/fight.json): the Pilot screen's partner for a second tablet. The ship
// from above inside its shields, with the side a hit came from; the target wheel on the left,
// countermeasures and missiles on the right, the guns along the bottom.
//
// What it shows comes from the game's telemetry (guns, countermeasures left, shields, hull);
// the direction of a hit is worked out from which shield just fell. The game tells nothing
// about the target, so nothing here pretends to. Built from pilot.js's parts and the deck's own
// buttons; a step of a finger is one tap of one button, as everywhere.
//
// Registering touches no page, so tools/check-grid.js can load this under Node.
(function () {
  "use strict";
  const DW = (typeof window !== "undefined" && window.DeckWidgets) || null;
  if (!DW || !DW.pilot) return;
  const { DESIGN, hologram, units, limits, loadTable, shipClass, shipOn, put, has, ORDER } = DW.pilot;

  const MISSILE = 5, COMBAT = 3; // ActorOperatorMode in the telemetry
  const CHEVRON = { prev: "M28 10 14 23l14 13", next: "M18 10l14 13-14 13" };

  // "CF-337 Panther Repeater" as "Panther": without the maker's code and the kind of gun.
  const shortName = (name) => String(name)
    .replace(/\s+(Laser|Ballistic|Distortion|Neutron|Plasma|Tachyon|Electron|Mass Driver)?\s*(Repeater|Cannon|Gatling|Scattergun|Driver)$/i, "")
    .replace(/^(?=\S*\d)\S+\s+(?=\S)/, "").trim() || String(name);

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
      wheel.append(turn(c.prev, "prev"), key(e.attacker, { note: "who's shooting at you", cls: "fg-core" }), turn(c.next, "next"));
    };
    e.targets.forEach((c, i) => {
      const b = ctx.make("button", "fg-cat");
      b.type = "button"; b.textContent = tr(c.label);
      b.addEventListener("click", () => { if (window.DeckSound) window.DeckSound.play("page"); pick(i); });
      cats.appendChild(b);
    });
    const pins = row("fg-pins", ...e.pins.map((p, i) => {
      const box = row("fg-pin", key(p.lock, { note: "lock", cls: "fg-lock" }), key(p.pin, { cls: "fg-set" }));
      box.firstChild.querySelector(".hud-lbl").textContent = String(i + 1);
      box.lastChild.querySelector(".hud-lbl").textContent = tr("pin");
      return box;
    }));
    const hits = ctx.make("div", "fg-hits");
    left.append(title("Target"), cats, wheel, title("Pinned targets"), pins, row("fg-three", ...e.target.map((d) => key(d))), hits);
    pick(Math.max(0, Math.min(e.targets.length - 1, Number(mem.cat) || 0)));
    const readout = ctx.renderChild({ type: "lasthits", id: `${e.id}-hits`, label: "Last hits" }, { x: 0, y: 0, w: 326, h: 132 });
    if (readout) hits.appendChild(readout);

    // ---------- right: countermeasures, missiles ----------

    const count = (def, note) => { const b = key(def, { note, cls: "fg-count" }); b.insertAdjacentHTML("beforeend", "<b></b>"); return b; };
    const decoy = count(e.decoy, "against heat seekers"), noise = count(e.noise, "against radar");
    const gimbal = key(e.gimbal, { note: " " }), stagger = key(e.stagger, { note: " " });
    right.append(title("Countermeasures"), row("fg-two", decoy, noise), stepper(e.burst[0], e.burst[1], "Decoy burst"), key(e.panic, { note: "all decoys at once", cls: "pl-red" }),
      title("Missiles"), stepper(e.missiles[0], e.missiles[1], "Missiles at once"), key(e.launch, { cls: "fg-launch", note: "hold" }),
      row("fg-two fg-last", gimbal, key(e.aim), stagger, key(e.behind, { note: "hold" })));

    // ---------- middle: the ship, modes, guns ----------

    mid.innerHTML = `<canvas class="pl-ov"></canvas><canvas class="pl-gl"></canvas><div class="pl-modes"></div>
      <div class="pl-n tl"><b></b><span>${tr("shields")}</span></div><div class="pl-n tr"><b></b><span>${tr("hull")}</span></div>
      <div class="fg-alarm" role="status"></div>
      <div class="pl-shp"></div><div class="fg-guns"><div class="fg-cap"><span></span><div class="fg-pips"></div></div><div class="fg-row"></div></div>`;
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
      for (const [i, g] of list.entries()) { const id = list.length > 8 ? shortName(g.name) : String(i); const c = by.get(id) || { name: shortName(g.name), all: 0, ready: 0, power: 0 }; c.all++; if (g.ready) c.ready++; if (g.power) c.power++; by.set(id, c); }
      const cells = [...by.values()].slice(0, 8), text = JSON.stringify(cells);
      if (rowEl._was === text) return;
      rowEl._was = text;
      rowEl.innerHTML = "";
      for (const c of cells) {
        const el = ctx.make("div", `fg-gun ${!c.power ? "off" : c.ready ? "ok" : "wait"}`, "<b></b><span></span><i></i>");
        el.children[0].textContent = c.name;
        el.children[1].textContent = c.all > 1 ? `${c.ready}/${c.all}` : tr(!c.power ? "no power" : c.ready ? "ready" : "waiting");
        rowEl.appendChild(el);
      }
    }
    const paint = (d) => {
      const f = (d && d.flight) || {}, w = (d && d.weapons) || null;
      put(hullN, has(f.hull) ? `${Math.round(f.hull * 100)}%` : "—");
      level(decoy, w ? w.decoy : null, 6); level(noise, w ? w.noise : null, 2);
      put(gimbal.querySelector(".fg-note"), w && w.gimbalsLocked !== null ? tr(w.gimbalsLocked ? "locked" : "free") : "");
      put(stagger.querySelector(".fg-note"), w && w.staggered !== null ? tr(w.staggered ? "On" : "Off") : "");
      const list = (w && w.guns) || [];
      put(cap, list.length ? `${w.group ? `${tr(w.group)}, ` : ""}${tr("{0} of {1} ready").replace("{0}", String(list.filter((g) => g.ready).length)).replace("{1}", String(list.length))}` : tr(d ? "No weapon data" : "No telemetry"));
      guns(list);
      if (d && d.operator === MISSILE) mode(1); else if (d && d.operator === COMBAT) mode(0);
    };
    if (window.DeckFlight) window.DeckFlight.watch({ root: mid, paint }); else paint(null);
    const shieldLevel = () => { const s = window.DeckTelemetry && window.DeckTelemetry.shields; put(shieldsN, s && has(s.level) ? `${Math.round(s.level * 100)}%` : "—"); };
    shipOn(mid, "deck-telemetry", shieldLevel);
    shieldLevel();

    if (!ctx.editing && window.DeckHolo) {
      const sh = e.shields, faces = [sh.front, sh.back, sh.left, sh.right], FROM = ["Fire from the front", "Fire from behind", "Fire from the left", "Fire from the right"];
      let off = null;
      const scene = hologram(mid.querySelector(".pl-gl"), mid.querySelector(".pl-ov"), {
        names: ["Front", "Back", "Left", "Right"].map((n) => tr(n)), tactical: true,
        onHit(i) { put(alarm, tr(FROM[i])); alarm.classList.add("show"); clearTimeout(off); off = setTimeout(() => alarm.classList.remove("show"), 3000); },
      });
      if (scene) {
        D.bindControl(mid.querySelector(".pl-gl"), { ids: [...faces, sh.reset].map((b) => b.id), deny: () => scene.hit(-1) });
        scene.onTap((i) => { if (!ctx.swiping() && D.tapStep(i === 4 ? sh.reset : faces[i])) scene.hit(i); });
      }
    }
    if (ctx.editing) ctx.place(root, e);
    return root;
  }

  DW.register("fight", {
    label: "Fight screen", category: "combat", icon: "target", spans: { small: [12, 8], large: [12, 8] }, min: [10, 6], max: [12, 8], drag: "", screen: true,
    buttons: (e) => DW.get("pilot").buttons(e),
    render: fight,
  });
})();

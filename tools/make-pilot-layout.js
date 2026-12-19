// Builds layouts/pilot.json and layouts/fight.json from the HUD layout: a pair of one-screen
// layouts for two tablets, flying on one and fighting on the other. The ship's hologram stands
// in the middle of both. Each layout has both screens, its own one first, and the pager at the
// bottom switches between them, so one tablet is enough too. Each screen is one widget
// (public/pilot.js, public/fight.js); this file only says which of the HUD's buttons it has, so every key, keybind and light is the HUD's own.
//
//   node tools/make-pilot-layout.js      (after editing layouts/hud.json)
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const hudText = fs.readFileSync(path.join(ROOT, "layouts", "hud.json"), "utf8");
const hud = JSON.parse(hudText);

// The HUD's button with this id, without what only its own panel needs. Voice phrases stay.
function button(id, more = {}) {
  let found = null;
  (function walk(n) {
    if (found || !n || typeof n !== "object") return;
    if (n.id === id && typeof n.keys === "string") { found = n; return; }
    Object.values(n).forEach(walk);
  })([hud.panels, hud.chrome]);
  if (!found) throw new Error(`layouts/hud.json has no button "${id}"`);
  const { type, span, at, when, size, labels, bar, style, ...def } = JSON.parse(JSON.stringify(found));
  return { ...def, ...more };
}
const steps = (key, label, up, down, toggle) => ({ key, label, up: button(up), down: button(down), toggle: button(toggle) });
const atc = button("top-atc");

const keys = {
  lights: button("fa-lights"),
  vtol: button("pl-vtol"),
  doors: button("cr-doors-toggle", { label: "Doors" }),
  // Not in the HUD; the keys are the MFD layouts' (tools/make-mfd-layouts.js).
  prox: { id: "pt-prox", label: "Proximity Assist", icon: "target", state: { group: "proximity-assist" }, keys: "rctrl+z", scAction: "v_ifcs_proximity_assist_toggle", mode: "tap" },
  rotation: { id: "pt-lock-rot", label: "Lock Rotation", icon: "lock", state: { group: "lock-rotation" }, keys: "rshift", scAction: "v_lock_rotation", mode: "tap" },
  amp: button("cr-light-amp", { label: "Light Amp" }),
  // The game's one ATC request: its label follows the telemetry, as on the MFD layouts.
  atc: { ...atc, id: "pt-atc", label: "Request Landing", icon: "comms", state: { group: "landed", display: "label", label: { on: "Request Takeoff", off: "Request Landing" } } },
  exit: button("fa-exit"),
  autoland: button("pl-autoland"),
  dock: button("pl-request-dock"),
  dockcam: button("pl-dock-cam"),
  lock: button("cr-doors-lock"),
  unlock: button("cr-doors-unlock"),
  ports: button("cr-port-locks", { label: "Port Locks" }),
  turret1: button("cr-turret-1"),
  turret2: button("cr-turret-2"),
  emergency: button("qt-emergency-exit"),
  destruct: button("qt-self-destruct"),
};
delete keys.atc.voice; // the top bar's ATC has them

const pilot = {
  type: "pilot", id: "pt-screen", label: "Pilot", at: [0, 0], span: [12, 8],
  // Columns with keys in the game; the game has none for coolers, radar and life support.
  power: [
    steps("weapons", "Weapons", "pw-wep-up", "pw-wep-down", "qt-wep"),
    steps("thrusters", "Thrusters", "pw-thr-up", "pw-thr-down", "qt-thr"),
    steps("shields", "Shields", "pw-shd-up", "pw-shd-down", "qt-shld"),
    { key: "coolers", label: "Coolers", group: "coolers" },
    { key: "radar", label: "Radar" },
    { key: "life", label: "Life", group: "life-support" },
  ],
  reset: button("pw-reset"),
  assists: [button("fa-decoupled"), button("fa-esp"), button("fa-gsafe"), button("fa-limiter")],
  modes: [button("fa-scm", { label: "SCM" }), button("fa-nav", { label: "NAV" })],
  ready: button("qt-flight-ready"),
  engage: button("qt-engage"),
  gear: { type: "lever", id: "pt-gear-lever", label: "Landing Gear", button: button("pl-gear") },
  shields: { front: button("sh-front"), back: button("sh-back"), left: button("sh-left"), right: button("sh-right"), reset: button("sh-reset") },
  eject: { type: "slider", ...button("qt-eject") },
  keys,
  // What each page shows on the right, top to bottom: "gear" with three keys beside it, rows of
  // keys, and the special controls by name.
  pages: [
    { title: "Flight", rows: ["engage", { gear: ["lights", "vtol", "doors"] }, ["prox", "rotation"], ["amp", "exit"], ["atc"]] },
    { title: "Landing", rows: [["atc"], { gear: ["vtol", "prox", "lights"] }, ["autoland"], ["dock", "dockcam"], ["doors", "exit"]] },
    { title: "Ship", rows: [["doors", "ports"], ["lock", "unlock"], ["turret1", "turret2"], ["emergency", "exit"], "eject", ["destruct"]] },
  ],
};

const pair = (label, prev, next) => ({ label, prev: button(prev), next: button(next) });
const fight = {
  type: "fight", id: "fg-screen", label: "Fight", at: [0, 0], span: [12, 8],
  modes: [button("op-guns", { label: "Guns" }), button("op-missile", { label: "Missiles" })],
  // The wheel's kinds of target. The game has "closest" on the same key as "next", so there's
  // no button for it; the wheel's middle is the next attacker.
  targets: [
    pair("Hostile", "tg-hostile", "tg-next-hostile"), pair("In view", "tg-view", "tg-next-view"), pair("Friendly", "tg-friendly", "tg-next-friendly"),
    pair("Any", "tg-all", "tg-next-all"), pair("Subsystem", "tg-sub", "tg-next-sub"),
  ],
  attacker: button("tg-next-attacker", { label: "Attacker" }),
  // The lock keys, Gimbal and Aim are the game's own (defaultProfile.xml), as on the MFD layouts.
  pins: [1, 2, 3].map((n) => ({
    lock: { id: `fg-lock-${n}`, label: `Lock pin ${n}`, keys: String(n), scAction: `v_target_toggle_lock_index_${n}`, mode: "tap" },
    pin: button(`tg-pin-${n}`),
  })),
  target: [
    button("tg-unlock", { label: "Unlock" }), button("cm-hail", { label: "Hail" }),
    { id: "fg-sub-reset", label: "Main target", keys: "lalt+r", scAction: "v_target_cycle_subitem_reset", mode: "tap" },
  ],
  decoy: button("cb-decoy", { label: "Decoys" }), noise: button("cb-noise"), panic: button("cb-panic", { label: "Panic" }),
  burst: [button("cb-burst-down"), button("cb-burst-up")],
  missiles: [button("cb-fewer"), button("cb-more")],
  launch: button("cb-missile", { label: "Fire missiles" }),
  gimbal: { id: "fg-gimbal", label: "Gimbal", keys: "g", scAction: "v_weapon_gimbals_state_toggle", mode: "tap" },
  aim: { id: "fg-aim", label: "Aim mode", keys: "ralt+g", scAction: "v_weapon_aim_type_cycle", mode: "tap" },
  // No key in the game, so this one is SC-Dashboard's (the keybind profile).
  stagger: { id: "fg-stagger", label: "Staggered fire", keys: "rctrl+k", scAction: "v_weapon_staggered_fire_toggle", mode: "tap" },
  behind: button("fa-look-behind"),
  power: { weapons: [button("pw-wep-up"), button("pw-wep-down")], shields: [button("pw-shd-up"), button("pw-shd-down")] },
  shields: pilot.shields,
};

// Both screens are in one layout, where every button needs an id of its own: the fight screen's
// copies of the pilot screen's buttons get one, and leave the voice phrases to the originals.
const pilotIds = new Set();
(function walk(n) {
  if (!n || typeof n !== "object") return;
  if (typeof n.id === "string") pilotIds.add(n.id);
  Object.values(n).forEach(walk);
})(pilot);
const fightOwn = (function copy(n) {
  if (Array.isArray(n)) return n.map(copy);
  if (!n || typeof n !== "object") return n;
  const out = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, copy(v)]));
  if (pilotIds.has(out.id)) { out.id = `fg-${out.id}`; delete out.voice; }
  return out;
})(fight);
const panels = {
  pilot: { title: "Pilot screen", cols: 12, wide: true, elements: [pilot] },
  fight: { title: "Fight screen", cols: 12, wide: true, elements: [fightOwn] },
};

const eol = hudText.includes("\r\n") ? "\r\n" : "\n";
for (const [file, about, order] of [
  ["pilot", "One tablet held sideways, for flying: the ship's hologram with speed, altitude and shields in the middle, power on the left, gear and the rest on the right. The Fight screen is the next panel.", ["pilot", "fight"]],
  ["fight", "A second tablet beside the Pilot screen: the ship from above in its shields, targets on the left, countermeasures and missiles on the right, the guns below. The Pilot screen is the next panel.", ["fight", "pilot"]],
]) {
  const layout = {
    name: panels[file].title, notes: `Generated by tools/make-pilot-layout.js from the HUD layout; edit that script, not this file. ${about}`,
    skin: "pilot",
    grid: { version: 3, density: { small: "default", large: "default" }, full: order },
    chrome: hud.chrome,
    panels: Object.fromEntries(order.map((id) => [id, panels[id]])),
  };
  fs.writeFileSync(path.join(ROOT, "layouts", `${file}.json`), (JSON.stringify(layout, null, 2) + "\n").replace(/\n/g, eol));
  console.log(`Wrote layouts/${file}.json.`);
}

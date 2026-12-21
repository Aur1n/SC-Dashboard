// Builds layouts/pilot.json, fight.json, industry.json, on-foot.json, talk.json and systems.json from the HUD:
// one-screen layouts for two tablets, flying on one, the rest on the other. The ship's hologram stands
// in the middle of each. Each layout has all the screens, its own one first, and the pager at the
// bottom switches between them, so one tablet is enough too. Each screen is one widget
// (public/pilot.js, public/fight.js, public/industry.js, public/person.js, public/systems.js); this file only says which of the HUD's buttons it has, so every key, keybind and light is the HUD's own.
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
  if (more.label) delete def.short; // the new name is the short one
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

// The game has "back to the closest" on the same key as "next", so the wheel's middle has a
// key of SC-Dashboard's own (the keybind profile).
const closest = (kind, keys, label = "Closest") => ({ id: `fg-closest-${kind.replace("_", "-")}`, label, keys: `rctrl+${keys}`, scAction: `v_target_cycle_${kind}_reset`, mode: "tap" });
const pair = (label, prev, next, middle) => ({ label, prev: button(prev), next: button(next), middle });
const fight = {
  type: "fight", id: "fg-screen", label: "Fight", at: [0, 0], span: [12, 8],
  modes: [button("op-guns", { label: "Guns" }), button("op-missile", { label: "Missiles" })],
  // The wheel's kinds of target.
  targets: [
    pair("Hostile", "tg-hostile", "tg-next-hostile", closest("hostile", "l")),
    pair("Attacker", "tg-attacker", "tg-next-attacker", closest("attacker", "i")),
    pair("In view", "tg-view", "tg-next-view", closest("in_view", "m", "In the crosshair")),
    pair("Friendly", "tg-friendly", "tg-next-friendly", closest("friendly", "n")),
    pair("Any", "tg-all", "tg-next-all", closest("all", "o")),
    pair("Subsystem", "tg-sub", "tg-next-sub", { id: "fg-sub-reset", label: "Main target", keys: "lalt+r", scAction: "v_target_cycle_subitem_reset", mode: "tap" }),
  ],
  // The lock keys, Gimbal and Aim are the game's own (defaultProfile.xml), as on the MFD layouts.
  pins: [1, 2, 3].map((n) => ({
    lock: { id: `fg-lock-${n}`, label: `Lock pin ${n}`, keys: String(n), scAction: `v_target_toggle_lock_index_${n}`, mode: "tap" },
    pin: button(`tg-pin-${n}`),
  })),
  target: [
    button("tg-unlock", { label: "Unlock" }), button("cm-hail", { label: "Hail" }),
    { id: "fg-scan", label: "Scan mode", keys: "v", scAction: "v_toggle_scan_mode", mode: "tap" },
  ],
  decoy: button("cb-decoy", { label: "Decoys" }), noise: button("cb-noise", { label: "Chaff" }), panic: button("cb-panic", { label: "Panic" }),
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

// Salvage has no keys in the game for aiming the heads or turning the beam; those are
// SC-Dashboard's (the keybind profile). Fracture and Disintegrate have right Alt keys there,
// which a Hungarian or German keyboard turns into AltGr, so they get right Ctrl ones too.
const salvageKey = (id, label, keys, action, mode = "tap") => ({ id: `in-${id}`, label, keys: `rctrl+${keys}`, scAction: `v_salvage_${action}`, mode });
const head = (side, fire, modifier, keys) => ({
  fire: button(fire, { label: side === "left" ? "Left head" : "Right head" }),
  modifier: button(modifier),
  ...Object.fromEntries(["up", "down", "left", "right"].map((way, i) => [way, salvageKey(`aim-${side}-${way}`, `${side === "left" ? "Left" : "Right"} head ${way}`, keys[i], `nudge_${way}__${side}`, "hold")])),
});
const industry = {
  type: "industry", id: "in-screen", label: "Industry screen", at: [0, 0], span: [12, 8],
  modes: [button("op-mining", { label: "Mining ops" }), button("op-salvage", { label: "Salvage ops" })],
  mining: {
    up: button("mn-power-up"), down: button("mn-power-down"), laser: button("mn-fire", { label: "Mining laser" }), type: button("mn-type"),
    modules: [1, 2, 3].map((n) => button(`mn-module-${n}`)),
    scan: button("op-scan"), ping: button("md-ping", { label: "Send ping" }), jettison: button("mn-jettison"),
  },
  salvage: {
    left: head("left", "sv-fire-left", "sv-mod-left", ["up", "down", "left", "right"]),
    right: head("right", "sv-fire-right", "sv-mod-right", ["np_8", "np_2", "np_4", "np_6"]),
    narrower: button("sv-spacing-down"), wider: button("sv-spacing-up"),
    focus: ["left", "all", "right"].map((s) => button(`sv-focus-${s}`)),
    fracture: salvageKey("fracture", "Break up", "x", "toggle_fire_fracture"),
    disintegrate: salvageKey("disintegrate", "Disintegrate", "d", "toggle_fire_disintegrate"),
    axis: salvageKey("axis", "Beam direction", "a", "toggle_beam_spacing_axis"),
    gimbal: { id: "in-gimbal", label: "Gimbal", keys: "g", scAction: "v_salvage_toggle_gimbal_mode", mode: "tap" },
  },
  shields: pilot.shields,
};

// On foot. The keys are the game's own, but Walk, Drop and Inspect, which have none there (the
// HUD's). Holster and Loot are a longer press of Reload's and Inventory's key.
const foot = (id, label, keys, scAction, more = {}) => ({ id: `ft-${id}`, label, keys, scAction, mode: "tap", ...more });
const onfoot = {
  type: "onfoot", id: "ft-screen", label: "On foot screen", at: [0, 0], span: [12, 8],
  guns: [foot("primary", "Primary", "1", "select_primary_pit"), foot("secondary", "Secondary", "2", "select_secondary_pit"), foot("sidearm", "Sidearm", "3", "select_sidearm_pit")],
  hands: [foot("melee", "Melee", "v", "select_meleeweapon_pit"), foot("gadget", "Gadget", "5", "select_gadget_pit"), foot("fists", "Fists", "6", "selectUnarmedCombat")],
  reload: foot("reload", "Reload", "r", "reload"),
  handling: [foot("firemode", "Fire mode", "b", "weapon_change_firemode"), foot("holster", "Holster", "r", "holster", { mode: "timed", ms: 700 }),
    foot("lower", "Lower weapon", "lalt+r", "toggle_lowered"), foot("repool", "Repack ammo", "lalt+1", "ammoRepool")],
  supplies: [foot("grenade", "Throwable", "g", "pc_qs_grenades"), foot("consumable", "Consumable", "4", "pc_qs_consumables")],
  light: foot("flashlight", "Flashlight", "t", "toggle_flashlight"), visor: button("cm-visor"), helmet: foot("helmet", "Helmet", "lalt+h", "toggleAttachHelmet"), camera: button("ft-camera"),
  inventory: button("ft-inventory"), loot: foot("loot", "Loot", "i", "pc_pit_looting", { mode: "timed", ms: 700 }),
  items: [button("ft-inspect", { label: "Inspect" }), button("ft-drop", { label: "Drop" }), button("ft-walk", { label: "Walk" })],
  rescue: foot("rescue", "Call for rescue", "m", "downedRevivalRequest", { mode: "hold" }),
};
const talk = {
  type: "talk", id: "tk-screen", label: "Talk screen", at: [0, 0], span: [12, 8],
  ptt: button("cm-ptt", { label: "Talk" }), near: button("cm-ptt-prox", { label: "Talk nearby" }), channel: button("cm-channel"),
  face: [{ id: "tk-selfie", label: "Own camera", keys: "np_subtract", scAction: "foip_viewownplayer", mode: "timed", ms: 800 }, { id: "tk-recalibrate", label: "Face tracking", keys: "np_multiply", scAction: "foip_recalibrate", mode: "tap" }],
  accept: button("cm-accept", { label: "Accept" }), decline: button("cm-decline", { label: "Decline" }),
  calls: [button("cm-hail", { label: "Hail" }), button("cm-chat"), button("cm-contacts")],
  emotes: { type: "emotes", id: "tk-emotes", label: "Emotes", buttons: hud.panels.emotes.elements.find((e) => e.type === "emotes").buttons },
  more: [button("cm-pit"), button("ft-escape", { label: "Leave" })],
};

// Settings the game has a key or an action for, and the ones it only shows. Those without a
// default key get a right Ctrl one (the keybind profile).
const systemsKey = (id, label, keys, scAction) => ({ id: `sy-${id}`, label, keys: `rctrl+${keys}`, scAction, mode: "tap" });
const systems = {
  type: "systems", id: "sy-screen", label: "Systems screen", at: [0, 0], span: [12, 8],
  flight: [
    { key: "coupled", button: button("fa-decoupled", { label: "Coupled" }) }, { key: "esp", button: button("fa-esp") }, { key: "gsafe", button: button("fa-gsafe") },
    { key: "limiter", button: button("fa-limiter") }, { key: "cruise", button: button("fa-throttle", { label: "Cruise" }) }, { key: "prox", button: keys.prox },
    { key: "gravity", button: systemsKey("gravity", "Gravity comp.", "g", "v_ifcs_gravity_compensation_toggle") }, { key: "wind", button: systemsKey("wind", "Wind comp.", "b", "v_ifcs_wind_compensation_toggle") },
    { key: "stability", button: systemsKey("stability", "Stability", "y", "v_ifcs_stability_toggle") }, { key: "command", button: systemsKey("command", "Command", "u", "v_ifcs_command_toggle") },
    { key: "core", guard: true, button: systemsKey("core", "Core", "j", "v_ifcs_core_toggle") }, { key: "lightAmp", button: button("cr-light-amp", { label: "Light Amp" }) },
    { key: "hudScm", button: systemsKey("hud", "Advanced HUD", "q", "v_flight_advanced_hud_toggle") }, { key: "proxLanding", label: "Proximity, landing" }, { key: "course", label: "Course line" },
    { key: "hudLabels", label: "HUD labels" }, { key: "brakeBoost", label: "Brake boosts" }, { key: "boostNoGsafe", label: "Boost over G-Safe" },
  ],
  sight: [
    { key: "staggered", button: fight.stagger }, { key: "fixed", button: { ...fight.gimbal, label: "Fixed gimbals" } }, { key: "lag", button: button("cb-pips", { label: "Lag pips" }) },
    { key: "single", button: systemsKey("single", "One pip", "r", "v_weapon_pip_combination_type_toggle") }, { key: "lines", button: systemsKey("lines", "Precision lines", "p", "v_weapon_pip_prec_line_toggle") },
    { key: "fading", button: systemsKey("fading", "Fading pips", "e", "v_weapon_pip_fade_toggle") }, { key: "magnified", label: "Magnified" }, { key: "convergence", label: "Fixed convergence" },
  ],
};
for (const s of systems.flight) if (s.button) { const { state, ...rest } = s.button; s.button = rest; } // the screen lights them itself

// All screens are in one layout, where every button needs an id of its own: a later screen's
// copy of an earlier one's button gets one, and leaves the voice phrases to the original.
const taken = new Set();
function own(prefix, screen) {
  const ids = [];
  const out = (function copy(n) {
    if (Array.isArray(n)) return n.map(copy);
    if (!n || typeof n !== "object") return n;
    const c = Object.fromEntries(Object.entries(n).map(([k, v]) => [k, copy(v)]));
    if (taken.has(c.id)) { c.id = `${prefix}-${c.id}`; delete c.voice; }
    if (c.id) ids.push(c.id);
    return c;
  })(screen);
  ids.forEach((id) => taken.add(id));
  return out;
}
// The Pilot screen is items of its own, so the layout editor can drag and resize them (and the
// pages on the right can be edited): the power columns and the flight assists on the left, the
// compass in the middle, Flight Ready, Engage Quantum and the pages on the right.
const pages = pilot.pages.map((p) => ({ ...p, rows: p.rows.filter((r) => r !== "engage") }));
// The left and middle are every part on its own (tools/leaves/pilot.json); the right side keeps
// Flight Ready, Engage Quantum and the pages together, as the pages are edited as one.
const pilotBase = { type: "pilot-part", id: "pt-base", label: "Pilot", power: pilot.power, reset: pilot.reset, assists: pilot.assists, modes: pilot.modes, shields: pilot.shields };
const pilotParts = [
  { type: "pilot-ready", id: "pt-ready", label: "Flight Ready", at: [18, 0], span: [6, 4], ready: pilot.ready },
  { type: "pilot-engage", id: "pt-engage", label: "Engage Quantum", at: [18, 4], span: [6, 5], engage: pilot.engage },
  { type: "pilot-controls", id: "pt-controls", label: "Controls", at: [18, 9], span: [6, 27], keys: pilot.keys, gear: pilot.gear, eject: pilot.eject, pages },
];
// A screen as every part on its own (tools/leaves/<screen>.json: the parts' paths in the screen
// as the page builds it, found by running the page, and where each one goes on 24 columns by
// 24 to 38 rows). The `master` part holds the screen's data and builds it for the others.
function leaves(screen, data) {
  const spec = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "leaves", `${screen}.json`), "utf8"));
  // The buttons a part shows (`labels`, found by running the page) as the ids of the screen's
  // own buttons, so the editor lists a part's keys with it.
  const buttons = [];
  (function walk(n) { if (!n || typeof n !== "object") return; if (typeof n.id === "string" && typeof n.keys === "string") { buttons.push(n); return; } Object.values(n).forEach(walk); })(data);
  const used = new Set();
  const take = (label) => { const b = buttons.find((x) => x.label === label && !used.has(x.id)); if (b) used.add(b.id); return b && b.id; };
  // A part may also claim buttons no part shows (`also`: id prefixes); the master keeps the rest.
  const uses = new Map(spec.leaves.map((l) => [l.id, (l.labels || []).map(take).filter(Boolean)]));
  for (const l of spec.leaves) for (const b of buttons) if (!used.has(b.id) && (l.also || []).some((p) => b.id.startsWith(p))) { used.add(b.id); uses.get(l.id).push(b.id); }
  for (const b of buttons) if (!used.has(b.id)) { used.add(b.id); uses.get(spec.master).push(b.id); }
  const out = spec.leaves.map((l) => {
    const head = l.id === spec.master ? data : { id: `${data.id}-${l.id}`, of: data.id };
    const use = uses.get(l.id);
    return { ...head, ...(l.id === spec.master ? spec.extra : {}), ...(l.when ? { when: l.when } : {}), ...(l.fit ? { fit: true } : {}), type: `${screen}-part`, label: l.label, section: l.section, ...(l.paths ? { paths: l.paths } : { path: l.path }), design: l.design, at: l.at, span: l.span, ...(use.length ? { use } : {}) };
  });
  return out;
}
// An element of the HUD (else of a screen's data) by id, on its own: without where its own
// panel had it, so it can be placed here. A button with no type becomes one.
// Functions the HUD doesn't have (from the old one-tablet-per-MFD layouts).
const addedButtons = [
  { id: "x-power-on", icon: "power", label: "Power on", voice: false, keys: "rctrl+c", scAction: "v_power_set_on", mode: "tap", color: "green" },
  { id: "x-power-off", icon: "power", label: "Power off", voice: false, keys: "rctrl+v", scAction: "v_power_set_off", mode: "tap", color: "red" },
  { id: "x-scan", icon: "target", label: "Scan", voice: false, keys: "rctrl+np_divide", scAction: "v_scanning_trigger_scan", mode: "hold", color: "amber" },
  { id: "x-focus-up", icon: "chev-up", label: "Scan focus +", voice: false, keys: "rctrl+equals", scAction: "v_inc_scan_focus_level", mode: "timed", ms: 200 },
  { id: "x-focus-down", icon: "chev-down", label: "Scan focus −", voice: false, keys: "rctrl+semicolon", scAction: "v_dec_scan_focus_level", mode: "timed", ms: 200 },
  { id: "x-quantum-mode", icon: "quantum-mode", label: "Quantum Mode", keys: "rctrl+np_multiply", scAction: "v_toggle_quantum_mode", mode: "tap", state: { group: "quantum-mode" } },
  { id: "x-mfd-comms", icon: "comms", label: "MFD Comms", voice: false, keys: "rctrl+6", scAction: "v_mfd_select_view_comms_short", mode: "tap" },
  { id: "x-mfd-config", icon: "settings", label: "MFD Config", voice: false, keys: "rctrl+9", scAction: "v_mfd_select_view_configuration_short", mode: "tap" },
  { id: "x-mfd-diag", icon: "power", label: "MFD Diagnostics", voice: false, keys: "rctrl+0", scAction: "v_mfd_select_view_diagnostics_short", mode: "tap" },
  { id: "x-mfd-scan", icon: "target", label: "MFD Scanning", voice: false, keys: "rctrl+comma", scAction: "v_mfd_select_view_scanning_short", mode: "tap" },
];
const screensData = [pilot, fight, industry, onfoot, talk, systems, addedButtons];
function element(id, more = {}) {
  let found = null;
  (function walk(n) {
    if (found || !n || typeof n !== "object") return;
    if (n.id === id) { found = n; return; }
    Object.values(n).forEach(walk);
  })([hud.panels, hud.chrome, screensData]);
  if (!found) throw new Error(`no element "${id}" in layouts/hud.json or the screens`);
  const { span, at, when, size, labels, bar, style, ...def } = JSON.parse(JSON.stringify(found));
  return { type: "button", ...def, ...more };
}
// The HUD's functions the screens' parts don't have, as plain buttons on the free cells of each
// screen: [id, column, row, columns, rows] on 24 columns.
const extras = (list) => list.map(([id, c, r, w, h]) => element(id, { at: [c, r], span: [w, h] }));
const extraPilot = [
  ["pw-wep-max", 0, 4, 2, 3], ["pw-thr-max", 2, 4, 2, 3], ["pw-shd-max", 4, 4, 2, 3],
  ["pw-wep-min", 0, 7, 2, 3], ["pw-thr-min", 2, 7, 2, 3], ["pw-shd-min", 4, 7, 2, 3],
  ["pw-throttle-down", 0, 10, 2, 3], ["qt-pwr", 2, 10, 2, 3], ["pw-throttle-up", 4, 10, 2, 3],
  ["fa-range-down", 6, 25, 3, 3], ["op-flight", 9, 25, 2, 3], ["qt-scm-nav", 11, 25, 2, 3], ["op-quantum", 13, 25, 2, 3], ["fa-range-up", 15, 25, 3, 3],
];
const extraFight = [["sh-up", 6, 27, 4, 3], ["sh-down", 14, 27, 4, 3], ["cb-missiles-reset", 10, 36, 4, 2], ["x-scan", 0, 32, 2, 4], ["x-focus-down", 2, 32, 2, 4], ["x-focus-up", 4, 32, 2, 4]];
const extraSystems = [
  ["x-mfd-comms", 0, 30, 3, 3], ["x-mfd-config", 3, 30, 3, 3], ["x-mfd-diag", 0, 33, 3, 3], ["x-mfd-scan", 3, 33, 3, 3],
  ["x-power-on", 18, 37, 3, 4], ["x-power-off", 21, 37, 3, 4], ["x-quantum-mode", 18, 41, 6, 3],
  ["cr-doors-open", 6, 30, 4, 4], ["cr-doors-close", 10, 30, 4, 4], ["cr-turret-3", 14, 30, 4, 4],
  ["mfd-head-1", 6, 34, 12, 1], ["mfd1-resource_network", 6, 35, 2, 4], ["mfd1-self_status", 8, 35, 2, 4], ["mfd1-target_status", 10, 35, 2, 4], ["mfd1-tab-back", 12, 35, 3, 4], ["mfd1-tab-fwd", 15, 35, 3, 4],
  ["mfd-head-2", 6, 39, 12, 1], ["mfd2-resource_network", 6, 40, 2, 4], ["mfd2-self_status", 8, 40, 2, 4], ["mfd2-target_status", 10, 40, 2, 4], ["mfd2-tab-back", 12, 40, 3, 4], ["mfd2-tab-fwd", 15, 40, 3, 4],
];
const panels = {
  pilot: { title: "Pilot screen", tab: "Pilot", cols: 24, wide: true, fine: true, elements: [...leaves("pilot", own("pt", pilotBase)), ...pilotParts.map((p) => own("pt", p)), ...own("pt", extras(extraPilot))] },
  fight: { title: "Fight screen", tab: "Fight", cols: 24, wide: true, fine: true, elements: [...leaves("fight", own("fg", fight)), ...own("fg", extras(extraFight))] },
  industry: { title: "Industry screen", tab: "Industry", cols: 24, wide: true, fine: true, elements: leaves("industry", own("in", industry)) },
  onfoot: { title: "On foot screen", tab: "On foot", cols: 24, wide: true, fine: true, elements: leaves("onfoot", own("of", onfoot)) },
  talk: { title: "Talk screen", tab: "Talk", cols: 24, wide: true, fine: true, elements: leaves("talk", own("tk", talk)) },
  systems: { title: "Systems screen", tab: "Systems", cols: 24, wide: true, fine: true, elements: [...leaves("systems", own("sy", systems)), ...own("sy", extras(extraSystems))] },
};

const eol = hudText.includes("\r\n") ? "\r\n" : "\n";
for (const [file, about, order] of [
  ["pilot", "One tablet held sideways, for flying: the ship's hologram with speed, altitude and shields in the middle, power on the left, gear and the rest on the right. The other screens are the next panels.", ["pilot", "fight", "industry", "onfoot", "talk", "systems"]],
  ["fight", "A second tablet beside the Pilot screen: the ship from above in its shields, targets on the left, countermeasures and missiles on the right, the guns below. The other screens are the next panels.", ["fight", "industry", "onfoot", "talk", "systems", "pilot"]],
  ["industry", "A second tablet beside the Pilot screen, for mining and salvage: the laser's power lever or the salvage heads around the ship and its beams. The other screens are the next panels.", ["industry", "onfoot", "talk", "systems", "pilot", "fight"]],
  ["on-foot", "For when you're out of the ship: your weapons and gear around your vital signs and the air outside. The other screens are the next panels.", ["onfoot", "talk", "systems", "pilot", "fight", "industry"]],
  ["talk", "Voice, invites and calls beside the emote board and the contract you track. The other screens are the next panels.", ["talk", "systems", "pilot", "fight", "industry", "onfoot"]],
  ["systems", "Everything else the game's telemetry tells: the warning panel, the flight computer's and the gunsight's settings, your PC and the server. The other screens are the next panels.", ["systems", "pilot", "fight", "industry", "onfoot", "talk"]],
]) {
  const layout = {
    name: panels[order[0]].title, notes: `Generated by tools/make-pilot-layout.js from the HUD layout; edit that script, not this file. ${about}`,
    skin: "pilot", for: "tablet",
    grid: { version: 3, density: { small: "default", large: "default" }, full: order, tabs: true },
    chrome: hud.chrome,
    panels: Object.fromEntries(order.map((id) => [id, panels[id]])),
  };
  fs.writeFileSync(path.join(ROOT, "layouts", `${file}.json`), (JSON.stringify(layout, null, 2) + "\n").replace(/\n/g, eol));
  console.log(`Wrote layouts/${file}.json.`);
}

// ---------- the phone ----------
// A phone held sideways can't show a screen's parts, so it gets its own pages of bigger
// buttons on 12 columns (about 5 rows fit without scrolling), in the screens' look. A bare id
// is a button two columns wide; [id, columns, rows] anything else.
const PHONE_PAGES = [
  ["flight", "Flight", [["qt-flight-ready", 4, 1], ["qt-engage", 4, 1], ["op-quantum", 2, 1], ["qt-scm-nav", 2, 1], ["pl-gear-lever", 2, 3],
    "pl-vtol", "pl-autoland", "pl-request-dock", "pl-dock-cam", "pt-atc", "fa-lights", "cr-doors-toggle", "cr-light-amp",
    "fa-decoupled", "fa-esp", "fa-gsafe", "fa-limiter", "pt-prox", "pt-lock-rot", "fa-exit", "fa-look-behind", "fa-throttle",
    "fa-range-down", "fa-range-up", "fa-scm", "fa-nav", "op-flight", "x-quantum-mode"]],
  ["power", "Power", ["qt-pwr", "qt-wep", "qt-thr", "qt-shld", "pw-reset", "pw-throttle-down", "pw-throttle-up", ["pw-wep-level", 2, 3], ["pw-thr-level", 2, 3], ["pw-shd-level", 2, 3],
    "pw-wep-max", "pw-thr-max", "pw-shd-max", "pw-wep-min", "pw-thr-min", "pw-shd-min", "sh-front", "sh-back", "sh-left", "sh-right", "sh-up", "sh-down", "sh-reset", "sh-power", "x-power-on", "x-power-off"]],
  ["target", "Targeting", ["tg-hostile", "fg-closest-hostile", "tg-next-hostile", "tg-attacker", "fg-closest-attacker", "tg-next-attacker",
    "tg-friendly", "fg-closest-friendly", "tg-next-friendly", "tg-all", "fg-closest-all", "tg-next-all",
    "tg-view", "fg-closest-in-view", "tg-next-view", "tg-sub", "fg-sub-reset", "tg-next-sub",
    "tg-pin-1", "tg-pin-2", "tg-pin-3", "fg-lock-1", "fg-lock-2", "fg-lock-3", "tg-unlock", "fg-scan", "cm-hail", "x-scan", "x-focus-down", "x-focus-up"]],
  ["combat", "Combat", [["cb-decoy", 4, 2], ["cb-noise", 4, 2], ["cb-panic", 4, 2], "cb-burst-down", "cb-burst-up", ["cb-missile", 4, 2], "cb-fewer", "cb-more", "cb-missiles-reset",
    "op-guns", "op-missile", "fg-gimbal", "fg-aim", "fg-stagger", "cb-pips", "md-ping"]],
  ["industry", "Industry", ["op-mining", "op-salvage", "op-scan", "mn-mode", ["mn-fire", 4, 1], "mn-type", "mn-power-down", "mn-power-up", "mn-module-1", "mn-module-2", "mn-module-3", ["mn-jettison", 4, 1],
    "sv-fire-left", "sv-fire-right", "sv-focus-left", "sv-focus-all", "sv-focus-right", "sv-mod-left", "sv-mod-right", "sv-spacing-down", "sv-spacing-up",
    "in-fracture", "in-disintegrate", "in-axis", "in-gimbal"]],
  ["foot", "On foot", [["ft-inventory", 4, 1], "ft-primary", "ft-secondary", "ft-sidearm", "ft-melee", "ft-gadget", "ft-fists", "ft-reload", "ft-firemode", "ft-holster", "ft-lower", "ft-repool",
    "ft-grenade", "ft-consumable", "ft-flashlight", "ft-helmet", "ft-camera", "ft-walk", "ft-drop", "ft-inspect", "ft-loot", "ft-escape", ["ft-rescue", 4, 1]]],
  ["talk", "Talk", [["cm-ptt", 4, 2], ["cm-ptt-prox", 4, 2], ["cm-channel", 4, 2], "cm-accept", "cm-decline", "cm-chat", "cm-contacts", "cm-pit", "cm-visor", "tk-selfie", "tk-recalibrate"]],
  ["emotes", "Emotes", [["em-board", 12, 5]]],
  ["systems", "Systems", ["mfd1-resource_network", "mfd1-self_status", "mfd1-target_status", "mfd1-tab-back", "mfd1-tab-fwd",
    "mfd2-resource_network", "mfd2-self_status", "mfd2-target_status", "mfd2-tab-back", "mfd2-tab-fwd", "x-mfd-comms", "x-mfd-config", "x-mfd-diag", "x-mfd-scan",
    "cr-doors-open", "cr-doors-close", "cr-doors-lock", "cr-doors-unlock", "cr-port-locks", "cr-turret-1", "cr-turret-2", "cr-turret-3",
    "sy-gravity", "sy-wind", "sy-stability", "sy-command", "sy-core", "sy-hud", "sy-single", "sy-lines", "sy-fading",
    "qt-emergency-exit", "qt-self-destruct", ["qt-eject", 4, 1]]],
];
function phoneLayout() {
  const used = new Set();
  const panels = {};
  for (const [id, title, list] of PHONE_PAGES) {
    const elements = list.map((entry) => {
      const [wanted, w, h] = Array.isArray(entry) ? entry : [entry, 2, 1];
      const el = element(wanted, { span: [w, h] });
      if (used.has(el.id)) throw new Error(`phone: "${el.id}" is on two pages`);
      used.add(el.id);
      return el;
    });
    panels[id] = { title, tab: title, cols: 12, wide: true, elements };
  }
  const layout = {
    name: "Phone", notes: "Generated by tools/make-pilot-layout.js from the HUD layout; edit that script, not this file. A phone held sideways: the screens' functions as bigger buttons, a page for each job.",
    skin: "pilot", for: "phone",
    grid: { version: 3, density: { small: "default", large: "default" }, full: PHONE_PAGES.map((p) => p[0]), tabs: true },
    chrome: hud.chrome,
    panels,
  };
  fs.writeFileSync(path.join(ROOT, "layouts", "phone.json"), (JSON.stringify(layout, null, 2) + "\n").replace(/\n/g, eol));
  console.log("Wrote layouts/phone.json.");
}
phoneLayout();

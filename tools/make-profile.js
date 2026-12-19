// Builds the "SC-Dashboard Keyboard" Star Citizen control profile from the layouts, so
// every button with an scAction has a keyboard bind without any third-party profile.
//
//   node tools/make-profile.js           write keybinds/SC-Dashboard-StarCitizen.xml
//   node tools/make-profile.js --check   exit 1 if that file is missing or out of date
//
// Each button's `keys` becomes the bind for its `scAction`, unless DEFAULTS says that's
// already the game's own key. Star Citizen looks actions up per actionmap, so every
// action must be listed in ACTIONMAPS below; an unknown action stops the build instead
// of being guessed into the wrong map.
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "keybinds", "SC-Dashboard-StarCitizen.xml");
const PROFILE_NAME = "SC-Dashboard Keyboard";

// Star Citizen actionmap(s) for each action the layouts use. Some actions exist in more
// than one map (doors work in ships and ground vehicles) and are bound in each.
const ACTIONMAPS = {
  // On foot
  drop: ["player"],
  inspect: ["player"],
  pc_pit_inventory: ["player_choice"],
  thirdperson: ["player"],
  walk: ["player"],
  ...Object.fromEntries([
    "agree", "angry", "atease", "attention", "blah", "bored", "bow", "burp", "cheer", "chicken",
    "clap", "come", "cry", "dance", "disagree", "failure", "flex", "flirt", "gasp", "gloat",
    "greet", "laugh", "launch", "point", "rude", "salute", "sit", "sleep", "smell", "taunt",
    "threaten", "wait", "wave", "whistle",
  ].map((e) => [`emote_${e}`, ["player_emotes"]])),

  // UI and social (global: in a seat and on foot)
  pl_exit: ["default"],
  toggle_chat: ["default"],
  toggle_contact: ["default"],

  // mobiGlas and star map (ships, vehicles and on foot)
  mobiglas: ["spaceship_hud", "player", "vehicle_general"],
  v_starmap: ["spaceship_hud", "player", "vehicle_general"],

  // Seat (operator modes, remote turrets, eject, look behind)
  v_eject: ["seat_general"],
  v_enter_remote_turret_1: ["seat_general"],
  v_enter_remote_turret_2: ["seat_general"],
  v_enter_remote_turret_3: ["seat_general"],
  v_set_flight_mode: ["seat_general"],
  v_set_guns_mode: ["seat_general"],
  v_set_mining_mode: ["seat_general"],
  v_set_missile_mode: ["seat_general"],
  v_set_quantum_mode: ["seat_general"],
  v_set_salvage_mode: ["seat_general"],
  v_set_scan_mode: ["seat_general"],
  v_toggle_scan_mode: ["seat_general"],
  v_view_look_behind: ["seat_general"],

  // Ship systems, power, doors and lights
  v_close_all_doors: ["seat_general"],
  v_engineering_assignment_engine_decrease: ["spaceship_power"],
  v_engineering_assignment_engine_increase: ["spaceship_power"],
  v_engineering_assignment_engine_max: ["spaceship_power"],
  v_engineering_assignment_engine_min: ["spaceship_power"],
  v_engineering_assignment_reset: ["spaceship_power"],
  v_engineering_assignment_shields_decrease: ["spaceship_power"],
  v_engineering_assignment_shields_increase: ["spaceship_power"],
  v_engineering_assignment_shields_max: ["spaceship_power"],
  v_engineering_assignment_shields_min: ["spaceship_power"],
  v_engineering_assignment_weapons_decrease: ["spaceship_power"],
  v_engineering_assignment_weapons_increase: ["spaceship_power"],
  v_engineering_assignment_weapons_max: ["spaceship_power"],
  v_engineering_assignment_weapons_min: ["spaceship_power"],
  v_flightready: ["spaceship_general", "vehicle_general"],
  v_lights: ["lights_controller"],
  v_lock_all_doors: ["seat_general"],
  v_open_all_doors: ["seat_general"],
  v_power_toggle: ["spaceship_power"],
  v_power_toggle_shields: ["spaceship_power"],
  v_power_toggle_thrusters: ["spaceship_power"],
  v_power_toggle_weapons: ["spaceship_power"],
  v_self_destruct: ["spaceship_general"],
  v_toggle_all_doors: ["seat_general"],
  v_unlock_all_doors: ["seat_general"],

  // Flight
  v_atc_request: ["spaceship_movement"],
  v_autoland: ["spaceship_movement"],
  v_ifcs_speed_limiter_decrement: ["spaceship_movement"],
  v_ifcs_speed_limiter_increment: ["spaceship_movement"],
  v_ifcs_speed_limiter_toggle: ["spaceship_movement"],
  v_ifcs_toggle_esp: ["spaceship_movement"],
  v_ifcs_toggle_gforce_safety: ["spaceship_movement"],
  v_master_mode_cycle_long: ["spaceship_movement"],
  v_master_mode_set_nav: ["spaceship_movement"],
  v_master_mode_set_scm: ["spaceship_movement"],
  v_toggle_landing_system: ["spaceship_movement"],
  v_vtol_toggle: ["spaceship_movement"],
  v_ifcs_throttle_swap_mode: ["spaceship_movement"],
  v_ifcs_vector_decoupling_toggle: ["spaceship_movement"],

  // Comms (Star Citizen 4.10's own binds; the Comms panel)
  foip_cyclechannel: ["player_input_optical_tracking"],
  foip_pushtotalk: ["player_input_optical_tracking"],
  foip_pushtotalk_proximity: ["player_input_optical_tracking"],
  pc_personal_thought: ["player_choice"],
  ui_notification_accept: ["ui_notification"],
  ui_notification_decline: ["ui_notification"],
  v_target_hail: ["spaceship_target_hailing"],
  visor_wipe: ["player", "spaceship_hud", "vehicle_general"],

  // Quantum and docking
  v_dock_toggle_view: ["spaceship_docking"],
  v_toggle_docking_request: ["spaceship_docking"],
  v_toggle_qdrive_engagement: ["spaceship_quantum"],

  // Shields and countermeasures
  v_shield_raise_level_back: ["spaceship_defensive"],
  v_shield_raise_level_down: ["spaceship_defensive"],
  v_shield_raise_level_forward: ["spaceship_defensive"],
  v_shield_raise_level_left: ["spaceship_defensive"],
  v_shield_raise_level_right: ["spaceship_defensive"],
  v_shield_raise_level_up: ["spaceship_defensive"],
  v_shield_reset_level: ["spaceship_defensive"],
  v_weapon_countermeasure_decoy_launch: ["spaceship_defensive"],
  v_weapon_countermeasure_decoy_launch_panic: ["spaceship_defensive"],
  v_weapon_countermeasure_noise_launch: ["spaceship_defensive"],

  // Weapons and missiles
  v_weapon_decrease_max_missiles: ["spaceship_missiles"],
  v_weapon_launch_missile: ["spaceship_missiles"],
  v_weapon_pip_toggle_lead_lag: ["spaceship_weapons"],

  // Targeting
  v_target_cycle_all_back: ["spaceship_targeting_advanced"],
  v_target_cycle_attacker_back: ["spaceship_targeting_advanced"],
  v_target_cycle_friendly_back: ["spaceship_targeting_advanced"],
  v_target_cycle_hostile_back: ["spaceship_targeting_advanced"],
  v_target_cycle_hostile_fwd: ["spaceship_targeting_advanced"],
  v_target_cycle_in_view_back: ["spaceship_targeting_advanced"],
  v_target_cycle_subitem_back: ["spaceship_targeting_advanced"],

  // Salvage
  v_salvage_cycle_modifiers_left: ["spaceship_salvage"],
  v_salvage_cycle_modifiers_right: ["spaceship_salvage"],
  v_salvage_decrease_beam_spacing: ["spaceship_salvage"],
  v_salvage_increase_beam_spacing: ["spaceship_salvage"],

  // Mining
  v_decrease_mining_throttle: ["spaceship_mining"],
  v_increase_mining_throttle: ["spaceship_mining"],
  v_mining_use_consumable1: ["spaceship_mining"],
  v_mining_use_consumable2: ["spaceship_mining"],
  v_mining_use_consumable3: ["spaceship_mining"],
  v_toggle_mining_laser_fire: ["spaceship_mining"],
  v_toggle_mining_laser_type: ["spaceship_mining"],

  // 2.2 buttons: missile count, decoy burst, forward cycles, pins, ping, salvage heads,
  // jettison, light amplification, port locks, emergency exit and the power throttle.
  v_emergency_exit: ["seat_general"],
  v_invoke_ping: ["spaceship_radar"],
  v_jettison_volatile_cargo: ["spaceship_mining"],
  v_light_amplification_toggle: ["seat_general"],
  v_power_throttle_down: ["spaceship_power"],
  v_power_throttle_up: ["spaceship_power"],
  v_salvage_focus_all_heads: ["spaceship_salvage"],
  v_salvage_focus_left: ["spaceship_salvage"],
  v_salvage_focus_right: ["spaceship_salvage"],
  v_salvage_toggle_fire_left: ["spaceship_salvage"],
  v_salvage_toggle_fire_right: ["spaceship_salvage"],
  v_target_cycle_all_fwd: ["spaceship_targeting_advanced"],
  v_target_cycle_attacker_fwd: ["spaceship_targeting_advanced"],
  v_target_cycle_friendly_fwd: ["spaceship_targeting_advanced"],
  v_target_cycle_in_view_fwd: ["spaceship_targeting_advanced"],
  v_target_cycle_subitem_fwd: ["spaceship_targeting_advanced"],
  v_target_toggle_pin_index_1: ["spaceship_targeting"],
  v_target_toggle_pin_index_2: ["spaceship_targeting"],
  v_target_toggle_pin_index_3: ["spaceship_targeting"],
  v_target_unlock: ["spaceship_targeting"],
  v_toggle_all_portlocks: ["seat_general"],
  v_weapon_countermeasure_decoy_burst_decrease: ["spaceship_defensive"],
  v_weapon_countermeasure_decoy_burst_increase: ["spaceship_defensive"],
  v_weapon_increase_max_missiles: ["spaceship_missiles"],
  v_weapon_reset_max_missiles: ["spaceship_missiles"],

  // MFD pages (SC-Dashboard): pick a screen, then its page; unbound in the game by default.
  v_mfd_soft_select_mfd_1_short: ["vehicle_mfd"],
  v_mfd_soft_select_mfd_2_short: ["vehicle_mfd"],
  v_mfd_select_view_resource_network_short: ["vehicle_mfd"],
  v_mfd_select_view_self_status_short: ["vehicle_mfd"],
  v_mfd_select_view_target_status_short: ["vehicle_mfd"],
  v_mfd_select_view_comms_short: ["vehicle_mfd"],
  v_mfd_select_view_configuration_short: ["vehicle_mfd"],
  v_mfd_select_view_diagnostics_short: ["vehicle_mfd"],
  v_mfd_select_view_scanning_short: ["vehicle_mfd"],
  v_mfd_select_view_ifcs_short: ["vehicle_mfd"],
  v_mfd_quick_action_repair_all: ["vehicle_mfd"],
  v_mfd_movement_up_short: ["vehicle_mfd"],
  v_mfd_movement_down_short: ["vehicle_mfd"],
  v_mfd_movement_left_short: ["vehicle_mfd"],
  v_mfd_movement_right_short: ["vehicle_mfd"],
  v_mfd_interact_cycle_forwards_short: ["vehicle_mfd"],
  v_mfd_interact_cycle_backwards_short: ["vehicle_mfd"],
  // MFD switch columns (layouts/mfd-*.json).
  v_lock_rotation: ["spaceship_movement"],
  v_ifcs_proximity_assist_toggle: ["spaceship_movement"],
  v_toggle_quantum_mode: ["seat_general"],
  v_power_set_on: ["spaceship_power"], v_power_set_off: ["spaceship_power"],
  v_power_set_weapons_on: ["spaceship_power"], v_power_set_weapons_off: ["spaceship_power"],
  v_power_set_thrusters_on: ["spaceship_power"], v_power_set_thrusters_off: ["spaceship_power"],
  v_power_set_shields_on: ["spaceship_power"], v_power_set_shields_off: ["spaceship_power"],
  v_scanning_trigger_scan: ["spaceship_scanning"], v_inc_scan_focus_level: ["spaceship_scanning"], v_dec_scan_focus_level: ["spaceship_scanning"],
  // MFD Weapons and Targets pages.
  v_weapon_gimbals_state_toggle: ["spaceship_weapons"], v_weapon_aim_type_cycle: ["spaceship_weapons"],
  v_target_toggle_lock_index_1: ["spaceship_targeting"], v_target_toggle_lock_index_2: ["spaceship_targeting"], v_target_toggle_lock_index_3: ["spaceship_targeting"],
  v_target_cycle_subitem_reset: ["spaceship_targeting_advanced"],
  v_weapon_staggered_fire_toggle: ["spaceship_weapons"],
  // The Systems screen's settings without a key in the game.
  ...Object.fromEntries(["gravity_compensation", "wind_compensation", "stability", "command", "core"].map((s) => [`v_ifcs_${s}_toggle`, ["spaceship_movement"]])),
  v_flight_advanced_hud_toggle: ["spaceship_movement"],
  v_weapon_pip_combination_type_toggle: ["spaceship_weapons"], v_weapon_pip_prec_line_toggle: ["spaceship_weapons"], v_weapon_pip_fade_toggle: ["spaceship_weapons"],
  // The On foot and Talk screens.
  select_primary_pit: ["player"], select_secondary_pit: ["player"], select_sidearm_pit: ["player"], select_meleeweapon_pit: ["player"], select_gadget_pit: ["player"], selectUnarmedCombat: ["player"], reload: ["player"], weapon_change_firemode: ["player"], holster: ["player"], toggle_lowered: ["player"], ammoRepool: ["player"], toggle_flashlight: ["player"], toggleAttachHelmet: ["player"], downedRevivalRequest: ["player"],
  pc_qs_grenades: ["player_choice"], pc_qs_consumables: ["player_choice"], pc_pit_looting: ["player_choice"],
  foip_viewownplayer: ["player_input_optical_tracking"], foip_recalibrate: ["player_input_optical_tracking"],
  // The middle of the Fight screen's target wheel.
  ...Object.fromEntries(["hostile", "attacker", "in_view", "friendly", "all"].map((kind) => [`v_target_cycle_${kind}_reset`, ["spaceship_targeting_advanced"]])),
  // The Industry screen's salvage side: aiming each head, the structure tools and the beam.
  ...Object.fromEntries(["left", "right"].flatMap((head) => ["up", "down", "left", "right"].map((way) => [`v_salvage_nudge_${way}__${head}`, ["spaceship_salvage"]]))),
  v_salvage_toggle_fire_fracture: ["spaceship_salvage"], v_salvage_toggle_fire_disintegrate: ["spaceship_salvage"],
  v_salvage_toggle_beam_spacing_axis: ["spaceship_salvage"], v_salvage_toggle_gimbal_mode: ["spaceship_salvage"],
};

// Buttons that send Star Citizen 4.10's own default keys (Data/Libs/Config/defaultProfile.xml).
// The profile writes nothing for these. The game pairs some of them on one key by press length
// (F5 tap = +1, held = max; N tap = gear, held = autoland), so they aren't clashes with each other.
const DEFAULTS = {
  mobiglas: "f1",
  pc_pit_inventory: "i",
  pl_exit: "y",
  thirdperson: "f4",
  toggle_chat: "f12",
  toggle_contact: "f11",
  v_atc_request: "lalt+n",
  v_toggle_scan_mode: "v",
  v_autoland: "n",
  v_dock_toggle_view: "0",
  v_eject: "ralt+y",
  v_engineering_assignment_engine_decrease: "lalt+f6",
  v_engineering_assignment_engine_increase: "f6",
  v_engineering_assignment_engine_max: "f6",
  v_engineering_assignment_engine_min: "lalt+f6",
  v_engineering_assignment_reset: "f8",
  v_engineering_assignment_shields_decrease: "lalt+f7",
  v_engineering_assignment_shields_increase: "f7",
  v_engineering_assignment_shields_max: "f7",
  v_engineering_assignment_shields_min: "lalt+f7",
  v_engineering_assignment_weapons_decrease: "lalt+f5",
  v_engineering_assignment_weapons_increase: "f5",
  v_engineering_assignment_weapons_max: "f5",
  v_engineering_assignment_weapons_min: "lalt+f5",
  v_flightready: "ralt+r",
  v_lights: "l",
  v_master_mode_cycle_long: "b",
  v_mining_use_consumable1: "lalt+1",
  v_mining_use_consumable2: "lalt+2",
  v_mining_use_consumable3: "lalt+3",
  v_power_toggle: "u",
  v_power_toggle_shields: "o",
  v_power_toggle_thrusters: "i",
  v_power_toggle_weapons: "p",
  v_self_destruct: "backspace",
  v_starmap: "f2",
  v_toggle_docking_request: "ralt+n",
  v_toggle_landing_system: "n",
  v_view_look_behind: "comma",
  v_vtol_toggle: "k",
  v_weapon_countermeasure_decoy_launch: "h",
  v_weapon_countermeasure_noise_launch: "j",
  // Comms, decoupled, throttle mode and next hostile: all on their 4.10 defaults.
  foip_cyclechannel: "np_period",
  foip_pushtotalk: "np_add",
  foip_pushtotalk_proximity: "lalt+np_add",
  pc_personal_thought: "lalt+f",
  ui_notification_accept: "lbracket",
  ui_notification_decline: "rbracket",
  v_ifcs_throttle_swap_mode: "lalt+c",
  v_ifcs_vector_decoupling_toggle: "c",
  v_target_cycle_hostile_fwd: "5",
  v_target_hail: "9",
  visor_wipe: "lalt+x",
  // 2.2 buttons, all on their 4.10 defaults. The game pairs some by press length or mode:
  // T tap cycles what's in view (held, auto targeting); 4, 6 and 7 tap cycle forward (held,
  // back to the closest); G is More Missiles in missile mode and the gimbal toggle in guns;
  // LAlt+1-3 pin targets and use mining consumables in mining mode.
  v_emergency_exit: "lshift+u",
  v_invoke_ping: "tab",
  v_jettison_volatile_cargo: "lalt+j",
  v_light_amplification_toggle: "ralt+l",
  v_power_throttle_down: "f9",
  v_power_throttle_up: "f10",
  v_salvage_focus_all_heads: "lalt+s",
  v_salvage_focus_left: "lalt+a",
  v_salvage_focus_right: "lalt+d",
  v_salvage_toggle_fire_left: "ralt+a",
  v_salvage_toggle_fire_right: "ralt+d",
  v_target_cycle_all_fwd: "7",
  v_target_cycle_attacker_fwd: "4",
  v_target_cycle_friendly_fwd: "6",
  v_target_cycle_in_view_fwd: "t",
  v_target_cycle_subitem_fwd: "r",
  v_target_toggle_pin_index_1: "lalt+1",
  v_target_toggle_pin_index_2: "lalt+2",
  v_target_toggle_pin_index_3: "lalt+3",
  v_target_unlock: "lalt+t",
  v_toggle_all_portlocks: "ralt+k",
  v_weapon_countermeasure_decoy_burst_decrease: "lalt+h",
  v_weapon_countermeasure_decoy_burst_increase: "ralt+h",
  v_weapon_increase_max_missiles: "g",
  v_weapon_reset_max_missiles: "lalt+g",
  v_mfd_interact_cycle_forwards_short: "lalt+e",
  v_mfd_interact_cycle_backwards_short: "lalt+q",
  v_lock_rotation: "rshift",
  v_weapon_gimbals_state_toggle: "g",
  v_weapon_aim_type_cycle: "ralt+g",
  v_target_toggle_lock_index_1: "1",
  v_target_toggle_lock_index_2: "2",
  v_target_toggle_lock_index_3: "3",
  v_target_cycle_subitem_reset: "lalt+r",
  v_salvage_toggle_gimbal_mode: "g",
  // The On foot and Talk screens, all on the game's own keys (Holster and Loot are a long press).
  select_primary_pit: "1", select_secondary_pit: "2", select_sidearm_pit: "3", select_meleeweapon_pit: "v", select_gadget_pit: "5", selectUnarmedCombat: "6", reload: "r", weapon_change_firemode: "b", holster: "r", toggle_lowered: "lalt+r", ammoRepool: "lalt+1", toggle_flashlight: "t", toggleAttachHelmet: "lalt+h", downedRevivalRequest: "m",
  pc_qs_grenades: "g", pc_qs_consumables: "4", pc_pit_looting: "i",
  foip_viewownplayer: "np_subtract", foip_recalibrate: "np_multiply",
};

// Maps that are active together (data/sc-contexts.json, shared with the merged profile in
// server.js). A key combo bound to two actions in the same context would fire both in-game,
// so that fails the build; across contexts it is only reported.
const CONTEXTS = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "sc-contexts.json"), "utf8")).contexts;
const contextOf = (map) => CONTEXTS[map] || "global";

// Every action in Star Citizen 5.0 with its map and default key (data/sc-actions-5.0.json).
// The list leaves out the menu map "default", so actions only there are taken on trust.
const GAME = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "sc-actions-5.0.json"), "utf8"));
const NOT_IN_GAME_LIST = new Set(["default"]);
// Actions missing from the 5.0 list but still in the game's own blank layout
// (Data/Libs/Config/Mappings/layout_all_blank.xml), bound to find out in-game whether they
// still work. Drop each once it's known.
const ON_TRIAL = new Set([]);

// Star Citizen keyboard key names (the same names server.js sends).
const KEY_NAMES = new Set([
  ..."abcdefghijklmnopqrstuvwxyz0123456789",
  ...Array.from({ length: 24 }, (_, i) => `f${i + 1}`),
  ...Array.from({ length: 10 }, (_, i) => `np_${i}`),
  "np_period", "np_add", "np_subtract", "np_multiply", "np_divide", "np_enter",
  "lalt", "ralt", "lctrl", "rctrl", "lshift", "rshift",
  "space", "tab", "enter", "escape", "backspace", "insert", "delete", "home", "end", "pgup", "pgdn",
  "up", "down", "left", "right", "minus", "equals", "lbracket", "rbracket", "semicolon", "apostrophe",
  "grave", "backslash", "comma", "period", "slash", "capslock", "numlock", "scrolllock", "print",
]);

// Modifier order doesn't matter to the game: lalt+n == n+lalt.
const comboKey = (keys) => keys.split("+").sort().join("+");
const atDefault = (action, keys) => Boolean(DEFAULTS[action]) && comboKey(DEFAULTS[action]) === comboKey(keys);

function fail(lines) {
  console.error([].concat(lines).join("\n"));
  process.exit(1);
}

// Returns { action: { keys, from: ["layout:button", ...] } } for every button with an scAction.
function collectBinds() {
  const binds = {};
  const errors = [];
  const dir = path.join(ROOT, "layouts");
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    const layout = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    (function walk(node) {
      if (Array.isArray(node)) { node.forEach(walk); return; }
      if (!node || typeof node !== "object") return;
      // A button's own keys, its "then" steps and its "whenOn" press each bind their scAction.
      const add = (item, where) => {
        if (typeof item?.keys !== "string" || !item.scAction) return;
        const keys = item.keys.trim().toLowerCase();
        const bad = keys.split("+").filter((k) => !KEY_NAMES.has(k));
        if (!keys || bad.length) errors.push(`${where}: unknown key "${bad.join("+") || keys}" in "${item.keys}"`);
        const bind = binds[item.scAction];
        if (!bind) binds[item.scAction] = { keys, from: [where] };
        else if (bind.keys !== keys) errors.push(`${where}: ${item.scAction} is "${keys}" here but "${bind.keys}" in ${bind.from[0]}`);
        else bind.from.push(where);
      };
      if (typeof node.id === "string" && typeof node.keys === "string") {
        add(node, `${file}:${node.id}`);
        if (Array.isArray(node.then)) node.then.forEach((s, i) => add(s, `${file}:${node.id}>then${i + 1}`));
        add(node.whenOn, `${file}:${node.id}>whenOn`);
      }
      for (const v of Object.values(node)) if (v && typeof v === "object") walk(v);
    })(layout);
  }
  const unknown = Object.keys(binds).filter((a) => !ACTIONMAPS[a]);
  for (const a of unknown) {
    errors.push(`${binds[a].from[0]}: no actionmap known for "${a}". Add it to ACTIONMAPS in tools/make-profile.js ` +
      `(find the map in StarCitizen\\LIVE\\user\\client\\0\\Profiles\\default\\actionmaps.xml after rebinding it in-game).`);
  }
  if (errors.length) fail(["Can't build the keybind profile:", ...errors.map((e) => `  ${e}`)]);
  return binds;
}

// Reports combos shared by different actions; returns the ones that clash in one context.
function findConflicts(binds) {
  const byCombo = {};
  for (const [action, { keys }] of Object.entries(binds)) {
    const combo = comboKey(keys);
    (byCombo[combo] = byCombo[combo] || []).push(action);
  }
  const clashes = [];
  for (const [combo, actions] of Object.entries(byCombo)) {
    if (actions.length < 2) continue;
    if (actions.every((a) => atDefault(a, binds[a].keys))) continue; // the game's own pairing
    const contexts = actions.map((a) => new Set(ACTIONMAPS[a].map(contextOf)));
    const meet = (c, d) => c.has("global") || d.has("global") || [...c].some((x) => d.has(x));
    const shared = contexts.some((c, i) => contexts.slice(i + 1).some((d) => meet(c, d)));
    const keys = binds[actions[0]].keys;
    if (shared) clashes.push(`  ${keys}: ${actions.join(", ")}`);
    else console.warn(`Note: ${keys} is used by ${actions.join(", ")} (different contexts, so no clash).`);
  }
  return clashes;
}

// Checks the actions against the game's own list. Returns errors (an action or map the game
// doesn't have, which would bind nothing) and warnings (a DEFAULTS key that isn't the game's
// default, a written key that replaces a default, or one that shares a context with another
// action's default key, so both would fire).
function checkAgainstGame(binds) {
  const errors = [];
  const warnings = [];
  const byName = {};
  for (const a of GAME.actions) (byName[a.name] = byName[a.name] || []).push(a);
  const keyboard = (k) => Boolean(k) && !/(^|\+)(mouse|mwheel|maxis|hmd)/.test(k);
  const gameKeys = (action) => [...new Set((byName[action] || []).map((a) => a.kb).filter(keyboard).map(comboKey))];
  for (const action of Object.keys(ACTIONMAPS).sort()) {
    const maps = ACTIONMAPS[action];
    if (!byName[action]) {
      if (ON_TRIAL.has(action)) { warnings.push(`${action}: not in the ${GAME.game} list, bound on trial (see ON_TRIAL)`); continue; }
      if (!maps.every((m) => NOT_IN_GAME_LIST.has(m))) errors.push(`${action}: not a Star Citizen ${GAME.game} action (data/sc-actions-${GAME.game}.json)`);
      continue;
    }
    const gameMaps = byName[action].map((a) => a.map);
    for (const m of maps) {
      if (!gameMaps.includes(m)) errors.push(`${action}: the game has it in ${gameMaps.join(", ")}, not ${m}`);
    }
    const defaults = gameKeys(action);
    if (DEFAULTS[action] && !defaults.includes(comboKey(DEFAULTS[action]))) {
      warnings.push(`${action}: DEFAULTS says "${DEFAULTS[action]}" but the game's default is ${defaults.join(" or ") || "no key"}`);
    } else if (!DEFAULTS[action] && defaults.length && binds[action]) {
      warnings.push(`${action}: the game's default is ${defaults.join(" or ")}; the profile replaces it with "${binds[action].keys}"`);
    }
  }
  // A key the profile writes, against other actions' game defaults in the same context. An
  // action the profile rebinds no longer has its default, so it can't clash.
  const written = Object.entries(binds).filter(([a, b]) => !atDefault(a, b.keys));
  const rebound = new Set(written.map(([a]) => a));
  for (const [action, { keys }] of written) {
    const mine = new Set(ACTIONMAPS[action].map(contextOf));
    const meets = (map) => { const c = contextOf(map); return c === "global" || mine.has("global") || mine.has(c); };
    const hits = GAME.actions.filter((g) => g.name !== action && !rebound.has(g.name) && keyboard(g.kb)
      && comboKey(g.kb) === comboKey(keys) && meets(g.map));
    const names = [...new Set(hits.map((g) => `${g.name} (${g.label})`))];
    if (names.length) warnings.push(`${action}: "${keys}" is also the game's default for ${names.join(", ")}`);
  }
  return { errors, warnings };
}

function buildXml(binds) {
  const maps = {};
  for (const [action, { keys }] of Object.entries(binds)) {
    if (atDefault(action, keys)) continue; // already the game's default
    for (const map of ACTIONMAPS[action]) (maps[map] = maps[map] || []).push([action, keys]);
  }
  const lines = [
    `<ActionMaps version="1" optionsVersion="2" rebindVersion="2" profileName="${PROFILE_NAME}">`,
    ` <CustomisationUIHeader label="${PROFILE_NAME}" description="" image="">`,
    "  <devices>",
    '   <keyboard instance="1"/>',
    "  </devices>",
    "  <categories />",
    " </CustomisationUIHeader>",
    " <modifiers />",
  ];
  for (const map of Object.keys(maps).sort()) {
    lines.push(` <actionmap name="${map}">`);
    for (const [action, keys] of maps[map].sort((a, b) => a[0].localeCompare(b[0]))) {
      lines.push(`  <action name="${action}">`, `   <rebind input="kb1_${keys}"/>`, "  </action>");
    }
    lines.push(" </actionmap>");
  }
  lines.push("</ActionMaps>");
  return lines.join("\r\n") + "\r\n";
}

const binds = collectBinds();
const clashes = findConflicts(binds);
if (clashes.length) fail(["Key conflicts (these would fire together in-game):", ...clashes]);
const game = checkAgainstGame(binds);
for (const w of game.warnings) console.warn(`Warning: ${w}`);
if (game.errors.length) fail([`Actions that don't match Star Citizen ${GAME.game}:`, ...game.errors.map((e) => `  ${e}`)]);
const xml = buildXml(binds);
const rel = path.relative(ROOT, OUT).replace(/\\/g, "/");
const count = Object.entries(binds).filter(([a, b]) => !atDefault(a, b.keys)).length;

if (process.argv.includes("--check")) {
  // Ignore line endings: git or a ZIP download may have turned CRLF into LF.
  const lf = (s) => s.replace(/\r\n/g, "\n");
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : null;
  if (current === null || lf(current) !== lf(xml)) fail(`${rel} is out of date; run: node tools/make-profile.js`);
  console.log(`${rel} is up to date (${count} actions).`);
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, xml);
  console.log(`Wrote ${rel}: "${PROFILE_NAME}", ${count} actions.`);
}

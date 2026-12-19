// Ship state from Star Citizen's local telemetry: a gRPC stream the game serves on this PC
// (127.0.0.1, port 2942) once Game Telemetry is on under Options > Comms, FOIP, VR & Head
// Tracking. Since 5.0 every call carries the passphrase the game shows there; it stays the same
// until the player clicks Regenerate. It's a secret: it isn't logged, and goes to 127.0.0.1
// only. It's read only: nothing here sends the game an action.
//
// Cloud Imperium documents the service in https://github.com/cig-oss/starcitizen-sdk
// (docs/telemetry-service.md, and api.proto and types.proto for the field numbers below). A
// patch may change it: fields this doesn't know are skipped, and when the stream can't be
// reached the deck works as before, from what SC-Dashboard pressed.
//
// gRPC here is HTTP/2 with a 5-byte frame header, and protobuf a short walk over tagged
// fields, so this uses Node's built-in http2 and no gRPC library: the server requires this
// (and the installer build inlines it, scripts/build.js), so it uses Node's built-in modules only.
"use strict";
const http2 = require("http2");

const PATH = "/sc.game.telemetry.v1.GameTelemetryService/TelemetryStream";
const AGAIN_MS = 5000;   // try again this long after the stream can't be reached or ends
const REFUSED_MS = 30000; // the passphrase is missing or wrong: the same one fails again
const STALE_MS = 2000;   // no frame for this long: the deck goes back to its own guesses
const LEFT_MS = 1000;    // frames without a vehicle for this long: you left the ship
// is_landed flickers off for a moment while a ship settles on a pad (a live test, also on a
// moving carrier), so "landed" ends only once it has been off this long.
const LANDED_HOLD_MS = 3000;

// ---------- protobuf ----------

// The fields of one message: { number: [values] }, each value a Number (varint), a Buffer
// (length-delimited: a string, bytes or a nested message) or a 4- or 8-byte Buffer (fixed).
// Throws on a message cut short.
function fields(buf) {
  const out = {};
  let i = 0;
  const varint = () => {
    let n = 0, mul = 1, b;
    do {
      if (i >= buf.length) throw new Error("message cut short");
      b = buf[i++];
      n += (b & 0x7f) * mul;
      mul *= 128;
    } while (b & 0x80);
    return n;
  };
  while (i < buf.length) {
    const tag = varint();
    const no = Math.floor(tag / 8), wire = tag % 8;
    let v;
    if (wire === 0) v = varint();
    else if (wire === 2) { const len = varint(); if (i + len > buf.length) throw new Error("message cut short"); v = buf.subarray(i, i + len); i += len; }
    else if (wire === 1) { v = buf.subarray(i, i + 8); i += 8; }
    else if (wire === 5) { v = buf.subarray(i, i + 4); i += 4; }
    else throw new Error(`unknown wire type ${wire}`);
    if (i > buf.length) throw new Error("message cut short");
    (out[no] = out[no] || []).push(v);
  }
  return out;
}
// The last value of a field (proto3: the last one wins), or undefined when it's absent; zero
// values are left out of the stream, so an absent number or bool is 0 or false.
const last = (f, no) => (f[no] ? f[no][f[no].length - 1] : undefined);
const msg = (f, no) => { const v = last(f, no); return Buffer.isBuffer(v) ? fields(v) : null; };
const num = (f, no) => { const v = last(f, no); return typeof v === "number" ? v : 0; };
const bool = (f, no) => num(f, no) !== 0;
const str = (f, no) => { const v = last(f, no); return Buffer.isBuffer(v) ? v.toString("utf8") : ""; };
const active = (f, no) => { const a = msg(f, no); return a ? bool(a, 2) : false; }; // Availability.active
// Floats come as 4-byte fixed values, or packed together for a repeated field; either way
// the bytes are little-endian floats one after another.
const floats = (f, no) => {
  const out = [];
  for (const v of f[no] || []) if (Buffer.isBuffer(v)) for (let i = 0; i + 4 <= v.length; i += 4) out.push(v.readFloatLE(i));
  return out;
};
const float = (f, no) => { const all = floats(f, no); return all.length ? all[all.length - 1] : 0; };

// ---------- what the deck shows ----------

const DEPLOYED = new Set([2, 3]); // VehicleComponentDeploymentState DEPLOYING, DEPLOYED
const NAVIGATION = 1;             // VehicleMasterMode
const OPENED = 1, LOCKED = 2;     // VehicleDoorState
const UNAUTHENTICATED = "16", UNAVAILABLE = "14"; // gRPC status codes
const MINOR = 3;                  // AnnunciatorState: from here on something is wrong
const ANNUNCIATOR_OFF = 2;        // AnnunciatorState (0 unspecified, 1 nominal, 3-6 minor/major)

// One TelemetryStreamResponse: { vehicle, ship, groups } with the deck's state groups (layouts' "state":
// { "group" }) the frame can tell, or null when it carries no vehicle frame (weapons, actor and
// event frames come separately). A part of the vehicle left out tells nothing, so its groups
// are left out too, rather than turned off.
function readFrame(buf) {
  const res = fields(buf);
  const frame = msg(res, 3); // VehicleFrame
  if (!frame) return null;
  const v = msg(frame, 2);   // VehicleState; none while you aren't in a vehicle
  if (!v) return { vehicle: false, ship: "", shipClass: "", groups: {} };
  const groups = {};
  const power = msg(v, 9);   // VehiclePowerState
  if (power) {
    groups.power = bool(power, 1);              // powerplants
    groups["thruster-power"] = bool(power, 2);  // engines
    groups["weapons-power"] = bool(power, 3);
    groups.coolers = bool(power, 4);
    groups["life-support"] = bool(power, 5);
    groups["shield-power"] = bool(power, 8);    // shield_generators
  }
  const flight = msg(v, 8);  // VehicleFlight
  const state = flight && msg(flight, 1);
  if (state) {
    groups.landed = bool(state, 1);             // is_landed
    if (state[2]) groups.gear = DEPLOYED.has(num(state, 2));
    if (state[3]) groups.vtol = DEPLOYED.has(num(state, 3));
  }
  const settings = flight && msg(flight, 2);
  if (settings) {
    groups.decoupled = !active(settings, 1);    // ifcs_coupled
    groups.esp = active(settings, 2);
    groups["g-safety"] = active(settings, 4);
    groups["speed-limiter"] = active(settings, 7);
    groups["proximity-assist"] = active(settings, 8);
    groups["light-amp"] = bool(settings, 19);   // flight_light_amplification
  }
  // lights_enabled sits on the vehicle itself, so it's known whenever the vehicle is.
  groups.lights = bool(v, 5);
  const doors = msg(v, 6);
  if (doors) {
    if (doors[1]) groups.doors = num(doors, 1) === OPENED;
    if (doors[2]) groups["door-lock"] = num(doors, 2) === LOCKED;
  }
  // NAV and Quantum mode: the master mode tells. 4.10 sent none, but its QDRV annunciator went
  // from OFF to NOMINAL with NAV / Quantum mode, so that stands in where there's no master mode.
  const ann = msg(v, 7);     // VehicleAnnunciator
  if (ann && num(ann, 6)) groups["nav-mode"] = groups["quantum-mode"] = num(ann, 6) !== ANNUNCIATOR_OFF;
  // An incoming missile, flashing or steady: the decks' alarm (battle.js), on every screen.
  if (ann) groups["missile-alert"] = num(ann, 10) >= MINOR;
  const master = msg(v, 12); // VehicleMasterModeState
  if (master && master[1]) groups["nav-mode"] = groups["quantum-mode"] = num(master, 1) === NAVIGATION;
  // Flight Ready has no field of its own (nothing in the frame changed with it in a live
  // test), so the deck keeps guessing that one from its presses.
  const sh = msg(v, 10);     // VehicleShields
  const shields = sh ? { level: round2(float(sh, 1)), faces: fourFaces(floats(sh, 2).map(round2)) } : null;
  return { vehicle: true, ship: shipName(v), shipClass: shipClass(v), groups, shields };
}

// The entity class as the game names it ("ANVL_Asgard"), for the deck's ship pictures: the
// class field, else the name without its entity number. Only letters, digits and _ pass,
// since it becomes a folder name in a URL.
function shipClass(v) {
  const c = (str(v, 2) || str(v, 1).replace(/_\d{6,}$/, "")).trim();
  return /^[A-Za-z0-9_]{1,80}$/.test(c) ? c : "";
}

// The game sends a ship's faces in the order front, back, left, right: all four, front and back
// only, or one for a bubble. The deck draws four, so a bubble fills them all, and the sides of
// a front and back shield show the two together.
function fourFaces(f) {
  if (f.length === 1) return [f[0], f[0], f[0], f[0]];
  if (f.length === 2) { const side = round2((f[0] + f[1]) / 2); return [f[0], f[1], side, side]; }
  return f;
}

const QUANTUM_AIMED = new Set([3, 4]); // QuantumTravelState ALIGNING, TRAVELING
const MODES = ["", "NAV", "SCM", "STEALTH"]; // VehicleMasterMode

// The numbers for the deck's flight instruments, from the same response: { flight, quantum,
// location, weapons }, each null when the game sends nothing for it. What a ship doesn't have (a quantum
// drive) or the game leaves out (altitude, away from planets) is null too, not zero.
function readFlight(buf) {
  const res = fields(buf);
  const opt = (f, no, digits) => { if (!f[no]) return null; const p = 10 ** digits; return Math.round(float(f, no) * p) / p; };
  const get = (f, no, digits) => opt(f, no, digits) || 0; // zero is left out of the stream
  const name = (f, no) => { const n = msg(f, no); return n ? str(n, 2) || str(n, 1).replace(/_/g, " ") : ""; }; // LocationName
  const frame = msg(res, 3), v = frame && msg(frame, 2);
  const vf = v && msg(v, 8), ins = vf && msg(vf, 3); // VehicleFlightInstruments
  let flight = null, quantum = null, location = null;
  if (ins) {
    const g = msg(ins, 4), boost = msg(ins, 5), master = msg(v, 12);
    flight = {
      speed: get(ins, 1, 0), h2: get(ins, 2, 2), qt: opt(ins, 3, 2),
      g: g ? get(g, 1, 1) : null, gMax: g ? get(g, 2, 1) : null, boost: boost ? get(boost, 3, 1) : null,
      alt: opt(ins, 6, 0), radar: get(ins, 7, 0), vs: get(ins, 8, 0), heading: get(ins, 10, 0),
      hull: opt(v, 11, 2), mode: master ? MODES[num(master, 1)] || "" : "", spooled: master ? bool(master, 2) : true,
    };
  }
  const qt = v && msg(v, 13);  // VehicleQuantumTravel
  if (qt && QUANTUM_AIMED.has(num(qt, 1))) {
    const left = last(qt, 6);  // a double
    quantum = { to: name(qt, 4), eta: opt(qt, 5, 0), ready: num(qt, 1) === 3 ? Math.min(get(qt, 2, 2), get(qt, 3, 2)) : null, left: Buffer.isBuffer(left) && left.length === 8 ? Math.round(left.readDoubleLE(0) / 1000) * 1000 : null };
  }
  const actor = msg(res, 6), state = actor && msg(actor, 2), loc = state && msg(state, 6); // ActorLocation
  if (loc) {
    const places = (loc[1] || []).filter(Buffer.isBuffer).map((b) => { const n = fields(b); return str(n, 2) || str(n, 1).replace(/_/g, " "); }).filter(Boolean);
    location = { places, law: name(loc, 2), armistice: bool(loc, 3) };
  }
  // WeaponsFrame: what's fitted and whether it can fire, and the countermeasures left.
  const wf = msg(res, 4);
  let weapons = null;
  if (wf) {
    const set = msg(wf, 1), list = (no) => (wf[no] || []).filter(Buffer.isBuffer).map(fields);
    const left = (type) => { const pods = list(5).filter((p) => num(p, 1) === type); return pods.length ? pods.reduce((n, p) => n + num(p, 2), 0) : null; };
    weapons = {
      group: str(wf, 3), guns: list(4).map((w) => ({ name: str(w, 1), power: bool(w, 2), ready: bool(w, 3), used: bool(w, 4) })),
      decoy: left(1), noise: left(2), staggered: set ? bool(set, 4) : null, gimbalsLocked: set ? bool(set, 8) : null,
    };
  }
  return { flight, quantum, location, weapons, operator: state ? num(state, 5) : 0 };
}

// You, on foot or seated, for the On foot screen: vital signs, the air around you and your
// CrimeStat. Gauges are parts of full (0 to 1). The stream also has your name; that isn't read,
// as nothing needs it and a deck is often in view of a camera.
function readActor(buf) {
  const actor = msg(fields(buf), 6);
  if (!actor) return null;
  const round = (n, digits) => { const p = 10 ** digits; return Math.round(n * p) / p; };
  const v = msg(actor, 1), state = msg(actor, 2), env = msg(actor, 3);
  const part = (no) => { const g = v && msg(v, no), max = g ? float(g, 2) : 0; return max > 0 ? round(Math.max(0, Math.min(1, float(g, 1) / max)), 2) : null; };
  const body = v && msg(v, 5);
  return {
    move: state ? ["", "foot", "eva", "seat"][num(state, 1)] || "" : "", crime: state ? num(state, 8) : 0,
    health: part(1), oxygen: part(2), food: part(3), water: part(4), body: body ? round(float(body, 1), 1) : null,
    heart: v ? round(float(v, 7), 0) : null, gravity: v ? round(float(v, 8), 2) : null, pressure: v ? round(float(v, 9), 2) : null, drunk: v ? num(v, 10) : 0,
    outside: env ? round(float(env, 1), 0) : null, radiation: env ? round(float(env, 2), 2) : null, air: env ? bool(env, 3) : null,
  };
}
// Everything else the stream tells, for the Systems screen: the warning panel, what has power,
// every setting of the flight computer and the gunsight, boost, the quantum drive, the force
// feedback, your seat, and the game's and the server's own numbers. A setting is 2 while in
// effect, 1 while it's only available, 0 without it. Null where the game sends nothing.
const ANN = ["pwr", "wpn", "thr", "shld", "cool", "qdrv", "radr", "prox", "hit", "misl"];
const POWERED = ["reactor", "engines", "weapons", "coolers", "life", "gravity", "sensors", "shields", "emitters"];
const FLIGHT = { coupled: 1, esp: 2, gravity: 3, gsafe: 4, cruise: 5, limiter: 7, prox: 8, proxLanding: 9, stability: 10, core: 11, wind: 16, command: 18 };
const FLIGHT_FLAGS = { brakeBoost: 6, hudScm: 12, hudNav: 13, hudLabels: 14, course: 15, boostNoGsafe: 17, lightAmp: 19 };
const SIGHT = ["convergence", "magnified", "lines", "staggered", "lag", "single", "fading", "fixed"];
function readSystems(buf) {
  const res = fields(buf);
  const round = (n, digits) => { const p = 10 ** digits; return Math.round(n * p) / p; };
  const f = (m, no, digits) => (m ? round(float(m, no), digits) : null);
  const from = (names, read) => Object.fromEntries(names.map((name, i) => [name, read(i + 1)]));
  const frame = msg(res, 3), v = frame && msg(frame, 2), ann = v && msg(v, 7), power = v && msg(v, 9), fl = v && msg(v, 8);
  const st = fl && msg(fl, 1), set = fl && msg(fl, 2), ins = fl && msg(fl, 3), boost = ins && msg(ins, 5), qt = v && msg(v, 13);
  const wf = msg(res, 4), sight = wf && msg(wf, 1), ffb = msg(res, 7), turret = msg(res, 8), actor = msg(res, 6), me = actor && msg(actor, 2);
  const game = msg(res, 9), dbg = game && msg(game, 5), vram = dbg && msg(dbg, 6), net = dbg && msg(dbg, 7), host = dbg && msg(dbg, 8);
  const avail = (no) => { const a = msg(set, no); return !a ? 0 : bool(a, 2) ? 2 : bool(a, 1) ? 1 : 0; };
  return {
    ann: ann && from(ANN, (no) => num(ann, no)), power: power && from(POWERED, (no) => bool(power, no)),
    flight: set && { ...Object.fromEntries(Object.entries(FLIGHT).map(([k, no]) => [k, avail(no)])), ...Object.fromEntries(Object.entries(FLIGHT_FLAGS).map(([k, no]) => [k, bool(set, no) ? 2 : 1])) },
    sight: sight && from(SIGHT, (no) => (bool(sight, no) ? 2 : 1)), group: wf ? str(wf, 3) : "",
    parts: st && { gear: num(st, 2), vtol: num(st, 3), shape: num(st, 4) },
    boost: boost && { on: bool(boost, 1), output: f(boost, 2, 2), left: f(boost, 3, 2), critical: bool(boost, 4) }, air: f(ins, 9, 2),
    quantum: qt && { state: num(qt, 1), spool: f(qt, 2, 2), aim: f(qt, 3, 2) },
    shake: ffb && { gunfire: f(ffb, 4, 1), stall: f(ffb, 5, 1) }, turret: turret ? { lightAmp: bool(turret, 1) } : null,
    you: me && { seat: str(me, 3), role: num(me, 2), balance: num(me, 4) },
    game: game && { state: num(game, 1), menu: bool(game, 2), mode: str(game, 3) },
    client: dbg && { fps: f(dbg, 1, 0), frame: f(dbg, 2, 1), main: f(dbg, 3, 1), render: f(dbg, 4, 1), gpu: dbg[5] ? f(dbg, 5, 1) : null, vram: vram ? [num(vram, 1), num(vram, 2)] : null, clock: num(dbg, 9), shard: str(dbg, 11) || str(dbg, 10) },
    net: net && { ping: f(net, 1, 0), loss: f(net, 2, 1), down: Math.round(num(net, 3) / 1000), up: Math.round(num(net, 4) / 1000) },
    server: host && { fps: f(host, 1, 0), slowest: f(host, 3, 0), hitches: num(host, 4) },
  };
}
// The contract you track, or null. The game sends its details once for each revision, so the
// stream keeps them (`was`) until the revision changes.
function readContract(buf, was) {
  const actor = msg(fields(buf), 6), state = actor && msg(actor, 2), c = state && msg(state, 7);
  if (!c) return null;
  const d = msg(c, 2), revision = num(c, 1);
  if (!d) return was && was.revision === revision ? was : null;
  const goal = msg(d, 4);
  return { revision, title: str(d, 2), giver: str(d, 3), goal: goal ? str(goal, 1) : "", done: num(d, 5), of: num(d, 6), ends: num(d, 7) };
}

// To the nearest 5 %: the deck shows five steps per face, and finer values would only send
// the tablets a message a frame while shields recharge.
const round2 = (n) => Math.round(Math.max(0, Math.min(1, n)) * 20) / 20;

// The name as the game shows it ("RSI Aurora Mk I MR"), else the class ("RSI_Aurora_MR") made
// readable. 4.10 sent the entity as the name ("ANVL_Asgard_942761479621"): without its number.
function shipName(v) {
  const readable = (s) => s.replace(/_\d{6,}$/, "").replace(/_/g, " ").trim();
  return readable(str(v, 1)) || readable(str(v, 2)) || "Ship";
}

// ---------- the stream ----------

// What the game allows: up to 128 printable ASCII characters, no space at either end.
const isPassphrase = (text) => typeof text === "string" && /^[!-~]([ -~]{0,126}[!-~])?$/.test(text);

// create({ ports, onUpdate, log }): follows the telemetry on the first of `ports` that answers,
// trying again every few seconds while none does. onUpdate(status) hears every change of
// status(): { live, vehicle, ship, groups, shields, problem }. live is true while frames arrive,
// vehicle while they come from a vehicle you sit in; groups holds the state groups the game told
// last (kept after the stream stops, but no longer live). problem says why a game that answers
// isn't read: "missing" or "wrong" (the passphrase), "unset" (the game has none yet), else "".
function create({ ports = [2942, 29420], passphrase = "", onUpdate = () => {}, log = () => {} } = {}) {
  let session = null, timer = null, staleTimer = null, stopped = true;
  let portIndex = 0, reported = "", landedAt = 0, vehicleAt = 0, newest = null, contract = null;
  let secret = isPassphrase(passphrase) ? passphrase : "";
  let st = { live: false, vehicle: false, ship: "", shipClass: "", groups: {}, shields: null, problem: "" };

  const set = (next) => {
    const changed = next.live !== st.live || next.vehicle !== st.vehicle || next.ship !== st.ship || next.shipClass !== st.shipClass || next.problem !== st.problem
      || JSON.stringify(next.shields || null) !== JSON.stringify(st.shields || null)
      || Object.keys(next.groups).length !== Object.keys(st.groups).length
      || Object.entries(next.groups).some(([g, on]) => st.groups[g] !== on);
    st = next;
    if (changed) onUpdate(status());
  };
  // One line per kind of trouble, not one every few seconds.
  const note = (text) => { if (text !== reported) { reported = text; log(text); } };

  function again(ms = AGAIN_MS) {
    if (stopped || timer) return;
    timer = setTimeout(() => { timer = null; connect(); }, ms);
    timer.unref();
  }
  function drop() {
    if (session) { const s = session; session = null; s.destroy(); }
    clearTimeout(staleTimer);
    if (st.live) set({ ...st, live: false });
  }

  function connect() {
    if (stopped) return;
    const port = ports[portIndex % ports.length];
    let s;
    try { s = http2.connect(`http://127.0.0.1:${port}`); } catch (err) { note(`Telemetry: ${err.message}`); portIndex++; again(); return; }
    session = s;
    s.on("error", () => {}); // reported by "close" below
    s.on("close", () => {
      if (session !== s) return;
      session = null; drop(); portIndex++; again();
      if (st.problem) set({ ...st, problem: "" }); // the game is gone, and its answer with it
      note(`Telemetry: no stream from the game on port ${ports.join(" or ")}; looking again every ${AGAIN_MS / 1000} s.`);
    });
    s.on("connect", () => {
      const req = s.request({ ":method": "POST", ":path": PATH, "content-type": "application/grpc", te: "trailers",
        ...(secret ? { authorization: `Bearer ${secret}` } : {}) });
      req.on("error", () => {});
      req.on("response", (headers) => {
        if (headers[":status"] !== 200) note(`Telemetry: the game answered ${headers[":status"]} on port ${port}`);
        ended(headers); // a refused call has its status here, without trailers
      });
      req.on("trailers", (headers) => ended(headers));
      let refused = false;
      const ended = (headers) => {
        const code = headers["grpc-status"];
        if (code === UNAUTHENTICATED) {
          refused = true;
          set({ ...st, live: false, problem: secret ? "wrong" : "missing" });
          note(secret
            ? "Telemetry: the game didn't accept the saved passphrase. Copy it again from the game (Options > Comms, FOIP, VR & Head Tracking > Game Telemetry Passphrase) into Settings."
            : "Telemetry: the game asks for its passphrase. Copy it from the game (Options > Comms, FOIP, VR & Head Tracking > Game Telemetry Passphrase) into Settings.");
        } else if (code === UNAVAILABLE) {
          set({ ...st, live: false, problem: "unset" });
          note("Telemetry: the game has no passphrase yet. Turn on Game Telemetry in the game under Options > Comms, FOIP, VR & Head Tracking.");
        } else if (code && code !== "0") note(`Telemetry: the game ended the stream (gRPC status ${code}); trying again.`);
      };
      let pending = Buffer.alloc(0), heard = false;
      req.on("data", (chunk) => {
        pending = pending.length ? Buffer.concat([pending, chunk]) : chunk;
        // gRPC frames: 1 byte compressed flag, 4 bytes length (big-endian), the message.
        while (pending.length >= 5) {
          const len = pending.readUInt32BE(1);
          if (pending.length < 5 + len) break;
          const compressed = pending[0] === 1, body = pending.subarray(5, 5 + len);
          pending = pending.subarray(5 + len);
          if (compressed) continue; // not asked for (no grpc-accept-encoding), so not expected
          let frame;
          try { frame = readFrame(body); } catch (err) { note(`Telemetry: a frame didn't read (${err.message})`); continue; }
          newest = body;
          try { contract = readContract(body, contract); } catch { contract = null; }
          if (!heard) { heard = true; note(`Telemetry: reading the game on port ${port}.`); }
          clearTimeout(staleTimer);
          staleTimer = setTimeout(() => set({ ...st, live: false }), STALE_MS);
          staleTimer.unref();
          if (frame && frame.groups.landed) landedAt = Date.now();
          else if (frame && frame.groups.landed === false && Date.now() - landedAt < LANDED_HOLD_MS) frame.groups.landed = true;
          if (frame && frame.vehicle) vehicleAt = Date.now();
          if (frame) set({ live: true, vehicle: frame.vehicle, ship: frame.ship, shipClass: frame.shipClass, groups: frame.vehicle ? frame.groups : st.groups, shields: frame.vehicle ? frame.shields || null : null, problem: "" });
          // On foot the frames carry no vehicle at all.
          else if (st.vehicle && Date.now() - vehicleAt > LEFT_MS) set({ ...st, live: true, vehicle: false, ship: "", shipClass: "", shields: null, problem: "" });
          else if (!st.live) set({ ...st, live: true, problem: "" });
        }
      });
      // The game ended the stream (it quit, or the server restarted): start over.
      req.on("close", () => { if (session === s) { session = null; s.close(); drop(); again(refused ? REFUSED_MS : AGAIN_MS); } });
      req.end(Buffer.from([0, 0, 0, 0, 0])); // one empty TelemetryStreamRequest
    });
  }

  function status() { return { live: st.live, vehicle: st.vehicle, ship: st.ship, shipClass: st.shipClass, groups: { ...st.groups }, shields: st.shields, problem: st.problem }; }

  return {
    // A new passphrase ("" for none) is tried at once. False when it can't be one.
    setPassphrase(text) {
      if (text !== "" && !isPassphrase(text)) return false;
      if (text === secret) return true;
      secret = text;
      reported = "";
      if (!stopped) { clearTimeout(timer); timer = null; drop(); connect(); }
      return true;
    },
    start() { if (!stopped) return; stopped = false; connect(); },
    stop() { stopped = true; clearTimeout(timer); timer = null; drop(); },
    status,
    // The instruments' numbers from the newest frame, read only when asked; null when not live.
    flight() {
      if (!st.live || !newest) return null;
      try { return readFlight(newest); } catch { return null; }
    },
    // You and the contract you track, the same way.
    actor() {
      if (!st.live || !newest) return null;
      try { const a = readActor(newest); return a && { ...a, contract }; } catch { return null; }
    },
    systems() {
      if (!st.live || !newest) return null;
      try { return readSystems(newest); } catch { return null; }
    },
    // True while frames arrive from a vehicle and the last one told this group.
    owns: (group) => st.live && st.vehicle && Object.prototype.hasOwnProperty.call(st.groups, group),
  };
}

module.exports = { create, readFrame, readFlight, readActor, readContract, readSystems, fields };

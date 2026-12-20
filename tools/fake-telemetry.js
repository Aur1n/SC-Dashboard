// A stand-in for Star Citizen's local telemetry stream, to try telemetry.js without the game:
// it serves the same gRPC call on 127.0.0.1 and sends a made-up ship whose power, flight
// assists, gear, doors and lights change every few seconds. For development only.
//
//   node tools/fake-telemetry.js [--port 2943] [--ship "Anvil Arrow"] [--faces 4] [--operator 7] [--foot] [--passphrase test-pass]
//   node server.js --dry-run --port 8790 --telemetry-port 2943
//
// --faces 1 or 2 sends a bubble or a front and back shield. --passphrase refuses readers
// without it, as the game does since 5.0; give a made-up one, never the game's own.
//
// Port 2943 by default, so it never stands in front of the real game's 2942.
"use strict";
const http2 = require("http2");

const arg = (name, fallback) => { const i = process.argv.indexOf(name); return i > -1 ? process.argv[i + 1] : fallback; };
const PORT = Number(arg("--port", 2943));
const SHIP = String(arg("--ship", "Anvil Arrow"));
const OPERATOR = Number(arg("--operator", 0)); // an ActorOperatorMode to hold (7 mining, 11 salvage); 0 goes between guns and missiles
const FOOT = process.argv.includes("--foot"); // out of the ship
const FACES = Number(arg("--faces", 4));
const PASSPHRASE = String(arg("--passphrase", ""));
const FRAME_MS = 60;  // about the game's 17 frames a second
const STEP_MS = 3000; // the made-up ship changes this often

// ---------- protobuf ----------

const varint = (n) => { const out = []; do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 0x80; out.push(b); } while (n); return Buffer.from(out); };
const tag = (no, wire) => varint(no * 8 + wire);
// A message from [number, value] pairs: a number or bool as a varint (left out when zero, as
// proto3 does), a string or Buffer as length-delimited, null skipped.
function message(pairs) {
  const parts = [];
  for (const [no, v] of pairs) {
    if (v === null || v === undefined || v === false || v === 0 || v === "") continue;
    if (typeof v === "number" || v === true) parts.push(tag(no, 0), varint(Number(v)));
    else { const b = Buffer.isBuffer(v) ? v : Buffer.from(String(v), "utf8"); parts.push(tag(no, 2), varint(b.length), b); }
  }
  return Buffer.concat(parts);
}
// Floats as 4-byte little-endian values, packed one after another.
const f32s = (list) => { const b = Buffer.alloc(list.length * 4); list.forEach((v, i) => b.writeFloatLE(v, i * 4)); return b; };
const f32 = (no, v) => Buffer.concat([tag(no, 5), f32s([v])]);
const f64 = (no, v) => { const b = Buffer.alloc(8); b.writeDoubleLE(v); return Buffer.concat([tag(no, 1), b]); };
const field = (no, body) => Buffer.concat([tag(no, 2), varint(body.length), body]); // a nested message
const place = (name) => message([[1, name.replace(/ /g, "_")], [2, name]]);
// Availability { enabled = 1, active = 2 }.
const avail = (on) => message([[1, true], [2, on]]);

// One TelemetryStreamResponse with a vehicle frame, for step `n` of the made-up flight.
function frame(n) {
  const on = (period, phase = 0) => Math.floor(n / period + phase) % 2 === 1;
  const power = message([[1, !on(9)], [2, !on(9)], [3, on(2)], [4, !on(9)], [5, !on(9)], [8, !on(3)], [9, !on(3)]]);
  const state = message([[1, on(4)], [2, on(4) ? 3 : 1], [3, on(5) ? 3 : 1]]);
  const settings = message([[1, avail(!on(6))], [2, avail(true)], [4, avail(on(7))], [7, avail(false)], [8, avail(on(3, 0.5))], [19, on(8)]]);
  // Instruments: climbing, turning and burning fuel; every third 12 s away from any planet.
  const t = Date.now() / 1000, space = Math.floor(t / 12) % 3 === 2, nav = on(6, 0.5);
  const height = 1300 + 900 * Math.sin(t / 9);
  const instruments = Buffer.concat([
    f32(1, (nav ? 800 : 170) * (1 + 0.4 * Math.sin(t / 5))), f32(2, 0.6 + 0.35 * Math.cos(t / 20)), f32(3, 0.2 + 0.18 * Math.sin(t / 11)),
    field(4, Buffer.concat([f32(1, 1.2 + Math.abs(3 * Math.sin(t / 3))), f32(2, 6.4)])), field(5, f32(3, 0.5 + 0.5 * Math.cos(t / 6))),
    ...(space ? [] : [f32(6, height + 765)]), f32(7, height), f32(8, 100 * Math.cos(t / 9)), f32(10, (t * 6) % 360)]);
  const flight = message([[1, state], [2, settings], [3, instruments]]);
  const doors = message([[1, on(5) ? 1 : 2], [2, on(10) ? 2 : 1]]);
  // 4.10 sends no master mode; its QDRV annunciator is NOMINAL (1) in NAV / Quantum mode, else OFF (2).
  const annunciators = message([[1, 1], [6, on(6, 0.5) ? 1 : 2]]);
  // Shields: a level and the faces (front, back, left, right), draining and recharging.
  const wave = (k) => 0.5 + 0.5 * Math.cos((Date.now() / 4000) + k);
  const faces = [wave(0), wave(1.5), wave(3), wave(4.5)].slice(0, FACES);
  const shields = Buffer.concat([tag(1, 5), f32s([faces.reduce((a, b) => a + b) / FACES]), tag(2, 2), varint(FACES * 4), f32s(faces)]);
  const vehicle = message([[1, SHIP], [2, SHIP.replace(/ /g, "_")], [4, 1], [5, on(2, 0.5)], [6, doors], [7, annunciators], [8, flight], [9, power], [10, shields], [12, message([[1, nav ? 1 : 2], [2, true]])],
    [13, nav ? Buffer.concat([message([[1, 4], [4, place("Baijini Point")]]), f32(5, 134 - (t % 120)), f64(6, 18.4e6 * (1 - (t % 120) / 134))]) : message([[1, 2]])]]);
  const health = f32(11, 0.55 + 0.45 * Math.cos(t / 15));
  const location = message([...["Stanton", "Hurston", "Lorville"].map((p) => [1, place(p)]), [2, place("Hurston Dynamics")], [3, on(2)]]);
  // Weapons: eight guns, one out of power, others cooling down by turns, and the countermeasures.
  const guns = ["CF-447 Rhino Repeater", "CF-447 Rhino Repeater", ...Array.from({ length: 6 }, (_, i) => `KLWE_LaserRepeater_S3_10052304538${30 + i}`)];
  const weapons = message([[1, message([[4, on(3)], [8, on(5)]])], [3, "All Weapons"],
    ...guns.map((name, i) => [4, message([[1, name], [2, i !== 5], [3, i !== 5 && Math.sin(t * 0.8 + i * 1.9) < 0.8], [4, true]])]),
    [5, message([[1, 1], [2, 24 - (Math.floor(t / 4) % 20)]])], [5, message([[1, 2], [2, 6 - (Math.floor(t / 9) % 6)]])]]);
  // You: getting hungry, with the air going bad now and then, and a contract.
  const gauge = (current, max) => Buffer.concat([f32(1, current), f32(2, max)]);
  const vitals = Buffer.concat([field(1, gauge(62 + 38 * Math.cos(t / 14), 100)), field(2, gauge(80 + 20 * Math.sin(t / 8), 100)), field(3, gauge(64 - (t % 50), 100)), field(4, gauge(81 - (t % 60), 100)),
    field(5, gauge(36.8 + Math.sin(t / 10), 45)), f32(7, 84 + 20 * Math.sin(t / 5)), f32(8, 0.91), f32(9, 0.97)]);
  const contract = message([[1, 1 + Math.floor(t / 30) % 100], [2, message([[2, "Recover the Lost Cargo"], [3, "Covalex Shipping"], [4, message([[1, "Deliver 3/5 boxes to Everus Harbor"]])], [5, 2], [6, 5], [7, Date.now() + 25 * 60000]])]]);
  const you = message([[2, FOOT ? 0 : 1], [3, FOOT ? "" : "Pilot Seat"], [4, 1284350 + Math.floor(t / 12) * 75], [1, FOOT ? 1 : 3], [5, FOOT ? 0 : OPERATOR || (on(3) ? 5 : 3)], [6, location], [7, contract], [8, 2]]);
  const actor = Buffer.concat([field(1, vitals), field(2, you), field(3, Buffer.concat([f32(1, -14), f32(2, 0.02), message([[3, !on(4)]])]))]);
  const debug = message([[6, message([[1, 9800], [2, 14500]])], [7, Buffer.concat([f32(1, 21 + 9 * Math.sin(t)), f32(2, 0.2), message([[3, 412000], [4, 96000]])])], [8, Buffer.concat([f32(1, 27 + 3 * Math.sin(t / 4)), f32(3, 48), message([[4, 12]])])], [9, Date.UTC(2956, 11, 19, 18, 30)], [11, "pub-euw1b-12345678-101"]]);
  const game = message([[1, 3], [3, "SC_Default"], [5, Buffer.concat([f32(1, 71 + 6 * Math.sin(t / 2)), f32(2, 14.1), f32(3, 9.2), f32(4, 7.7), f32(5, 12.6), debug])]]);
  const feedback = Buffer.concat([f32(4, on(2) ? 0.4 : 0), f32(5, Math.max(0, Math.sin(t / 7)))]);
  return message([[9, game], [7, feedback], ...(FOOT ? [] : [[3, message([[2, Buffer.concat([vehicle, health])]])], [4, weapons]]), [6, actor]]);
}

const server = http2.createServer();
// A reader that goes away mid-stream (a server stopped) resets the connection: not a crash.
server.on("sessionError", () => {});
server.on("stream", (stream, headers) => {
  stream.on("error", () => {});
  if (headers[":path"] !== "/sc.game.telemetry.v1.GameTelemetryService/TelemetryStream") {
    stream.respond({ ":status": 200, "content-type": "application/grpc" }, { waitForTrailers: true });
    stream.on("wantTrailers", () => stream.sendTrailers({ "grpc-status": "12" }));
    stream.end();
    return;
  }
  if (PASSPHRASE && headers.authorization !== `Bearer ${PASSPHRASE}`) {
    console.log("Refused a reader: missing or wrong passphrase.");
    stream.respond({ ":status": 200, "content-type": "application/grpc", "grpc-status": "16", "grpc-message": "Missing or wrong telemetry passphrase." }, { endStream: true });
    return;
  }
  stream.respond({ ":status": 200, "content-type": "application/grpc" });
  console.log("A reader joined.");
  const started = Date.now();
  let last = -1;
  const timer = setInterval(() => {
    const n = Math.floor((Date.now() - started) / STEP_MS);
    if (n !== last) { last = n; console.log(`Step ${n}`); }
    const body = frame(n);
    const head = Buffer.alloc(5);
    head.writeUInt32BE(body.length, 1);
    stream.write(Buffer.concat([head, body]));
  }, FRAME_MS);
  stream.on("close", () => { clearInterval(timer); console.log("The reader left."); });
});
server.listen(PORT, "127.0.0.1", () => console.log(`Fake Star Citizen telemetry on 127.0.0.1:${PORT}, ship "${SHIP}".`));

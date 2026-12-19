// Reads Star Citizen's default keybind list straight from an installed game (LIVE or PTU) and
// checks SC-Dashboard against it, so a patch that moves, renames or adds actions shows up before
// a release instead of as dead buttons:
//
//   node tools/game-actions.js "D:\Games\StarCitizen\PTU"            report only
//   node tools/game-actions.js "D:\Games\StarCitizen\LIVE" --write    also save data/sc-actions-<ver>.json
//
// It opens Data.p4k read-only (a ZIP64 archive with zstd entries; Node 22.15+ has zstd built in),
// takes Data/Libs/Config/defaultProfile.xml (CryXmlB, the game's binary XML) and the English
// global.ini for the keybind-menu labels, and compares the result with data/sc-actions-5.0.json:
//   - power actions the game didn't have before (per-component power for coolers, life support,
//     radar, quantum drive and so on: the POWER page turns its lamps into sliders when they exist),
//   - actions SC-Dashboard binds or sends that are gone, moved to another actionmap, or whose
//     default key changed.
// Nothing in the game folder is written.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.join(__dirname, "..");
const args = process.argv.slice(2);
const gameDir = args.find((a) => !a.startsWith("--"));
const WRITE = args.includes("--write");
if (!gameDir) {
  console.error('Usage: node tools/game-actions.js "<game folder, e.g. D:\\Games\\StarCitizen\\PTU>" [--write]');
  process.exit(1);
}
if (typeof zlib.zstdDecompressSync !== "function") {
  console.error(`Node ${process.version} has no zstd; use Node 22.15 or later.`);
  process.exit(1);
}

// ---------- Data.p4k (ZIP64, entries stored or zstd = method 100) ----------
function openP4k(file) {
  const fd = fs.openSync(file, "r");
  const size = fs.fstatSync(fd).size;
  const read = (pos, len) => { const b = Buffer.alloc(len); fs.readSync(fd, b, 0, len, pos); return b; };
  const tailLen = Math.min(size, 1 << 20);
  const tail = read(size - tailLen, tailLen);
  const loc = tail.lastIndexOf(Buffer.from("PK\x06\x07", "latin1"));
  if (loc < 0) throw new Error(`${file}: no ZIP64 end record`);
  const eocd64 = read(Number(tail.readBigUInt64LE(loc + 8)), 56);
  const cdSize = Number(eocd64.readBigUInt64LE(40));
  const cdOff = Number(eocd64.readBigUInt64LE(48));
  const cd = read(cdOff, cdSize);
  const index = new Map();
  for (let p = 0; p + 46 <= cd.length && cd.readUInt32LE(p) === 0x02014b50;) {
    const method = cd.readUInt16LE(p + 10);
    let csize = cd.readUInt32LE(p + 20), usize = cd.readUInt32LE(p + 24);
    const nlen = cd.readUInt16LE(p + 28), elen = cd.readUInt16LE(p + 30), clen = cd.readUInt16LE(p + 32);
    let lho = cd.readUInt32LE(p + 42);
    const name = cd.toString("utf8", p + 46, p + 46 + nlen).toLowerCase();
    if (name.endsWith("defaultprofile.xml") || name.endsWith("english\\global.ini")) {
      for (let q = p + 46 + nlen, end = q + elen; q + 4 <= end;) {
        const id = cd.readUInt16LE(q), len = cd.readUInt16LE(q + 2);
        if (id === 1) {
          let r = q + 4;
          if (usize === 0xffffffff) { usize = Number(cd.readBigUInt64LE(r)); r += 8; }
          if (csize === 0xffffffff) { csize = Number(cd.readBigUInt64LE(r)); r += 8; }
          if (lho === 0xffffffff) { lho = Number(cd.readBigUInt64LE(r)); r += 8; }
        }
        q += 4 + len;
      }
      index.set(name, { method, csize, usize, lho });
    }
    p += 46 + nlen + elen + clen;
  }
  return {
    get(name) {
      const e = index.get(name.toLowerCase().replace(/\//g, "\\"));
      if (!e) throw new Error(`${file}: ${name} not found`);
      const lh = read(e.lho, 30);
      const data = read(e.lho + 30 + lh.readUInt16LE(26) + lh.readUInt16LE(28), e.csize);
      if (e.method === 0) return data;
      if (e.method === 100) return zlib.zstdDecompressSync(data);
      throw new Error(`${name}: compression method ${e.method} not supported (encrypted?)`);
    },
    close() { fs.closeSync(fd); },
  };
}

// ---------- CryXmlB → { tag, attrs, children } ----------
function cryXml(buf) {
  if (buf.toString("latin1", 0, 7) !== "CryXmlB") throw new Error("not CryXmlB (plain XML is not supported here)");
  const [, nto, nc, ato, , cto, , sdo] = Array.from({ length: 9 }, (_, i) => buf.readUInt32LE(8 + 4 * i));
  const str = (o) => buf.toString("utf8", sdo + o, buf.indexOf(0, sdo + o));
  const node = (i) => {
    const b = nto + 28 * i;
    const n = { tag: str(buf.readUInt32LE(b)), attrs: {}, children: [] };
    const na = buf.readUInt16LE(b + 8), nk = buf.readUInt16LE(b + 10);
    const fa = buf.readInt32LE(b + 16), fc = buf.readInt32LE(b + 20);
    for (let j = 0; j < na; j++) n.attrs[str(buf.readUInt32LE(ato + 8 * (fa + j)))] = str(buf.readUInt32LE(ato + 8 * (fa + j) + 4));
    for (let j = 0; j < nk; j++) n.children.push(node(buf.readUInt32LE(cto + 4 * (fc + j))));
    return n;
  };
  if (nc === 0) throw new Error("empty CryXmlB");
  return node(0);
}

// ---------- read the game ----------
const p4kPath = path.join(gameDir, "Data.p4k");
const p4k = openP4k(p4kPath);
const profile = cryXml(p4k.get("Data/Libs/Config/defaultProfile.xml"));
const ini = new Map();
for (const line of p4k.get("Data/Localization/english/global.ini").toString("utf8").replace(/^\uFEFF/, "").split(/\r?\n/)) {
  const eq = line.indexOf("=");
  if (eq > 0) ini.set(line.slice(0, eq).replace(/,P$/, "").toLowerCase(), line.slice(eq + 1).replace(/\\n/g, " ").trim());
}
p4k.close();

let version = path.basename(gameDir);
try {
  const branch = JSON.parse(fs.readFileSync(path.join(gameDir, "build_manifest.id"), "utf8")).Data.Branch || "";
  const m = branch.match(/(\d+\.\d+)/);
  if (m) version = m[1];
} catch { /* folder name it is */ }

const BASE = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "sc-actions-5.0.json"), "utf8"));
const baseMaps = new Set(BASE.actions.map((a) => a.map));
// Maps the reference list leaves out (menus, debug, cameras...): the ones 4.10 had and the first list skipped.
const SKIP_MAPS = new Set(["debug", "IFCS_controls", "spectator", "default", "ui_textfield", "flycam", "view_director_mode",
  "character_customizer", "RemoteRigidEntityController", "server_renderer", "mapui", "hacking", "mining",
  "spaceship_auto_weapons", "vehicle_mobiglas"]);
const label = (ref) => (ref && ref.startsWith("@") ? ini.get(ref.slice(1).toLowerCase()) : ref) || "";

const actions = [];
const newMaps = new Set();
for (const map of profile.children.filter((c) => c.tag === "actionmap")) {
  const mapName = map.attrs.name;
  if (SKIP_MAPS.has(mapName)) continue;
  if (!baseMaps.has(mapName)) newMaps.add(mapName);
  for (const a of map.children.filter((c) => c.tag === "action")) {
    const lab = label(a.attrs.UILabel);
    if (!a.attrs.name || !lab) continue;
    const kb = (a.attrs.keyboard || "").trim().toLowerCase();
    actions.push({ map: mapName, name: a.attrs.name, label: lab, ...(kb ? { kb } : {}), ...(a.attrs.activationMode ? { mode: a.attrs.activationMode } : {}) });
  }
}

// ---------- compare ----------
const byName = (list) => { const m = new Map(); for (const a of list) (m.get(a.name) || m.set(a.name, []).get(a.name)).push(a); return m; };
const now = byName(actions), before = byName(BASE.actions);
const keyNorm = (k) => k.split("+").sort().join("+");
const report = [];
const section = (title, lines) => { if (lines.length) report.push(`\n${title}`, ...lines.map((l) => `  ${l}`)); };

// Per-component power: anything in spaceship_power, or named like power/engineering/cooler/life
// support, that the reference list does not have. These are what the POWER page's lamps wait for.
const POWERISH = /power|engineering|cooler|life_?support|lifesupport|radar_power|sensor|qdrive_power|quantum_power|gravity/i;
section("New power-related actions (the POWER page can turn lamps into sliders):",
  actions.filter((a) => !before.has(a.name) && (a.map === "spaceship_power" || POWERISH.test(a.name)))
    .map((a) => `${a.map}/${a.name}  "${a.label}"  key: ${a.kb || "-"}`));

// What SC-Dashboard uses: the binds the keybind profile writes (map + action), and every action a
// layout button sends.
const used = new Map(); // name -> Set(maps the profile writes it into)
const profileXml = path.join(ROOT, "keybinds", "SC-Dashboard-StarCitizen.xml");
if (fs.existsSync(profileXml)) {
  let curMap = null;
  for (const m of fs.readFileSync(profileXml, "utf8").matchAll(/<actionmap name="([^"]+)"|<action name="([^"]+)"/g)) {
    if (m[1]) curMap = m[1];
    else (used.get(m[2]) || used.set(m[2], new Set()).get(m[2])).add(curMap);
  }
}
const sent = new Map(); // name -> keys a button sends
for (const f of fs.readdirSync(path.join(ROOT, "layouts")).filter((n) => n.endsWith(".json"))) {
  (function walk(n) {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    if (typeof n.scAction === "string" && typeof n.keys === "string") sent.set(n.scAction, n.keys);
    Object.values(n).forEach(walk);
  })(JSON.parse(fs.readFileSync(path.join(ROOT, "layouts", f), "utf8")));
}

const gone = [], moved = [], rekeyed = [];
for (const name of new Set([...used.keys(), ...sent.keys()])) {
  const was = before.get(name), is = now.get(name);
  if (was && !is) { gone.push(name); continue; }
  if (!is) continue;
  for (const map of used.get(name) || []) {
    if (!is.some((a) => a.map === map)) moved.push(`${name}: the profile binds it in ${map}, the game now has it in ${is.map((a) => a.map).join(", ")}`);
  }
  // A button that sends the game's own default key: did that default change?
  if (!used.has(name) && was && sent.has(name)) {
    const keys = (list) => [...new Set(list.map((a) => keyNorm(a.kb || "")).filter(Boolean))].sort();
    const oldKb = keys(was), newKb = keys(is);
    if (oldKb.join() !== newKb.join()) rekeyed.push(`${name}: default ${oldKb.join(" / ") || "-"} → ${newKb.join(" / ") || "-"}`);
  }
}
section("Actions SC-Dashboard uses that are gone:", gone);
section("Actions in another actionmap now (their binds would not work there):", moved);
section("Default keys that changed under a button that relies on them:", rekeyed);
section("Actionmaps the reference list didn't have:", [...newMaps]);
const added = actions.filter((a) => !before.has(a.name)).length;
const removed = [...before.keys()].filter((n) => !now.has(n)).length;

console.log(`${p4kPath}: Star Citizen ${version}, ${actions.length} actions (${added} new, ${removed} gone since the reference list).`);
console.log(report.length ? report.join("\n") : "Nothing that affects SC-Dashboard.");

if (WRITE) {
  const out = path.join(ROOT, "data", `sc-actions-${version}.json`);
  if (version === BASE.game && !args.includes("--force")) {
    console.error(`\nNot writing ${path.relative(ROOT, out)}: it is the reference list the checks compare against. Add --force to replace it.`);
    process.exit(1);
  }
  const doc = {
    game: version,
    source: `Star Citizen ${version}: Data/Libs/Config/defaultProfile.xml and Data/Localization/english/global.ini (inside Data.p4k), read by tools/game-actions.js. ` +
      BASE.source.slice(BASE.source.indexOf("Leaves out")),
    actions,
  };
  // The reference list's layout (CRLF, one action per line), so a patch's changes read as a short diff.
  const body = doc.actions.map((x) => "    " + JSON.stringify(x)).join(",\n");
  const text = `{\n  "game": ${JSON.stringify(doc.game)},\n  "source": ${JSON.stringify(doc.source)},\n  "actions": [\n${body}\n  ]\n}\n`;
  fs.writeFileSync(out, text.replace(/\n/g, "\r\n"));
  console.log(`\nWrote ${path.relative(ROOT, out)}.`);
}

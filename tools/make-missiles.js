// Builds public/missiles.json: every missile and torpedo with how it tracks, how far it locks
// and flies, and which ones each ship is sold with. The Fight screen (public/fight.js) shows
// them; the game's telemetry says nothing about missiles.
//
//   node tools/make-missiles.js      (after a patch that rebalances missiles or adds ships)
//
// The numbers come from the Star Citizen Wiki's public API, as in tools/make-ship-power.js.
"use strict";
const fs = require("fs");
const path = require("path");

const API = "https://api.star-citizen.wiki/api";
const OUT = path.join(__dirname, "..", "public", "missiles.json");
const SIGNALS = { Infrared: "IR", Electromagnetic: "EM", CrossSection: "CS" };

const get = async (url) => {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
};
// The missiles on a ship's racks: { class: count }.
function racked(ports, out = {}) {
  for (const p of ports || []) {
    const item = p.equipped_item;
    if (item && item.type === "Missile" && item.class_name) out[item.class_name] = (out[item.class_name] || 0) + 1;
    racked(p.ports, out);
  }
  return out;
}

(async () => {
  const types = {}, ships = {}, slugs = [];
  let version = "";
  for (let page = 1, last = 1; page <= last; page++) {
    const { data, meta } = await get(`${API}/vehicle-items?filter%5Btype%5D=Missile&limit=200&page=${page}`);
    last = meta.last_page;
    for (const m of data) {
      const d = m.missile;
      if (!m.class_name || !d || !d.lock_range_max) continue;
      types[m.class_name] = { name: m.name.replace(/\s+(Missile|Torpedo)$/i, ""), size: m.size, signal: SIGNALS[d.signal_type] || "", lock: d.lock_range_max, time: d.lock_time || 0, range: Math.round((d.flight && d.flight.range) || 0), speed: Math.round(d.speed || 0) };
      version = m.version > version ? m.version : version;
    }
  }
  for (let page = 1, last = 1; page <= last; page++) {
    const { data, meta } = await get(`${API}/v3/vehicles?page%5Bsize%5D=200&page%5Bnumber%5D=${page}`);
    last = meta.last_page;
    for (const v of data) if (v.class_name) slugs.push(v.slug);
  }
  // Two at a time with a pause, so the Wiki's server isn't hammered: a minute or two in all.
  const next = slugs.values();
  await Promise.all([0, 1].map(async () => {
    for (const slug of next) {
      const { data: v } = await get(`${API}/v3/vehicles/${encodeURIComponent(slug)}`);
      const on = v && racked(v.ports), list = Object.entries(on || {}).filter(([c]) => types[c]);
      if (list.length) ships[v.class_name] = Object.fromEntries(list.sort((a, b) => b[1] - a[1]));
      await new Promise((r) => setTimeout(r, 120));
    }
  }));
  if (!ships.ANVL_Asgard) throw new Error("no missiles on ANVL_Asgard in the answer; did the API change?");
  const lines = (o) => Object.keys(o).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(o[k])}`).join(",\n");
  fs.writeFileSync(OUT, `{\n  "source": "Star Citizen Wiki API, game version ${version}",\n  "types": {\n${lines(types)}\n  },\n  "ships": {\n${lines(ships)}\n  }\n}\n`);
  console.log(`Wrote public/missiles.json: ${Object.keys(types).length} missiles, ${Object.keys(ships).length} ships, ${version}.`);
})().catch((err) => { console.error(err.message); process.exit(1); });

// Builds public/ship-power.json: for every ship, how many power units its reactors give and how
// many each of its systems can take, with the parts it's sold with. The Pilot layout's power
// columns (public/pilot.js) have one block per unit.
//
//   node tools/make-ship-power.js      (after a patch that rebalances ships)
//
// The numbers come from the Star Citizen Wiki's public API (https://api.star-citizen.wiki),
// which reads them from the game's files. The game's telemetry has no unit counts.
"use strict";
const fs = require("fs");
const path = require("path");

const API = "https://api.star-citizen.wiki/api/v3/vehicles";
const OUT = path.join(__dirname, "..", "public", "ship-power.json");
// Our columns, by the item type that takes the power.
const TYPES = { FlightController: "thrusters", Shield: "shields", Cooler: "coolers", Radar: "radar", LifeSupportGenerator: "life" };

function parts(ports, out = []) {
  for (const p of ports || []) {
    const item = p.equipped_item;
    const use = item && item.resource_network && item.resource_network.usage && item.resource_network.usage.power;
    if (item && TYPES[item.type] && use && use.maximum) out.push([TYPES[item.type], use.minimum || 0, use.maximum]);
    parts(p.ports, out);
  }
  return out;
}

// { total, weapons: [min, max], thrusters, shields, coolers, radar, life }, or null without data.
function shipPower(v) {
  const total = v.power && v.power.generation_segments;
  if (!total) return null;
  const pools = v.power_pools || {}, pool = (name) => (pools[name] && pools[name].size > 0 ? pools[name].size : 0);
  const out = { total: Math.round(total) };
  if (pool("WeaponGun")) out.weapons = [0, pool("WeaponGun")];
  const by = {};
  for (const [key, min, max] of parts(v.ports)) (by[key] = by[key] || []).push([min, max]);
  for (const [key, list] of Object.entries(by)) {
    // Only as many shield generators run at once as the ship's shield pool allows.
    const run = key === "shields" && pool("Shield") ? list.slice(0, pool("Shield")) : list;
    out[key] = [0, 1].map((k) => Math.round(run.reduce((n, r) => n + r[k], 0)));
  }
  return out;
}

const get = async (url) => {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
};

// The list names the ships; only each ship's own page has what its parts use. One at a time,
// with a pause between, so the Wiki's server isn't hammered: a few minutes in all.
(async () => {
  const ships = {}, slugs = [];
  let version = "";
  for (let page = 1, last = 1; page <= last; page++) {
    const { data, meta } = await get(`${API}?page%5Bsize%5D=200&page%5Bnumber%5D=${page}`);
    last = meta.last_page;
    for (const v of data) if (v.class_name && v.power && v.power.generation_segments) slugs.push(v.slug);
  }
  for (const [n, slug] of slugs.entries()) {
    const { data: v } = await get(`${API}/${encodeURIComponent(slug)}`);
    const p = v && shipPower(v);
    if (p) { ships[v.class_name] = p; version = v.version > version ? v.version : version; }
    if (n % 25 === 0) console.log(`${n} of ${slugs.length}`);
    await new Promise((r) => setTimeout(r, 150));
  }
  if (!ships.ANVL_Asgard) throw new Error("no ANVL_Asgard in the answer; did the API change?");
  const lines = Object.keys(ships).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(ships[k])}`);
  fs.writeFileSync(OUT, `{\n  "source": "Star Citizen Wiki API, game version ${version}",\n  "ships": {\n${lines.join(",\n")}\n  }\n}\n`);
  console.log(`\nWrote public/ship-power.json: ${lines.length} ships, ${version}.`);
})().catch((err) => { console.error(`\n${err.message}`); process.exit(1); });

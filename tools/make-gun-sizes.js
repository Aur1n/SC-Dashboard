// Builds public/gun-sizes.json: the size (S1-S12) of every ship gun by its name, and the name
// by its class, for the gun plates along the bottom of the Fight screen (public/fight.js). The
// telemetry leaves the size out, and 5.0 sends the class ("KLWE_LaserRepeater_S3_<number>")
// where its documentation promises the name.
//
//   node tools/make-gun-sizes.js      (after a patch with new guns)
//
// The numbers come from the Star Citizen Wiki's public API, as in tools/make-ship-power.js.
"use strict";
const fs = require("fs");
const path = require("path");

const API = "https://api.star-citizen.wiki/api/vehicle-weapons";
const OUT = path.join(__dirname, "..", "public", "gun-sizes.json");

(async () => {
  const sizes = {}, classes = {};
  let version = "";
  for (let page = 1, last = 1; page <= last; page++) {
    const res = await fetch(`${API}?limit=200&page=${page}`, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`${API}: HTTP ${res.status}`);
    const { data, meta } = await res.json();
    last = meta.last_page;
    for (const w of data) if (w.name && w.size > 0) { sizes[w.name] = w.size; if (w.class_name) classes[w.class_name] = w.name; version = w.version > version ? w.version : version; }
  }
  if (sizes["CF-337 Panther Repeater"] !== 3) throw new Error("no CF-337 Panther Repeater of size 3 in the answer; did the API change?");
  const lines = Object.keys(sizes).sort().map((k) => `    ${JSON.stringify(k)}: ${sizes[k]}`);
  const named = Object.keys(classes).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(classes[k])}`);
  fs.writeFileSync(OUT, `{\n  "source": "Star Citizen Wiki API, game version ${version}",\n  "sizes": {\n${lines.join(",\n")}\n  },\n  "classes": {\n${named.join(",\n")}\n  }\n}\n`);
  console.log(`Wrote public/gun-sizes.json: ${lines.length} guns, ${version}.`);
})().catch((err) => { console.error(err.message); process.exit(1); });

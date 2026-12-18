// Run from apps/web with node scripts/solar-terms.cjs. Keep the ephemeris out of the client bundle.
const { SearchSunLongitude } = require("astronomy-engine");
const fs = require("node:fs");
const path = require("node:path");
const rows = {};
for (let year = 1900; year <= 2027; year++) {
  rows[year] = Array.from({ length: 12 }, (_, month) => {
    // Twelve jie, starting with 小寒 at 285°. Minute within the KST calendar month (zero-based).
    const start = Date.UTC(year, month, 1) - 9 * 3600000;
    const crossing = SearchSunLongitude((285 + 30 * month) % 360, new Date(start), 12);
    if (!crossing) throw new Error(`Missing solar term ${year}-${month + 1}`);
    return Math.round((crossing.date.getTime() - start) / 60000);
  });
}
fs.writeFileSync(path.join(__dirname, "../lib/solar-terms.json"), "{\n" +
  Object.entries(rows).map(([year, terms]) => '  "' + year + '": ' + JSON.stringify(terms)).join(",\n") + "\n}\n");

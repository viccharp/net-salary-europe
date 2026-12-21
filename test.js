// node test.js [XX ...]  — runs the self-tests of the country modules
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "countries");
const want = process.argv.slice(2).map(s => s.toUpperCase());
const files = fs.readdirSync(dir).filter(f => /^[A-Z]{2}\.js$/.test(f) && (!want.length || want.includes(f.slice(0, 2))));
for (const f of files) require(path.join(dir, f));
const C = globalThis.SALARY_COUNTRIES || {};
function grossForNet(c, netAnnual) {
  let lo = 0, hi = 2e7;
  for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; (c.compute(mid).netAnnual < netAnnual) ? lo = mid : hi = mid; }
  return (lo + hi) / 2;
}
let bad = 0;
for (const code of Object.keys(C).sort()) {
  const c = C[code]; console.log(`\n=== ${code} ${c.name} (${c.currency}, ${c.taxYear}, confidence ${c.confidence})`);
  for (const t of c.tests || []) {
    const r = c.compute(t.grossAnnual);
    const eN = Math.abs(r.netAnnual - t.expectedNetAnnual) / t.expectedNetAnnual;
    let line = `gross ${t.grossAnnual}: net ${r.netAnnual.toFixed(0)} vs ${t.expectedNetAnnual} (${(eN * 100).toFixed(2)} %)`;
    let ok = eN <= t.tolerance;
    if (t.expectedEmployerCostAnnual != null) {
      const eC = Math.abs(r.employerCostAnnual - t.expectedEmployerCostAnnual) / t.expectedEmployerCostAnnual;
      line += ` | cost ${r.employerCostAnnual.toFixed(0)} vs ${t.expectedEmployerCostAnnual} (${(eC * 100).toFixed(2)} %)`;
      ok = ok && eC <= t.tolerance;
    }
    if (!ok) bad++;
    console.log((ok ? "PASS " : "FAIL ") + line + `  [${t.source}]`);
  }
  let prev = -1, mono = true, ident = true;
  for (let g = 0; g <= 600000 / c.eurPerUnit; g += 500 / c.eurPerUnit) {
    const r = c.compute(g);
    if (r.netAnnual < prev - 1e-6) mono = false; prev = r.netAnnual;
    if (Math.abs(r.employerCostAnnual - (g + r.employerContributions)) > 1) ident = false;
    if (![r.netAnnual, r.employerCostAnnual].every(Number.isFinite)) { mono = false; break; }
  }
  if (!mono) { bad++; console.log("FAIL net is not monotonic or not finite"); }
  if (!ident) { bad++; console.log("FAIL employerCost != gross + employerContributions"); }
  const netLocal = 2000 * 12 / c.eurPerUnit, g = grossForNet(c, netLocal), r = c.compute(g);
  console.log(`net 2000 EUR/month -> gross ${(g * c.eurPerUnit / 12).toFixed(0)} EUR/month, employer cost ${(r.employerCostAnnual * c.eurPerUnit / 12).toFixed(0)} EUR/month`);
}
if (!Object.keys(C).length) { console.log("no country module found"); process.exit(1); }
process.exit(bad ? 1 : 0);

// node build/headline/make_headline.js [--net 2000] [--codes FR,DE,...] [--out dist/headline.html]
// Writes one fixed-size page (1200 x 1200) that is screenshotted into the shareable image.
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const NET = +arg("--net", "2000");
const only = arg("--codes", "");
const out = path.resolve(arg("--out", path.join(ROOT, "dist", "headline.html")));

for (const f of fs.readdirSync(path.join(ROOT, "countries")))
  if (/^[A-Z]{2}\.js$/.test(f) && (!only || only.split(",").includes(f.slice(0, 2)))) require(path.join(ROOT, "countries", f));
const C = globalThis.SALARY_COUNTRIES;
const MAP = JSON.parse(fs.readFileSync(path.join(ROOT, "build", "europe_map.json"), "utf8"));

function solve(c, netEurMonth) {
  const target = netEurMonth * 12 / c.eurPerUnit;
  let lo = 0, hi = 5e6 / c.eurPerUnit;
  for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; c.compute(m).netAnnual < target ? lo = m : hi = m; }
  const g = (lo + hi) / 2, r = c.compute(g), k = c.eurPerUnit / 12;
  return { gross: g * k, cost: r.employerCostAnnual * k };
}
const eur = v => "€" + Math.round(v).toLocaleString("en-US");
const RAMP = ["#cce3fd", "#b6d5f8", "#9dc8f7", "#84b9f3", "#6aabf1", "#519ced", "#338ced", "#257de0", "#2370cd", "#1b64be", "#1757ac", "#0f4a96", "#0e3d7e"];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function ramp(t) {
  t = Math.max(0, Math.min(1, t)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(t)), f = t - i, a = rgb(RAMP[i]), b = rgb(RAMP[i + 1]);
  return "rgb(" + a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",") + ")";
}

const rows = Object.values(C).filter(c => c.region !== "outside-europe").map(c => ({ code: c.code, name: c.name, ...solve(c, NET) }))
  .sort((a, b) => b.cost - a.cost);
const min = Math.min(...rows.map(r => r.cost)), max = Math.max(...rows.map(r => r.cost));
for (const r of rows) { r.t = (r.cost - min) / (max - min); r.fill = ramp(r.t); }
const by = Object.fromEntries(rows.map(r => [r.code, r]));

// label positions in map units; small countries get a label outside their shape
const AT = { NO: [306, 203], GB: [204, 342], NL: [245, 293, "start"], CH: [306, 447], IS: [117, 96], IT: [330, 479] };
const LEADERS = [[270, 300, 274, 338]];  // from an outside label to its country
const VB = [70, 20, 410, 610];  // crop of the 720 x 640 map: Iceland to Sicily
const shapes = MAP.countries.slice().sort((a, b) => (by[a.code] ? 1 : 0) - (by[b.code] ? 1 : 0))
  .map(m => `<path d="${m.d}" fill="${by[m.code] ? by[m.code].fill : "#e6e6e6"}"/>`).join("");
const labels = MAP.countries.filter(m => by[m.code]).map(m => {
  const r = by[m.code], at = AT[m.code] || m.c, outside = !!at[2];
  return `<text x="${at[0]}" y="${at[1]}" text-anchor="${at[2] || "middle"}" fill="${!outside && r.t > 0.45 ? "#fff" : "#0b0b0b"}">${eur(r.cost)}</text>`;
}).join("");

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>What a company pays for ${eur(NET)} net a month</title>
<style>
*{box-sizing:border-box}
html,body{margin:0;background:#fff}
body{width:1200px;height:1200px;padding:56px 60px 44px;font-family:"Segoe UI","Helvetica Neue",Arial,sans-serif;color:#0b0b0b;display:flex;flex-direction:column}
h1{font-size:60px;line-height:1.05;margin:0;font-weight:700;letter-spacing:-.5px}
h2{font-size:31px;line-height:1.25;margin:10px 0 0;font-weight:400}
.sub{font-size:20px;color:#555;margin:10px 0 0}
.main{flex:1;display:flex;gap:28px;align-items:stretch;min-height:0;margin-top:14px}
svg{height:100%;flex:none;aspect-ratio:${VB[2]} / ${VB[3]}}
svg path{stroke:#fff;stroke-width:.8;stroke-linejoin:round}
svg text{font-size:12.5px;font-weight:700;dominant-baseline:middle}
table{border-collapse:collapse;align-self:center;flex:1;font-size:23px;font-variant-numeric:tabular-nums}
th{font-size:15px;font-weight:400;color:#555;text-align:right;padding:0 0 8px 10px;white-space:nowrap}
th:first-child{text-align:left;padding-left:0}
td{padding:11px 0 11px 10px;text-align:right;border-top:1px solid #dcdcdc;white-space:nowrap}
td:first-child{text-align:left;padding-left:0}
td i{display:inline-block;width:16px;height:16px;border-radius:4px;margin-right:10px;vertical-align:-1px}
td.g{color:#555}
td.c{font-weight:700}
.foot{font-size:16.5px;line-height:1.45;color:#555;margin-top:10px}
.foot b{color:#0b0b0b;font-weight:600}
</style></head><body>
<h1>${eur(NET)} net a month.</h1>
<h2>What the company pays, in nine European countries.</h2>
<p class="sub">Single employee, 30 years old, no children, in the capital. Rules of 2026.</p>
<div class="main">
<svg viewBox="${VB.join(" ")}" role="img" aria-label="Map of Europe coloured by monthly company cost">${shapes}${LEADERS.map(l => `<line x1="${l[0]}" y1="${l[1]}" x2="${l[2]}" y2="${l[3]}" stroke="#0b0b0b" stroke-width=".7"/>`).join("")}${labels}</svg>
<table>
<thead><tr><th>Country</th><th>Gross</th><th>Company cost</th></tr></thead>
<tbody>${rows.map(r => `<tr><td><i style="background:${r.fill}"></i>${r.name}</td><td class="g">${eur(r.gross)}</td><td class="c">${eur(r.cost)}</td></tr>`).join("")}</tbody>
</table>
</div>
<p class="foot">Per month, in euros. Net is the pay of the year after income tax, divided by 12. The same net does not buy the same cover. Basic health insurance is paid privately in the Netherlands and in Switzerland. The Italian cost includes deferred severance pay. Prototype, not for decisions.<br><b>Interactive map, rules and sources: viccharp.github.io/net-salary-europe</b></p>
</body></html>`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log("wrote", out, rows.map(r => r.code + " " + Math.round(r.cost)).join(" "));

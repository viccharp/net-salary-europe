// node build.js [--countries <dir>] [--out <file>] [--codes FR,DE,...] [--lang fr]
// Inlines the map, the reference data and every country module into one self-contained page: dist/index.html
// --lang builds the page in another language from src/lang/<lang>/ (page.json: markup, ui.js: script, countries.json: country texts).
const fs = require("fs"), path = require("path");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const dir = path.resolve(arg("--countries", path.join(__dirname, "countries")));
const out = path.resolve(arg("--out", path.join(__dirname, "dist", "index.html")));
const only = arg("--codes", "");  // optional, e.g. --codes FR,DE,ES
const lang = arg("--lang", "");   // optional, e.g. --lang fr
const inline = s => s.replace(/<\/script/gi, "<\\/script");
const files = fs.readdirSync(dir).filter(f => /^[A-Z]{2}\.js$/.test(f) && (!only || only.split(",").includes(f.slice(0, 2)))).sort();
const countries = inline(files.map(f => "// ---- " + f + "\n" + fs.readFileSync(path.join(dir, f), "utf8")).join("\n"));
const map = fs.readFileSync(path.join(__dirname, "build", "europe_map.json"), "utf8");
const refData = JSON.parse(fs.readFileSync(path.join(__dirname, "build", "reference_data.json"), "utf8"));  // price levels and wage floors
let html = fs.readFileSync(path.join(__dirname, "src", "template.html"), "utf8"), l10n = "";
if (lang) {
  const ld = path.join(__dirname, "src", "lang", lang), json = f => JSON.parse(fs.readFileSync(path.join(ld, f), "utf8"));
  // Markup: each English text must be in the template exactly once, so a change of the template cannot leave a text untranslated.
  for (const [en, tr] of json("page.json")) {
    const n = html.split(en).length - 1;
    if (n !== 1) throw new Error("page.json: " + n + " matches in the template for: " + en);
    html = html.replace(en, () => tr);
  }
  // Country texts: every text that the page can show must have a translation.
  for (const f of files) require(path.join(dir, f));
  const dict = json("countries.json"), need = new Set();
  const add = s => { if (typeof s === "string" && s) need.add(s); };
  for (const f of files) {
    const code = f.slice(0, 2), c = globalThis.SALARY_COUNTRIES[code];
    [c.name, c.city, c.fxNote, ...(c.assumptions || []), ...(c.caveats || [])].forEach(add);
    (c.sources || []).forEach(s => add(s.label));
    for (let eur = 6000; eur <= 600000; eur += 2000) c.compute(eur / c.eurPerUnit).breakdown.forEach(b => add(b.label));
    add((refData.wageFloors.values[code] || {}).basis);
  }
  JSON.parse(map).countries.forEach(m => add(m.name));
  const missing = [...need].filter(s => !(s in dict));
  if (missing.length) throw new Error("countries.json: " + missing.length + " texts without a translation:\n  " + missing.join("\n  "));
  const text = Object.fromEntries([...need].filter(s => dict[s] !== s).map(s => [s, dict[s]]));
  l10n = inline(fs.readFileSync(path.join(ld, "ui.js"), "utf8") + "\nglobalThis.SALARY_L10N.text = " + JSON.stringify(text) + ";");
}
html = html
  .replace("/*__COUNTRIES__*/", () => countries)
  .replace("/*__L10N__*/", () => l10n)
  .replace("/*__MAP__*/null", () => map)
  .replace("/*__REF__*/null", () => JSON.stringify(refData));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log("built", out, Math.round(html.length / 1024) + " kB,", files.length, "countries:", files.map(f => f.slice(0, 2)).join(" ") + (lang ? ", language " + lang : ""));

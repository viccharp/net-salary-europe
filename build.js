// node build.js [--countries <dir>] [--out <file>] [--codes FR,DE,...]
// Inlines the map, the reference data and every country module into one self-contained page: dist/index.html
const fs = require("fs"), path = require("path");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const dir = path.resolve(arg("--countries", path.join(__dirname, "countries")));
const out = path.resolve(arg("--out", path.join(__dirname, "dist", "index.html")));
const only = arg("--codes", "");  // optional, e.g. --codes FR,DE,ES
const files = fs.readdirSync(dir).filter(f => /^[A-Z]{2}\.js$/.test(f) && (!only || only.split(",").includes(f.slice(0, 2)))).sort();
const countries = files.map(f => "// ---- " + f + "\n" + fs.readFileSync(path.join(dir, f), "utf8")).join("\n")
  .replace(/<\/script/gi, "<\\/script");
const map = fs.readFileSync(path.join(__dirname, "build", "europe_map.json"), "utf8");
const ref = JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, "build", "reference_data.json"), "utf8")));  // price levels and wage floors
const html = fs.readFileSync(path.join(__dirname, "src", "template.html"), "utf8")
  .replace("/*__COUNTRIES__*/", () => countries)
  .replace("/*__MAP__*/null", () => map)
  .replace("/*__REF__*/null", () => ref);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log("built", out, Math.round(html.length / 1024) + " kB,", files.length, "countries:", files.map(f => f.slice(0, 2)).join(" "));

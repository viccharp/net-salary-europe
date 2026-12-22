// node build_raise.js   Builds the raise page in English and French: docs/raise/index.html and docs/fr/augmentation/index.html
// Texts are in src/raise/en.json and fr.json. The build stops when a text is missing in one of them.
const fs = require("fs"), path = require("path");
const CODES = "CH,DE,ES,FR,GB,IS,IT,NL,NO".split(",");
const read = (...p) => fs.readFileSync(path.join(__dirname, ...p), "utf8"), inline = s => s.replace(/<\/script/gi, "<\\/script");
const countries = CODES.map(c => read("countries", c + ".js")).join("\n");
for (const c of CODES) require(path.join(__dirname, "countries", c + ".js"));
const C = globalThis.SALARY_COUNTRIES, floors = JSON.parse(read("build", "reference_data.json")).wageFloors.values;
const FLOOR = Object.fromEntries(CODES.filter(c => floors[c] && floors[c].monthly).map(c => [c, floors[c].monthly]));
FLOOR.NL *= 1.08;  // the Dutch floor is stated without the 8 % holiday allowance, which the gross of the country file includes
const dict = JSON.parse(read("src", "lang", "fr", "countries.json")), template = read("src", "raise", "template.html");
const keys = (o, p = "") => Object.entries(o).flatMap(([k, v]) => v && typeof v === "object" ? keys(v, p + k + ".") : [p + k]).sort().join("\n");
const text = { en: JSON.parse(read("src", "raise", "en.json")), fr: JSON.parse(read("src", "raise", "fr.json")) };
if (keys(text.en) !== keys(text.fr)) throw new Error("src/raise: en.json and fr.json do not have the same texts");
for (const [lang, file] of [["en", "docs/raise/index.html"], ["fr", "docs/fr/augmentation/index.html"]]) {
  const t = text[lang], names = Object.fromEntries(CODES.map(c => [c, lang === "en" ? C[c].name : dict[C[c].name]]));
  const html = template.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in t.page)) throw new Error(lang + ".json: no text for " + k); return t.page[k]; })
    .replace("/*__COUNTRIES__*/", () => inline(countries)).replace("/*__TEXT__*/null", () => inline(JSON.stringify({ ...t.script, names })))
    .replace("/*__FLOOR__*/null", () => JSON.stringify(FLOOR));
  fs.mkdirSync(path.dirname(path.join(__dirname, file)), { recursive: true });
  fs.writeFileSync(path.join(__dirname, file), html);
  console.log("built", file, Math.round(html.length / 1024) + " kB");
}

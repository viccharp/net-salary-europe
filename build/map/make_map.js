// Builds ../europe_map.json : [{code, name, d}] — SVG paths for European countries.
// Source: world-atlas (Natural Earth 1:50m, public domain). Run: node make_map.js
const fs = require("fs"), path = require("path");
const topo = require("world-atlas/countries-50m.json");
const { feature } = require("topojson-client");
const { geoConicConformal, geoPath } = require("d3-geo");
const W = 720, H = 640;
// ISO numeric -> alpha-2 for the countries drawn
const ISO = { "008":"AL","020":"AD","040":"AT","112":"BY","056":"BE","070":"BA","100":"BG","191":"HR","196":"CY","203":"CZ",
  "208":"DK","233":"EE","246":"FI","250":"FR","276":"DE","300":"GR","348":"HU","352":"IS","372":"IE","380":"IT","428":"LV",
  "438":"LI","440":"LT","442":"LU","470":"MT","498":"MD","492":"MC","499":"ME","528":"NL","807":"MK","578":"NO","616":"PL",
  "620":"PT","642":"RO","643":"RU","674":"SM","688":"RS","703":"SK","705":"SI","724":"ES","752":"SE","756":"CH","792":"TR",
  "804":"UA","826":"GB","504":"MA","012":"DZ","788":"TN","268":"GE","051":"AM","031":"AZ","760":"SY","422":"LB","376":"IL",
  "400":"JO","368":"IQ","364":"IR","398":"KZ","434":"LY","818":"EG","304":"GL","682":"SA" };
const byName = { "Kosovo": "XK", "N. Cyprus": "CY2" };
const projection = geoConicConformal().parallels([40, 62]).rotate([-10, 0]).center([0, 53])
  .scale(1).translate([0, 0]);
// fit a lon/lat box (Iceland to Cyprus, Crete to North Cape) into the frame
const box = { type: "Feature", geometry: { type: "MultiPoint", coordinates: [[-24.5, 63.3], [34.6, 35], [-9.5, 36], [31, 71.2], [25, 34.8], [-10.5, 51.5]] } };
projection.fitExtent([[8, 8], [W - 8, H - 8]], box).clipExtent([[0, 0], [W, H]]);
const gp = geoPath(projection);
const out = [];
for (const f of feature(topo, topo.objects.countries).features) {
  const code = ISO[f.id] || byName[f.properties.name];
  if (!code) continue;
  const d = gp(f);
  if (!d) continue;
  // label anchor: centroid of the largest visible polygon
  const polys = f.geometry.type === "MultiPolygon" ? f.geometry.coordinates.map(c => ({ type: "Polygon", coordinates: c })) : [f.geometry];
  let best = null, bestA = 0;
  for (const g of polys) { const a = gp.area(g); if (a > bestA) { bestA = a; best = g; } }
  const c = best ? gp.centroid(best).map(v => Math.round(v * 10) / 10) : null;
  out.push({ code, name: f.properties.name, a: Math.round(bestA), c, d: d.replace(/(\d+\.\d)\d+/g, "$1") });
}
fs.writeFileSync(path.join(__dirname, "..", "europe_map.json"), JSON.stringify({ width: W, height: H, countries: out }));
console.log(out.length, "shapes,", Math.round(JSON.stringify(out).length / 1024), "kB;", out.map(o => o.code).join(" "));

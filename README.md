# What does a net salary cost in Europe?

Type the net pay that reaches an employee's bank account each month. The page shows, on a map of Europe, the gross salary and the total cost for the company in each country.

**Page:** https://viccharp.github.io/net-salary-europe/

This is a prototype. The figures are not for decisions.

## What it compares

The same person in every country: single, 30 years old, no children, ordinary private-sector employee on a permanent full-time contract, in a company of 20 people, in the capital city (Zurich for Switzerland). Tax year 2026. Salary only.

- **Net**: gross minus employee social contributions minus income tax on this salary.
- **Company cost**: gross plus the employer contributions that the law makes mandatory.
- Monthly figures are annual figures divided by 12.
- Non-euro countries use the ECB reference rates of 18 December 2026.

Covered so far: Switzerland, Germany, Spain, France, United Kingdom, Iceland, Italy, Netherlands, Norway.

## What it does not compare

The same net does not buy the same cover. Read the "Traps for a comparison" section of each country note before you compare two countries. Some examples:

- Basic health insurance is paid privately, out of the net, in the Netherlands and in Switzerland.
- The Italian company cost includes the TFR, a severance accrual paid to the employee later.
- The British net comes after the minimum workplace pension contribution.
- Collective-agreement and sector schemes are left out everywhere.
- Prices differ. The page has a "Cost of living" switch for this, described below. It uses national averages; a capital city costs more.

## Cost of living and wage floors

- **Cost of living.** With the switch on "Included", the amount you type is a buying power at average EU prices. Each country gets the net that buys the same things: typed amount x price level / 100. The page then shows what that net costs the company. The price levels are those of Eurostat for household final consumption expenditure, rents included, year 2025, EU average = 100. Eurostat states them at the average exchange rates of 2025. For the non-euro countries the page moves them to the exchange rate it uses. Price changes since 2025 are not included.
- **Wage floors.** A country is marked when the net you type needs a gross under its full-time wage floor of 2026. France, Germany, Spain, the Netherlands and the United Kingdom have a legal minimum wage. For Iceland the floor is the lowest rate of the general SGS and SA collective agreement. Norway, Switzerland (Zurich) and Italy have no general legal minimum in 2026 and are never marked.
- Both data sets are in `build/reference_data.json`, each value with its source.

Start values can be set in the address: `?net=3500`, `?col=1` (cost of living included), `?embed` (no page frame, for an iframe).

## The raise page

`raise/` (French: `fr/augmentation/`) starts from a net pay and a raise, in net or in gross. It computes the full pay before and after with the same country files, and shows the difference: gross, net, tax, contributions, cost for the employer. When a threshold on the way lowers the net or raises the cost at once, the page says so.

Start values can be set in the address: `#country=FR&net=2500&raise=200&mode=net&cur=EUR` (`mode`: `net` or `gross`). What follows `#` stays in the browser.

## How it works

- `countries/XX.js`: one dependency-free file of rules per country. Each rate and threshold is a named constant with its source. Each file carries its own reference tests.
- `notes/XX.md`: how the country computes pay, what the file includes and leaves out, the checks, the sources, and what was not verified.
- `SPEC_COUNTRY_MODULE.md`: the common profile and the file format.
- `src/template.html` + `build.js`: the page. The build inlines the country files, the map and the reference data into one self-contained HTML file. The page finds the gross by bisection on the net.
- `build/reference_data.json`: price levels and wage floors, with their sources.
- `build/headline/make_headline.js`: the fixed-size page behind the shareable image `docs/net-salary-map.png`.
- `src/lang/fr/`: the French texts. `page.json` holds the markup, `ui.js` the script, `countries.json` the texts of the country files. The French build stops when an English text has no translation.
- `src/raise/` + `build_raise.js`: the raise page, one template and one file of texts per language.
- `docs/index.html` and `docs/fr/index.html`: the built pages, English and French, served by GitHub Pages.

Everything runs in the browser. Nothing is sent and nothing is stored.

## Checks

```
node test.js          # all countries
node test.js FR ES    # some countries
node build.js --out docs/index.html
node build.js --lang fr --out docs/fr/index.html   # French page
node build_raise.js   # raise page, both languages
```

Each country is tested against an outside reference: an official calculator or table where one exists, an independent calculator otherwise. The reference of each test is written next to it in the country file. Only France, Germany, the United Kingdom, Italy and Iceland have an outside reference for the company cost.

Known flaw: in Iceland two flat levies make the net drop over a narrow band near EUR 20,000 gross a year.

## Credits

Map shapes: Natural Earth (public domain), through `world-atlas`.

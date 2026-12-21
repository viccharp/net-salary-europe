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
- Prices and living costs are ignored.

## How it works

- `countries/XX.js`: one dependency-free file of rules per country. Each rate and threshold is a named constant with its source. Each file carries its own reference tests.
- `notes/XX.md`: how the country computes pay, what the file includes and leaves out, the checks, the sources, and what was not verified.
- `SPEC_COUNTRY_MODULE.md`: the common profile and the file format.
- `src/template.html` + `build.js`: the page. The build inlines the country files and the map into one self-contained HTML file. The page finds the gross by bisection on the net.
- `docs/index.html`: the built page, served by GitHub Pages.

Everything runs in the browser. Nothing is sent and nothing is stored.

## Checks

```
node test.js          # all countries
node test.js FR ES    # some countries
node build.js --out docs/index.html
```

Each country is tested against an outside reference: an official calculator or table where one exists, an independent calculator otherwise. The reference of each test is written next to it in the country file. Only France, the United Kingdom, Italy and Iceland have an outside reference for the company cost.

Known flaw: in Iceland two flat levies make the net drop over a narrow band near EUR 20,000 gross a year.

## Credits

Map shapes: Natural Earth (public domain), through `world-atlas`.

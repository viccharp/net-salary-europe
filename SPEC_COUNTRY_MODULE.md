# Country module specification

One file per country: `countries/XX.js` (XX = ISO 3166-1 alpha-2, upper case; United Kingdom = GB).
One note per country: `notes/XX.md`.

## Common profile (the same person in every country)

- Single, no children, 30 years old, no disability, no religion tax (no church tax).
- Private-sector employee, permanent full-time contract, ordinary (non-executive, non-manager) status.
- Resident and working in the **capital city** (Switzerland: city of Zurich). Local and regional taxes of that city apply.
- Tax year **2026** (rules in force for income earned in 2026). If only 2025 rules can be confirmed, use them and say so in `taxYear` and in the note.
- Salary only. No bonus, no benefits in kind, no meal vouchers, no stock, no voluntary pension, no other income.
- Standard deductions only (the ones every employee gets without asking).
- All amounts are **annual**, in the **local currency**. The page divides by 12 for display. A 13th or 14th month is part of the annual gross: do not model it separately, but if it changes the tax (special rates, as in Austria), apply the usual statutory split and say so.

## Definitions

- **gross**: annual contractual gross salary (what the contract states, before employee contributions and income tax).
- **net**: what reaches the bank account over the year = gross − employee social contributions − income tax on this salary (withheld at source or paid later by assessment; both count) − any other mandatory payroll deduction.
- **employer cost**: gross + all employer contributions and payroll taxes that are mandatory by law for this employee (social security, unemployment, accident insurance at an average or standard rate, payroll taxes, mandatory occupational pension, mandatory default schemes such as UK auto-enrolment at the legal minimum).
- Things that are mandatory but paid privately out of the net (for example Swiss or Dutch basic health insurance premiums) are **not** deducted. List them in `caveats` with a typical annual amount.
- Schemes that depend on a sector agreement and are not statutory (for example Dutch sector pension funds) are excluded. List them in `caveats`.

## File format — plain script, no dependency, must run in a browser and in Node

```js
(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};
  root.SALARY_COUNTRIES["XX"] = {
    code: "XX",
    name: "Country name in English",
    currency: "EUR",            // ISO 4217
    eurPerUnit: 1,              // euros for 1 unit of local currency; for non-euro give a recent rate
    fxNote: "",                 // non-euro only: date and source of the rate
    taxYear: 2026,
    city: "Capital city used",
    confidence: "high",         // "high" | "medium" | "low" : your honest view after the checks
    assumptions: ["short strings shown on screen, max 6"],
    caveats: ["what is not in the number and would surprise a reader, max 5"],
    sources: [{ label: "Official body, page title, year", url: "https://..." }],
    // grossAnnual in local currency -> amounts in local currency
    compute: function (grossAnnual) {
      return {
        netAnnual: 0,
        employerCostAnnual: 0,
        incomeTax: 0,
        employeeContributions: 0,
        employerContributions: 0,
        breakdown: [ { label: "Pension insurance", side: "employee", amount: 0 } ]  // side: "employee" | "employer" | "tax"
      };
    },
    // at least 3 reference points taken from an official calculator, an official worked example,
    // or a second independent source. tolerance = accepted relative error (0.01 = 1 %).
    tests: [ { grossAnnual: 0, expectedNetAnnual: 0, expectedEmployerCostAnnual: null, tolerance: 0.01, source: "where the expected value comes from" } ]
  };
})(typeof window !== "undefined" ? window : globalThis);
```

Rules for `compute`:
- Pure function, no network, no storage, no dates read from the clock. Valid for grossAnnual from 0 to at least 500 000 EUR equivalent. Net must increase with gross (the page inverts it by bisection).
- netAnnual = grossAnnual − employeeContributions − incomeTax (plus any refundable credit). employerCostAnnual = grossAnnual + employerContributions.
- Every rate, threshold and ceiling is a named constant at the top of the file with a comment giving its source.
- `expectedEmployerCostAnnual` may be null when no reference exists.

## Self-test

Run `node test.js XX` from the repository root. It loads `countries/XX.js`, runs the `tests`, checks monotonicity, and prints the result for a net of 2 000 EUR per month. Fix the module until the tests pass, or lower `confidence` and explain in the note.

## Note `notes/XX.md`

Short sentences. Sections: **How people compute it in this country** (the steps a payroll or a public calculator follows, what they take into account) · **What the module includes** · **What it leaves out** · **Checks** (reference, expected, obtained, gap) · **Traps for a comparison with other countries** · **Sources** (URL, access date 2026-12-21) · **Not verified**.

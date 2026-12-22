// United Kingdom — employee in London (England rates), tax year 2026/27 (6 April 2026 to 5 April 2027).
// Ordinary private company, 20 employees, NI category A, tax code 1257L, no student loan.
// All amounts are annual, in GBP. Sources next to each constant (accessed 2026-12-21).
(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};

  // ---------- Income tax, England / Northern Ireland, 2026/27 ----------
  // HMRC, "Rates and thresholds for employers 2026 to 2027": personal allowance 12 570,
  // basic rate 20 % on the first 37 700 above it, higher rate 40 % up to 125 140, additional rate 45 % above.
  var PERSONAL_ALLOWANCE = 12570;
  var BASIC_BAND = 37700;
  var ADDITIONAL_THRESHOLD = 125140;
  var BASIC_RATE = 0.20, HIGHER_RATE = 0.40, ADDITIONAL_RATE = 0.45;
  // Personal allowance taper: reduced by 1 GBP for every 2 GBP of adjusted net income above 100 000
  // (s.35 Income Tax Act 2007; GOV.UK "Income Tax rates and Personal Allowances").
  var TAPER_START = 100000, TAPER_RATIO = 0.5;

  // ---------- Class 1 National Insurance, category A, 2026/27 (same HMRC page) ----------
  var NI_PT = 12570;     // primary threshold (employee)
  var NI_UEL = 50270;    // upper earnings limit
  var NI_EE_MAIN = 0.08; // employee rate PT-UEL
  var NI_EE_UPPER = 0.02;// employee rate above UEL
  var NI_ST = 5000;      // secondary threshold (employer)
  var NI_ER = 0.15;      // employer rate above ST
  // Employment Allowance (10 500 GBP/year per employer) is NOT applied: it is shared across the whole payroll.

  // ---------- Workplace pension, automatic enrolment, statutory minimum ----------
  // Qualifying earnings band 2026/27: 6 240 to 50 270; earnings trigger 10 000 (DWP review of the AE thresholds
  // for 2026/27, December 2025: all unchanged). Minimum total 8 % of qualifying earnings, employer at least 3 %
  // (Pensions Act 2008 s.20; GOV.UK, "Workplace pensions: what you, your employer and the government pay").
  var AE_LOWER = 6240, AE_UPPER = 50270, AE_TRIGGER = 10000;
  var AE_EMPLOYER = 0.03;
  var AE_EMPLOYEE_GROSS = 0.05; // includes basic-rate tax relief
  // Relief at source (used by NEST and most master trusts): the employee pays 80 % of the 5 % from net pay;
  // the provider claims the 20 % basic-rate relief from HMRC. Extra relief for higher-rate taxpayers must be
  // claimed by the employee through self-assessment: not modelled.
  var RAS_BASIC_RELIEF = 0.20;

  function incomeTax(g) {
    var pa = PERSONAL_ALLOWANCE;
    if (g > TAPER_START) pa = Math.max(0, pa - (g - TAPER_START) * TAPER_RATIO);
    var taxable = Math.max(0, g - pa);
    var basic = Math.min(taxable, BASIC_BAND);
    // Higher rate stops at the additional-rate threshold, which is fixed in gross income terms.
    var higherTop = Math.max(0, ADDITIONAL_THRESHOLD - pa);
    var higher = Math.max(0, Math.min(taxable, higherTop) - BASIC_BAND);
    var additional = Math.max(0, taxable - Math.max(higherTop, BASIC_BAND));
    return { tax: basic * BASIC_RATE + higher * HIGHER_RATE + additional * ADDITIONAL_RATE, pa: pa };
  }

  root.SALARY_COUNTRIES["GB"] = {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    // ECB euro reference rate of 18 December 2026: 1 EUR = 0.83648 GBP -> 1 GBP = 1 / 0.83648 EUR.
    eurPerUnit: 1 / 0.83648,
    fxNote: "ECB euro foreign exchange reference rate, 18 December 2026: 1 EUR = 0.83648 GBP",
    taxYear: 2026,
    city: "London (England rates)",
    confidence: "medium",
    assumptions: [
      "Tax year 2026/27 (6 April 2026 to 5 April 2027), England rates, tax code 1257L, NI category A",
      "Employee NI 8 % between 12 570 and 50 270, 2 % above; employer NI 15 % above 5 000",
      "Employment Allowance (10 500 GBP/year per employer) not applied",
      "Auto-enrolment pension at the legal minimum on qualifying earnings 6 240-50 270: employee 5 % (relief at source, 4 % from net pay), employer 3 %",
      "No student loan; no apprenticeship levy (pay bill under 3 million GBP)"
    ],
    caveats: [
      "The employee's pension contribution (4 % of qualifying earnings, plus 1 % government top-up) is savings, yet it is deducted from net pay here. An employee who opts out keeps the 4 % and the employer saves 3 %",
      "A company of 20 employees can usually claim the Employment Allowance (10 500 GBP/year off its employer NI bill), not included here",
      "Employers' liability insurance is compulsory but bought from an insurer at a price that depends on the company: not included in the cost",
      "Above 50 270 GBP, extra pension tax relief (about 440 GBP/year at 67 000) is not included: it must be claimed, or is automatic if the employer takes the contribution before income tax",
      "Council tax (local tax on the home, paid by the resident, single-person discount 25 %) is not a payroll item and is not deducted"
    ],
    sources: [
      { label: "HMRC, Rates and thresholds for employers 2026 to 2027", url: "https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027" },
      { label: "DWP, Review of the automatic enrolment earnings trigger and qualifying earnings band for 2026/27", url: "https://www.gov.uk/government/publications/review-of-the-automatic-enrolment-earnings-trigger-and-qualifying-earnings-band-for-202627/review-of-the-automatic-enrolment-earnings-trigger-and-qualifying-earnings-band-for-202627" },
      { label: "The Pensions Regulator, automatic enrolment earnings thresholds 2026-2027", url: "https://www.thepensionsregulator.gov.uk/employers/new-employers/im-an-employer-who-has-to-provide-a-pension/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds" },
      { label: "GOV.UK, Workplace pensions: what you, your employer and the government pay", url: "https://www.gov.uk/workplace-pensions/what-you-your-employer-and-the-government-pay" },
      { label: "GOV.UK, Income Tax rates and Personal Allowances (taper above 100 000)", url: "https://www.gov.uk/income-tax-rates/income-over-100000" },
      { label: "ECB, euro reference rates, GBP", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/eurofxref-graph-gbp.en.html" },
      { label: "HMRC, PAYE Tax Calculator 2026/27", url: "https://www.tax.service.gov.uk/estimate-paye-take-home-pay" },
      { label: "HMRC, employer and employee National Insurance calculator 2026/27", url: "https://www.tax.service.gov.uk/guidance/work-out-employer-employee-national-insurance-contributions" },
      { label: "listentotaxman.com, UK tax calculator 2026/27 (reference values for tests)", url: "https://listentotaxman.com/" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);
      var it = incomeTax(g);

      var niEe = NI_EE_MAIN * Math.max(0, Math.min(g, NI_UEL) - NI_PT) + NI_EE_UPPER * Math.max(0, g - NI_UEL);
      var niEr = NI_ER * Math.max(0, g - NI_ST);

      // Auto-enrolment: only if earnings reach the trigger (below it the worker may opt in; not modelled).
      var qe = g >= AE_TRIGGER ? Math.max(0, Math.min(g, AE_UPPER) - AE_LOWER) : 0;
      var penEeGross = AE_EMPLOYEE_GROSS * qe;
      var penEeNet = penEeGross * (1 - RAS_BASIC_RELIEF); // what leaves the payslip
      var penEr = AE_EMPLOYER * qe;

      var employeeContributions = niEe + penEeNet;
      var employerContributions = niEr + penEr;

      return {
        netAnnual: g - employeeContributions - it.tax,
        employerCostAnnual: g + employerContributions,
        incomeTax: it.tax,
        employeeContributions: employeeContributions,
        employerContributions: employerContributions,
        breakdown: [
          { label: "Income tax (PAYE)", side: "tax", amount: it.tax },
          { label: "National Insurance (Class 1, employee)", side: "employee", amount: niEe },
          { label: "Workplace pension, employee 4 % net (5 % with tax relief at source)", side: "employee", amount: penEeNet },
          { label: "National Insurance (Class 1, employer 15 %)", side: "employer", amount: niEr },
          { label: "Workplace pension, employer 3 %", side: "employer", amount: penEr }
        ]
      };
    },
    // Reference: listentotaxman.com, 2026/27, England, NI letter A, no pension, run on 2026-12-21 (income tax, employee NI,
    // employer NI). It uses PAYE free pay 12 579 for code 1257L (vs statutory 12 570: 1.80 GBP more net).
    // The calculator has no auto-enrolment mode, so the statutory pension is added by hand:
    // expected net = calculator net - 4 % x qualifying earnings; expected cost = gross + calculator employer NI + 3 % x QE.
    // The cases at 37 500, 56 000 and 93 500 use the official HMRC calculators and the same pension by hand.
    tests: [
      { grossAnnual: 21000, expectedNetAnnual: 18641.40 - 590.40, expectedEmployerCostAnnual: 21000 + 2400 + 442.80, tolerance: 0.01, source: "listentotaxman 2026/27 (net 18 641.40, er NI 2 400) + AE minimum on QE 14 760" },
      { grossAnnual: 33500, expectedNetAnnual: 27641.40 - 1090.40, expectedEmployerCostAnnual: 33500 + 4275 + 817.80, tolerance: 0.01, source: "listentotaxman 2026/27 (net 27 641.40, er NI 4 275) + AE minimum on QE 27 260" },
      { grossAnnual: 67000, expectedNetAnnual: 49421 - 1761.20, expectedEmployerCostAnnual: 67000 + 9300 + 1320.90, tolerance: 0.01, source: "listentotaxman 2026/27 (net 49 421, er NI 9 300) + AE minimum on QE 44 030" },
      { grossAnnual: 120000, expectedNetAnnual: 76161 - 1761.20, expectedEmployerCostAnnual: 120000 + 17250 + 1320.90, tolerance: 0.01, source: "listentotaxman 2026/27 (net 76 161, er NI 17 250; PA taper) + AE minimum on QE 44 030" },
      { grossAnnual: 37500, expectedNetAnnual: 30521.40 - 1250.40, expectedEmployerCostAnnual: 37500 + 12 * 406.50 + 937.80, tolerance: 0.005, source: "HMRC PAYE Tax Calculator 2026/27 and HMRC CA38 monthly table A + AE minimum" },
      { grossAnnual: 56000, expectedNetAnnual: 43041 - 1761.20, expectedEmployerCostAnnual: 56000 + 12 * 637.50 + 1320.90, tolerance: 0.005, source: "HMRC PAYE Tax Calculator 2026/27 and HMRC CA38 monthly table A + AE minimum" },
      { grossAnnual: 93500, expectedNetAnnual: 64791 - 1761.20, expectedEmployerCostAnnual: 93500 + 12 * 1106.20 + 1320.90, tolerance: 0.005, source: "HMRC PAYE Tax Calculator and HMRC NI calculator 2026/27 + AE minimum" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

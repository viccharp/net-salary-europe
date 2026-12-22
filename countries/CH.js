(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};

  // ---------- Social insurance 2026 (amounts in CHF) ----------
  // AHV/IV/EO 10.6 % split 5.3 / 5.3. Swissmem "Sozialversicherungsbeiträge 2026"; PwC "Eckwerte Sozialversicherungen 2026";
  // Canton of Zurich HR handbook "Beiträge ab 1.1.2026". No rate change in "Sozialversicherungen in der Schweiz, Änderungen 2026" (Informationsstelle AHV/IV).
  var AHV_IV_EO_EMPLOYEE = 0.053;
  var AHV_IV_EO_EMPLOYER = 0.053;
  // ALV 1.1 % + 1.1 % on salary up to CHF 148 200 (no solidarity surcharge since 2023). SVA Zürich "Lohndeklaration 2026" form; Swissmem 2026.
  var ALV_EMPLOYEE = 0.011;
  var ALV_EMPLOYER = 0.011;
  var ALV_CEILING = 148200;
  // UVG maximum insured salary 2026: CHF 148 200. Canton of Zurich HR handbook "Beiträge ab 1.1.2026".
  var UVG_CEILING = 148200;
  // Non-occupational accident insurance (NBU), paid by the employee. Contract rate, not set by law.
  // 0.4 % = assumption of the official ESTV tax calculator (ESTV "Erläuterungen zu den Steuerberechnungen");
  // the Canton of Zurich pays 0.384 % (AXA, 2026). Private contracts often run 0.5-1.5 %.
  var NBU_EMPLOYEE = 0.004;
  // Occupational accident insurance (BU), paid by the employer. Typical office rate. Canton of Zurich: 0.122 % (AXA, 2026).
  var BU_EMPLOYER = 0.0012;
  // Family compensation fund (FAK), canton of Zurich, employer only, on the whole salary.
  // 1.025 % = FAK Kanton Zürich (SVA) rate 2026 per Canton of Zurich HR handbook. Other Zurich FAKs differ (about 0.9-1.3 %).
  var FAK_EMPLOYER = 0.01025;
  // Cantonal vocational training fund (Berufsbildungsfonds ZH): 1 per mille of AHV payroll, collected by the FAK.
  // Firms that train apprentices are exempt. zh.ch "Berufsbildungsfonds"; Verordnung 2011.
  var BBF_EMPLOYER = 0.001;
  // AHV administration cost contribution, % of total AHV/IV/EO contributions. SVA Zürich "Verwaltungskostenbeiträge ab 2026",
  // Grundtarif, contribution band CHF 150 000-200 000 (assumed firm: 20 staff, payroll about CHF 1.5-1.9 M).
  var AHV_ADMIN_RATE_ON_CONTRIB = 0.01;
  // BVG legal minimum 2026: entry threshold, coordination deduction, upper limit, minimum coordinated salary.
  // BSV, "Wichtige Masszahlen im Bereich der beruflichen Vorsorge 2026"; Canton of Zurich HR handbook (26 460 / 22 680).
  var BVG_ENTRY_THRESHOLD = 22680;
  var BVG_COORDINATION = 26460;
  var BVG_UPPER_LIMIT = 90720;
  var BVG_MIN_COORDINATED = 3780;
  // Age credit for ages 25-34: 7 % of coordinated salary (BVG art. 16). Employer pays at least half (BVG art. 66).
  // Risk and admin premiums are left out, as in the ESTV calculator. The security fund levy (0.11 %) is left out too.
  var BVG_AGE_CREDIT_25_34 = 0.07;
  var BVG_EMPLOYER_SHARE = 0.5;

  // ---------- Direct federal tax 2026 (DBG art. 36 al. 1, single) ----------
  // ESTV circular 2-215-D-2025-d (11.09.2025), "Tarif 2026".
  // [income threshold, tax at threshold, CHF per 100 above]
  var FED_TARIFF = [
    [0, 0, 0],
    [15200, 0, 0.77],
    [33200, 138.60, 0.88],
    [43500, 229.20, 2.64],
    [58000, 612.00, 2.97],
    [76200, 1152.50, 5.94],
    [82100, 1502.95, 6.60],
    [108900, 3271.75, 8.80],
    [141500, 6140.55, 11.00],
    [185100, 10936.55, 13.20]
  ];
  var FED_FLAT_FROM = 794000;   // from 794 000: 11.5 % of the whole income
  var FED_FLAT_RATE = 0.115;
  var FED_MIN_TAX = 25;   // DBG art. 36 al. 3: amounts below CHF 25 are not levied (same circular)
  // Federal deductions 2026 (same circular): other professional expenses 3 % of net salary, min 2 000, max 4 000.
  var FED_PROF_RATE = 0.03, FED_PROF_MIN = 2000, FED_PROF_MAX = 4000;
  // Insurance premiums deduction (art. 33 al. 1 let. g): single with pillar 2/3a 1 800, without 2 700.
  var FED_INSURANCE_WITH_P2 = 1800, FED_INSURANCE_WITHOUT_P2 = 2700;

  // ---------- Canton and city of Zurich 2026 ----------
  // StG ZH § 35 al. 1 Grundtarif, valid from tax period 2026. ESTV "Kantonsblatt Zürich", Stand Februar 2026.
  // [band width, rate]; above 266 700: 13 %.
  var ZH_GRUNDTARIF = [
    [7000, 0.00], [5000, 0.02], [4800, 0.03], [8000, 0.04], [9700, 0.05], [11200, 0.06],
    [13100, 0.07], [17600, 0.08], [34000, 0.09], [33700, 0.10], [53300, 0.11], [69300, 0.12]
  ];
  var ZH_TOP_RATE = 0.13;
  // Steuerfuss 2026: canton 95 %, city of Zurich 119 % (no church tax). Values applied by the ESTV calculator for 8001 Zürich, 2026.
  var ZH_CANTON_STEUERFUSS = 0.95;
  var ZH_CITY_STEUERFUSS = 1.19;
  // Personalsteuer CHF 24 per adult resident (StG ZH § 199); shown by the ESTV calculator.
  var ZH_PERSONAL_TAX = 24;
  // Zurich deductions 2026 (Kantonsblatt): other professional expenses 3 % of net salary, min 2 000, max 4 000 (VPBU Ziff. I/3);
  // insurance premiums § 31 al. 1 lit. g: 2 900 for singles, +50 % without pillar 2/3a contributions. No personal deduction for singles.
  var ZH_PROF_RATE = 0.03, ZH_PROF_MIN = 2000, ZH_PROF_MAX = 4000;
  var ZH_INSURANCE_WITH_P2 = 2900, ZH_INSURANCE_WITHOUT_P2 = 4350;

  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

  function federalTax(income) {
    if (income <= 0) return 0;
    if (income >= FED_FLAT_FROM) return FED_FLAT_RATE * income;
    var row = FED_TARIFF[0];
    for (var i = 0; i < FED_TARIFF.length; i++) if (income >= FED_TARIFF[i][0]) row = FED_TARIFF[i];
    var t = row[1] + (income - row[0]) * row[2] / 100;
    return t < FED_MIN_TAX ? 0 : t;
  }

  function zhSimpleTax(income) {
    var rest = Math.max(0, income), tax = 0;
    for (var i = 0; i < ZH_GRUNDTARIF.length && rest > 0; i++) {
      var part = Math.min(rest, ZH_GRUNDTARIF[i][0]);
      tax += part * ZH_GRUNDTARIF[i][1];
      rest -= part;
    }
    return tax + rest * ZH_TOP_RATE;
  }

  root.SALARY_COUNTRIES["CH"] = {
    code: "CH",
    name: "Switzerland",
    currency: "CHF",
    eurPerUnit: 1 / 0.9293,
    fxNote: "ECB euro reference rate of 18 December 2026: 1 EUR = 0.9293 CHF.",
    taxYear: 2026,
    city: "Zurich (city)",
    confidence: "medium",
    assumptions: [
      "Swiss citizen or C permit: tax assessed (not withheld), no church tax",
      "Pension (BVG) at the legal minimum: 7 % of coordinated salary, half each; risk premiums and the security fund levy (0.11 %) left out",
      "Non-occupational accident 0.4 % (ESTV calculator value); occupational accident 0.12 %",
      "Family fund 1.025 % (FAK Kanton Zürich) + vocational fund 0.1 %, firm with 20 staff",
      "Only flat professional expenses and the flat insurance deduction; no commuting or meal deduction"
    ],
    caveats: [
      "Mandatory basic health insurance is paid privately: about CHF 5 800-8 100 per year for an adult in Zurich city, depending on the insurer and the model (CHF 300 deductible); not deducted here",
      "Real pension plans often go beyond the legal minimum and add risk premiums (often 1-2 % of coordinated salary)",
      "Commuting (public transport pass) and meal deductions would lower the tax slightly",
      "Wealth tax, church tax and voluntary pillar 3a are not modelled",
      "Accident insurance uses office rates (0.52 % for both parts). The average over all sectors is about 1.6 % of insured payroll, so net is lower and employer cost higher in riskier jobs"
    ],
    sources: [
      { label: "ESTV, Rundschreiben 2-215-D-2025: kalte Progression, Tarif und Abzüge 2026", url: "https://www.estv.admin.ch/dam/de/sd-web/vFK3ntWLQ4s4/2-215-D-2025-d.pdf" },
      { label: "ESTV, Kantonsblatt Zürich (Stand Februar 2026): Grundtarif, Abzüge 2026", url: "https://www.estv2.admin.ch/stp/kb/zh-de.pdf" },
      { label: "ESTV, Steuerrechner (2026, 8001 Zürich)", url: "https://swisstaxcalculator.estv.admin.ch/#/calculator/income-wealth-tax" },
      { label: "Kanton Zürich, Handbuch Personalrecht: Beiträge an die Sozialversicherungen ab 1.1.2026", url: "https://www.zh.ch/de/arbeiten-beim-kanton/fuer-hr-profis/handbuch-personalrecht/definition/lohn/lohnabzuege/beitraege-an-die-sozialversicherungen.html" },
      { label: "SVA Zürich, Merkblatt Verwaltungskostenbeiträge ab 2026", url: "https://svazurich.ch/content/dam/sva-dokumente/2000_ak/2800_vb/2800_vb1_verwaltungskostenbeitraege_ab_2026.pdf" },
      { label: "BSV, Wichtige Masszahlen im Bereich der beruflichen Vorsorge 2026", url: "https://www.bsv.admin.ch/dam/de/sd-web/GZplHByBJoFc/Internet_Masszahlenarticles_25_26_d.pdf" },
      { label: "ECB euro foreign exchange reference rates, 18.12.2026", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);
      var gAlv = Math.min(g, ALV_CEILING), gUvg = Math.min(g, UVG_CEILING);

      var ahvEe = AHV_IV_EO_EMPLOYEE * g;
      var alvEe = ALV_EMPLOYEE * gAlv;
      var nbuEe = NBU_EMPLOYEE * gUvg;
      var coord = 0;
      if (g >= BVG_ENTRY_THRESHOLD) coord = Math.max(BVG_MIN_COORDINATED, Math.min(g, BVG_UPPER_LIMIT) - BVG_COORDINATION);
      var bvgTotal = BVG_AGE_CREDIT_25_34 * coord;
      var bvgEe = bvgTotal * (1 - BVG_EMPLOYER_SHARE);
      var bvgEr = bvgTotal * BVG_EMPLOYER_SHARE;
      var employeeContributions = ahvEe + alvEe + nbuEe + bvgEe;

      var netSalary = g - employeeContributions;
      var hasP2 = coord > 0;
      var profFed = Math.min(netSalary, clamp(FED_PROF_RATE * netSalary, FED_PROF_MIN, FED_PROF_MAX));
      var profZh = Math.min(netSalary, clamp(ZH_PROF_RATE * netSalary, ZH_PROF_MIN, ZH_PROF_MAX));
      var taxableFed = Math.max(0, netSalary - profFed - (hasP2 ? FED_INSURANCE_WITH_P2 : FED_INSURANCE_WITHOUT_P2));
      var taxableZh = Math.max(0, netSalary - profZh - (hasP2 ? ZH_INSURANCE_WITH_P2 : ZH_INSURANCE_WITHOUT_P2));

      var fed = federalTax(taxableFed);
      var simple = zhSimpleTax(taxableZh);
      var cantonTax = simple * ZH_CANTON_STEUERFUSS;
      var cityTax = simple * ZH_CITY_STEUERFUSS;
      var personal = g > 0 ? ZH_PERSONAL_TAX : 0;
      var incomeTax = fed + cantonTax + cityTax + personal;

      var ahvEr = AHV_IV_EO_EMPLOYER * g;
      var alvEr = ALV_EMPLOYER * gAlv;
      var fak = FAK_EMPLOYER * g;
      var bbf = BBF_EMPLOYER * g;
      var bu = BU_EMPLOYER * gUvg;
      var admin = AHV_ADMIN_RATE_ON_CONTRIB * (ahvEe + ahvEr);
      var employerContributions = ahvEr + alvEr + fak + bbf + bu + admin + bvgEr;

      return {
        netAnnual: g - employeeContributions - incomeTax,
        employerCostAnnual: g + employerContributions,
        incomeTax: incomeTax,
        employeeContributions: employeeContributions,
        employerContributions: employerContributions,
        breakdown: [
          { label: "AHV/IV/EO (old age, disability, loss of earnings)", side: "employee", amount: ahvEe },
          { label: "Unemployment insurance (ALV)", side: "employee", amount: alvEe },
          { label: "Non-occupational accident insurance (NBU)", side: "employee", amount: nbuEe },
          { label: "Occupational pension BVG (legal minimum)", side: "employee", amount: bvgEe },
          { label: "Direct federal tax", side: "tax", amount: fed },
          { label: "Canton of Zurich income tax (95 %)", side: "tax", amount: cantonTax },
          { label: "City of Zurich income tax (119 %)", side: "tax", amount: cityTax },
          { label: "Zurich personal tax", side: "tax", amount: personal },
          { label: "AHV/IV/EO", side: "employer", amount: ahvEr },
          { label: "Unemployment insurance (ALV)", side: "employer", amount: alvEr },
          { label: "Family compensation fund (FAK Zurich)", side: "employer", amount: fak },
          { label: "Zurich vocational training fund", side: "employer", amount: bbf },
          { label: "Occupational accident insurance (BU)", side: "employer", amount: bu },
          { label: "AHV administration costs", side: "employer", amount: admin },
          { label: "Occupational pension BVG (legal minimum)", side: "employer", amount: bvgEr }
        ]
      };
    },
    // Expected net = gross - social contributions shown by the ESTV calculator - total tax shown by the ESTV calculator
    // (tax year 2026, 8001 Zürich, single, 30, no children, religion none), read on 2026-12-21.
    tests: [
      { grossAnnual: 30000, expectedNetAnnual: 26691, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "ESTV Steuerrechner 2026: contributions 1590+330+120+132, tax 1137" },
      { grossAnnual: 65000, expectedNetAnnual: 53693, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "ESTV Steuerrechner 2026: contributions 3445+715+260+1349, tax 5538" },
      { grossAnnual: 90000, expectedNetAnnual: 71767, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "ESTV Steuerrechner 2026: contributions 4770+990+360+2224, tax 9889" },
      { grossAnnual: 100000, expectedNetAnnual: 78520, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "ESTV Steuerrechner 2026: contributions 5300+1100+400+2574, tax 12106 (ESTV adds 3.5 % pension on salary above 90 720)" },
      { grossAnnual: 168193, expectedNetAnnual: 124504, expectedEmployerCostAnnual: null, tolerance: 0.005,
        source: "ESTV Steuerrechner 2026, taxable income mode (canton 147 907, federal 149 007): tax 30 303; contributions at the legal minimum 13 386" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

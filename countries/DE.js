// Germany (DE) — gross / net / employer cost, tax year 2026.
// Profile: single, 30, no children, Berlin, tax class I, no church tax, statutory health
// insurance (GKV) at the average additional contribution, private employer with 20 employees.
// Annual model: grossAnnual is paid as 12 equal monthly wages.
(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};

  // ---- Social insurance 2026 -------------------------------------------------------------
  // Contribution ceilings: Sozialversicherungsrechengrößen-Verordnung 2026 (Barmer / DRV, 2026).
  var BBG_RV_ALV = 101400;   // pension + unemployment ceiling, EUR/year (8 450 EUR/month)
  var BBG_KV_PV = 69750;     // health + long-term care ceiling, EUR/year (5 812.50 EUR/month)
  // Pension insurance (§ 158 SGB VI): 18.6 %, split 50/50.
  var RV_EE = 0.093, RV_ER = 0.093;
  // Unemployment insurance (§ 341 SGB III): 2.6 %, split 50/50.
  var ALV_EE = 0.013, ALV_ER = 0.013;
  // Health insurance: general rate 14.6 % (§ 241 SGB V) split 50/50, plus the average
  // additional contribution 2026 = 2.9 % (BMG, BAnz AT 10.11.2025 B7), also split 50/50.
  var KV_GENERAL = 0.146;
  var KV_ZUSATZ = 0.029;
  var KV_EE = KV_GENERAL / 2 + KV_ZUSATZ / 2, KV_ER = KV_EE;   // 8.75 % each
  // Long-term care (§ 55 SGB XI): 3.6 % split 1.8/1.8 (outside Saxony); childless surcharge
  // 0.6 % for childless people over 23, paid by the employee alone.
  var PV_EE = 0.018, PV_ER = 0.018, PV_CHILDLESS = 0.006;
  // Employer levies. U1 (sick pay, compulsory up to 30 employees) and U2 (maternity) depend on
  // the health fund: Techniker Krankenkasse 2026 rates used (U1 2.1 % at the standard 70 %
  // reimbursement, U2 0.44 %). Insolvency levy U3 = 0.15 % (§ 360 SGB III, 2026).
  // Base for all three: wage subject to pension insurance, capped at BBG_RV_ALV.
  var U1 = 0.021, U2 = 0.0044, U3 = 0.0015;
  // Statutory accident insurance: rate depends on the trade association (BG) and risk class.
  // Average of the commercial BGs 2025 = 1.08 % of payroll (DGUV, figures 2025). Base capped at UV_CAP (SGB VII section 153).
  var UV_AVG = 0.0108;
  var UV_CAP = 120000;   // maximum insured earnings 2026, administration BG (VBG); other BGs 94 920 to 120 000 (DGUV)
  // Mini-job and transition zone (Übergangsbereich), 2026.
  var MINIJOB_LIMIT_M = 603;        // EUR/month (Barmer Rechengrößen 2026)
  var MIDIJOB_UPPER_M = 2000;       // EUR/month (§ 20 Abs. 2 SGB IV)
  var MIDIJOB_F = 0.6619;           // factor F 2026 = 28 % / 42.3 % (Barmer Rechengrößen 2026)
  // Mini-job employer flat rates (§ 249b SGB V, § 172 Abs. 3 SGB VI, § 40a EStG); employee tops
  // up pension to 18.6 %. U1 0.8 % and U2 0.22 %: Minijob-Zentrale 2026.
  var MINI_KV_ER = 0.13, MINI_RV_ER = 0.15, MINI_TAX_ER = 0.02, MINI_RV_EE = 0.036, MINI_U1 = 0.008, MINI_U2 = 0.0022;

  // ---- Wage tax 2026 (Programmablaufplan 2026, BMF letter of 12.11.2025) --------------------
  var ANP = 1230;            // Arbeitnehmer-Pauschbetrag (§ 9a EStG)
  var SAP = 36;              // Sonderausgaben-Pauschbetrag (§ 10c EStG)
  var VSP_KV_RATE = 0.07 + KV_ZUSATZ / 2;  // PAP uses the 14.0 % rate without sick pay, halved
  var VSP_PV_RATE = PV_EE + PV_CHILDLESS;
  var VSP_OTHER_CAP = 1900;  // § 10 Abs. 4 EStG cap for health/care/unemployment; basic health
                             // and care always count in full (2026: unemployment part added)
  // Income tax tariff § 32a EStG 2026 (checked against the BMF calculator at 5 points).
  var GFB = 12348;
  var Z2_END = 17799, Z3_END = 69878, Z4_END = 277825;
  // Solidarity surcharge (SolZG): 5.5 %, exemption limit 20 350 EUR of wage tax, 11.9 % phase-in.
  var SOLZ_RATE = 0.055, SOLZ_FREI = 20350, SOLZ_MILD = 0.119;

  function tariff(zve) {
    var x = Math.floor(zve), st;
    if (x <= GFB) st = 0;
    else if (x <= Z2_END) { var y = (x - GFB) / 10000; st = (914.51 * y + 1400) * y; }
    else if (x <= Z3_END) { var z = (x - Z2_END) / 10000; st = (173.10 * z + 2397) * z + 1034.87; }
    else if (x <= Z4_END) st = 0.42 * x - 11135.63;
    else st = 0.45 * x - 19470.38;
    return Math.floor(st);
  }

  function wageTax(g) {
    var rv = Math.min(g, BBG_RV_ALV) * RV_EE;
    var kvpv = Math.min(g, BBG_KV_PV) * (VSP_KV_RATE + VSP_PV_RATE);
    var alv = Math.min(g, BBG_RV_ALV) * ALV_EE;
    var other = Math.max(kvpv, Math.min(kvpv + alv, VSP_OTHER_CAP));
    var vsp = Math.ceil(rv + other);
    var zve = Math.max(0, g - ANP - SAP - vsp);
    var lst = tariff(zve);
    var soli = lst <= SOLZ_FREI ? 0 : Math.min(SOLZ_RATE * lst, SOLZ_MILD * (lst - SOLZ_FREI));
    return { lst: lst, soli: Math.floor(soli * 100) / 100 };
  }

  root.SALARY_COUNTRIES["DE"] = {
    code: "DE",
    name: "Germany",
    currency: "EUR",
    eurPerUnit: 1,
    fxNote: "",
    taxYear: 2026,
    city: "Berlin",
    confidence: "medium",
    assumptions: [
      "Tax class I, no church tax, childless (care surcharge 0.6 %)",
      "Statutory health insurance at the 2026 average additional rate 2.9 %",
      "12 equal monthly wages; annual wage tax = assessed tax (single job)",
      "Employer with 20 employees: U1/U2 at Techniker Krankenkasse 2026 rates (2.1 % / 0.44 %); above 30 employees no U1",
      "Accident insurance at the 2025 average of commercial BGs, 1.08 %, up to 120 000 EUR",
      "Mini-job and transition zone (below 2 000 EUR/month) simplified"
    ],
    caveats: [
      "Real additional health rates differ by fund: the average actually charged in early 2026 was about 3.1 %, not 2.9 %.",
      "Above 77 400 EUR/year an employee may leave statutory health insurance for a private one; not modelled.",
      "Church tax (9 % of wage tax in Berlin) is excluded, as for every country.",
      "Accident insurance depends on the trade association: office work is often well below 1 %.",
      "No company pension or collective-agreement items (holiday or Christmas pay are part of the annual gross)."
    ],
    sources: [
      { label: "BMF, Lohn- und Einkommensteuerrechner 2026", url: "https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.xhtml" },
      { label: "EStG section 32a, income tax tariff from 2026", url: "https://www.gesetze-im-internet.de/estg/__32a.html" },
      { label: "Barmer, Rechengrößen der Sozialversicherung 2026", url: "https://www.barmer.de/firmenkunden/sozialversicherung/beitraege/rechengroessen-1003624" },
      { label: "BMG, durchschnittlicher Zusatzbeitragssatz 2026 = 2.9 % (BAnz AT 10.11.2025 B7)", url: "https://www.bundesanzeiger.de/pub/publication/oUJYVk8GYRXybnb9Y4h/content/oUJYVk8GYRXybnb9Y4h/BAnz%20AT%2010.11.2025%20B7.pdf" },
      { label: "TK, Insolvenzgeldumlage 2026 (0.15 %) and U1/U2 rates 2026", url: "https://www.tk.de/firmenkunden/service/fachthemen/fachthema-beitraege/insolvenzgeldumlage-2047584" },
      { label: "TK, Beiträge für Arbeitgeber 2026 (all rates, U1, U2, U3)", url: "https://www.tk.de/resource/blob/2206606/7445181694077ffa3c734446798a01f1/beitragstabelle-2026-data.pdf" },
      { label: "DGUV, figures 2025: average BG contribution rate 1.08 %", url: "https://dguv.de/de/mediencenter/pm/zahlen-2025.jsp" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual), m = g / 12;
      var bd = [], ee = 0, er = 0, tax = 0;
      function add(label, side, amount) { bd.push({ label: label, side: side, amount: amount }); }

      if (m <= MINIJOB_LIMIT_M) {
        // Mini-job: employer flat rates and 2 % flat tax; employee pays 3.6 % pension.
        var eeRv = g * MINI_RV_EE;
        add("Pension insurance (mini-job top-up)", "employee", eeRv);
        var erItems = [["Health insurance (mini-job flat)", MINI_KV_ER], ["Pension insurance (mini-job flat)", MINI_RV_ER],
          ["Flat wage tax 2 % (paid by employer)", MINI_TAX_ER], ["U1 sick-pay levy", MINI_U1], ["U2 maternity levy", MINI_U2],
          ["U3 insolvency levy", U3], ["Accident insurance (average)", UV_AVG]];
        erItems.forEach(function (it) { add(it[0], "employer", g * it[1]); er += g * it[1]; });
        ee = eeRv;
        add("Wage tax", "tax", 0);
      } else {
        var rvBase = Math.min(g, BBG_RV_ALV), kvBase = Math.min(g, BBG_KV_PV);
        var eeRates = { rv: RV_EE, alv: ALV_EE, kv: KV_EE, pv: PV_EE + PV_CHILDLESS };
        var eeAmt, erAmt;
        if (m < MIDIJOB_UPPER_M) {
          // Transition zone (§ 20 Abs. 2a SGB IV): reduced employee base, employer pays the rest.
          var G = MINIJOB_LIMIT_M, O = MIDIJOB_UPPER_M;
          var beTotal = 12 * (MIDIJOB_F * G + (O / (O - G) - G / (O - G) * MIDIJOB_F) * (m - G));
          var beEe = 12 * (O / (O - G)) * (m - G);
          eeAmt = { rv: beEe * eeRates.rv, alv: beEe * eeRates.alv, kv: beEe * eeRates.kv, pv: beEe * eeRates.pv };
          erAmt = {
            rv: beTotal * (RV_EE + RV_ER) - eeAmt.rv, alv: beTotal * (ALV_EE + ALV_ER) - eeAmt.alv,
            kv: beTotal * (KV_EE + KV_ER) - eeAmt.kv, pv: beTotal * (PV_EE + PV_ER + PV_CHILDLESS) - eeAmt.pv
          };
        } else {
          eeAmt = { rv: rvBase * RV_EE, alv: rvBase * ALV_EE, kv: kvBase * KV_EE, pv: kvBase * (PV_EE + PV_CHILDLESS) };
          erAmt = { rv: rvBase * RV_ER, alv: rvBase * ALV_ER, kv: kvBase * KV_ER, pv: kvBase * PV_ER };
        }
        add("Pension insurance", "employee", eeAmt.rv);
        add("Unemployment insurance", "employee", eeAmt.alv);
        add("Health insurance (incl. half of 2.9 % additional)", "employee", eeAmt.kv);
        add("Long-term care (incl. 0.6 % childless surcharge)", "employee", eeAmt.pv);
        ee = eeAmt.rv + eeAmt.alv + eeAmt.kv + eeAmt.pv;
        add("Pension insurance", "employer", erAmt.rv);
        add("Unemployment insurance", "employer", erAmt.alv);
        add("Health insurance", "employer", erAmt.kv);
        add("Long-term care", "employer", erAmt.pv);
        var levies = [["U1 sick-pay levy", rvBase * U1], ["U2 maternity levy", rvBase * U2],
          ["U3 insolvency levy", rvBase * U3], ["Accident insurance (average)", Math.min(g, UV_CAP) * UV_AVG]];
        levies.forEach(function (it) { add(it[0], "employer", it[1]); });
        er = erAmt.rv + erAmt.alv + erAmt.kv + erAmt.pv + levies.reduce(function (s, it) { return s + it[1]; }, 0);
        var t = wageTax(g);
        add("Wage tax (Lohnsteuer)", "tax", t.lst);
        add("Solidarity surcharge", "tax", t.soli);
        tax = t.lst + t.soli;
      }
      return {
        netAnnual: g - ee - tax,
        employerCostAnnual: g + er,
        incomeTax: tax,
        employeeContributions: ee,
        employerContributions: er,
        breakdown: bd
      };
    },
    // Expected nets: wage tax + solidarity surcharge from the BMF calculator interface (queried
    // 2026-12-21, LZZ=1, STKL=1, KVZ=2.90, PVZ=1), minus employee contributions at the official
    // 2026 rates and ceilings. 40 000: independent third-party calculator.
    // 44 700, 66 700 and 111 400: complete Barmer cases, net and employer cost. The Barmer totals 55 258.29 / 82 454.57 / 132 011.62
    // use U1 1.9 %, U2 0.42 %, U3 0.15 %. They are moved to the rates of this file, and accident insurance is added.
    tests: [
      { grossAnnual: 25000, expectedNetAnnual: 18311.50, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "BMF interface 2026: LSt 1 251, Soli 0; SV 21.75 % = 5 437.50" },
      { grossAnnual: 40000, expectedNetAnnual: 26886, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "brutto-netto-rechner.digital, 2026, StKl 1 (2 241 EUR/month); BMF LSt 4 407" },
      { grossAnnual: 80000, expectedNetAnnual: 48048.88, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "BMF interface 2026: LSt 15 694, Soli 0; SV 16 257.13 (KV/PV capped at 69 750)" },
      { grossAnnual: 150000, expectedNetAnnual: 84850.89, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "BMF interface 2026: LSt 44 193, Soli 2 430.61; SV 18 525.50 (both ceilings)" },
      { grossAnnual: 44700, expectedNetAnnual: 29479.60, expectedEmployerCostAnnual: 55839.39, tolerance: 0.005,
        source: "Barmer Sozialversicherungsrechner 2026; cost = Barmer total 55 258.29 moved to U1 2.1 %, U2 0.44 %, plus accident insurance 1.08 %" },
      { grossAnnual: 66700, expectedNetAnnual: 40937.72, expectedEmployerCostAnnual: 83321.67, tolerance: 0.005,
        source: "Barmer Sozialversicherungsrechner 2026; cost = Barmer total 82 454.57 moved to U1 2.1 %, U2 0.44 %, plus accident insurance 1.08 %" },
      { grossAnnual: 111400, expectedNetAnnual: 63985.32, expectedEmployerCostAnnual: 133437.82, tolerance: 0.005,
        source: "Barmer Sozialversicherungsrechner 2026; cost = Barmer total 132 011.62 moved to U1 2.1 %, U2 0.44 %, plus accident insurance 1.08 %" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};

  // ---------- Personal income tax 2026 (amounts in NOK) ----------
  // All rates: Skatteetaten, "Forskuddsutskrivingen 2026" (statement on the 2026 rates), checked against
  // Skatteetaten rate pages (satser) for 2026 and the Government's "Skattesatser 2026".
  var ORDINARY_INCOME_RATE = 0.22;       // skatt på alminnelig inntekt (Oslo = standard rate; municipal share is inside the 22 %)
  var PERSONAL_ALLOWANCE = 114540;       // personfradrag klasse 1
  var MIN_DEDUCTION_RATE = 0.46;         // minstefradrag, wage income
  var MIN_DEDUCTION_MAX = 95700;         // minstefradrag upper limit
  // Trinnskatt on personal income (gross wage): [lower bound, rate]
  var BRACKET_TAX = [
    [226100, 0.017],
    [318300, 0.040],
    [725050, 0.137],
    [980100, 0.168],
    [1467200, 0.178]
  ];
  // Employee national insurance contribution (trygdeavgift), wages, age 17-69
  var NIC_RATE = 0.076;
  var NIC_LOWER_LIMIT = 99650;           // no contribution below this personal income
  var NIC_PHASE_IN_RATE = 0.25;          // contribution never above 25 % of income over the lower limit

  // ---------- Employer side ----------
  // Arbeidsgiveravgift zone I (Oslo): 14.1 %. Skatteetaten "Arbeidsgiveravgift" satser 2026.
  // The extra 5 % on high pay was abolished from 2025 (Skatteetaten: "Ekstra arbeidsgiveravgift - UTGÅTT").
  var EMPLOYER_NIC_RATE = 0.141;
  // Mandatory occupational pension (OTP): at least 2 % of salary up to 12 G (OTP-loven § 4, Lovdata).
  // No lower bound since 2022 (pension from the first krone).
  var OTP_MIN_RATE = 0.02;
  // Grunnbeløp: average G for 2026 = NOK 134 419 (NAV, "Grunnbeløpet i folketrygden"); G from 1 May 2026 = 136 549.
  var G_AVERAGE_2026 = 134419;
  var OTP_CAP_G = 12;
  // Employer contributions to collective pension schemes are part of the arbeidsgiveravgift base
  // (folketrygdloven § 23-2 fourth paragraph; Skatte-ABC A-13-3.6).
  var EMPLOYER_NIC_ON_PENSION = true;

  function bracketTax(income) {
    var tax = 0;
    for (var i = 0; i < BRACKET_TAX.length; i++) {
      var lo = BRACKET_TAX[i][0];
      var hi = i + 1 < BRACKET_TAX.length ? BRACKET_TAX[i + 1][0] : Infinity;
      if (income > lo) tax += (Math.min(income, hi) - lo) * BRACKET_TAX[i][1];
    }
    return tax;
  }

  root.SALARY_COUNTRIES["NO"] = {
    code: "NO",
    name: "Norway",
    currency: "NOK",
    eurPerUnit: 1 / 10.7,
    fxNote: "ECB euro reference rate of 18 December 2026: 1 EUR = 10.7000 NOK.",
    taxYear: 2026,
    city: "Oslo",
    confidence: "medium",
    assumptions: [
      "Tax class 1, only the standard minimum deduction (minstefradrag) and personal allowance",
      "Holiday pay (feriepenger) is inside the annual gross; the module works on annual amounts",
      "Employer pays arbeidsgiveravgift zone I (14.1 %) on salary and on the pension contribution",
      "Mandatory occupational pension (OTP) at the legal minimum: 2 % of salary up to 12 G, employer-paid"
    ],
    caveats: [
      "Many employers pay more than the 2 % OTP minimum; collective agreements often require more",
      "Union dues, commuting and interest deductions would lower the tax; not included",
      "Wealth tax is not included",
      "Mandatory occupational injury insurance (yrkesskadeforsikring) and the pension disability-waiver premium are paid by the employer and are not included; insurers set the price",
      "A pilot tax allowance for randomly selected people born 1991-2006 is not included; it is worth up to NOK 27 500 a year and ends at NOK 657 500 of income"
    ],
    sources: [
      { label: "Skatteetaten, Forskuddsutskrivingen 2026 (rates and thresholds 2026)", url: "https://www.skatteetaten.no/en/rettskilder/type/uttalelser/uttalelser/forskuddsutskrivingen-2026/" },
      { label: "Skatteetaten, satser: trygdeavgift, minstefradrag, personfradrag, arbeidsgiveravgift (2026)", url: "https://www.skatteetaten.no/satser/arbeidsgiveravgift/?year=2026" },
      { label: "Lovdata, Lov om obligatorisk tjenestepensjon § 4", url: "https://lovdata.no/dokument/NL/lov/2005-12-21-124" },
      { label: "NAV, Grunnbeløpet i folketrygden (G 2026)", url: "https://www.nav.no/grunnbelopet" },
      { label: "Skatteetaten, Tax calculator 2026", url: "https://skattekalkulator.formueinntekt.skatt.skatteetaten.no/" },
      { label: "Smartepenger.no, Skatteberegning for lønnsmottakere 2026 (independent calculator, used for checks)", url: "https://www.smartepenger.no/kalkulatorer/3819-skatteberegning-for-lonnsmottakere-2026" },
      { label: "ECB euro foreign exchange reference rates, 18.12.2026", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);

      var nic = g <= NIC_LOWER_LIMIT ? 0 : Math.min(NIC_RATE * g, NIC_PHASE_IN_RATE * (g - NIC_LOWER_LIMIT));
      var minDeduction = Math.min(MIN_DEDUCTION_RATE * g, MIN_DEDUCTION_MAX);
      var ordinaryIncome = g - minDeduction;
      var ordinaryTax = ORDINARY_INCOME_RATE * Math.max(0, ordinaryIncome - PERSONAL_ALLOWANCE);
      var stepTax = bracketTax(g);
      var incomeTax = ordinaryTax + stepTax;
      var employeeContributions = nic;

      var otp = OTP_MIN_RATE * Math.min(g, OTP_CAP_G * G_AVERAGE_2026);
      var agaSalary = EMPLOYER_NIC_RATE * g;
      var agaPension = EMPLOYER_NIC_ON_PENSION ? EMPLOYER_NIC_RATE * otp : 0;
      var employerContributions = agaSalary + otp + agaPension;

      return {
        netAnnual: g - employeeContributions - incomeTax,
        employerCostAnnual: g + employerContributions,
        incomeTax: incomeTax,
        employeeContributions: employeeContributions,
        employerContributions: employerContributions,
        breakdown: [
          { label: "National insurance contribution (trygdeavgift)", side: "employee", amount: nic },
          { label: "Tax on ordinary income (22 %)", side: "tax", amount: ordinaryTax },
          { label: "Bracket tax (trinnskatt)", side: "tax", amount: stepTax },
          { label: "Employer national insurance (arbeidsgiveravgift, zone I)", side: "employer", amount: agaSalary },
          { label: "Mandatory occupational pension (OTP, 2 %)", side: "employer", amount: otp },
          { label: "Arbeidsgiveravgift on the pension contribution", side: "employer", amount: agaPension }
        ]
      };
    },
    // Expected net = gross - total tax ("Sum skatt", trygdeavgift included) from smartepenger.no 2026 wage-earner
    // calculator / 2026 table, no deductions other than minstefradrag. Read on 2026-12-21.
    // The last three cases come from the official Skatteetaten calculator.
    tests: [
      { grossAnnual: 350000, expectedNetAnnual: 289817, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "smartepenger.no calculator 2026: sum skatt 60 183" },
      { grossAnnual: 650000, expectedNetAnnual: 489017, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "smartepenger.no calculator 2026: sum skatt 160 983 (table on 'Skatt på lønnsinntekt': 160 982)" },
      { grossAnnual: 1000000, expectedNetAnnual: 694131, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "smartepenger.no table 'Skatt på lønnsinntekt' 2026: sum skatt 305 869" },
      { grossAnnual: 1300000, expectedNetAnnual: 854930, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "smartepenger.no calculator 2026: sum skatt 445 070" },
      { grossAnnual: 537136, expectedNetAnnual: 414075, expectedEmployerCostAnnual: null, tolerance: 0.005,
        source: "Skatteetaten tax calculator 2026: estimated tax 123 061" },
      { grossAnnual: 801695, expectedNetAnnual: 582308, expectedEmployerCostAnnual: null, tolerance: 0.005,
        source: "Skatteetaten tax calculator 2026: estimated tax 219 387" },
      { grossAnnual: 1338831, expectedNetAnnual: 875744, expectedEmployerCostAnnual: null, tolerance: 0.005,
        source: "Skatteetaten tax calculator 2026: estimated tax 463 087" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

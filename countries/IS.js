(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};

  // ---------- Income tax 2026 (amounts in ISK, annual) ----------
  // Skatturinn "Helstu tölur og prósentur 2026" and Ministry of Finance notice of 22.12.2025 "Breytingar á staðgreiðslu um áramótin".
  // Withholding rates include the AVERAGE municipal tax (meðalútsvar 14.94 %): 31.49 % / 37.99 % / 46.29 %.
  // The state part (tekjuskattur) is the withholding rate minus 14.94 %.
  var AVERAGE_MUNICIPAL_RATE = 0.1494;
  var STATE_RATES = [0.3149 - AVERAGE_MUNICIPAL_RATE, 0.3799 - AVERAGE_MUNICIPAL_RATE, 0.4629 - AVERAGE_MUNICIPAL_RATE]; // 16.55 / 23.05 / 31.35 %
  var BRACKET_1_TOP = 5977470;    // annual, = 498 122 per month
  var BRACKET_2_TOP = 16781397;   // annual, = 1 398 450 per month
  // Reykjavík útsvar 2026: 14.97 % (legal maximum), council decision of 2 December 2025
  // (Reykjavíkurborg, "Rekstraruppgjör A-hluta janúar-mars 2026"). Applied at final assessment (álagning).
  var REYKJAVIK_MUNICIPAL_RATE = 0.1497;
  // Personal tax credit (persónuafsláttur) 2026: 869 898 per year (72 492 per month). Not refundable.
  var PERSONAL_CREDIT = 869898;
  // Per-person levies charged at assessment when the income tax base exceeds the threshold.
  // Skatturinn "Helstu tölur og prósentur 2026": útvarpsgjald 22 200, framkvæmdasjóður aldraðra 14 614, threshold 2 617 618.
  // These are the amounts of the 2026 assessment (2025 income). The 2027 amounts, for 2026 income, were not found.
  var BROADCAST_FEE = 22200;
  var ELDERLY_FUND_FEE = 14614;
  var LEVY_THRESHOLD = 2617618;

  // ---------- Pension and payroll ----------
  // Mandatory pension: minimum total contribution 15.5 % of all wages (Act 129/1997 art. 2, as amended by Act 55/2022).
  // Standard split: employee 4 % (deductible from the tax base), employer 11.5 %. No ceiling.
  var PENSION_EMPLOYEE = 0.04;
  var PENSION_EMPLOYER = 0.115;
  // Tryggingagjald 2026: 6.35 % (4.90 general + 1.35 unemployment + 0.05 wage guarantee + 0.05 market fee).
  // Skatturinn "Tryggingagjald". The base includes the employer pension contribution
  // (Skatturinn RSK 1.04 guide "Launaframtal 2027 - launagreiðslur 2026", box 9612; official withholding calculator).
  var PAYROLL_TAX = 0.0635;
  // Rehabilitation fund (VIRK) employer contribution: 0.10 % of total wages (Act 60/2012; temporarily reduced from 0.13 %
  // since 2016). VIRK "Spurt og svarað - atvinnurekendur"; VR "Félagsgjald og aðild".
  var REHAB_FUND_EMPLOYER = 0.001;

  function stateTax(base) {
    var t = STATE_RATES[0] * Math.min(base, BRACKET_1_TOP);
    if (base > BRACKET_1_TOP) t += STATE_RATES[1] * (Math.min(base, BRACKET_2_TOP) - BRACKET_1_TOP);
    if (base > BRACKET_2_TOP) t += STATE_RATES[2] * (base - BRACKET_2_TOP);
    return t;
  }

  root.SALARY_COUNTRIES["IS"] = {
    code: "IS",
    name: "Iceland",
    currency: "ISK",
    eurPerUnit: 1 / 136.40,
    fxNote: "ECB euro reference rate of 18 December 2026: 1 EUR = 136.40 ISK.",
    taxYear: 2026,
    city: "Reykjavík",
    confidence: "medium",
    assumptions: [
      "Final tax at assessment: Reykjavík municipal rate 14.97 % instead of the 14.94 % average used in withholding",
      "Pension at the statutory minimum 15.5 %: employee 4 % (deductible), employer 11.5 %",
      "Includes the per-person broadcasting fee and elderly fund levy (ISK 36 814 together, amounts of the 2026 assessment; the 2027 amounts for 2026 income are not known here)",
      "Employer: payroll tax 6.35 % on salary plus employer pension, rehabilitation fund 0.10 %"
    ],
    caveats: [
      "Union dues (typically about 0.7-1 % of pay, employee) are not included",
      "Employer payments to union funds are left out, about 1.55 % of pay: sickness fund 1 % (reported as a legal minimum, Act 19/1979, legal text not read), holiday fund 0.25 % and training fund 0.30 % (rates from collective agreements)",
      "Voluntary supplementary pension (séreign, 2-4 % + 2 % employer match) is common but not mandatory",
      "Crossing the levy threshold (tax base ISK 2.62 M) lowers net pay by ISK 36 814 at once"
    ],
    sources: [
      { label: "Skatturinn, Helstu tölur og prósentur 2026", url: "https://www.skatturinn.is/einstaklingar/helstutolur/2026/helstu-tolur-og-prosentur-2026" },
      { label: "Stjórnarráðið, Breytingar á staðgreiðslu um áramótin (22.12.2025)", url: "https://www.stjornarradid.is/efst-a-baugi/frettir/stok-frett/2025/12/22/Breytingar-a-stadgreidslu-um-aramotin/" },
      { label: "Stjórnarráðið, Lífeyrissjóðir (minimum pension contribution 15.5 % of wages)", url: "https://www.stjornarradid.is/verkefni/almannatryggingar-og-lifeyrir/lifeyrismal/lifeyrissjodir/" },
      { label: "Skatturinn, Reiknivél staðgreiðslu (2026)", url: "https://www.skatturinn.is/einstaklingar/reiknivelar/reiknivel-stadgreidslu/" },
      { label: "Skatturinn, Tryggingagjald", url: "https://www.skatturinn.is/atvinnurekstur/skattar-og-gjold/tryggingagjald/" },
      { label: "Reykjavíkurborg, Rekstraruppgjör A-hluta janúar-mars 2026 (útsvar 14.97 %)", url: "https://reykjavik.is/sites/default/files/2026-06/Rekstraruppgj%C3%B6r%20Reykjav%C3%ADkurborgar%20A-hluti%20jan%C3%BAar%20-%20mars%202026.pdf" },
      { label: "VIRK, Spurt og svarað - atvinnurekendur (0.10 %)", url: "https://www.virk.is/is/atvinnurekendur/spurt-og-svarad-1" },
      { label: "ECB euro foreign exchange reference rates, 18.12.2026", url: "https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);

      var pensionEe = PENSION_EMPLOYEE * g;
      var base = g - pensionEe;
      var state = stateTax(base);
      var municipal = REYKJAVIK_MUNICIPAL_RATE * base;
      // The credit reduces state tax first, then municipal tax; unused credit is lost.
      var creditOnState = Math.min(PERSONAL_CREDIT, state);
      var creditOnMunicipal = Math.min(PERSONAL_CREDIT - creditOnState, municipal);
      var stateNet = state - creditOnState;
      var municipalNet = municipal - creditOnMunicipal;
      var levies = base > LEVY_THRESHOLD ? BROADCAST_FEE + ELDERLY_FUND_FEE : 0;
      var incomeTax = stateNet + municipalNet + levies;
      var employeeContributions = pensionEe;

      var pensionEr = PENSION_EMPLOYER * g;
      var payrollTax = PAYROLL_TAX * (g + pensionEr);
      var rehab = REHAB_FUND_EMPLOYER * g;
      var employerContributions = pensionEr + payrollTax + rehab;

      return {
        netAnnual: g - employeeContributions - incomeTax,
        employerCostAnnual: g + employerContributions,
        incomeTax: incomeTax,
        employeeContributions: employeeContributions,
        employerContributions: employerContributions,
        breakdown: [
          { label: "Pension fund (4 %)", side: "employee", amount: pensionEe },
          { label: "State income tax (after personal credit)", side: "tax", amount: stateNet },
          { label: "Reykjavík municipal tax (útsvar 14.97 %)", side: "tax", amount: municipalNet },
          { label: "Broadcasting fee and elderly fund levy", side: "tax", amount: levies },
          { label: "Pension fund (11.5 %)", side: "employer", amount: pensionEr },
          { label: "Payroll tax (tryggingagjald 6.35 %)", side: "employer", amount: payrollTax },
          { label: "Rehabilitation fund (VIRK 0.10 %)", side: "employer", amount: rehab }
        ]
      };
    },
    // Expected net = 12 x monthly "Heildarlaun eftir frádrátt" from the official Skatturinn withholding calculator (2026,
    // single, monthly pay, 4 % pension, 11.5 % employer match), minus the two 2026 levies (22 200 + 14 614 = 36 814).
    // Expected employer cost = 12 x (salary + employer pension + tryggingagjald) from the same calculator (VIRK not in it).
    // Remaining gap: Reykjavík 14.97 % vs average 14.94 % used in withholding, and VIRK 0.10 %. Read on 2026-12-21.
    tests: [
      { grossAnnual: 4080000, expectedNetAnnual: 3516494, expectedEmployerCostAnnual: 4838064, tolerance: 0.01,
        source: "Skatturinn reiknivél staðgreiðslu 2026, 340 000/month: net 296 109, mótframlag 39 100, tryggingagjald 24 072" },
      { grossAnnual: 8160000, expectedNetAnnual: 6079238, expectedEmployerCostAnnual: 9676140, tolerance: 0.01,
        source: "Skatturinn reiknivél staðgreiðslu 2026, 680 000/month: net 509 671, mótframlag 78 200, tryggingagjald 48 145" },
      { grossAnnual: 18000000, expectedNetAnnual: 11895566, expectedEmployerCostAnnual: 21344436, tolerance: 0.01,
        source: "Skatturinn reiknivél staðgreiðslu 2026, 1 500 000/month: net 994 365, mótframlag 172 500, tryggingagjald 106 203" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

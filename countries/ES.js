// Spain — salary module (throwaway spike, 2026-12-21).
// Profile: single, 30, no children, Madrid (Comunidad de Madrid), permanent contract (indefinido),
// office work, private company with 20 employees. Work annually (14 payments are a display habit only).
(function (root) {
  // ---- Seguridad Social 2026 (Orden PJC/297/2026, BOE 31/03/2026, effects 01/01/2026) ----
  var SS_MAX_BASE = 61214.40;      // Tope máximo base de cotización 5 101,20 EUR/month x 12. Orden PJC/297/2026 art. 2.1.
  var EE_CC = 0.047;               // Contingencias comunes, trabajador 4,70 %. Orden PJC/297/2026 art. 4.a.
  var EE_DESEMPLEO = 0.0155;       // Desempleo, contrato indefinido, trabajador 1,55 %. seg-social.es, bases y tipos 2026.
  var EE_FP = 0.001;               // Formación profesional, trabajador 0,10 %. seg-social.es 2026.
  var EE_MEI = 0.0015;             // Mecanismo de Equidad Intergeneracional, trabajador 0,15 % (total 0,90 %). Orden PJC/297/2026 art. 16.
  var ER_CC = 0.236;               // Contingencias comunes, empresa 23,60 %. Orden PJC/297/2026 art. 4.a.
  var ER_DESEMPLEO = 0.055;        // Desempleo, contrato indefinido, empresa 5,50 %. seg-social.es 2026.
  var ER_FOGASA = 0.002;           // FOGASA 0,20 %. seg-social.es 2026.
  var ER_FP = 0.006;               // Formación profesional, empresa 0,60 %. seg-social.es 2026.
  var ER_MEI = 0.0075;             // MEI, empresa 0,75 %. Orden PJC/297/2026 art. 16.
  var ER_ATEP = 0.015;             // AT/EP, tarifa de primas (DA 61ª LGSS), "personal en trabajos exclusivos de oficina": IT 0,80 + IMS 0,70. ASSUMPTION: office job.
  // Cotización adicional de solidaridad 2026, on pay above the maximum base (Orden PJC/297/2026 art. 17.1, DT 42ª LGSS).
  // Monthly limits x 12: 5 101,21-5 611,32 / 5 611,33-7 651,80 / above.
  var SOLID_BRACKETS = [
    { upTo: 67335.84, rate: 0.0115 },
    { upTo: 91821.60, rate: 0.0125 },
    { upTo: Infinity, rate: 0.0146 }
  ];
  var SOLID_EE_BRACKETS = [        // Employee part printed in Orden PJC/297/2026 art. 17.1: 0,19 / 0,21 / 0,24 %.
    { upTo: 67335.84, rate: 0.0019 },
    { upTo: 91821.60, rate: 0.0021 },
    { upTo: Infinity, rate: 0.0024 }
  ];

  // ---- IRPF 2026 (Ley 35/2006) ----
  var OTROS_GASTOS = 2000;         // Otros gastos deducibles, art. 19.2.f LIRPF (AEAT algoritmo retenciones 2026, GASTOSGEN).
  // Reducción por obtención de rendimientos del trabajo, art. 20 LIRPF (RDL 4/2024), on RNT = gross - SS contributions.
  var RED20_MAX = 7302, RED20_T1 = 14852, RED20_K1 = 1.75, RED20_T2 = 17673.52, RED20_V2 = 2364.34, RED20_K2 = 1.14, RED20_T3 = 19747.50;
  var MIN_PERSONAL_STATE = 5550;   // Mínimo del contribuyente, state part, art. 57 LIRPF (AEAT algoritmo 2026, MINPER).
  var MIN_PERSONAL_MADRID = 5956.65; // Mínimo del contribuyente, Madrid part. DLeg 1/2010 Madrid art. 2, as amended by Ley 13/2023.
  var STATE_SCALE = [              // Escala estatal, art. 63.1 LIRPF (unchanged since 2022).
    { upTo: 12450, rate: 0.095 }, { upTo: 20200, rate: 0.12 }, { upTo: 35200, rate: 0.15 },
    { upTo: 60000, rate: 0.185 }, { upTo: 300000, rate: 0.225 }, { upTo: Infinity, rate: 0.245 }
  ];
  var MADRID_SCALE = [             // Escala autonómica Madrid, DLeg 1/2010 art. 1, as amended by Ley 13/2023 (from 2023, unchanged in 2026).
    { upTo: 13362.22, rate: 0.085 }, { upTo: 19004.63, rate: 0.107 }, { upTo: 35425.68, rate: 0.128 },
    { upTo: 57320.40, rate: 0.174 }, { upTo: Infinity, rate: 0.205 }
  ];
  // Deducción por obtención de rendimientos del trabajo, DA 61ª LIRPF as amended by RDL 5/2026 (effects 01/01/2026).
  var DA61_MAX = 590.89, DA61_T1 = 17094, DA61_SLOPE = 0.2, DA61_T2 = 20048.45;
  // Non-filing rule: one employer and pay up to 22 000 (art. 96 LIRPF). Withholding cap: 43 % of the pay above 15 876
  // (art. 81 and 85.3 RIRPF, AEAT algoritmo retenciones 2026).
  var NO_FILING_LIMIT = 22000, WH_FLOOR = 15876, WH_CAP = 0.43;

  function scale(x, brackets) {
    var tax = 0, lo = 0;
    for (var i = 0; i < brackets.length; i++) {
      tax += Math.max(0, Math.min(x, brackets[i].upTo) - lo) * brackets[i].rate;
      lo = brackets[i].upTo;
    }
    return tax;
  }

  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};
  root.SALARY_COUNTRIES["ES"] = {
    code: "ES",
    name: "Spain",
    currency: "EUR",
    eurPerUnit: 1,
    fxNote: "",
    taxYear: 2026,
    city: "Madrid",
    confidence: "medium",
    assumptions: [
      "Permanent contract (indefinido), office job, Comunidad de Madrid resident",
      "IRPF: state scale + Madrid scale, personal minimums, 2 000 EUR other expenses, art. 20 reduction",
      "Final IRPF of the year (Madrid withholding uses a higher generic scale; the difference is refunded). Up to 22 000 EUR no return is due: the withholding is final when it is lower",
      "Accident insurance (AT/EP): office-work rate 1.50 %",
      "Solidarity contribution above the maximum base included",
      "14 payments ignored: annual amounts only"
    ],
    caveats: [
      "Monthly withholding is usually higher than the final tax in Madrid: the employee gets a refund in the following year",
      "AT/EP rate depends on the activity: 1.50 % for office work, up to about 7 % in construction",
      "Below the minimum wage (17 094 EUR/year in 2026) the minimum contribution base is not applied",
      "Madrid regional deductions (rent for under 35, etc.) are not included",
      "Madrid announced a 0.5-point cut of its scale for 2027, not in force in 2026"
    ],
    sources: [
      { label: "BOE, Orden PJC/297/2026 (cotización 2026)", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296" },
      { label: "Seguridad Social, Bases y tipos de cotización 2026", url: "https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/36537" },
      { label: "BOE, Real Decreto-ley 3/2026 (tarifa de primas AT/EP 2026)", url: "https://www.boe.es/eli/es/rdl/2026/02/03/3/con" },
      { label: "AEAT, Algoritmo de cálculo del tipo de retención 2026 (10/09/2026)", url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/Algoritmo%20Retenciones-2026_10sept.pdf" },
      { label: "AEAT, Novedades RDL 5/2026 (deducción DA 61ª)", url: "https://sede.agenciatributaria.gob.es/static_files/Sede/Actualidad/Novedades/2026/BOLINFORM%20_RDL_5_2026.pdf" },
      { label: "BOE, Ley 13/2023 de la Comunidad de Madrid (escala y mínimo autonómicos)", url: "https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-5610" },
      { label: "REAF-Consejo General de Economistas, Panorama de la fiscalidad autonómica y foral 2026", url: "https://multimedia2.coev.com/pdfs/panorama-fiscalidad2026.pdf" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);
      var base = Math.min(g, SS_MAX_BASE);
      var solidTotal = scale(g, [{ upTo: SS_MAX_BASE, rate: 0 }].concat(SOLID_BRACKETS));
      var solidEe = scale(g, [{ upTo: SS_MAX_BASE, rate: 0 }].concat(SOLID_EE_BRACKETS));
      var solidEr = solidTotal - solidEe;

      var eeCC = EE_CC * base, eeDes = EE_DESEMPLEO * base, eeFp = EE_FP * base, eeMei = EE_MEI * base;
      var eeTotal = eeCC + eeDes + eeFp + eeMei + solidEe;

      var erCC = ER_CC * base, erDes = ER_DESEMPLEO * base, erFog = ER_FOGASA * base, erFp = ER_FP * base,
          erMei = ER_MEI * base, erAt = ER_ATEP * base;
      var erTotal = erCC + erDes + erFog + erFp + erMei + erAt + solidEr;

      // IRPF (final liquidation, single, no children, Madrid)
      var rnt = Math.max(0, g - eeTotal);
      var red20 = 0;
      if (rnt <= RED20_T1) red20 = RED20_MAX;
      else if (rnt <= RED20_T2) red20 = RED20_MAX - RED20_K1 * (rnt - RED20_T1);
      else if (rnt < RED20_T3) red20 = RED20_V2 - RED20_K2 * (rnt - RED20_T2);
      var otros = Math.min(OTROS_GASTOS, rnt);
      var bl = Math.max(0, rnt - otros - red20); // base liquidable general
      var cuotaState = Math.max(0, scale(bl, STATE_SCALE) - scale(Math.min(MIN_PERSONAL_STATE, bl), STATE_SCALE));
      var cuotaMadrid = Math.max(0, scale(bl, MADRID_SCALE) - scale(Math.min(MIN_PERSONAL_MADRID, bl), MADRID_SCALE));
      var da61 = 0;
      if (g > 0 && g < DA61_T2) da61 = g <= DA61_T1 ? DA61_MAX : Math.max(0, DA61_MAX - DA61_SLOPE * (g - DA61_T1));
      da61 = Math.min(da61, cuotaState + cuotaMadrid);
      var incomeTax = cuotaState + cuotaMadrid - da61;
      // One employer and pay up to 22 000: no return is due, so the withholding is final when it is lower.
      // The withholding scale is twice the state scale.
      var noFiling = 0;
      if (g <= NO_FILING_LIMIT) {
        var withheld = Math.min(2 * cuotaState, Math.max(0, (g - WH_FLOOR) * WH_CAP));
        noFiling = Math.max(0, incomeTax - withheld);
        incomeTax -= noFiling;
      }

      var breakdown = [
        { label: "Common contingencies (pension, health, sickness)", side: "employee", amount: eeCC },
        { label: "Unemployment", side: "employee", amount: eeDes },
        { label: "Vocational training + MEI", side: "employee", amount: eeFp + eeMei },
        { label: "Solidarity contribution (above max base)", side: "employee", amount: solidEe },
        { label: "Common contingencies", side: "employer", amount: erCC },
        { label: "Unemployment", side: "employer", amount: erDes },
        { label: "FOGASA + vocational training + MEI", side: "employer", amount: erFog + erFp + erMei },
        { label: "Accident at work (AT/EP, office rate)", side: "employer", amount: erAt },
        { label: "Solidarity contribution (above max base)", side: "employer", amount: solidEr },
        { label: "IRPF state part", side: "tax", amount: cuotaState },
        { label: "IRPF Madrid part", side: "tax", amount: cuotaMadrid },
        { label: "Low-wage work deduction (DA 61ª)", side: "tax", amount: -da61 }
      ];
      if (noFiling > 0) breakdown.push({ label: "No return due up to 22 000: withholding is final", side: "tax", amount: -noFiling });
      return {
        netAnnual: g - eeTotal - incomeTax,
        employerCostAnnual: g + erTotal,
        incomeTax: incomeTax,
        employeeContributions: eeTotal,
        employerContributions: erTotal,
        breakdown: breakdown
      };
    },
    // Expected net = gross - SS employee (6.50 % up to the max base, Orden PJC/297/2026, plus solidarity share) - IRPF cuota from REAF 2026.
    // REAF example: "contribuyente que obtiene únicamente rentas del trabajo, soltero, menor de 65 años y sin hijos", Madrid.
    tests: [
      { grossAnnual: 20000, expectedNetAnnual: 20000 - 1300.00 - 1772.00, expectedEmployerCostAnnual: null, tolerance: 0.01, source: "REAF 2026 Madrid 1 772,00 at 20 000 = AEAT withholding (non-filing rule under 22 000) + SS 6.50 %" },
      { grossAnnual: 25000, expectedNetAnnual: 25000 - 1625.00 - 3298.37, expectedEmployerCostAnnual: null, tolerance: 0.01, source: "REAF Panorama fiscalidad autonómica 2026, Madrid cuota 3 298,37 at 25 000 + SS 6.50 % (Orden PJC/297/2026)" },
      { grossAnnual: 30000, expectedNetAnnual: 30000 - 1950.00 - 4598.02, expectedEmployerCostAnnual: null, tolerance: 0.01, source: "REAF 2026, Madrid cuota 4 598,02 at 30 000 + SS 6.50 %" },
      { grossAnnual: 45000, expectedNetAnnual: 45000 - 2925.00 - 8881.46, expectedEmployerCostAnnual: null, tolerance: 0.01, source: "REAF 2026, Madrid cuota 8 881,46 at 45 000 + SS 6.50 %" },
      { grossAnnual: 70000, expectedNetAnnual: 70000 - 3996.16 - 17839.25, expectedEmployerCostAnnual: null, tolerance: 0.01, source: "REAF 2026, Madrid cuota 17 839,25 at 70 000 + SS 6.50 % on max base 61 214,40 + employee share of solidarity contribution" },
      { grossAnnual: 110000, expectedNetAnnual: 110000 - 4085.54 - 35000.79, expectedEmployerCostAnnual: null, tolerance: 0.01, source: "REAF 2026, Madrid cuota 35 000,79 at 110 000 + SS on max base + employee share of solidarity contribution" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

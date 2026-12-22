// Italy — employee in Rome (Lazio), commerce/services sector (terziario), impiegato,
// company with 20 employees, permanent full-time contract, tax year 2026.
// All amounts are annual, in EUR. Sources are given next to each constant (accessed 2026-12-21).
(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};

  // ---------- INPS contribution base ----------
  // Annual ceiling of the contribution base for workers first insured after 31/12/1995 (art. 2 c.18 L. 335/1995).
  // 2026 value: INPS circolare n. 6 of 30/01/2026. A 30-year-old is in this regime.
  // Only the pension part (IVS and the extra 1 %) stops at the ceiling. The minor contributions stay due above it
  // (INPS messaggio 5062/2020, which does not list them: here all the lines other than IVS).
  var INPS_MASSIMALE = 122295;
  // Threshold of the "prima fascia di retribuzione pensionabile" for the extra 1 % employee contribution
  // (art. 3-ter DL 384/1992). 2026: 56 224 EUR/year (4 685 EUR/month), INPS circolare n. 6/2026.
  var INPS_FASCIA_1PCT = 56224;

  // ---------- Employee INPS rates ----------
  // IVS (pension, FPLD) employee share: 9.19 % (INPS FPLD rate 33 % = 23.81 employer + 9.19 employee;
  // same in industry and commerce; Kitech table "Commercio fino a 50 dipendenti", c/dip 9.19).
  var EE_IVS = 0.0919;
  // Extra 1 % above the prima fascia (art. 3-ter DL 384/1992).
  var EE_IVS_EXTRA = 0.01;
  // CIGS 0.90 % for FIS-covered employers with more than 15 employees since 2022 (L. 234/2021; INPS circ. 18/2022, 76/2022):
  // 0.30 % employee, 0.60 % employer.
  var EE_CIGS = 0.0030;
  // FIS (Fondo di integrazione salariale) ordinary rate 0.80 % for employers with more than 5 employees (INPS circ. 18/2022),
  // split 2/3 employer, 1/3 employee (art. 33 D.Lgs. 148/2015).
  var FIS_TOTAL = 0.0080;
  var EE_FIS = FIS_TOTAL / 3;

  // ---------- Employer INPS rates, commerce, 16-50 employees, impiegato ----------
  // Sum checked against the Kitech table "Commercio ingrosso e dettaglio, fino a 50 dipendenti, CUAF intera":
  // total 38.17 %, of which employee 9.19 % -> employer 28.98 % = the sum of the lines below.
  var ER_IVS = 0.2381;        // IVS employer share (includes the 0.50 % of art. 3 L. 297/1982, recovered from the TFR)
  var ER_MALATTIA = 0.0244;   // sickness: in commerce INPS covers impiegati too
  var ER_MATERNITA = 0.0024;  // maternity
  var ER_CUAF = 0.0068;       // family allowances, commerce rate
  var ER_NASPI = 0.0131;      // unemployment insurance (NASpI)
  var ER_FORMAZIONE = 0.0030; // art. 25 L. 845/1978 (training), collected with NASpI
  var ER_FGTFR = 0.0020;      // TFR guarantee fund
  var ER_CIGS = 0.0060;       // CIGS employer share (see EE_CIGS)
  var ER_FIS = FIS_TOTAL * 2 / 3;
  // INAIL: average rate of the Terziario tariff management, 4 per mille (INAIL tariffe 2019).
  // The exact rate of item 0722 "attività d'ufficio" and the company's own oscillation are not modelled.
  var ER_INAIL = 0.004;
  // TFR (severance pay accrued every year, art. 2120 codice civile): annual pay / 13.5,
  // minus the 0.50 % of the INPS base that the employer already pays inside ER_IVS (art. 3 L. 297/1982).
  var TFR_DIVISOR = 13.5;
  var TFR_INPS_RECOVERY = 0.005;

  // ---------- IRPEF 2026 (art. 11 TUIR as amended by art. 1 c.3 L. 199/2025) ----------
  // Agenzia delle Entrate, "Aliquote e calcolo dell'Irpef": 23 % to 28 000, 33 % to 50 000, 43 % above.
  var IRPEF_BRACKETS = [
    { upTo: 28000, rate: 0.23 },
    { upTo: 50000, rate: 0.33 },
    { upTo: Infinity, rate: 0.43 }
  ];

  // ---------- Detrazione per lavoro dipendente, art. 13 c.1 TUIR (D.Lgs. 216/2023, made permanent by L. 207/2024) ----------
  var DET13_A = 1955;          // reddito <= 15 000
  var DET13_MIN = 690;         // minimum for permanent contracts
  var DET13_B_BASE = 1910;     // 15 000 < R <= 28 000: 1910 + 1190 * (28 000 - R) / 13 000
  var DET13_B_VAR = 1190;
  var DET13_C_BASE = 1910;     // 28 000 < R <= 50 000: 1910 * (50 000 - R) / 22 000
  var DET13_BONUS65 = 65;      // art. 13 c.1.1: +65 for 25 000 < R <= 35 000

  // ---------- 2025+ measures replacing the contribution cut (art. 1 c.4-9 L. 207/2024; Agenzia Entrate circ. 4/E 2025) ----------
  // Tax-free sum for reddito complessivo <= 20 000, as a % of employment income.
  var CUNEO_SUM_LIMIT = 20000;
  var CUNEO_SUM_BANDS = [ { upTo: 8500, rate: 0.071 }, { upTo: 15000, rate: 0.053 }, { upTo: 20000, rate: 0.048 } ];
  // Extra tax credit: 1 000 for 20 000 < R <= 32 000, tapering to 0 at 40 000; limited to the gross tax.
  var CUNEO_DET = 1000, CUNEO_DET_FLAT_TO = 32000, CUNEO_DET_END = 40000;

  // ---------- Trattamento integrativo (DL 3/2020 art. 1, amended by L. 234/2021) ----------
  // 1 200 EUR/year if R <= 15 000 and gross tax > (art. 13 credit - 75). Between 15 000 and 28 000 it is due only if
  // other credits (family, mortgage, etc.) exceed the gross tax: never the case for this profile, so not modelled.
  var TI_AMOUNT = 1200, TI_LIMIT = 15000, TI_MARGIN = 75;

  // ---------- Regional surcharge, Lazio 2026 (L.R. Lazio n. 20 of 31/12/2025, art. 2; MEF Dipartimento Finanze table) ----------
  // If taxable income <= 28 000: 1.73 % on all of it. Otherwise 1.73 % up to 15 000 and 3.33 % above,
  // with a 60 EUR credit for taxable income 28 001 - 30 000.
  var LAZIO_LOW_LIMIT = 28000, LAZIO_LOW_RATE = 0.0173;
  var LAZIO_BRACKETS = [ { upTo: 15000, rate: 0.0173 }, { upTo: Infinity, rate: 0.0333 } ];
  var LAZIO_CREDIT = 60, LAZIO_CREDIT_TO = 30000;

  // ---------- Municipal surcharge, Roma 2026 (delibera 186 of 19/12/2024, confirmed for 2026; MEF table for H501) ----------
  // 0.9 % on the whole taxable income; exempt if taxable income <= 14 000.
  var ROMA_RATE = 0.009, ROMA_EXEMPT_TO = 14000;

  function progressive(income, brackets) {
    var tax = 0, lower = 0;
    for (var i = 0; i < brackets.length; i++) {
      var b = brackets[i];
      if (income > lower) tax += (Math.min(income, b.upTo) - lower) * b.rate;
      lower = b.upTo;
    }
    return tax;
  }

  function det13(R) {
    var d;
    if (R <= 15000) d = Math.max(DET13_A, DET13_MIN);
    else if (R <= 28000) d = DET13_B_BASE + DET13_B_VAR * (28000 - R) / 13000;
    else if (R <= 50000) d = DET13_C_BASE * (50000 - R) / 22000;
    else d = 0;
    if (R > 25000 && R <= 35000) d += DET13_BONUS65;
    return d;
  }

  root.SALARY_COUNTRIES["IT"] = {
    code: "IT",
    name: "Italy",
    currency: "EUR",
    eurPerUnit: 1,
    fxNote: "",
    taxYear: 2026,
    city: "Rome (Lazio)",
    confidence: "medium",
    assumptions: [
      "Commerce/services employer, 20 employees, impiegato, permanent contract, 14 monthly payments inside the annual gross",
      "Employee INPS 9.19 % + CIGS 0.30 % + FIS 0.27 % (+1 % above 56 224); pension part capped at 122 295 (insured after 1995)",
      "IRPEF 2026 (23/33/43 %), work credit, 2025 cuneo measures, Lazio and Rome surcharges on 2026 income",
      "Employer INPS 30.11 % (commerce, 16-50 staff) + INAIL 0.4 % (average) + TFR 6.91 %",
      "TFR (severance accrual) counted in employer cost, not in net pay"
    ],
    caveats: [
      "TFR (about 6.9 % of gross) is paid to the employee when the job ends (or to a pension fund): it is deferred pay, not in the net",
      "Collective agreement (CCNL commercio) items are excluded: EST health fund, Fon.Te pension, bilateral body (together a few hundred EUR/year)",
      "Regional and municipal surcharges on 2026 income are withheld in 2027 payslips; they are counted in the 2026 net here",
      "Small legal cliffs exist below 30 000 EUR (Lazio 28 000 threshold, Rome 14 000 exemption, cuneo bands)",
      "INAIL rate depends on the company's risk class; 0.4 % is an office average"
    ],
    sources: [
      { label: "Agenzia delle Entrate, Aliquote e calcolo dell'Irpef (2026 brackets)", url: "https://www.agenziaentrate.gov.it/portale/imposta-sul-reddito-delle-persone-fisiche-irpef-/aliquote-e-calcolo-dell-irpef" },
      { label: "Legge 30/12/2025 n. 199 (Bilancio 2026), Normattiva", url: "https://www.normattiva.it/eli/stato/LEGGE/2025/12/30/199/CONSOLIDATED" },
      { label: "Legge 207/2024, art. 1 c. 4-6 (cuneo measures), Normattiva", url: "https://www.normattiva.it/uri-res/N2Ls?urn:nir:stato:legge:2024-12-30;207~art1!vig=2026-06-01" },
      { label: "MEF Dipartimento Finanze, addizionale regionale Lazio 2026", url: "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/addregirpef/addregirpef.php?reg=08&anno=2026" },
      { label: "MEF Dipartimento Finanze, addizionale comunale Roma (H501)", url: "https://www1.finanze.gov.it/finanze2/dipartimentopolitichefiscali/fiscalitalocale/nuova_addcomirpef/risultato.htm?anno=9999&cc=H501" },
      { label: "INPS, circolare 6 of 30/01/2026 (ceiling, 1 % threshold)", url: "https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/01/Circolare_15151/Allegati/16546_Circolare-numero-6-del-30-01-2026.pdf" },
      { label: "Kitech, aliquote contributive commercio fino a 50 dipendenti", url: "https://www.kitech.it/Contributi-previdenziali.aspx?p=4_138" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);
      var base = Math.min(g, INPS_MASSIMALE);

      // Employee contributions
      var eeIvs = EE_IVS * base + EE_IVS_EXTRA * Math.max(0, base - INPS_FASCIA_1PCT);
      var eeCigs = EE_CIGS * g;
      var eeFis = EE_FIS * g;
      var employeeContributions = eeIvs + eeCigs + eeFis;

      // IRPEF
      var R = g - employeeContributions;            // reddito complessivo = taxable income
      var lorda = progressive(R, IRPEF_BRACKETS);
      var d13 = det13(R);
      var dCuneo = 0;
      if (R > CUNEO_SUM_LIMIT && R <= CUNEO_DET_END) {
        dCuneo = R <= CUNEO_DET_FLAT_TO ? CUNEO_DET : CUNEO_DET * (CUNEO_DET_END - R) / (CUNEO_DET_END - CUNEO_DET_FLAT_TO);
      }
      var afterD13 = Math.max(0, lorda - d13);
      var dCuneoUsed = Math.min(dCuneo, afterD13);
      var irpefNetta = afterD13 - dCuneoUsed;

      // Tax-free cuneo sum (paid in the payslip, not taxable)
      var cuneoSum = 0;
      if (R > 0 && R <= CUNEO_SUM_LIMIT) {
        var rate = 0;
        for (var i = 0; i < CUNEO_SUM_BANDS.length; i++) { if (R <= CUNEO_SUM_BANDS[i].upTo) { rate = CUNEO_SUM_BANDS[i].rate; break; } }
        cuneoSum = rate * R;
      }
      // Trattamento integrativo
      var ti = (R > 0 && R <= TI_LIMIT && lorda > d13 - TI_MARGIN) ? TI_AMOUNT : 0;

      // Surcharges: due only when IRPEF is due after credits
      var addReg = 0, addCom = 0;
      if (irpefNetta > 0) {
        if (R <= LAZIO_LOW_LIMIT) addReg = LAZIO_LOW_RATE * R;
        else {
          addReg = progressive(R, LAZIO_BRACKETS);
          if (R <= LAZIO_CREDIT_TO) addReg = Math.max(0, addReg - LAZIO_CREDIT);
        }
        if (R > ROMA_EXEMPT_TO) addCom = ROMA_RATE * R;
      }

      var incomeTax = irpefNetta + addReg + addCom - cuneoSum - ti; // refundable items reduce the tax

      // Employer
      var erInps = ER_IVS * base + (ER_MALATTIA + ER_MATERNITA + ER_CUAF + ER_NASPI + ER_FORMAZIONE + ER_FGTFR + ER_CIGS + ER_FIS) * g;
      var erInail = ER_INAIL * g;
      var tfr = g / TFR_DIVISOR - TFR_INPS_RECOVERY * base;
      var employerContributions = erInps + erInail + tfr;

      var breakdown = [
        { label: "INPS pension (IVS 9.19 % + 1 % above threshold)", side: "employee", amount: eeIvs },
        { label: "INPS CIGS + FIS (short-time work funds)", side: "employee", amount: eeCigs + eeFis },
        { label: "IRPEF gross tax", side: "tax", amount: lorda },
        { label: "IRPEF work credit (art. 13) and 2025 extra credit", side: "tax", amount: -(Math.min(d13, lorda) + dCuneoUsed) },
        { label: "Regional surcharge Lazio", side: "tax", amount: addReg },
        { label: "Municipal surcharge Rome", side: "tax", amount: addCom }
      ];
      if (cuneoSum > 0) breakdown.push({ label: "Tax-free cuneo sum (paid with salary)", side: "tax", amount: -cuneoSum });
      if (ti > 0) breakdown.push({ label: "Trattamento integrativo (paid with salary)", side: "tax", amount: -ti });
      breakdown.push(
        { label: "INPS employer (pension, sickness, maternity, CUAF, NASpI, CIGS, FIS, guarantee fund)", side: "employer", amount: erInps },
        { label: "INAIL work-accident insurance (office average)", side: "employer", amount: erInail },
        { label: "TFR severance accrual (deferred pay)", side: "employer", amount: tfr }
      );

      return {
        netAnnual: g - employeeContributions - incomeTax,
        employerCostAnnual: g + employerContributions,
        incomeTax: incomeTax,
        employeeContributions: employeeContributions,
        employerContributions: employerContributions,
        breakdown: breakdown
      };
    },
    // No official Italian net-pay simulator exists. Reference: stipendee.it calculator (2026 rules, "verified 28/11/2026"),
    // run on 2026-12-21 with: Lazio, Roma, commercio e terziario, 16-50 employees, impiegato, permanent, cuneo on.
    // It applies Lazio's progressive scale below 28 000 instead of the flat 1.73 % of L.R. 20/2025: hence the 0.6 % gap at 25 000.
    tests: [
      { grossAnnual: 25000, expectedNetAnnual: 20065, expectedEmployerCostAnnual: 34357, tolerance: 0.01, source: "stipendee.it 2026, Roma, commerce 16-50 (gap = Lazio 1.73 % rule up to 28 000, see note)" },
      { grossAnnual: 40000, expectedNetAnnual: 27392, expectedEmployerCostAnnual: 54969, tolerance: 0.01, source: "stipendee.it 2026, Roma, commerce 16-50" },
      { grossAnnual: 80000, expectedNetAnnual: 46010, expectedEmployerCostAnnual: 109937, tolerance: 0.01, source: "stipendee.it 2026, Roma, commerce 16-50" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

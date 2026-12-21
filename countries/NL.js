// Netherlands (NL) — gross / net / employer cost, tax year 2026.
// Profile: single, 30, no children, Amsterdam (no local income tax), permanent contract,
// private employer with 20 employees ("small employer" for the Aof premium), no sector pension.
// grossAnnual INCLUDES the 8 % holiday allowance (vakantiegeld): annual gross = 12.96 x monthly wage.
// Net = gross - final box 1 income tax (assessment). Payroll withholding (loonheffing) is close to it.
(function (root) {
  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};

  // ---- Box 1 income tax 2026, below AOW age (includes national insurance premiums AOW/Anw/Wlz) ----
  // Source: KVK "Belastingtarieven 2026"; Belastingdienst white tables 2026 use the same rates.
  var B1_LIMIT_1 = 38883, B1_RATE_1 = 0.3575;
  var B1_LIMIT_2 = 78426, B1_RATE_2 = 0.3756;
  var B1_RATE_3 = 0.4950;
  // Algemene heffingskorting 2026 (Rijksoverheid): max 3 115, minus 6.398 % above 29 736, nil at 78 426.
  var AHK_MAX = 3115, AHK_START = 29736, AHK_RATE = 0.06398;
  // Arbeidskorting 2026 (Belastingdienst, "Tabel arbeidskorting 2026", below AOW age).
  var AK_K1 = 11965, AK_R1 = 0.08324;
  var AK_B2 = 996, AK_K2 = 25845, AK_R2 = 0.31009;
  var AK_B3 = 5300, AK_K3 = 45592, AK_R3 = 0.0195;
  var AK_MAX = 5685, AK_R4 = 0.0651;

  // ---- Employer premiums 2026 ----
  // Regeling premiepercentages werknemers- en volksverzekeringen 2026 (Stcrt. 2025-42324).
  var MAX_PREMIELOON = 79409;   // maximum premium wage, also the Zvw ceiling
  var AWF_LOW = 0.0274;         // WW (Awf) low rate, written permanent contract
  var AOF_SMALL = 0.0627;       // WIA (Aof) low rate, small employer (payroll up to 1 082 500 EUR, 25 x the average premium wage)
  var WKO = 0.0050;             // childcare surcharge (Wko)
  // Zvw employer levy 2026 = 6.10 % up to 79 409 (Stcrt. 2025-38055; KVK "Belastingtarieven 2026").
  var ZVW_ER = 0.0610;
  // Whk: no single statutory rate. Average 2026 = WGA 0.96 % + ZW-flex 0.56 % (Stcrt. 2025-24033).
  var WHK_AVG = 0.0096 + 0.0056;

  function box1(y) {
    var t = Math.min(y, B1_LIMIT_1) * B1_RATE_1;
    if (y > B1_LIMIT_1) t += (Math.min(y, B1_LIMIT_2) - B1_LIMIT_1) * B1_RATE_2;
    if (y > B1_LIMIT_2) t += (y - B1_LIMIT_2) * B1_RATE_3;
    return t;
  }
  function ahk(y) { return y <= AHK_START ? AHK_MAX : Math.max(0, AHK_MAX - AHK_RATE * (y - AHK_START)); }
  function ak(y) {
    if (y <= AK_K1) return AK_R1 * y;
    if (y <= AK_K2) return AK_B2 + AK_R2 * (y - AK_K1);
    if (y <= AK_K3) return AK_B3 + AK_R3 * (y - AK_K2);
    return Math.max(0, AK_MAX - AK_R4 * (y - AK_K3));
  }

  root.SALARY_COUNTRIES["NL"] = {
    code: "NL",
    name: "Netherlands",
    currency: "EUR",
    eurPerUnit: 1,
    fxNote: "",
    taxYear: 2026,
    city: "Amsterdam",
    confidence: "high",
    assumptions: [
      "Annual gross includes the 8 % holiday allowance",
      "Final box 1 tax with general and labour tax credits (no other income)",
      "No employee pension contribution (sector pension excluded)",
      "Employer: small-employer Aof rate (payroll up to 1 082 500 EUR; larger employers pay 1.36 points more), low Awf rate (permanent contract)",
      "Whk at the 2026 national average (0.96 % + 0.56 %); the real rate depends on sector and employer",
      "Employer premiums capped at the 2026 maximum premium wage 79 409"
    ],
    caveats: [
      "Basic health insurance is paid privately out of net: about 1 884 EUR/year on average in 2026, plus a 385 EUR deductible.",
      "Most employees are in a sector or company pension fund (often 20-30 % of pensionable pay, shared); excluded here.",
      "Low earners may receive a health-care allowance (zorgtoeslag); not included.",
      "Payroll withholding differs slightly from the final tax; at low wages the gap is refunded after filing.",
      "2 000 EUR net/month is below the full-time minimum wage (14.99 EUR/hour since 1 July 2026, about 2 600 EUR/month at 40 h, before holiday allowance)."
    ],
    sources: [
      { label: "Belastingdienst, Tabel arbeidskorting 2026", url: "https://www.belastingdienst.nl/wps/wcm/connect/bldcontentnl/belastingdienst/prive/inkomstenbelasting/heffingskortingen_boxen_tarieven/heffingskortingen/arbeidskorting/tabel-arbeidskorting-2026" },
      { label: "Rijksoverheid, heffingskortingen 2026 (algemene heffingskorting, arbeidskorting)", url: "https://www.rijksoverheid.nl/themas/werk/minimumloon/vraag-en-antwoord/inkomstenbelasting/wat-is-een-heffingskorting-en-welke-heffingskortingen-zijn-er" },
      { label: "KVK, Belastingtarieven 2026 (box 1, Zvw 6.10 %, ceiling 79 409)", url: "https://www.kvk.nl/geldzaken/belastingtarieven-2026/" },
      { label: "SZW, Regeling premiepercentages werknemers- en volksverzekeringen 2026, Stcrt. 2025-42324", url: "https://zoek.officielebekendmakingen.nl/stcrt-2025-42324.html" },
      { label: "Belastingdienst, Witte maandloon-tabel and tabel bijzondere beloning 2026", url: "https://download.belastingdienst.nl/belastingdienst/dl/rekenhulpen/loonheffing/2026/v01/pdf/wit_mnd_nl_std_20260101.pdf" },
      { label: "UWV, Besluit gedifferentieerde premie Whk 2026, Stcrt. 2025-24033", url: "https://zoek.officielebekendmakingen.nl/stcrt-2025-24033.html" },
      { label: "VWS, Zvw percentages 2026, Stcrt. 2025-38055", url: "https://zoek.officielebekendmakingen.nl/stcrt-2025-38055.html" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);
      var bruto = box1(g), credAhk = ahk(g), credAk = ak(g);
      var tax = Math.max(0, bruto - credAhk - credAk);   // credits cannot exceed the box 1 amount
      var base = Math.min(g, MAX_PREMIELOON);
      var er = [["Zvw health levy (employer)", ZVW_ER], ["Unemployment WW (Awf, low)", AWF_LOW],
        ["Disability WIA (Aof, small employer)", AOF_SMALL], ["Childcare surcharge (Wko)", WKO],
        ["Return-to-work fund (Whk, average)", WHK_AVG]].map(function (it) { return [it[0], base * it[1]]; });
      var erSum = er.reduce(function (s, it) { return s + it[1]; }, 0);
      var bd = [
        { label: "Box 1 tax + national insurance, before credits", side: "tax", amount: bruto },
        { label: "General tax credit (algemene heffingskorting)", side: "tax", amount: -Math.min(credAhk, bruto) },
        { label: "Labour tax credit (arbeidskorting)", side: "tax", amount: -Math.min(credAk, Math.max(0, bruto - credAhk)) }
      ];
      er.forEach(function (it) { bd.push({ label: it[0], side: "employer", amount: it[1] }); });
      return {
        netAnnual: g - tax,
        employerCostAnnual: g + erSum,
        incomeTax: tax,
        employeeContributions: 0,
        employerContributions: erSum,
        breakdown: bd
      };
    },
    // Expected nets from the official Belastingdienst 2026 white monthly wage table (column
    // "met loonheffingskorting", below AOW age), read at the row for gross / 12, times 12. The
    // table annualises the monthly wage, so 12 x table = the annual box 1 tax after both credits.
    // It is an official computation independent of the formula in compute(). The gap to the
    // payroll practice with a separate holiday payment is shown in notes/NL.md.
    tests: [
      { grossAnnual: 25000, expectedNetAnnual: 24219.04, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "Belastingdienst witte maandloon-tabel 2026, row 2 079.00: 65.08/month x 12" },
      { grossAnnual: 40000, expectedNetAnnual: 33733.00, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "Belastingdienst witte maandloon-tabel 2026, row 3 330.00: 522.25/month x 12" },
      { grossAnnual: 80000, expectedNetAnnual: 53929.04, expectedEmployerCostAnnual: null, tolerance: 0.01,
        source: "Belastingdienst witte maandloon-tabel 2026, row 6 664.50: 2 172.58/month x 12" },
      { grossAnnual: 46249, expectedNetAnnual: 37297.00, expectedEmployerCostAnnual: null, tolerance: 0.005,
        source: "Belastingdienst witte maandloon-tabel 2026, row 3 852.00: 746.00/month x 12" },
      { grossAnnual: 69028, expectedNetAnnual: 48576.04, expectedEmployerCostAnnual: null, tolerance: 0.005,
        source: "Belastingdienst witte maandloon-tabel 2026, row 5 751.00: 1 704.33/month x 12" },
      { grossAnnual: 115278, expectedNetAnnual: 69458.04, expectedEmployerCostAnnual: null, tolerance: 0.005,
        source: "Belastingdienst witte maandloon-tabel 2026, row 9 603.00: 3 818.33/month x 12" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

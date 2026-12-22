// France — salary module (throwaway spike, 2026-12-21).
// Profile: single, 1 tax share, non-cadre employee, CDI, Paris, private company with 20 employees.
// Rates checked against the Urssaf open rules (npm modele-social 12.0.0, published 2026-12-18,
// betagouv/mon-entreprise), which are the rules behind the official Urssaf simulators.
(function (root) {
  // ---- Ceilings and reference values (2026) ----
  var PSS = 48060;                 // Plafond annuel de la Sécurité sociale 2026 = 12 x 4 005 EUR. Arrêté du 22/12/2025 (JO 23/12/2025).
  var SMIC_JAN_ANNUAL = 21876.40;  // Smic annuel au 1er janvier 2026 (1 823,03 EUR/month, 35 h), used by the RGDU. service-public.gouv.fr F24542.

  // ---- Compulsory company health cover (mutuelle) ----
  var MUTUELLE_TOTAL = 480;        // ASSUMPTION: 40 EUR/month total premium, the Urssaf simulator default (modele-social "prévoyances . santé . montant").
  var MUTUELLE_EMPLOYER_SHARE = 0.5; // Employer pays at least 50 % (Code de la sécurité sociale L911-7). Urssaf default 50 %.

  // ---- Employee contributions ----
  var EE_VIEILLESSE_PLAF = 0.069;  // Assurance vieillesse plafonnée, salarié 6,90 % up to 1 PSS. Urssaf, taux 2026.
  var EE_VIEILLESSE_DEPLAF = 0.004; // Assurance vieillesse déplafonnée, salarié 0,40 %. Urssaf, taux 2026.
  var EE_AGIRC_T1 = 0.0315;        // Agirc-Arrco tranche 1 (0-1 PSS), salarié 3,15 %. agirc-arrco.fr.
  var EE_AGIRC_T2 = 0.0864;        // Agirc-Arrco tranche 2 (1-8 PSS), salarié 8,64 %. agirc-arrco.fr.
  var EE_CEG_T1 = 0.0086;          // Contribution d'équilibre général T1, salarié 0,86 %. agirc-arrco.fr.
  var EE_CEG_T2 = 0.0108;          // CEG T2, salarié 1,08 %. agirc-arrco.fr.
  var EE_CET = 0.0014;             // Contribution d'équilibre technique, salarié 0,14 %, on 0-8 PSS, only if pay > 1 PSS. agirc-arrco.fr.
  var CSG_DEDUCTIBLE = 0.068;      // CSG déductible 6,8 %. Urssaf fiche CSG-CRDS.
  var CSG_NON_DEDUCTIBLE = 0.024;  // CSG non déductible 2,4 %. Urssaf fiche CSG-CRDS.
  var CRDS = 0.005;                // CRDS 0,5 %. Urssaf fiche CSG-CRDS.
  var CSG_BASE_ABATEMENT = 0.9825; // Base = 98,25 % of gross up to 4 PSS, 100 % above, plus employer health-cover share. Urssaf fiche CSG-CRDS.
  var CSG_ABATEMENT_CAP_PSS = 4;

  // ---- Employer contributions ----
  var ER_MALADIE = 0.13;           // Maladie-maternité-invalidité-décès 13 %. Reduced 7 % rate abolished on 01/01/2026 (folded into RGDU). Urssaf / modele-social.
  var ER_VIEILLESSE_PLAF = 0.0855; // Vieillesse plafonnée employeur 8,55 %. Urssaf.
  var ER_VIEILLESSE_DEPLAF = 0.0211; // Vieillesse déplafonnée employeur 2,11 %. Urssaf.
  var ER_ALLOC_FAM = 0.0525;       // Allocations familiales 5,25 %. Reduced 3,45 % rate abolished on 01/01/2026. Urssaf / modele-social.
  var ER_CHOMAGE = 0.04;           // Assurance chômage 4,00 % (since 05/2025), up to 4 PSS. Urssaf.
  var ER_AGS = 0.0025;             // AGS 0,25 %, up to 4 PSS. Urssaf.
  var ER_AGIRC_T1 = 0.0472;        // Agirc-Arrco T1 employeur 4,72 %. agirc-arrco.fr.
  var ER_AGIRC_T2 = 0.1295;        // Agirc-Arrco T2 employeur 12,95 %. agirc-arrco.fr.
  var ER_CEG_T1 = 0.0129;          // CEG T1 employeur 1,29 %. agirc-arrco.fr.
  var ER_CEG_T2 = 0.0162;          // CEG T2 employeur 1,62 %. agirc-arrco.fr.
  var ER_CET = 0.0021;             // CET employeur 0,21 %. agirc-arrco.fr.
  var ER_ATMP = 0.0208;            // AT/MP: national average rate 2026 = 2,08 % (arrêté du 30/12/2025, art. 2). Real rate depends on the sector.
  var ER_FNAL = 0.001;             // FNAL 0,10 % up to 1 PSS (fewer than 50 employees). Urssaf.
  var ER_CSA = 0.003;              // Contribution solidarité autonomie 0,30 %. Urssaf.
  var ER_VERSEMENT_MOBILITE = 0.032; // Versement mobilité Paris 3,20 % (Urssaf VM table, in force since 2024; applies from 11 employees).
  var ER_FORMATION = 0.01;         // Contribution formation professionnelle 1 % (11 employees or more). Code du travail L6331-9.
  var ER_TAXE_APPRENTISSAGE = 0.0068; // Taxe d'apprentissage 0,59 % + solde 0,09 %. Urssaf.
  var ER_DIALOGUE_SOCIAL = 0.00016; // Contribution au dialogue social 0,016 %. Urssaf.
  var ER_FORFAIT_SOCIAL = 0.08;    // Forfait social 8 % on employer health/prévoyance contributions (11 employees or more). Urssaf.

  // ---- Réduction générale dégressive unique (RGDU), from 01/01/2026 ----
  // coefficient = Tmin + Tdelta x [ (1/2) x (3 x Smic annuel / rémunération annuelle - 1) ]^P, rounded to 4 decimals,
  // capped at Tmin + Tdelta, nil when pay >= 3 Smic. Article D241-7 CSS; service-public.gouv.fr F24542; Urssaf.
  var RGDU_TMIN = 0.02;
  var RGDU_TDELTA = 0.3781;        // fewer than 50 employees (0,3821 from 50).
  var RGDU_P = 1.75;
  var RGDU_EXIT_MULTIPLE = 3;

  // ---- Income tax (impôt sur le revenu) ----
  // Barème of the loi de finances 2026 (applied to 2025 income). The 2027 finance law (2026 income) was not
  // confirmed as promulgated on 2026-12-21: this barème is used for 2026 income and the gap is stated in the note.
  var IR_BRACKETS = [              // CGI art. 197; service-public.gouv.fr F1419.
    { upTo: 11600, rate: 0 },
    { upTo: 29579, rate: 0.11 },
    { upTo: 84577, rate: 0.30 },
    { upTo: 181917, rate: 0.41 },
    { upTo: Infinity, rate: 0.45 }
  ];
  var IR_ABATEMENT_RATE = 0.10;    // 10 % flat deduction for professional expenses, CGI art. 83.
  var IR_ABATEMENT_MIN = 509;      // floor 2026 (modele-social, LF 2026).
  var IR_ABATEMENT_MAX = 14555;    // cap 2026 (modele-social, LF 2026).
  var IR_DECOTE_SINGLE = 897;      // décote: 897 - 45,25 % x impôt brut, single (CGI art. 197 I.4.a, LF 2026).
  var IR_DECOTE_RATE = 0.4525;
  var CEHR_BRACKETS = [            // Contribution exceptionnelle sur les hauts revenus, single. CGI art. 223 sexies.
    { upTo: 250000, rate: 0 }, { upTo: 500000, rate: 0.03 }, { upTo: Infinity, rate: 0.04 }
  ];

  function band(x, lo, hi) { return Math.max(0, Math.min(x, hi) - lo); }
  function progressive(x, brackets) {
    var tax = 0, lo = 0;
    for (var i = 0; i < brackets.length; i++) { tax += band(x, lo, brackets[i].upTo) * brackets[i].rate; lo = brackets[i].upTo; }
    return tax;
  }

  root.SALARY_COUNTRIES = root.SALARY_COUNTRIES || {};
  root.SALARY_COUNTRIES["FR"] = {
    code: "FR",
    name: "France",
    currency: "EUR",
    eurPerUnit: 1,
    fxNote: "",
    taxYear: 2026,
    city: "Paris",
    confidence: "high",
    assumptions: [
      "Non-cadre employee, CDI, company of 20 employees in Paris",
      "Income tax: one share, 10 % deduction, décote; 2026 barème of the 2026 finance law",
      "Company health cover 40 EUR/month, half paid by the employer (Urssaf default)",
      "Accident-at-work rate: national average 2.08 %",
      "General reduction of employer contributions (RGDU 2026) included",
      "Income tax counted as final tax on the year, not the monthly withholding"
    ],
    caveats: [
      "Collective agreements often add employer costs (prévoyance, extra training levy) not counted here",
      "Net uses the tax scale of the 2026 finance law. According to the press, a 2027 scale with brackets about 2.2 % higher was adopted; its promulgation was not confirmed on 2026-12-21. With the 2027 scale, net would be about 60 to 150 EUR a year higher between 25 000 and 100 000 EUR gross",
      "Accident-at-work rate varies by sector (office work is often near 0.6-1 %)",
      "Employer cost jumps by about 2 % of pay when gross reaches 3 Smic (about 65 600 EUR/year): the RGDU stops there",
      "No meal vouchers or transport refund (50 % of the Navigo pass is mandatory if the employee uses public transport)"
    ],
    sources: [
      { label: "Urssaf / betagouv, modele-social 12.0.0 (rules of mon-entreprise.urssaf.fr), 2026", url: "https://www.npmjs.com/package/modele-social" },
      { label: "Service-public.gouv.fr, Réduction générale dégressive unique (RGDU), 2026", url: "https://entreprendre.service-public.gouv.fr/vosdroits/F24542" },
      { label: "Urssaf, Réduction générale des cotisations, 2026", url: "https://www.urssaf.fr/accueil/employeur/beneficier-exonerations/reduction-generale-cotisation.html" },
      { label: "Service-public.gouv.fr, Barème de l'impôt sur le revenu, 2026", url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F1419" },
      { label: "Agirc-Arrco, Calculer les cotisations de retraite complémentaire", url: "https://www.agirc-arrco.fr/mon-entreprise/calculer-et-declarer/calculer-les-cotisations-de-retraite-complementaire/" },
      { label: "Urssaf, Versement mobilité (taux par commune)", url: "https://www.urssaf.fr/accueil/employeur/cotisations/liste-cotisations/versement-mobilite.html" }
    ],
    compute: function (grossAnnual) {
      var g = Math.max(0, grossAnnual);
      if (g === 0) return { netAnnual: 0, employerCostAnnual: 0, incomeTax: 0, employeeContributions: 0, employerContributions: 0, breakdown: [] };
      var t1 = Math.min(g, PSS);                 // tranche 1
      var t2 = band(g, PSS, 8 * PSS);            // tranche 2
      var cap4 = Math.min(g, 4 * PSS);
      var mutEr = MUTUELLE_TOTAL * MUTUELLE_EMPLOYER_SHARE;
      var mutEe = MUTUELLE_TOTAL - mutEr;
      var cetBase = g > PSS ? Math.min(g, 8 * PSS) : 0;

      // Employee side
      var eeVieil = EE_VIEILLESSE_PLAF * t1 + EE_VIEILLESSE_DEPLAF * g;
      var eeAgirc = EE_AGIRC_T1 * t1 + EE_AGIRC_T2 * t2;
      var eeCeg = EE_CEG_T1 * t1 + EE_CEG_T2 * t2 + EE_CET * cetBase;
      var csgBase = CSG_BASE_ABATEMENT * Math.min(g, CSG_ABATEMENT_CAP_PSS * PSS) + Math.max(0, g - CSG_ABATEMENT_CAP_PSS * PSS) + mutEr;
      var csgDed = CSG_DEDUCTIBLE * csgBase;
      var csgNonDedCrds = (CSG_NON_DEDUCTIBLE + CRDS) * csgBase;
      var eeTotal = eeVieil + eeAgirc + eeCeg + csgDed + csgNonDedCrds + mutEe;

      // Employer side
      var erItems = [
        ["Health insurance (maladie)", ER_MALADIE * g],
        ["Old-age insurance (vieillesse)", ER_VIEILLESSE_PLAF * t1 + ER_VIEILLESSE_DEPLAF * g],
        ["Family allowances", ER_ALLOC_FAM * g],
        ["Unemployment insurance + AGS", (ER_CHOMAGE + ER_AGS) * cap4],
        ["Complementary pension Agirc-Arrco (incl. CEG, CET)", ER_AGIRC_T1 * t1 + ER_AGIRC_T2 * t2 + ER_CEG_T1 * t1 + ER_CEG_T2 * t2 + ER_CET * cetBase],
        ["Accident at work (average rate)", ER_ATMP * g],
        ["FNAL + CSA + social dialogue", ER_FNAL * t1 + ER_CSA * g + ER_DIALOGUE_SOCIAL * g],
        ["Versement mobilité (Paris)", ER_VERSEMENT_MOBILITE * g],
        ["Training levy + apprenticeship tax", (ER_FORMATION + ER_TAXE_APPRENTISSAGE) * g],
        ["Company health cover, employer share + forfait social", mutEr * (1 + ER_FORFAIT_SOCIAL)]
      ];
      // RGDU
      var rgdu = 0;
      if (g > 0 && g < RGDU_EXIT_MULTIPLE * SMIC_JAN_ANNUAL) {
        var ratio = (1 / (RGDU_EXIT_MULTIPLE - 1)) * (RGDU_EXIT_MULTIPLE * SMIC_JAN_ANNUAL / g - 1);
        var coef = RGDU_TMIN + RGDU_TDELTA * Math.pow(ratio, RGDU_P);
        coef = Math.min(coef, RGDU_TMIN + RGDU_TDELTA);
        coef = Math.round(coef * 10000) / 10000;
        rgdu = coef * g;
      }
      erItems.push(["General reduction of employer contributions (RGDU)", -rgdu]);
      var erTotal = 0;
      for (var i = 0; i < erItems.length; i++) erTotal += erItems[i][1];

      // Income tax (final tax on the year, one share)
      var netImposable = g - eeTotal + csgNonDedCrds + mutEr; // non-deductible CSG/CRDS and employer health share are taxable
      var abat = Math.min(IR_ABATEMENT_MAX, Math.max(IR_ABATEMENT_MIN, IR_ABATEMENT_RATE * netImposable));
      var rni = Math.max(0, netImposable - abat);
      var irBrut = progressive(rni, IR_BRACKETS);
      var decote = Math.max(0, IR_DECOTE_SINGLE - IR_DECOTE_RATE * irBrut);
      var ir = Math.max(0, irBrut - Math.min(decote, irBrut));
      var cehr = progressive(rni, CEHR_BRACKETS);
      var incomeTax = ir + cehr;

      var breakdown = [
        { label: "Old-age insurance (vieillesse)", side: "employee", amount: eeVieil },
        { label: "Complementary pension Agirc-Arrco", side: "employee", amount: eeAgirc },
        { label: "Pension balancing contributions CEG + CET", side: "employee", amount: eeCeg },
        { label: "CSG + CRDS", side: "employee", amount: csgDed + csgNonDedCrds },
        { label: "Company health cover, employee share", side: "employee", amount: mutEe }
      ];
      for (var j = 0; j < erItems.length; j++) breakdown.push({ label: erItems[j][0], side: "employer", amount: erItems[j][1] });
      breakdown.push({ label: "Income tax (barème, 10 % deduction, décote)", side: "tax", amount: ir });
      if (cehr > 0) breakdown.push({ label: "High-income contribution (CEHR)", side: "tax", amount: cehr });

      return {
        netAnnual: g - eeTotal - incomeTax,
        employerCostAnnual: g + erTotal,
        incomeTax: incomeTax,
        employeeContributions: eeTotal,
        employerContributions: erTotal,
        breakdown: breakdown
      };
    },
    tests: [
      { grossAnnual: 25000, expectedNetAnnual: 19331.66, expectedEmployerCostAnnual: 29820.70, tolerance: 0.01, source: "Urssaf rules modele-social 12.0.0 + publicodes 1.10.4, run 2026-12-21 (non-cadre, CDI, Paris VM 3.2 %, <50 employees, barème standard)" },
      { grossAnnual: 40000, expectedNetAnnual: 29436.62, expectedEmployerCostAnnual: 56013.60, tolerance: 0.01, source: "Urssaf rules modele-social 12.0.0, same situation" },
      { grossAnnual: 80000, expectedNetAnnual: 52446.61, expectedEmployerCostAnnual: 117635.25, tolerance: 0.01, source: "Urssaf rules modele-social 12.0.0, same situation" },
      { grossAnnual: 30000, expectedNetAnnual: 22699.65, expectedEmployerCostAnnual: 39066.00, tolerance: 0.01, source: "Urssaf rules modele-social 12.0.0, same situation" }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);

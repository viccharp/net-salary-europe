# France (FR) — salary module note

Profile: single, 30, no children, one tax share. Non-cadre employee, CDI, full time, Paris.
Private company with 20 employees, no special regime. Tax year 2026. Confidence: high.

## How people compute it in this country

1. Payroll starts from the monthly gross (salaire brut).
2. Employee contributions are taken from the gross:
   - Old-age insurance: 6.90 % up to the social-security ceiling (PSS), 0.40 % on all pay.
   - Agirc-Arrco complementary pension: 3.15 % on tranche 1 (up to 1 PSS), 8.64 % on tranche 2 (1 to 8 PSS).
   - CEG: 0.86 % (T1) and 1.08 % (T2). CET: 0.14 %, only when pay exceeds 1 PSS, on all pay up to 8 PSS.
   - CSG 9.2 % and CRDS 0.5 %, on 98.25 % of gross up to 4 PSS, plus the employer health-cover share.
   - Employee share of the compulsory company health cover (mutuelle).
   - There is no employee health or unemployment contribution any more.
3. The result is the "net à payer avant impôt".
4. The withholding at source (prélèvement à la source) is then deducted. It is an advance on the annual tax.
5. The annual income tax uses the "net imposable": net before tax + non-deductible CSG (2.4 %) + CRDS + employer health-cover share.
6. The tax return applies a 10 % deduction for professional expenses (floor 509 EUR, cap 14 555 EUR).
7. The progressive barème applies per share: 0 %, 11 %, 30 %, 41 %, 45 %.
8. The décote reduces small tax amounts: 897 EUR − 45.25 % of the gross tax, for a single person.
9. Employer contributions are added on top of the gross:
   - Health 13 %, old-age 8.55 % (capped) + 2.11 %, family allowances 5.25 %.
   - Unemployment 4.00 % and AGS 0.25 %, up to 4 PSS.
   - Agirc-Arrco 4.72 % (T1) / 12.95 % (T2), CEG 1.29 % / 1.62 %, CET 0.21 %.
   - Accident at work (AT/MP): rate of the establishment. National average 2026: 2.08 %.
   - FNAL 0.10 % (capped, under 50 employees), CSA 0.30 %, social dialogue 0.016 %.
   - Versement mobilité Paris 3.20 % (11 employees or more).
   - Training levy 1 % (11 employees or more), apprenticeship tax 0.68 %.
   - Employer health-cover share, plus forfait social 8 % on it (11 employees or more).
10. The general reduction of employer contributions is subtracted. From 1 January 2026 it is the RGDU
    (réduction générale dégressive unique). It replaces the old Fillon reduction and the reduced health (7 %) and
    family (3.45 %) rates, which were abolished for ordinary employers.
    - Coefficient = 0.02 + 0.3781 × [½ × (3 × Smic annuel / gross annuel − 1)]^1.75, rounded to 4 decimals.
    - 0.3781 applies under 50 employees (0.3821 from 50). Maximum 0.3981.
    - The Smic used is the 1 January 2026 value: 21 876.40 EUR per year.
    - The reduction stops at 3 Smic (65 629 EUR per year).
    - Reduction = coefficient × annual gross.

## What the module includes

- All items of steps 2 to 10 above, computed on annual amounts.
- The 2026 PSS: 48 060 EUR per year (4 005 EUR per month).
- The final income tax for the year, with the high-income contribution (CEHR) above 250 000 EUR of reference income.
- Company health cover: 40 EUR per month total, half paid by the employer. This is the default of the Urssaf simulator.

## What it leaves out

- Collective-agreement items (prévoyance non-cadre, extra training levy, branch funds).
- The mandatory 50 % refund of the public-transport pass. It depends on the employee's travel.
- Meal vouchers, profit sharing, overtime, the "prime de partage de la valeur".
- The "contribution différentielle sur les hauts revenus" (minimum 20 % tax rate on very high incomes). Not checked for 2026 income.
- Part-time and below-Smic cases. The full-time legal minimum was 21 876 EUR a year on 1 January 2026 and is 22 768 EUR a year on the official page checked on 1 December 2026. The RGDU keeps the January value for all of 2026.

## Checks

Reference: the Urssaf open rules `modele-social` 12.0.0 (published 2026-12-18) run with the engine `publicodes` 1.10.4.
These are the rules behind mon-entreprise.urssaf.fr. Situation: salarié, CDI, non-cadre, date 01/06/2026,
company "moins de 50" employees, versement mobilité 3.2 %, `dirigeant = non`, income tax "barème standard".
Script: `build/fr-ref/ref.mjs`.

| Gross / year | Reference | Expected net | Obtained net | Gap | Expected cost | Obtained cost | Gap |
|---|---|---|---|---|---|---|---|
| 25 000 | Urssaf rules | 19 331.66 | 19 331 | 0.00 % | 29 820.70 | 29 821 | 0.00 % |
| 30 000 | Urssaf rules | 22 699.65 | 22 700 | 0.00 % | 39 066.00 | 39 066 | 0.00 % |
| 40 000 | Urssaf rules | 29 436.62 | 29 436 | 0.00 % | 56 013.60 | 56 014 | 0.00 % |
| 80 000 | Urssaf rules | 52 446.61 | 52 447 | 0.00 % | 117 635.25 | 117 635 | 0.00 % |

Extra points, not in `tests`: 22 000, 50 000, 65 000, 66 000, 150 000, 300 000 and 500 000 EUR all match within 1 EUR.

Independent check of the RGDU formula: service-public.gouv.fr gives, for 42 000 EUR under 50 employees,
coefficient 0.0611 and a reduction of 2 566.20 EUR. The module gives the same.

The tests share one source with the module's rates. The module is therefore a faithful copy of the Urssaf rules,
not an independent validation of them.

Result for 2 000 EUR net per month: gross 2 661 EUR per month, employer cost 3 539 EUR per month.
Income tax at that point: about 1 013 EUR per year. RGDU: about 4 580 EUR per year.

## Traps for a comparison with other countries

- The RGDU makes the employer cost very low near the Smic, and it fades out at 3 Smic. At 2 000 EUR net it cuts the cost by about 380 EUR per month.
- The employer cost jumps by about 1 300 EUR per year when gross crosses 3 Smic (65 629 EUR). The reduction ends abruptly at 2 % of pay.
- The net falls by about 45 EUR when gross crosses 1 PSS (48 060 EUR). The CET (0.14 %) then applies to the whole salary. This is the real rule; the official engine shows the same step.
- The net counts the final annual income tax. The monthly withholding at the "taux neutre" can differ for a new employee.
- Health cover: basic health insurance is in the contributions. The company mutuelle is compulsory and partly in the net.
- The AT/MP average (2.08 %) is higher than a typical office rate. Office companies under 20 employees often pay 0.6–1 %.
- The versement mobilité (3.2 %) is specific to Paris and Hauts-de-Seine. Most other French cities pay 1–2 %.

## Sources (accessed 2026-12-21)

- Urssaf / betagouv, `modele-social` 12.0.0 on npm: https://www.npmjs.com/package/modele-social
- `publicodes` 1.10.4 on npm: https://www.npmjs.com/package/publicodes
- Service-public.gouv.fr, RGDU: https://entreprendre.service-public.gouv.fr/vosdroits/F24542
- Urssaf, réduction générale: https://www.urssaf.fr/accueil/employeur/beneficier-exonerations/reduction-generale-cotisation.html
- Service-public.gouv.fr, barème de l'impôt sur le revenu: https://www.service-public.gouv.fr/particuliers/vosdroits/F1419
- Service-public.gouv.fr, Smic (checked on 1 December 2026): https://www.service-public.gouv.fr/particuliers/vosdroits/F2300
- Agirc-Arrco, calcul des cotisations: https://www.agirc-arrco.fr/mon-entreprise/calculer-et-declarer/calculer-les-cotisations-de-retraite-complementaire/
- PSS 2026 (arrêté du 22/12/2025), relayed by Centre Inffo: https://www.centre-inffo.fr/site-droit-formation/plafond-de-la-securite-sociale-fixation-des-montants-pour-2026
- Versement mobilité, Urssaf rate table (data.gouv.fr): https://www.data.gouv.fr/datasets/table-taux-vm-vma-vmrr
- 2027 finance law, press report of its adoption: https://www.moneyvox.fr/impot/actualites/111729/abattement-des-retraites-donations-impots-tout-ce-que-change-le-budget-2027-definitivement-adopte
- Barème 2027 on 2026 income, press report: https://www.toutsurmesfinances.com/actualites/a/bareme-de-l-impot-2027-sur-les-revenus-2026-finalement-releve-de-22-les-nouvelles-tranches

## About the Urssaf packages

- Size on disk: `modele-social` 765 kB (rules file 667 kB, about 133 kB gzipped). `publicodes` 1.1 MB, of which 700 kB are source maps; the engine itself is 162 kB (about 37 kB gzipped).
- Licences: both `package.json` files declare MIT. Neither npm package ships a LICENSE file. The GitHub repositories (betagouv/mon-entreprise, publicodes/publicodes) are declared MIT.
- `publicodes` has no runtime dependency. `modele-social` only needs `publicodes` as a peer. Both are ES modules.
- A single browser file is feasible: a bundler such as esbuild can produce one script of about 830 kB (about 170 kB gzipped).
- Loading and parsing the rules takes about 0.5 s in Node on the workstation. A browser will be similar or slower.
- Traps for later use: `dirigeant` defaults to "oui", so income tax is 0 unless `dirigeant = non` is set. The company size defaults to "moins de 5". The versement mobilité rate defaults to 0.

## Not verified

- Income-tax barème for 2026 income. The 2027 finance law (texte 49.3) indexes the brackets by about 2.2 % (11 855 / 30 230 / 86 438 / 185 919; décote 915). Its promulgation was not confirmed on 2026-12-21. The module keeps the 2026 finance-law barème (11 600 / 29 579 / 84 577 / 181 917), as the Urssaf rules do. The new brackets come from the press. Effect: the 2027 barème would raise the net by 59 EUR per year at 30 796 EUR gross (0.25 %), 152 EUR at 45 964 (0.46 %) and 152 EUR at 76 761 (0.30 %).
- The 10 % deduction cap (14 555) and floor (509) and the décote (897) for 2026 income: same issue, taken from the Urssaf rules.
- The versement mobilité rate of 3.20 % for Paris: read from secondary pages that quote the Urssaf table. The Urssaf search tool itself was not queried.
- Agirc-Arrco, CSG, vieillesse and unemployment rates: taken from the Urssaf rules, not re-read on each official page.
- The 40 EUR per month health-cover premium is a simulator default, not a measured market average.

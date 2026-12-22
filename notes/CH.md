# Switzerland (CH) — city of Zurich, tax year 2026

## How people compute it in this country

Swiss citizens and C-permit holders are not taxed at source. They file a return and receive an assessment the next year.
The payroll only deducts social insurance. The tax is paid separately, so net pay on the payslip is higher than the real net.
The module computes the assessed tax and deducts it, as the spec requires.

Steps for the payroll:
1. AHV/IV/EO: 5.3 % employee, 5.3 % employer, on the whole salary.
2. ALV (unemployment): 1.1 % each, up to CHF 148 200.
3. NBU (non-occupational accident): employee, contract rate, up to CHF 148 200.
4. BVG (pension): coordinated salary = salary capped at 90 720, minus 26 460, at least 3 780. Only above the entry threshold of 22 680. Age 25-34: 7 % credit, at least half paid by the employer.
5. Employer only: FAK (family fund, canton rate), BU (occupational accident), AHV administration costs, Zurich vocational training fund.

Steps for the tax (same logic in the official ESTV calculator):
1. Net salary = gross minus employee social contributions.
2. Deduct other professional expenses: 3 % of net salary, min 2 000, max 4 000 (federal and Zurich).
3. Deduct the flat insurance premium deduction: federal 1 800, Zurich 2 900 (with pillar 2). Without pillar 2: 2 700 and 4 350.
4. Federal tax: single tariff of art. 36 DBG, 2026 version. A tax below CHF 25 is not levied (art. 36 al. 3).
5. Zurich "simple tax": Grundtarif of § 35 StG, 2026 version. Multiply by the canton rate (95 %) and the city rate (119 %).
6. Add the Zurich personal tax of CHF 24.

## What the module includes

- All employee social contributions above, BVG at the legal minimum.
- Federal, cantonal and city income tax, personal tax.
- Employer: AHV/IV/EO, ALV, FAK 1.025 %, vocational fund 0.1 %, BU 0.12 %, AHV admin costs (1 % of AHV contributions), BVG employer half.

## What it leaves out

- Mandatory basic health insurance. It is paid privately: CHF 486 to 677 a month in 2026 for an adult in Zurich city (region 1, deductible 300, no accident cover), median 543 over 122 offers of all models. Source: Federal Office of Public Health, premium overview 2026, https://www.priminfo.admin.ch/downloads/praemien_2026.pdf (tables "2026 ZH", adults, region 1). An earlier version of this note gave CHF 490 from a comparison site: too low for the standard model (CSS 586.90, Atupri 591.10).
- BVG risk and admin premiums (often 1-2 % of coordinated salary). The ESTV calculator leaves them out too.
- BVG security fund levy: 0.11 % of coordinated salary, plus 0.002 % on another base. It is mandatory for pension funds, at most CHF 71 per year here. How it is shared between employer and employee was not found.
- Pension above the legal minimum. Many real plans insure salary above 90 720 too.
- Commuting and meal deductions. They need proof of costs, so they are not "standard".
- Church tax, wealth tax, pillar 3a.
- Daily sickness allowance insurance (KTG). It is common but not mandatory.

## Checks

Reference: ESTV Steuerrechner, tax year 2026, 8001 Zürich, single, 30, no children, no religion, gross income mode. Expected net = gross − social contributions shown − total tax shown.

| Gross CHF | Expected net | Module net | Gap |
|---|---|---|---|
| 30 000 | 26 691 | 26 689 | 0.01 % |
| 65 000 | 53 693 | 53 687 | 0.01 % |
| 90 000 | 71 767 | 71 766 | 0.00 % |
| 100 000 | 78 520 | 78 762 | +0.31 % |
| 168 193 (taxable income mode) | 124 504 | 124 502 | 0.00 % |
| 150 000 (not in `tests`) | 111 275 | 112 723 | +1.30 % |

The tax engine reproduces the ESTV amounts to the franc (canton, city and federal lines checked by hand at 30 000 and 100 000).
Above CHF 90 720 the gap comes from the pension. ESTV adds 3.5 % employee pension on salary above 90 720 (extra-mandatory). The module keeps the legal minimum.
At 168 193 the calculator was given the taxable income (canton 147 907, federal 149 007). The pension base is then the same on both sides. The calculator tax is 30 303 and the contributions at the legal minimum are 13 386.
No official reference exists for the employer cost.

## Traps for a comparison with other countries

- Health insurance is private and large. Adding about CHF 500/month would cut the net by about a quarter at 2 000 EUR net.
- Payslip net is not real net: tax comes later by assessment.
- Local tax depends strongly on the commune. Zurich city (119 %) is mid-range in the canton. Zug or Schwyz communes tax much less.
- Pension is a large part of the deductions and stays the employee's capital. Other countries treat pension as tax.
- NBU and FAK rates depend on the insurer and the fund. Real NBU rates run from about 0.4 % to 1.5 %.
- The accident rates are office rates: 0.12 % (work) + 0.4 % (non-work) = 0.52 %. The accident statistics give about 1.6 % of insured payroll for both parts over all sectors, supplements included.
- Net pay falls slightly when salary crosses the BVG entry threshold (CHF 22 680). This is a real legal step.
- Net pay also falls by about CHF 24 near CHF 24 010 of gross, where the direct federal tax reaches CHF 25 and starts to be levied. This is a legal step too.

## Sources (accessed 2026-12-21)

- ESTV, Rundschreiben 2-215-D-2025, Tarif und Abzüge 2026: https://www.estv.admin.ch/dam/de/sd-web/vFK3ntWLQ4s4/2-215-D-2025-d.pdf
- ESTV, Kantonsblatt Zürich, Stand Februar 2026 (Grundtarif 2026, Abzüge): https://www.estv2.admin.ch/stp/kb/zh-de.pdf
- ESTV, Steuerrechner: https://swisstaxcalculator.estv.admin.ch/#/calculator/income-wealth-tax
- ESTV, Erläuterungen zu den Steuerberechnungen (NBU 0.4 %, BVG method): https://www.estv2.admin.ch/sonstige/steuerrechner-steuerberechnungen.pdf
- Kanton Zürich, Handbuch Personalrecht, Beiträge ab 1.1.2026: https://www.zh.ch/de/arbeiten-beim-kanton/fuer-hr-profis/handbuch-personalrecht/definition/lohn/lohnabzuege/beitraege-an-die-sozialversicherungen.html
- SVA Zürich, Lohndeklaration 2026 (ALV ceiling 148 200): https://svazurich.ch/content/dam/sva-dokumente/2000_ak/2800_vb/2800_vb1_lohndeklaration_2026_023.051.pdf
- SVA Zürich, Verwaltungskostenbeiträge ab 2026: https://svazurich.ch/content/dam/sva-dokumente/2000_ak/2800_vb/2800_vb1_verwaltungskostenbeitraege_ab_2026.pdf
- Kanton Zürich, Berufsbildungsfonds: https://www.zh.ch/de/bildung/berufslehre/berufsbildungsfonds.html
- BSV, Wichtige Masszahlen im Bereich der beruflichen Vorsorge 2026: https://www.bsv.admin.ch/dam/de/sd-web/GZplHByBJoFc/Internet_Masszahlenarticles_25_26_d.pdf
- Sicherheitsfonds BVG, contribution rates 2026: https://sfbvg.ch/en/currently/news-messages/article/contribution-rates-2026
- Unfallstatistik UVG, Schlüsselzahlen: https://www.unfallstatistik.ch/d/neuza/schluesselzahlen_d.htm
- Informationsstelle AHV/IV, Sozialversicherungen in der Schweiz, Änderungen 2026: https://www.shop.ahv-iv.ch/data/docs/de/82816/Update-%C2%ABSozialversicherungen-in-der-Schweiz%C2%BB-Stand-1.-Januar-2026.pdf
- Kanton Zürich, Prämienverbilligung 2026 (mean premium): https://www.zh.ch/de/news-uebersicht/medienmitteilungen/2025/09/kanton-legt-praemienverbilligungen-2026-fest.html
- ECB reference rates, 18.12.2026: https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html

## Not verified

- FAK rate 1.025 %: read on the canton's HR page for its own staff (FAK Kanton Zürich). Not confirmed on an SVA Zürich page. Other Zurich family funds charge different rates.
- BU 0.12 % and NBU 0.4 %: one employer contract (canton, AXA) and the ESTV assumption. Not a market average.
- AHV admin cost: the SVA band depends on the firm's total AHV contributions. A 20-staff firm with CHF 1.5-1.9 M payroll falls in the 1.00 % band. A smaller payroll pays 1.25 %.
- Vocational fund exemption threshold for small payrolls was not checked.
- Health premium range: built from insurer examples and the canton mean (CHF 385/month, all ages). Not an official adult average for Zurich city.

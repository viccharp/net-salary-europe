# Spain (ES) — salary module note

Profile: single, 30, no children, no disability. Resident in Madrid (Comunidad de Madrid).
Permanent contract (indefinido), full time, office job. Private company with 20 employees. Tax year 2026.
Confidence: high for the employee side and the tax; medium for the accident-insurance rate.

## How people compute it in this country

1. Payroll works on the annual gross, often paid in 14 instalments (12 + 2 extra). The annual total is what counts.
2. Social security (Seguridad Social) uses a monthly contribution base. Extra payments are prorated into it.
   The base is capped at 5 101.20 EUR per month in 2026 (61 214.40 EUR per year).
3. Employee contributions on the base:
   - Contingencias comunes 4.70 %.
   - Desempleo 1.55 % (permanent contract).
   - Formación profesional 0.10 %.
   - MEI (intergenerational equity mechanism) 0.15 %. Total employee rate: 6.50 %.
4. Employer contributions on the base:
   - Contingencias comunes 23.60 %, desempleo 5.50 %, FOGASA 0.20 %, formación profesional 0.60 %, MEI 0.75 %.
   - AT/EP accident insurance from the tarifa de primas. Office work: 1.50 % (IT 0.80 + IMS 0.70).
5. Pay above the maximum base carries the cotización adicional de solidaridad (from 2025).
   2026 rates: 1.15 % up to 10 % above the cap, 1.25 % from 10 % to 50 % above, 1.46 % beyond.
   The order prints the split. Employee: 0.19 / 0.21 / 0.24 %. Employer: 0.96 / 1.04 / 1.22 %.
6. IRPF (income tax), annual liquidation:
   - Net work income (RNT) = gross − employee social contributions.
   - Reducción por obtención de rendimientos del trabajo (art. 20 LIRPF): 7 302 EUR up to an RNT of 14 852, then falling to 0 at 19 747.50.
   - "Otros gastos": a flat 2 000 EUR.
   - Base liquidable = RNT − 2 000 − reduction.
   - State quota: the state scale (9.5 % to 24.5 %) on the base, minus the same scale on the mínimo personal of 5 550 EUR.
   - Regional quota: the Madrid scale (8.5 % to 20.5 %) on the base, minus the same scale on the Madrid mínimo of 5 956.65 EUR.
   - Deducción por obtención de rendimientos del trabajo (DA 61ª LIRPF, RDL 5/2026): 590.89 EUR up to 17 094 EUR of gross pay, minus 20 % of the excess, nil from 20 048.45 EUR. It keeps minimum-wage earners free of tax.
7. Monthly withholding (retención) follows the AEAT algorithm. It uses a generic scale (19 % to 47 %), not the Madrid scale.
   In Madrid the withholding is therefore higher than the final tax. The difference is refunded after the annual return.
8. Non-filing rule. A worker with one employer and pay up to 22 000 EUR need not file a return.
   The withholding is then the final tax when it is lower than the computed tax. This happens between about 19 560 and 21 740 EUR of gross pay and is worth up to about 135 EUR per year.

## What the module includes

- All items of steps 2 to 6, computed on annual amounts.
- The final IRPF of the year (state + Madrid), not the withholding.
- The non-filing rule of step 8. This is the only case where the withholding is used.
- AT/EP at the office rate 1.50 %.
- The solidarity contribution above the maximum base, both sides.

## What it leaves out

- The minimum contribution base. Below 17 094 EUR per year (minimum wage 2026: 1 221 EUR × 14) the module does not raise the base.
- Madrid regional deductions that depend on personal choices (rent paid by people under 35, etc.).
- Sector agreements (convenio) items: extra pay, private health insurance, meal cards.
- Temporary contracts (higher unemployment rate, 6.70 % employer, 1.60 % employee).

## Checks

Reference: REAF (Registro de Economistas Asesores Fiscales, Consejo General de Economistas), "Panorama de la fiscalidad
autonómica y foral 2026", IRPF example "contribuyente que obtiene únicamente rentas del trabajo, soltero, menor de 65 años y sin hijos".
REAF gives the tax. The expected net adds the employee social contributions from the official 2026 rates.

| Gross / year | REAF Madrid IRPF | Module IRPF | Expected net | Obtained net | Gap |
|---|---|---|---|---|---|
| 20 000 | 1 772.00 | 1 773.32 | 16 928.00 | 16 927 | 0.01 % |
| 25 000 | 3 298.37 | 3 298.37 | 20 076.63 | 20 077 | 0.00 % |
| 30 000 | 4 598.02 | 4 598.02 | 23 451.98 | 23 452 | 0.00 % |
| 45 000 | 8 881.46 | 8 881.46 | 33 193.54 | 33 194 | 0.00 % |
| 70 000 | 17 839.25 | 17 839.26 | 48 164.59 | 48 165 | 0.00 % |
| 110 000 | 35 000.79 | 35 000.82 | 70 913.67 | 70 914 | 0.00 % |

Extra points, not in `tests`: with the printed split of the solidarity contribution, the tax matches REAF to the cent from 110 000 to 600 000 EUR.

The 20 000 EUR point tests the non-filing rule. REAF shows 1 772.00 EUR for every common-regime region at 20 000.
That figure is exactly the 2026 AEAT withholding (rate 8.86 %, capped by the 43 % rule of art. 85.3 RIRPF).
REAF therefore applies the non-filing rule of step 8, as the module does. The liquidation alone would give 1 871.35 EUR.

Comparison with the AEAT withholding algorithm 2026 (computed from the official document, not from the online calculator):

| Gross / year | Withholding | Final IRPF (module) | Refund after the return |
|---|---|---|---|
| 25 000 | 3 522.50 | 3 298.37 | 224 |
| 30 000 | 4 926.00 | 4 598.02 | 328 |
| 40 000 | 7 744.00 | 7 204.32 | 540 |
| 80 000 | 23 136.00 | 22 130.33 | 1 006 |

No official employer-cost reference exists. The employer rates come straight from the Orden PJC/297/2026 and the Seguridad Social table.

Result for 2 000 EUR net per month: gross 2 568 EUR per month (30 816 EUR per year), employer cost 3 393 EUR per month.
At that point: employee contributions 2 003 EUR per year, IRPF 4 809 EUR per year, employer contributions 9 906 EUR per year.

## Traps for a comparison with other countries

- The net uses the final tax. A Madrid employee sees a lower monthly net (higher withholding) and gets a refund the next year. At 2 000 EUR net the refund is about 330 EUR.
- Salaries are often quoted as 14 payments. "2 000 EUR net per month" in Spanish usage often means 14 × 2 000. The module compares 12-month equivalents.
- The contribution cap makes employer cost grow slowly above 61 214 EUR. Only the solidarity contribution (about 1 %) applies above it.
- From about 30 000 EUR gross, Madrid has the lowest income tax of the common regime. At 30 000 EUR another region takes 34 to 361 EUR more. At 25 000 EUR Extremadura and La Rioja take slightly less.
- AT/EP varies by activity. 1.50 % is the office rate. Industrial or construction jobs pay several times more.
- No church tax, no local income tax. Municipal taxes in Madrid are not on wages.

## Sources (accessed 2026-12-21)

- BOE, Orden PJC/297/2026 (cotización 2026), consolidated: https://www.boe.es/buscar/act.php?id=BOE-A-2026-7296
- BOE, Real Decreto-ley 3/2026 (tarifa de primas 2026): https://www.boe.es/eli/es/rdl/2026/02/03/3/con
- AEAT, manual IRPF 2025, who must file a return (22 000 EUR limit): https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025/c01-campana-declaracion-renta/quienes-estan-obligados-presentar-declaracion-irpf/delimitacion-obligacion-declarar-irpf.html
- Seguridad Social, bases y tipos de cotización 2026: https://www.seg-social.es/wps/portal/wss/internet/Trabajadores/CotizacionRecaudacionTrabajadores/36537
- AEAT, algoritmo de cálculo del tipo de retención 2026 (10/09/2026): https://sede.agenciatributaria.gob.es/static_files/Sede/Programas_ayuda/Retenciones/2026/Algoritmo%20Retenciones-2026_10sept.pdf
- AEAT, novedades del RDL 5/2026 (deducción DA 61ª): https://sede.agenciatributaria.gob.es/static_files/Sede/Actualidad/Novedades/2026/BOLINFORM%20_RDL_5_2026.pdf
- BOE, Ley 13/2023 de la Comunidad de Madrid (escala y mínimo autonómicos): https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-5610
- REAF, Panorama de la fiscalidad autonómica y foral 2026: https://multimedia2.coev.com/pdfs/panorama-fiscalidad2026.pdf
- Comunidad de Madrid, announcement of a 0.5-point cut from 2027: https://www.comunidad.madrid/notas-prensa/2026/01/26/diaz-ayuso-anuncia-nueva-rebaja-medio-punto-irpf-ahorrara-otros-500-millones-madrilenos

## Not verified

- MEI 2026. The BOE order (art. 16) gives 0.90 % (0.75 employer, 0.15 employee). The Seguridad Social page still showed 0.80 % (0.67 / 0.13) and said it was being updated. The module uses the BOE figure.
- The 22 000 EUR filing limit was read in the official manual for 2025 income, not in a 2026 manual.
- The online AEAT withholding calculator was not run. The withholding figures come from a re-implementation of the official algorithm document.
- The Madrid scale and mínimo for 2026: the 2023 law is confirmed; no 2026 change was found, and the announced cut targets 2027.

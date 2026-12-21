# Germany (DE) — tax year 2026

Profile: single, 30, no children, Berlin, tax class I, no church tax. Statutory health insurance. Private employer with 20 employees.

## How people compute it in this country

1. The payroll takes the monthly gross. It computes employee social contributions on it.
2. Each insurance has its own ceiling (Beitragsbemessungsgrenze). Pension and unemployment stop at 8 450 EUR/month. Health and care stop at 5 812.50 EUR/month.
3. Employee rates: pension 9.3 %, unemployment 1.3 %, health 7.3 % plus half the fund's additional rate, care 1.8 % plus 0.6 % for childless people over 23.
4. The payroll then computes wage tax (Lohnsteuer) with the official programme of the Finance Ministry (Programmablaufplan, PAP 2026). The steps are:
   - annualise the wage;
   - subtract the employee lump sum (1 230 EUR) and the special-expenses lump sum (36 EUR);
   - subtract the Vorsorgepauschale: the employee pension share, plus health (at 14.0 % / 2 plus half the additional rate) and care. Unemployment counts only within a 1 900 EUR cap shared with health and care, so in practice it counts only at very low wages;
   - apply the 2026 income-tax tariff (§ 32a EStG, basic allowance 12 348 EUR);
   - add the solidarity surcharge. It is zero up to 20 350 EUR of wage tax, then phases in at 11.9 % of the excess, up to 5.5 %.
5. For one employer and tax class I, the annual wage tax equals the assessed tax. No refund or back-payment is expected.
6. The employer pays its half of pension, unemployment and health (including half the additional rate) and 1.8 % care. On top come the U1 sick-pay levy (compulsory up to 30 employees), the U2 maternity levy, the U3 insolvency levy, and accident insurance to the trade association (BG).

## What the module includes

- All employee contributions above, with the 2026 ceilings.
- Wage tax by the PAP 2026 steps, and the solidarity surcharge.
- Employer: pension, unemployment, health, care, U1 2.1 %, U2 0.44 %, U3 0.15 %, accident insurance 1.09 %.
- A simplified mini-job (up to 603 EUR/month) and transition zone (603 to 2 000 EUR/month). These wages are below the full-time minimum wage, so they matter only for monotonicity.

## What it leaves out

- Church tax (9 % of wage tax in Berlin). Excluded for every country.
- Private health insurance. It becomes possible above 77 400 EUR/year.
- Company pension, capital-forming benefits, collective-agreement items.
- The real additional rate of a given fund. The module uses the official average, 2.9 %.

## Checks

The wage tax function reproduces the BMF calculator exactly at 9 gross values (12 000 to 400 000 EUR, tax and surcharge to the cent). The BMF interface was queried on 2026-12-21 with LZZ=1, STKL=1, KVZ=2.90, PVZ=1, KRV=0, ALV=0, PKV=0.

| Reference | Gross | Expected net | Obtained | Gap |
|---|---|---|---|---|
| BMF interface tax 1 251 + contributions at official rates | 25 000 | 18 311.50 | 18 311.50 | 0.00 % |
| brutto-netto-rechner.digital, 2026, StKl 1 (2 241 EUR/month) | 40 000 | 26 886 | 26 893 | 0.03 % |
| BMF interface tax 15 694 + contributions | 80 000 | 48 048.88 | 48 048.88 | 0.00 % |
| BMF interface tax 44 193 + surcharge 2 430.61 + contributions | 150 000 | 84 850.89 | 84 850.89 | 0.00 % |

Limits of these checks:
- At 25 000, 80 000 and 150 000 the contributions are computed from the official rates, not read from a simulator. Only the tax is an external output.
- At 40 000 a third-party calculator gives the same net. Its components are partly inconsistent, but its total matches. Another site (nettocalc.com) shows the same contributions (8 700 EUR) but a higher wage tax (4 773 EUR). That figure disagrees with the BMF calculator (4 407 EUR), so it is rejected.
- No external reference was found for the employer cost.

Result for 2 000 EUR net per month: gross 2 904 EUR/month, employer cost 3 628 EUR/month (employer charges 24.9 % of gross).

## Traps for a comparison with other countries

- Germany puts health and long-term care inside the payslip (about 11 % of gross for the employee). Countries where basic health insurance is paid privately (Netherlands, Switzerland) look better on net than they are.
- The additional health rate varies by fund, from about 2.2 % to above 4 %. One point of rate moves net by about 0.5 % of gross.
- U1/U2 depend on the fund and on the chosen reimbursement level. Accident insurance depends on the trade association: office work is often 0.5 % or less, construction several percent.
- Above 69 750 EUR the health and care ceiling flattens contributions. Above 101 400 EUR the pension ceiling does. High salaries therefore look cheap in social terms.
- The solidarity surcharge only starts around 92 500 EUR gross for this profile.

## Sources (accessed 2026-12-21)

- BMF, Lohn- und Einkommensteuerrechner, external interface 2026: https://www.bmf-steuerrechner.de/interface/2026Version1.xhtml
- BMF, Programmablaufpläne zur Lohnsteuer 2026 (letter of 12.11.2025), summary: https://www.haufe.de/steuern/finanzverwaltung/programmablaufplaene-zur-lohnsteuer-ab-2026_164_665400.html
- Barmer, Rechengrößen 2026 (ceilings, mini-job limit, transition zone, factor F, minimum wage): https://www.barmer.de/firmenkunden/sozialversicherung/beitraege/rechengroessen-1003624
- Bundesanzeiger, average additional contribution 2026 = 2.9 %: https://www.bundesanzeiger.de/pub/publication/oUJYVk8GYRXybnb9Y4h/content/oUJYVk8GYRXybnb9Y4h/BAnz%20AT%2010.11.2025%20B7.pdf
- Krankenkassen.de, average additional rate actually charged in early 2026 (about 3.13 %): https://www.krankenkassen.de/gesetzliche-krankenkassen/system-gesetzliche-krankenversicherung/durchschnittlicher-zusatzbeitrag/
- TK, insolvency levy 2026 = 0.15 %: https://www.tk.de/firmenkunden/service/fachthemen/fachthema-beitraege/insolvenzgeldumlage-2047584
- TK, U1 choice and rates 2026: https://www.tk.de/firmenkunden/service/fachthemen/versicherung-fachthema/wahlerklaerung-umlagesatz-2046972
- DGUV, Bilanz 2024 (average BG rate 1.09 %): https://www.dguv.de/de/mediencenter/pm/bilanz-2024.jsp
- Third-party check at 40 000: https://brutto-netto-rechner.digital/rechner/40000-euro-jahr-steuerklasse-1

## Not verified

- The PAP 2026 text itself could not be opened (server errors). The steps were rebuilt and then matched against the BMF calculator at 9 points. The rule for the unemployment share in the Vorsorgepauschale is inferred. It has no effect for this profile at any wage where tax is due.
- U1 2.1 % and U2 0.44 % are TK rates, read from a search summary. Other funds differ (U2 0.22 % to 0.50 %).
- The 1.09 % accident rate is a 2024 average over all commercial BGs, not a 2026 rate for a given trade.
- Mini-job and transition-zone formulas are simplified. The mini-job U1 rate (1.1 %) is an assumption.
- Pension 18.6 %, unemployment 2.6 % and care 3.6 % for 2026 are taken as consistent with the BMF calculator and two calculators. No primary statute page was opened for them.

# Norway (NO) — Oslo, tax year 2026

## How people compute it in this country

The employer withholds tax every month from a tax card (skattekort). The card is a percentage or a table. Skatteetaten builds it from the same rules as the final assessment.
The final tax is settled the next spring. For a plain wage earner the card and the assessment agree closely.
The module computes the annual assessed tax.

Steps for the employee:
1. Trygdeavgift (national insurance): 7.6 % of gross wage. Nothing below NOK 99 650. Above it, never more than 25 % of the income over 99 650.
2. Ordinary income = gross minus minstefradrag (46 % of gross, max 95 700).
3. Tax on ordinary income: 22 % of (ordinary income − personfradrag 114 540). The 22 % includes the municipal and county shares. Oslo uses the standard rate.
4. Trinnskatt (bracket tax) on gross wage: 1.7 % from 226 100, 4.0 % from 318 300, 13.7 % from 725 050, 16.8 % from 980 100, 17.8 % from 1 467 200.
5. Net = gross − trygdeavgift − tax on ordinary income − trinnskatt.

Steps for the employer:
1. Arbeidsgiveravgift (AGA): 14.1 % in zone I (Oslo). No ceiling.
2. Mandatory occupational pension (OTP): at least 2 % of salary up to 12 G, from the first krone.
3. AGA also applies to the pension contribution.

## What the module includes

- Trygdeavgift, tax on ordinary income, trinnskatt, with minstefradrag and personfradrag only.
- Employer: AGA 14.1 % on salary, OTP 2 % up to 12 G (12 × average G 2026 = NOK 1 613 028), AGA on OTP.

## What it leaves out

- Holiday pay mechanics. Norway pays feriepenger (10.2 % of the previous year's pay) in June instead of the normal salary. The annual gross already contains it. The module divides the annual amounts by 12.
- Pension above the 2 % minimum. Many firms pay 3-7 %. Collective agreements often require more than 2 %.
- OTP disability-waiver premium and administration costs. The employer pays both on top of the 2 % (OTP law § 4). No sourced amount found.
- OTP for staff under 13. Not relevant to the profile.
- Occupational injury insurance (yrkesskadeforsikring). It is mandatory but priced by insurers. No sourced average premium found. Not modelled, so the employer cost is slightly understated.
- Union dues, commuting, loan interest and other deductions.
- Wealth tax.
- Pilot tax allowance for young people (born 1991-2006). About 100 000 randomly selected people get it. It is worth up to NOK 27 500 a year up to a gross of 345 000, about 10 600 at 537 136, and nothing from 657 500.

## Checks

Reference: smartepenger.no, "Skatteberegning for lønnsmottakere 2026". It is an independent calculator. Settings: wage income only, minstefradrag, no other deductions. Expected net = gross − "sum skatt" (trygdeavgift included).

| Gross NOK | Expected net | Module net | Gap |
|---|---|---|---|
| 350 000 | 289 817 | 289 817 | 0.00 % |
| 650 000 | 489 017 | 489 017 | 0.00 % |
| 1 000 000 | 694 131 | 694 130 | 0.00 % |
| 1 300 000 | 854 930 | 854 930 | 0.00 % |

Second reference: the official Skatteetaten tax calculator 2026, wage income only. Expected net = gross − estimated tax.

| Gross NOK | Expected net | Module net | Gap |
|---|---|---|---|
| 537 136 | 414 075 | 414 076 | 0.00 % |
| 801 695 | 582 308 | 582 308 | 0.00 % |
| 1 338 831 | 875 744 | 875 744 | 0.00 % |

The calculator and the smartepenger table differ by NOK 1 at 650 000 (rounding).
The module was also checked line by line at 250 000 and 450 000 against the same table: trygdeavgift, tax on ordinary income and trinnskatt agree.
No official reference exists for the employer cost. The employer side is built from the AGA rate and the OTP law only.

## Traps for a comparison with other countries

- The pension is employer-paid and stays outside the employee's net and gross. Other countries deduct pension from the employee.
- AGA depends on the zone. Oslo is zone I (14.1 %). Northern zones pay down to 0 %.
- The 2 % OTP minimum understates real employer cost. A firm with a 5 % plan adds about 3.4 % of salary (with AGA).
- Holiday pay: feriepenger replaces the salary during the holidays, it is not added to the yearly salary (årslønn) of an offer. The reader types the årslønn as it is. A full year ends about 1 % above it. The first year without earned feriepenger ends 8 to 10 % below it when all holidays are taken. Source: Arbeidstilsynet, holiday pay page. An earlier version of this note said about 10 %: wrong.
- The extra 5 % AGA on high pay (2023-2024) no longer applies. Older sources still show it.

## Sources (accessed 2026-12-21)

- Skatteetaten, Forskuddsutskrivingen 2026: https://www.skatteetaten.no/en/rettskilder/type/uttalelser/uttalelser/forskuddsutskrivingen-2026/
- Skatteetaten, satser: trinnskatt, trygdeavgift, minstefradrag, personfradrag 2026: https://www.skatteetaten.no/satser/
- Skatteetaten, arbeidsgiveravgift 2026 (zone I 14.1 %, extra AGA marked as expired): https://www.skatteetaten.no/satser/arbeidsgiveravgift/?year=2026
- Skatteetaten, Skatte-ABC "Arbeidsgiveravgift", section on pension contributions (A-13-3.6): https://www.skatteetaten.no/rettskilder/type/handboker/skatte-abc/
- Lovdata, Lov om obligatorisk tjenestepensjon (OTP) § 4: https://lovdata.no/dokument/NL/lov/2005-12-21-124
- Lovdata, innskuddspensjonsloven § 4-2 (age limit): https://lovdata.no/dokument/NL/lov/2000-11-24-81
- Lovdata, yrkesskadeforsikringsloven: https://lovdata.no/dokument/NL/lov/1989-06-16-65
- Lovdata, folketrygdloven § 23-2: https://lovdata.no/dokument/NL/lov/1997-02-28-19
- NAV, Grunnbeløpet i folketrygden: https://www.nav.no/grunnbelopet
- Skatteetaten, Tax calculator 2026: https://skattekalkulator.formueinntekt.skatt.skatteetaten.no/
- Smartepenger.no, Skatteberegning for lønnsmottakere 2026: https://www.smartepenger.no/kalkulatorer/3819-skatteberegning-for-lonnsmottakere-2026
- ECB reference rates, 18.12.2026: https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html

## Not verified

- The OTP cap uses the average G for 2026 (134 419). Practice varies: some schemes use G on 1 January or the current G. The effect only shows above NOK 1.6 M.
- AGA on the pension contribution: confirmed in law and in Skatte-ABC. Not checked on a payroll example.
- Yrkesskadeforsikring: no sourced average premium was found.

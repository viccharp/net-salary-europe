# Iceland (IS) — Reykjavík, tax year 2026

## How people compute it in this country

The employer withholds tax every month (staðgreiðsla). Skatturinn publishes one set of withholding rates for the whole country.
Those rates use the average municipal tax (meðalútsvar 14.94 %). The final assessment (álagning) the next year uses the real municipal rate.
The module computes the assessed tax for Reykjavík.

Steps for the employee:
1. Pension fund: 4 % of gross. It is deducted from the tax base.
2. Tax base = gross − 4 %.
3. Withholding rates 2026 (state + average municipal): 31.49 % up to ISK 498 122 per month, 37.99 % up to 1 398 450, 46.29 % above.
4. State part = rate − 14.94 %: 16.55 %, 23.05 %, 31.35 %. Municipal part in Reykjavík: 14.97 % flat (the legal maximum).
5. Subtract the personal credit (persónuafsláttur): ISK 72 492 per month, 869 898 per year. It cannot make the tax negative.
6. At assessment, add two per-person levies when the tax base exceeds ISK 2 617 618: broadcasting fee (útvarpsgjald) 22 200 and elderly-care fund levy (framkvæmdasjóður aldraðra) 14 614.

Steps for the employer:
1. Pension fund: 11.5 % (total legal minimum 15.5 %; the 4 / 11.5 split comes from the general collective agreements).
2. Tryggingagjald (payroll tax): 6.35 % on salary plus the employer pension contribution.
3. Rehabilitation fund (VIRK): 0.10 % of wages.

## What the module includes

- Pension 4 % employee, state tax, Reykjavík municipal tax, personal credit, the two per-person levies.
- Employer: pension 11.5 %, tryggingagjald 6.35 % on (salary + employer pension), VIRK 0.10 %.

## What it leaves out

- Union dues. Usually about 0.7-1 % of pay, withheld by the employer. They come from agreements, not from law.
- Union funds paid by the employer: sickness fund (about 1 %), holiday-home fund (about 0.25 %), training fund (about 0.3 %). Act 55/1980 makes payment to these funds compulsory for all workers. The 1 % sickness fund rate is reported as a legal minimum (Act 19/1979, art. 7, legal text not read). The other rates come from the collective agreements. Total about 1.55 % of pay.
- Voluntary supplementary pension (séreignarsparnaður): 2-4 % employee, 2 % employer match. Very common, not mandatory.
- Holiday pay: it is inside the annual gross. The module works on annual amounts.
- Child benefits, interest relief and other assessment items.

## Checks

Reference: Skatturinn official withholding calculator (reiknivél staðgreiðslu), year 2026, single, monthly pay, pension 4 %, employer contribution 11.5 %.
Expected net = 12 × "Heildarlaun eftir frádrátt" − 36 814 (the two 2026 levies, not in the withholding calculator).
Expected employer cost = 12 × (salary + employer pension + tryggingagjald), from the same calculator.

| Gross ISK/year | Monthly | Expected net | Module net | Gap | Expected cost | Module cost | Gap |
|---|---|---|---|---|---|---|---|
| 4 080 000 | 340 000 | 3 516 494 | 3 515 309 | −0.03 % | 4 838 064 | 4 842 154 | +0.08 % |
| 8 160 000 | 680 000 | 6 079 238 | 6 076 885 | −0.04 % | 9 676 140 | 9 684 308 | +0.08 % |
| 18 000 000 | 1 500 000 | 11 895 566 | 11 890 380 | −0.04 % | 21 344 436 | 21 362 445 | +0.08 % |

The net gap comes from the municipal rate. Withholding uses 14.94 %. Reykjavík charges 14.97 % at assessment.
The cost gap is exactly the VIRK 0.10 %. The calculator does not include it.
The calculator confirms that tryggingagjald applies to salary plus the employer pension (base 379 100 at 340 000 salary).

## Traps for a comparison with other countries

- The pension (15.5 % in total) is large. 4 % sits on the employee side and lowers net pay. 11.5 % sits on the employer side.
- The union funds are compulsory in practice for almost every worker. Leaving them out understates employer cost by about 1.55 % of pay.
- Union dues lower real net pay by about 0.7-1 %. Union membership is near universal in Iceland.
- The per-person levies make net pay fall by ISK 36 814 when the tax base crosses 2 617 618 (about EUR 19 200 a year). Net is not monotonic over a narrow gross range of about ISK 56 000 above that point. The monotonicity test samples every EUR 500 and does not see it.
- The ISK moves a lot against the euro. A few percent of exchange-rate change shifts the comparison more than any tax detail here.

## Sources (accessed 2026-12-21)

- Skatturinn, Helstu tölur og prósentur 2026: https://www.skatturinn.is/einstaklingar/helstutolur/2026/helstu-tolur-og-prosentur-2026
- Skatturinn, Staðgreiðsla 2026: https://www.skatturinn.is/einstaklingar/stadgreidsla/stadgreidsla/2026/
- Skatturinn, Reiknivél staðgreiðslu (form at reiknivelarws.rsk.is): https://www.skatturinn.is/einstaklingar/reiknivelar/reiknivel-stadgreidslu/
- Stjórnarráðið, Breytingar á staðgreiðslu um áramótin (22.12.2025): https://www.stjornarradid.is/efst-a-baugi/frettir/stok-frett/2025/12/22/Breytingar-a-stadgreidslu-um-aramotin/
- Stjórnarráðið, Lífeyrissjóðir (minimum pension contribution 15.5 % of wages): https://www.stjornarradid.is/verkefni/almannatryggingar-og-lifeyrir/lifeyrismal/lifeyrissjodir/
- ASÍ, Vinnuréttarvefur (sickness fund payment): https://vinnurettur.asi.is/?p=1177
- Efling, employer payments to the union funds: https://www.efling.is/en-gb/fyrir-launagreidendur/skilagreinar
- Skatturinn, 2026 assessment, amounts and thresholds: https://www.skatturinn.is/einstaklingar/framtal-og-alagning/alagningarsedill-og-forsendur/2026/
- Skatturinn, Tryggingagjald (6.35 %: 4.90 + 1.35 + 0.05 + 0.05): https://www.skatturinn.is/atvinnurekstur/skattar-og-gjold/tryggingagjald/
- Skatturinn, RSK 1.04 guide, Launaframtal 2027 (box 9612, employer pension inside the tryggingagjald base): https://www.skatturinn.is/media/baeklingar/rsk_0805_2027_38_39.is.pdf
- Reykjavíkurborg, Rekstraruppgjör A-hluta janúar-mars 2026 (útsvar 14.97 %): https://reykjavik.is/sites/default/files/2026-06/Rekstraruppgj%C3%B6r%20Reykjav%C3%ADkurborgar%20A-hluti%20jan%C3%BAar%20-%20mars%202026.pdf
- VIRK, Spurt og svarað, atvinnurekendur (0.10 %): https://www.virk.is/is/atvinnurekendur/spurt-og-svarad-1
- VR, Félagsgjald og aðild (employer funds, VIRK 0.10 %): https://www.vr.is/um-vr/felagsgjald-og-adild/
- ECB reference rates, 18.12.2026: https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html

## Not verified

- VIRK rate. Two figures exist. Act 60/2012 sets 0.13 %. VIRK and VR state 0.10 %, a temporary reduction renewed every year since 2016. An older SA page still shows 0.13 %. The 2026 renewal was not seen in a legal text. The module uses 0.10 %.
- The legal text of Act 129/1997 and Act 113/1990 could not be read directly (althingi.is refused access). The 15.5 % minimum rests on a government page. The tryggingagjald base rests on Skatturinn pages and the official calculator.
- The order in which the personal credit offsets state and municipal tax does not change the employee's total. It was not checked against a legal text.
- The two per-person levies and their threshold are those of the 2026 assessment, which applies to 2025 income. Income of 2026 is assessed in 2027. The 2027 figures were not found. The threshold equals the personal credit divided by the first rate, which would give about ISK 2 762 000 in 2027 (inference). The effect on net is about 0.02 % at normal wages.
- Union fund rates (sickness, holiday home, training) are typical values from general agreements. They vary by union.

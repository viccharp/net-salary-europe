// French texts of the page script. The build puts this file in the French page (node build.js --lang fr).
// A text that is absent here stays in English.
(function () {
  const IN = { CH: "en Suisse", DE: "en Allemagne", ES: "en Espagne", FR: "en France", GB: "au Royaume-Uni", IS: "en Islande",
    IT: "en Italie", NL: "aux Pays-Bas", NO: "en Norvège" };
  const where = (code, name) => IN[code] || "en " + name;
  globalThis.SALARY_L10N = { lang: "fr", locale: "fr-FR", text: {}, ui: {
    decimal: ",", perMonth: " / mois",
    netMonth: "Net / mois", grossMonth: "Brut / mois", costMonth: "Coût total / mois", ratio: "Coût ÷ net",
    priceLevel: "Niveau des prix (UE = 100)", underFloorTip: "Sous le salaire plancher à temps plein", underFloor: "sous le salaire plancher",
    noPrice: "Pas de niveau des prix pour ce pays", noResult: "Pas de résultat pour ce net", notCovered: "Pas encore couvert", noModule: "Aucun pays n'est chargé.",
    mapTitle: (metric, net, col) => (metric === "cost" ? "Coût total mensuel pour l'entreprise" : "Salaire brut mensuel") + (col ? " pour le pouvoir d'achat de " + net + " aux prix moyens de l'UE" : " pour " + net + " net"),
    heroCost: "Pour verser {net} net par mois à un salarié, une entreprise paie de {lo} à {hi}.",
    heroGross: "Pour {net} net par mois, le salaire brut va de {lo} à {hi}.",
    heroColCost: "Pour donner à un salarié ce que {net} par mois achètent aux prix moyens de l'UE, une entreprise paie de {lo} à {hi}.",
    mapTitlePrice: year => "Niveau des prix, moyenne de l'UE = 100 (Eurostat, " + year + ")",
    priceNote: "Consommation des ménages, loyers compris. Moyennes nationales, pas des prix de ville. Chaque niveau est ramené au taux de change de la page.",
    heroPrice: "Ce qui coûte {net} aux prix moyens de l'UE coûte de {lo} à {hi}.",
    heroColGross: "Pour donner à un salarié ce que {net} par mois achètent aux prix moyens de l'UE, le salaire brut va de {lo} à {hi}.",
    inCountry: (amount, name, code) => amount + " " + where(code, name),
    outside: "Hors d'Europe, pour référence\u00a0:",
    barTitle: (net, tax, ee, er) => "Net " + net + " · impôt sur le revenu " + tax + " · cotisations salariales " + ee + " · cotisations patronales " + er,
    conf: { high: "élevée", medium: "moyenne", low: "faible" },
    detailTitle: (name, city, year) => name + " · " + city + " · règles de " + year,
    detailSum: (gross, cost, net) => "Brut " + gross + ", coût total " + cost + " par mois pour " + net + " net.",
    localCurrency: (cur, rate, note) => " Devise locale\u00a0: " + cur + ", 1\u00a0" + cur + " = " + rate + "\u00a0€" + (note ? " (" + note[0].toLowerCase() + note.slice(1) + ")." : "."),
    detailPrice: (code, name, level, year, moved, net, eq) => "Les prix " + where(code, name) + " sont à " + level + " (moyenne de l'UE = 100, Eurostat, " + year + (moved ? ", niveau ramené au taux de change de cette page" : "") + "). " + net + " net y achètent donc ce que " + eq + " achètent aux prix moyens de l'UE.",
    floor: (amount, basis) => "Salaire plancher à temps plein en 2026\u00a0: " + amount + " brut par mois (" + basis + ").",
    floorUnder: " Le brut de cette page est en dessous. Ce net n'est donc pas un salaire légal à temps plein.",
    source: "Source", sources: "Sources", breakdown: "Détail mensuel", assumed: "Hypothèses", notIn: "Ce que le chiffre ne contient pas",
    totalCost: "Coût total pour l'entreprise", grossSalary: "Salaire brut", netBank: "Net après impôt",
    labelNet: "Net après impôt, par mois (", labelCol: "Pouvoir d'achat par mois, aux prix moyens de l'UE (",
  } };
})();

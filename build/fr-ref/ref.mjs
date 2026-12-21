// Reference values for FR from the Urssaf open rules (modele-social + publicodes).
import rules from 'modele-social'
import Engine from 'publicodes'
const e = new Engine(rules, {logger:{log(){},warn(){},error(){}}})
const VM = process.env.VM || '3.2%'
const grosses = process.argv.slice(2).map(Number)
const v = (n) => { const r = e.evaluate(n); return r.nodeValue }
for (const g of grosses) {
  e.setSituation({
    'date': "'01/06/2026'".replace(/'/g,''),
    'salarié . contrat': "'CDI'",
    'salarié . contrat . statut cadre': 'non',
    'salarié . contrat . salaire brut': `${g/12} €/mois`,
    'entreprise . salariés . effectif . seuil': "'moins de 50'",
    'établissement . commune . taux versement mobilité': VM,
    'établissement . commune . département': "'Paris'",
    'impôt . méthode de calcul': "'barème standard'",
    'dirigeant': 'non',
  })
  const out = {
    brut: v('salarié . contrat . salaire brut')*12,
    netAvantImpot: v('salarié . rémunération . net . à payer avant impôt')*12,
    netImposable: v('salarié . rémunération . net . imposable')*12,
    impot: v('impôt . montant')*12,
    netApresImpot: v('salarié . rémunération . net . payé après impôt')*12,
    cout: v('salarié . coût total employeur')*12,
  }
  console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k,x])=>[k, Math.round(x*100)/100]))))
  if (process.env.DETAIL) {
    const parsed = e.getParsedRules()
    for (const n of Object.keys(parsed).filter(n=>/^salarié \. cotisations \.[^.]+( \. (salarié|employeur))?$/.test(n) || /RGDU$|RGDU \. coefficient$/.test(n))) {
      try { const x = v(n); if (typeof x === 'number' && x) console.log('  ', n, Math.round(x*12*100)/100) } catch {}
    }
  }
}

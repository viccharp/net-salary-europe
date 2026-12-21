import rules from 'modele-social'
import Engine from 'publicodes'
const e = new Engine(rules, {logger:{log(){},warn(){},error(){}}})
e.setSituation({'date':'01/06/2026','dirigeant':'non','salarié . contrat . salaire brut':`${40000/12} €/mois`,'entreprise . salariés . effectif . seuil':"'moins de 50'",'établissement . commune . taux versement mobilité':'3.2%','salarié . contrat . statut cadre':'non','impôt . méthode de calcul':"'barème standard'"})
const p = e.getParsedRules()
for (const n of Object.keys(p).filter(n=>/^impôt \. foyer fiscal/.test(n))) { try { const r=e.evaluate(n); if (typeof r.nodeValue==='number') console.log(n, r.nodeValue, r.unit && r.unit.numerators.join('.')+'/'+r.unit.denominators.join('.')) } catch{} }
console.log(JSON.stringify(p['impôt . foyer fiscal . impôt sur le revenu . impôt brut . par part . plafond tranche 2'].rawNode))
console.log(JSON.stringify(p['impôt . foyer fiscal . revenu imposable'].rawNode).slice(0,600))
console.log(JSON.stringify(p['impôt . foyer fiscal . revenu imposable . revenu brut'].rawNode).slice(0,600))

import rules from 'modele-social'
import Engine from 'publicodes'
const e = new Engine(rules, {logger:{log(){},warn(){},error(){}}})
e.setSituation({'date':'01/06/2026','dirigeant':'non','salarié . contrat . salaire brut':'3000 €/mois','entreprise . salariés . effectif . seuil':"'moins de 50'",'établissement . commune . taux versement mobilité':'3.2%','salarié . contrat . statut cadre':'non'})
const p = e.getParsedRules()
const names = Object.keys(p).filter(n => /^salarié \. cotisations \./.test(n) && /(taux|plafond|SMIC|seuil)/.test(n) && !/convention collective|régimes spécifiques|Mayotte|lodeom|apprenti|JEI|ZFU|ZRR|ZRD|BER|intermittent/.test(n))
for (const n of names) { try { const r = e.evaluate(n); if (r.nodeValue !== null && r.nodeValue !== undefined && r.nodeValue !== false) console.log(n, '=', r.nodeValue, r.unit ? (r.unit.numerators.join('.')+'/'+r.unit.denominators.join('.')) : '') } catch(err) {} }
for (const n of ['salarié . temps de travail . plafond sécurité sociale','plafond sécurité sociale','salarié . temps de travail . SMIC','salarié . cotisations . exonérations . RGDU . SMIC','salarié . cotisations . exonérations . RGDU . coefficient','salarié . cotisations . exonérations . RGDU . Tdelta']) { try { const r = e.evaluate(n); console.log(n,'=',r.nodeValue, r.unit && r.unit.numerators.join('.')+'/'+r.unit.denominators.join('.')) } catch(err){ console.log(n,'ERR') } }

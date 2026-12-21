import rules from 'modele-social'
import Engine from 'publicodes'
const e = new Engine(rules, {logger:{log(){},warn(){},error(){}}})
const p = e.getParsedRules()
const re = new RegExp(process.argv[2])
const len = Number(process.argv[3]||1200)
for (const n of Object.keys(p).filter(n=>re.test(n))) console.log('\n##',n, (JSON.stringify(p[n].rawNode)||'').slice(0,len))

import fs from 'node:fs'
const lock = JSON.parse(fs.readFileSync('package-lock.json','utf8'))
const items = Object.entries(lock.packages || {}).filter(([k])=>k).map(([k,v])=>({name:k.split('node_modules/').at(-1),version:v.version,license:v.license || 'See package source'})).sort((a,b)=>a.name.localeCompare(b.name))
fs.mkdirSync('public', {recursive:true})
fs.writeFileSync('public/licenses.json', JSON.stringify(items,null,2))

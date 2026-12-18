import {readFileSync} from 'node:fs'
import {checkManifest,checkLayout,defaultLayout,resolveLayout} from './formflex.mjs'
try{
 const m=checkManifest(JSON.parse(readFileSync(process.argv[2]||new URL('./booking.json',import.meta.url),'utf8')))
 const layout=process.argv[3]?JSON.parse(readFileSync(process.argv[3],'utf8')):defaultLayout(m)
 checkLayout(m,layout)
 for(const locale of m.locales){
  const names=resolveLayout(m,{...layout,enabled:true},locale).filter(f=>f.visible).map(f=>f.label.toLowerCase())
  if(new Set(names).size!==names.length)throw Error('Duplicate labels: '+locale)
 }
 console.log('PASS · FormFlex Compatible v1 · '+m.id+' · '+m.fields.length+' fields · '+m.locales.length+' locales')
}catch(e){console.error('FAIL · '+e.message);process.exitCode=1}

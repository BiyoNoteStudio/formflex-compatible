// FormFlex Compatible v1 · MIT · BiyoNote Studio
// Keep your original manifest on the server. Never trust the shared copy as authorization.
export const ffNamespace='formflex_shared'
export class FormFlexError extends Error{
 constructor(code,path,reason){
  super(code+' · '+path+' · '+reason)
  this.name='FormFlexError';this.code=code;this.path=path
 }
}
const ffBad=(code='FF000',path='document',reason='Expected a v1 object with supported properties.')=>{throw new FormFlexError(code,path,reason)}
function ffObject(value,allowed){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!allowed.includes(k)))ffBad()
}
function ffText(v,max){
 if(typeof v!=='string'||v.length>max||/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(v))ffBad()
 return v.trim()
}
function ffMap(map,locales,max){
 ffObject(map,locales)
 for(const value of Object.values(map))ffText(value,max)
}
export function checkManifest(m){
 ffObject(m,['version','id','app','titles','locales','fields'])
 if(m.version!==1)ffBad('FF000','version','Use version 1.')
 if(typeof m.id!=='string'||!/^[a-z][a-z0-9-]{1,21}__[a-z][a-z0-9-]{1,21}$/.test(m.id))ffBad('FF001','id','Use app-slug__form-slug, e.g. studio__booking. Each slug must start with a lowercase letter and contain 2–22 lowercase letters, digits or hyphens.')
 if(!ffText(m.app,60))ffBad('FF000','app','Supply your app name.')
 const ls=m.locales
 if(!Array.isArray(ls)||ls.length>49||!ls.includes('en')||ls.some(l=>typeof l!=='string'||!/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(l))||new Set(ls).size!==ls.length)ffBad('FF005','locales','Include en and use up to 49 distinct locales.')
 ffMap(m.titles,ls,60)
 if(!m.titles.en?.trim())ffBad('FF005','titles.en','Add an English title.')
 if(!Array.isArray(m.fields)||!m.fields.length||m.fields.length>32)ffBad('FF006','fields','Provide 1–32 fields.')
 const ids=new Set()
 for(const [i,f] of m.fields.entries()){
  const path='fields['+i+']'
  ffObject(f,['id','type','labels','required','locked'])
  if(typeof f.id!=='string'||!/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/.test(f.id)||f.id in Object.prototype)ffBad('FF003',path+'.id','Use a letter followed by letters, digits or underscores. Example: contact_email.')
  if(ids.has(f.id))ffBad('FF004',path+'.id','Duplicate field ID. Give each field a unique ID.')
  if(!['text','textarea','email','tel','date','select','checkbox','radio','checkbox-group','number','url','time','datetime-local','select-multiple','file'].includes(f.type))ffBad('FF002',path+'.type','Unsupported field type. Try text, number, select or datetime-local.')
  ids.add(f.id)
  try{ffMap(f.labels,ls,60);if(!f.labels.en?.trim())ffBad()}catch{ffBad('FF005',path+'.labels','Include en. Use declared locales and plain labels of up to 60 characters.')}
  if(typeof f.required!=='boolean'||typeof f.locked!=='boolean')ffBad('FF006',path,'Use true or false for required and locked.')
 }
 if(JSON.stringify(m).length>45000)ffBad()
 return m
}
export function defaultLayout(m){
 checkManifest(m)
 return {version:1,enabled:false,fields:m.fields.map(({id,required})=>({id,visible:true,required,labels:{},messages:{}}))}
}
export function checkLayout(m,c){
 checkManifest(m)
 ffObject(c,['version','enabled','fields'])
 if(c.version!==1||typeof c.enabled!=='boolean'||!Array.isArray(c.fields)||c.fields.length!==m.fields.length)ffBad()
 const remaining=new Map(m.fields.map(f=>[f.id,f]))
 for(const f of c.fields){
  ffObject(f,['id','visible','required','labels','messages'])
  const base=remaining.get(f.id)
  if(!base||typeof f.visible!=='boolean'||typeof f.required!=='boolean'||(!f.visible&&f.required)||base.locked&&(!f.visible||f.required!==base.required))ffBad('FF007','layout.fields['+c.fields.indexOf(f)+']','Check IDs, locks and visibility. Hidden fields cannot be required.')
  remaining.delete(f.id)
  ffMap(f.labels,m.locales,60)
  ffMap(f.messages,m.locales,240)
 }
 if(!c.fields.some(f=>f.visible)||JSON.stringify(c).length>60000)ffBad()
 return c
}
export function resolveLayout(manifest,layout,locale='en'){
 const m=checkManifest(manifest)
 let c=defaultLayout(m)
 try{if(layout?.enabled===true)c=checkLayout(m,layout)}catch{}
 return c.fields.map(f=>{
  const base=m.fields.find(x=>x.id===f.id)
  return {id:f.id,type:base.type,visible:f.visible,required:f.required,
   label:f.labels[locale]?.trim()||base.labels[locale]?.trim()||f.labels.en?.trim()||base.labels.en,
   message:f.messages[locale]?.trim()||f.messages.en?.trim()||''}
 })
}
export function validateAnswers(fields,form){
 const errors=new Map(),visible=new Map()
 for(const f of fields){
  if(!f.visible)continue
  if(f.type==='file'){
   const files=form.getAll(f.id)
   const file=files[0]
   if(files.length>1||files.length&&(!file||typeof file==='string'||typeof file.arrayBuffer!=='function'))errors.set(f.id,'Invalid file')
   else if(file?.name)visible.set(f.id,file)
   else if(f.required)errors.set(f.id,f.message||'Required')
   continue
  }
  if(f.type==='checkbox-group'||f.type==='radio'||f.type==='select-multiple'){
   const values=form.getAll(f.id)
   if(values.some(v=>typeof v!=='string'||!v.trim())||
      (f.type==='radio'&&values.length>1)||
      (f.options&&values.some(v=>!f.options.some(o=>o.value===v)))){
    errors.set(f.id,'Invalid selection')
    continue
   }
   if(f.required&&!values.length)errors.set(f.id,f.message||'Required')
   if(f.type!=='radio')visible.set(f.id,[...new Set(values)])
   else if(values.length)visible.set(f.id,values[0])
   continue
  }
  const v=form.get(f.id)
  if(f.required&&(typeof v!=='string'||!v.trim()))errors.set(f.id,f.message||'Required')
  if(typeof v==='string'){
   if(v&&f.type==='email'&&!/^[^@\s]+@[^@\s]+$/.test(v))errors.set(f.id,'Invalid email')
   if(v&&f.type==='number'&&(!/^-?(?:\d+|\d*\.\d+)(?:[eE][+-]?\d+)?$/.test(v)||!Number.isFinite(Number(v))))errors.set(f.id,'Invalid number')
   if(v&&f.type==='url'){
    try{if(!['https:','http:'].includes(new URL(v).protocol))throw Error()}catch{errors.set(f.id,'Invalid URL')}
   }
   if(v&&['time','datetime-local'].includes(f.type)){
    const [date,time]=f.type==='time'?['',v]:v.split('T')
    const validTime=/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?$/.test(time)
    if(!validTime||f.type!=='time'&&(!/^\d{4}-\d\d-\d\dT[^T]+$/.test(v)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))errors.set(f.id,'Invalid time')
   }
   if(!errors.has(f.id))visible.set(f.id,v)
  }
 }
 return {errors,visible}
}
export const ffRegisterMutation='mutation RegisterFormFlex($fields:[MetafieldsSetInput!]!){metafieldsSet(metafields:$fields){metafields{key compareDigest} userErrors{field message}}}'
export const ffLookupQuery='query FormFlexLayout($key:String!){shop{metafield(namespace:"formflex_shared",key:$key){value}}}'
export async function registerForm(admin,shopId,manifest,compareDigest=null){
 const m=checkManifest(manifest)
 if(!/^gid:\/\/shopify\/Shop\/\d+$/.test(shopId))ffBad()
 const fields=[{ownerId:shopId,namespace:ffNamespace,key:'spec_'+m.id,type:'json',value:JSON.stringify(m),compareDigest}]
 const body=await (await admin.graphql(ffRegisterMutation,{variables:{fields}})).json()
 const result=body.data?.metafieldsSet
 if(body.errors?.length||!result?.metafields?.length||result.userErrors.length)throw Error('Registration failed. Check permissions and key ownership.')
 return result.metafields[0].compareDigest
}
export async function readForm(admin,manifest,locale){
 const key='layout_'+checkManifest(manifest).id
 const body=await (await admin.graphql(ffLookupQuery,{variables:{key}})).json()
 if(body.errors?.length||!body.data?.shop)throw Error('Layout unavailable')
 let c
 try{c=JSON.parse(body.data.shop.metafield?.value)}catch{}
 return resolveLayout(manifest,c,locale)
}

// Included in the standalone ESM build after protocol.js.
export const ffConnectQuery='query FormFlexConnect($key:String!){app(id:"gid://shopify/App/461806010369"){installation{id}} shop{metafield(namespace:"formflex_shared",key:$key){value}}}'
function ffTitles(value,lang){
 if(typeof value==='string')return {en:value,...(lang==='en'?{}:{[lang]:value})}
 return {...value}
}
export function defineForm({id,app,title,fields,locale='en',locales}={}){
 if(!Array.isArray(fields)||fields.some(f=>!f||typeof f!=='object'))ffBad('FF006','fields','Provide 1–32 field objects.')
 const titles=ffTitles(title||id,locale)
 const defs=fields.map(f=>({id:f.id,type:f.type||'text',required:f.required??false,locked:f.locked??false,labels:ffTitles(f.labels??f.label??f.id,locale)}))
 const ls=locales||[...new Set(['en',locale,...Object.keys(titles),...defs.flatMap(f=>Object.keys(f.labels))])]
 return checkManifest({version:1,id,app,titles,locales:ls,fields:defs})
}
export function fromForm(form,options){
 const groups=new Map()
 for(const node of form.querySelectorAll('input[name],select[name],textarea[name]')){
  if(node.matches(':disabled,[hidden],[data-formflex-ignore]')||node.closest('[hidden],[data-formflex-ignore]'))continue
  const type=node.type==='select-one'?'select':node.type
  if(!['text','textarea','email','tel','date','select','checkbox','radio','number','url','time','datetime-local','select-multiple'].includes(type))continue
  if(/^(cc-|current-password|new-password|one-time-code)/i.test(node.autocomplete)||/(password|secret|token|cvv|creditcard|cardnumber)/i.test(node.name))continue
  const id=node.getAttribute('data-formflex-id')||node.name
  const items=groups.get(id)||[]
  items.push({node,type});groups.set(id,items)
 }
 const fields=[...groups].map(([id,items])=>{
  const {node,type}=items[0]
  if(items.some(x=>x.type!==type)||(items.length>1&&!['checkbox','radio'].includes(type)))ffBad('FF004','fields','Duplicate or mixed control names. Set data-formflex-id on the template.')
  const group=type==='radio'||items.length>1
  const legend=group&&node.closest('fieldset')?.querySelector('legend')
  const caption=(legend||(!group&&node.labels?.[0]))?.cloneNode?.(true)
  caption?.querySelectorAll('input,textarea,select,button,script,style,output,[hidden]').forEach(control=>control.remove())
  const label=node.getAttribute('data-formflex-label')||caption?.textContent?.trim()||node.getAttribute('aria-label')||id
  return {id,label:label.replace(/\s+/g,' ').trim(),type:type==='checkbox'&&group?'checkbox-group':type,
   required:items.some(x=>x.node.required),locked:items.some(x=>x.node.required||x.node.hasAttribute('data-formflex-lock'))}
 })
 return defineForm({...options,fields})
}
export async function connect(options){
 const {admin,shopId,locale='en',register=false,compareDigest=null,choices={},timeoutMs=3500}=options
 const manifest=options.manifest?checkManifest(options.manifest):defineForm(options)
 const warnings=[],conditions=options.when??{}
 const optionMap=new Map()
 for(const f of manifest.fields.filter(f=>['radio','checkbox-group','select','select-multiple'].includes(f.type))){
  const opts=Object.hasOwn(choices,f.id)?choices[f.id]:[]
  if(!Array.isArray(opts)||opts.some(o=>typeof o?.value!=='string'||!o.value.trim()||typeof o.label!=='string')||new Set(opts.map(o=>o.value)).size!==opts.length)ffBad('FF008','choices.'+f.id,'Provide unique, non-empty option values and string labels.')
  if(!opts.length)warnings.push({code:'FF008',path:'choices.'+f.id})
  optionMap.set(f.id,opts.map(({value,label})=>({value,label})))
 }
 for(const [id,rule] of Object.entries(conditions)){
  const target=manifest.fields.find(f=>f.id===id),source=manifest.fields.find(f=>f.id===rule?.field)
  if(!target||target.locked||!source||Object.hasOwn(conditions,source.id)||!['checkbox','radio','select'].includes(source.type)||
   (source.type==='checkbox'?typeof rule.equals!=='boolean':!optionMap.get(source.id).some(o=>o.value===rule.equals)))
   ffBad('FF009','when.'+id,'Use an independent checkbox, select or radio source and an unlocked target.')
 }
 let layout,digest,status='defaults',timer
 if(register){
  if(!admin)throw Error('Registration requires a server-side Admin client')
  digest=await registerForm(admin,shopId,manifest,compareDigest)
 }
 if(admin){
  try{
   const query=async()=> (await admin.graphql(ffConnectQuery,{variables:{key:'layout_'+manifest.id}})).json()
   const body=await Promise.race([query(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Timeout')),timeoutMs)})])
   if(body.errors?.length||!body.data?.shop)throw Error('Unavailable')
   if(body.data.app?.installation?.id&&body.data.shop.metafield){
    layout=checkLayout(manifest,JSON.parse(body.data.shop.metafield.value))
    if(layout.enabled)status='connected'
   }
  }catch(error){status='unavailable';layout=undefined;warnings.push({code:error instanceof FormFlexError?error.code:'FF010',path:'layout'})}
  finally{clearTimeout(timer)}
 }
 const fields=resolveLayout(manifest,layout,locale)
 for(const f of fields)if(optionMap.has(f.id))f.options=optionMap.get(f.id)
 function fieldsFor(form){
  return fields.map(f=>{
   if(!f.visible||!Object.hasOwn(conditions,f.id))return f
   const rule=conditions[f.id],source=fields.find(s=>s.id===rule.field)
   const match=source.visible&&(source.type==='checkbox'?form.has(source.id):form.get(source.id))===rule.equals
   return match?f:{...f,visible:false,required:false}
  })
 }
 return {manifest,fields,fieldsFor,status,digest,warnings,validate(form){
  const current=fieldsFor(form)
  const result=validateAnswers(current,form)
  for(const f of current){
   if(!f.visible||f.type!=='select')continue
   const value=form.get(f.id)
   if(form.getAll(f.id).length>1||(value&&!f.options.some(o=>o.value===value))){
    result.visible.delete(f.id);result.errors.set(f.id,'Invalid selection')
   }
  }
  return result
 }}
}
export const FormFlex=Object.freeze({connect,defineForm,fromForm,registerForm,readForm,checkManifest,checkLayout,resolveLayout,validateAnswers})


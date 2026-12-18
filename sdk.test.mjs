import {test} from 'node:test'
import assert from 'node:assert/strict'
import {FormFlex as sdk,FormFlexError,defaultLayout,checkLayout} from './formflex.mjs'
const config={app:'Demo',id:'studio__booking',fields:[{id:'callback',type:'checkbox'},{id:'phone',type:'tel',required:true}],when:{phone:{field:'callback',equals:true}}}
test('Invalid email addresses are not returned as accepted answers',async()=>{
 const form=await sdk.connect({id:'demo__contact',app:'Demo',fields:[{id:'email',type:'email'}]})
 const input=new FormData()
 input.set('email','invalid')
 assert.equal(form.validate(input).errors.get('email'),'Invalid email')
 assert.equal(form.validate(input).visible.has('email'),false)
})
test('Diagnostics include the exact definition path',()=>{
 for(const [patch,code,path] of [
  [{id:'test'},'FF001','id'],[{fields:[{id:'test',type:'money'}]},'FF002','fields[0].type'],
  [{fields:[{id:'contact[email]'}]},'FF003','fields[0].id'],[{fields:[{id:'a'},{id:'a'}]},'FF004','fields[1].id']
 ])assert.throws(()=>sdk.defineForm({...config,...patch}),e=>e instanceof FormFlexError&&e.code===code&&e.path===path)
})
test('Only visible answers are returned, locked targets cannot be conditional',async()=>{
 const form=await sdk.connect(config)
 const input=new FormData()
 input.set('phone','000')
 assert.equal(form.validate(input).visible.has('phone'),false)
 input.set('callback','on');input.delete('phone')
 assert.equal(form.validate(input).errors.get('phone'),'Required')
 await assert.rejects(sdk.connect({...config,when:{callback:{field:'callback',equals:true}}}),{code:'FF009'})
 await assert.rejects(sdk.connect({...config,fields:[config.fields[0],{...config.fields[1],locked:true}]}),{code:'FF009'})
})
test('New input types preserve valid answers and reject incorrect formats',async()=>{
 const form=await sdk.connect({app:'Demo',id:'studio__order',fields:['number','url','time','datetime-local','select-multiple','file'].map((type,i)=>({type,id:'field'+i,required:true})),choices:{field4:[{value:'a',label:'A'},{value:'b',label:'B'}]}})
 const input=new FormData()
 ;['1.5','https://example.org','12:30','2028-02-29T12:00','a',new File(['ok'],'example.txt')].forEach((v,i)=>input.set('field'+i,v))
 input.append('field4','b')
 const valid=form.validate(input)
 assert.equal(valid.errors.size,0)
 assert.deepEqual(valid.visible.get('field4'),['a','b'])
 assert.equal(valid.visible.get('field5').name,'example.txt')
 ;['NaN','javascript:void(0)','24:67','2027-02-29T12:00','unknown','not a file'].forEach((v,i)=>input.set('field'+i,v))
 assert.equal(form.validate(input).errors.size,6)
})
test('Shared layouts cannot hide locked fields',()=>{
 const m=sdk.defineForm({...config,fields:[{id:'email',locked:true,required:true}]})
 const c=defaultLayout(m);c.fields[0].visible=false
 assert.throws(()=>checkLayout(m,c),{code:'FF007'})
})
test('Missing choices and failed lookups provide diagnostics without exposing answers',async()=>{
 const form=await sdk.connect({id:'demo__example',app:'Demo',fields:[{id:'size',type:'select'}],admin:{graphql:async()=>{throw Error('private')}}})
 assert.equal(form.status,'unavailable')
 assert.deepEqual(form.warnings.map(w=>w.code),['FF008','FF010'])
})

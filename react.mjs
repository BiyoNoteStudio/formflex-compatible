import {createElement as h} from 'react'
// Pass only form.fields to the browser. Your application owns the <form> and submit handler.
export function FormFlexFields({fields,errors={}}){
 return fields.filter(f=>f.visible).map(f=>{
  const group=['radio','checkbox-group'].includes(f.type)
  const name=f.id,title=f.label+(f.required?' *':'')
  const error=errors[name]?h('span',{role:'alert'},errors[name]):null
  if(group)return h('fieldset',{key:name},h('legend',null,title),f.options.map(o=>
   h('label',{key:o.value},h('input',{type:f.type==='radio'?'radio':'checkbox',name,value:o.value,required:f.type==='radio'&&f.required}),o.label)),error)
  const props={name,required:f.required}
  const multi=f.type==='select-multiple'
  const input=f.type==='textarea'?h('textarea',props):multi||f.type==='select'?h('select',{...props,multiple:multi},multi?null:h('option',{value:''},'—'),f.options.map(o=>h('option',{value:o.value,key:o.value},o.label))):h('input',{...props,type:f.type})
  return h('label',{key:name},title,input,error)
 })
}

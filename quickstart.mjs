import {FormFlex} from './formflex.mjs'
const form=await FormFlex.connect({
 app:'Demo',id:'studio__booking',title:'Booking',
 fields:[{id:'callback',type:'checkbox',label:'Call me'},
         {id:'phone',type:'tel',label:'Phone',required:true}],
 when:{phone:{field:'callback',equals:true}}
})
const data=new FormData()
console.log('Initially visible:',form.fieldsFor(data).filter(f=>f.visible).map(f=>f.id))
data.set('callback','on')
console.log('Missing fields:',[...form.validate(data).errors.keys()])
data.set('phone','0000000000')
if(form.validate(data).errors.size)throw Error('Unexpected error')
console.log('PASS · No Shopify access or network request needed.')

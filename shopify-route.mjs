// Shopify React Router app: copy into app/routes/app.formflex.jsx.
// Install the SDK before importing this file.
// Register only once per shop. Persist the returned digest for later updates.
import {authenticate} from '../shopify.server'
import {FormFlex} from '@biyonote/formflex'
const config={id:'your-app__booking',app:'Your app',title:'Booking',fields:[
 {id:'email',label:'Email',type:'email',required:true,locked:true},
 {id:'callback',label:'Request a call',type:'checkbox'},
 {id:'phone',label:'Phone',type:'tel',required:true}
],when:{phone:{field:'callback',equals:true}}}
export async function action({request}){
 const {admin}=await authenticate.admin(request)
 if(request.method!=='POST'||(await request.formData()).get('intent')!=='register')throw new Response(null,{status:400})
 const {data,errors}=await (await admin.graphql('query FormFlexOwner { shop { id } }')).json()
 if(errors?.length||!data?.shop?.id)throw new Response(null,{status:502})
 const {digest}=await FormFlex.connect({...config,admin,shopId:data.shop.id,register:true})
 return {digest}
}
// In the authenticated submission route use the same shop's admin client.
// Check your business rules and authorization before storing any data.
export async function checkSubmission(admin,formData,locale){
 const form=await FormFlex.connect({...config,admin,locale})
 return form.validate(formData)
}


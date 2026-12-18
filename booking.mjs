import {registerForm,connect,validateAnswers} from './formflex.mjs'
import {readFileSync} from 'node:fs'
const manifest=JSON.parse(readFileSync(new URL('./booking.json',import.meta.url),'utf8'))
// Pass the authenticated Shopify Admin client and shop GID from the SAME shop.
// Register once, after enabling the integration in your application.
export const enable=(admin,shopGid)=>registerForm(admin,shopGid,manifest)
// Render fields in array order using escaped labels, never innerHTML.
export const fieldsFor=async(admin,locale)=>(await connect({admin,manifest,locale})).fields
export async function submit(admin,locale,formData){
 const fields=await fieldsFor(admin,locale)
 const {errors,visible}=validateAnswers(fields,formData)
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(visible.get('email')||'')&&!errors.has('email'))errors.set('email','Invalid email')
 // Apply your own date, availability, consent and authorization checks before writing.
 // Update only visible fields and never send responses to FormFlex.
 return {errors,visible}
}

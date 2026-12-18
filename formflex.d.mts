export type FieldType='text'|'textarea'|'email'|'tel'|'date'|'select'|'checkbox'|'radio'|'checkbox-group'|'number'|'url'|'time'|'datetime-local'|'select-multiple'|'file'
export type Labels=Record<string,string>
export type Choice={value:string;label:string}
export interface Definition{id:string;type:FieldType;labels:Labels;required:boolean;locked:boolean}
export interface Manifest{version:1;id:string;app:string;titles:Labels;locales:string[];fields:Definition[]}
export interface Layout{version:1;enabled:boolean;fields:{id:string;labels:Labels;messages:Labels;required:boolean;visible:boolean}[]}
export interface Field{id:string;type:FieldType;required:boolean;visible:boolean;label:string;message:string;options?:Choice[]}
export interface DefinitionInput{id:string;app:string;title?:string|Labels;locale?:string;locales?:string[];fields:(Partial<Definition>&{id:string;label?:string})[]}
export interface Admin{graphql:(query:string,options:{variables:Record<string,unknown>})=>Promise<{json():Promise<unknown>}>}
export type Options=(DefinitionInput|{manifest:Manifest}) & {admin?:Admin;locale?:string;register?:boolean;shopId?:string;compareDigest?:string|null;timeoutMs?:number;choices?:Record<string,Choice[]>;when?:Record<string,{field:string;equals:boolean|string}>}
export interface Answers{errors:Map<string,string>;visible:Map<string,string|string[]|File>}
export interface Connection{fields:Field[];manifest:Manifest;status:'connected'|'defaults'|'unavailable';digest?:string;warnings:{code:string;path:string}[];fieldsFor(form:FormData):Field[];validate(form:FormData):Answers}
export class FormFlexError extends Error{constructor(code:string,path:string,reason:string);code:string;path:string}
export const ffNamespace:'formflex_shared'
export const ffConnectQuery:string,ffLookupQuery:string,ffRegisterMutation:string
export function checkManifest(m:unknown):Manifest
export function checkLayout(m:Manifest,c:unknown):Layout
export function defaultLayout(m:Manifest):Layout
export function defineForm(options:DefinitionInput):Manifest
export function fromForm(form:HTMLFormElement,options:Omit<DefinitionInput,'fields'>):Manifest
export function resolveLayout(m:Manifest,c?:Layout|null,locale?:string):Field[]
export function validateAnswers(fields:Field[],form:FormData):Answers
export function registerForm(admin:Admin,shopId:string,manifest:Manifest,compareDigest?:string|null):Promise<string>
export function readForm(admin:Admin,manifest:Manifest,locale?:string):Promise<Field[]>
export function connect(options:Options):Promise<Connection>
export const FormFlex:Readonly<{connect:typeof connect;defineForm:typeof defineForm;fromForm:typeof fromForm;registerForm:typeof registerForm;readForm:typeof readForm;checkManifest:typeof checkManifest;checkLayout:typeof checkLayout;resolveLayout:typeof resolveLayout;validateAnswers:typeof validateAnswers}>

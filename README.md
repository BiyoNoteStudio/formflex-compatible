# FormFlex Compatible

MIT · JavaScript ESM · Node.js 22+ · TypeScript declarations included

[Playground and developer guide](https://formflex.biyonote.win/compatible/index.html#sandbox) · [Download ZIP](https://formflex.biyonote.win/compatible/formflex-v1.zip)

## Try it locally

Run these commands in the extracted kit or repository. No account or credentials are required.

```sh
node quickstart.mjs
node check.mjs booking.json
node --test sdk.test.mjs
```

Install in your app from the versioned release.

```sh
npm install https://formflex.biyonote.win/compatible/biyonote-formflex-1.2.0.tgz
```

Alternatively, install from the GitHub release tag with Git installed.

```sh
npm install github:BiyoNoteStudio/formflex-compatible#v1.2.0
```

```js
import { FormFlex } from '@biyonote/formflex'
const config = {
  id: 'studio__booking', app: 'Demo', title: 'Booking',
  fields: [
    {id:'callback',type:'checkbox',label:'Request a call'},
    {id:'phone',type:'tel',required:true,labels:{en:'Phone',ja:'電話番号'}}
  ],
  when:{phone:{field:'callback',equals:true}}
}
const form = await FormFlex.connect(config)
const data = new FormData()
const fields = form.fieldsFor(data)
const {errors, visible} = form.validate(data)
```

## Shopify integration

1. Replace demo IDs. Keep a trusted local definition. Use the authenticated Admin GraphQL client and Shop GID for the same store. See [shopify-route.mjs](./shopify-route.mjs) for a Shopify React Router server action. Provide a merchant-controlled POST action with intent=register. Keep tokens on the server.
2. Register once after merchant consent with FormFlex.connect({...config,admin,shopId,register:true}). Persist digest per shop and form. Use compareDigest for updates. Never overwrite conflicts. Use a new form ID for incompatible schema changes.
3. Reload FormFlex Pro, select External forms, preview, enable and save. On render and submit call FormFlex.connect({...config,admin,locale}). Check status and warnings. Unavailable or disabled layouts fall back to your original fields. A failed registration throws. Avoid using readForm alone to determine installation status.
4. Render visible fields in order. Escape labels, supply choice values yourself, and recompute fieldsFor(formData) on changes. Conditions use independent checkbox (boolean), radio or select (string) controls. Locked targets cannot be conditional. Conditions stay in your app. Pass fields to the [React](./react.mjs), [Liquid](./form.liquid) or [PHP](./form.php) view. Use the React subpath @biyonote/formflex/react and install React 18+ with matching types for TS.
5. Validate server-side with form.validate(formData). Process only visible entries after checking errors and your own authorization and business rules. Keep previous hidden values. Validate email, dates, consent, uploads and domain rules in your app. Use multipart/form-data for file controls, enforce file size/type and scan content in your backend. Files never go to FormFlex. HTML import ignores file inputs. Declare them manually.
6. Disable and remove your registered definitions when retiring the integration. Shared merchant metafields can persist after uninstall. Any app with access can change them. Registration does not establish identity. Never include credentials or customer answers. This integration never scans storefronts.

Supported types (15): text, textarea, email, tel, date, checkbox, select, radio, checkbox-group, number, url, time, datetime-local, select-multiple, file. For select, radio and grouped choices, pass choices keyed by field ID, e.g. {size:[{value:'s',label:'S'}]}. Supply repeated FormData entries for multi-select and checkbox groups. New field types require a compatible editor and renderer. Keep v1.1.0 installed for unchanged integrations if needed.

## Troubleshooting

| Code | Fix |
|---|---|
| FF000 | Check version and allowed keys. |
| FF001 | Use app-slug__form-slug. |
| FF002 | Choose a supported field type. |
| FF003 | Use a stable field ID such as contact_email. For HTML generation, set data-formflex-id and map the name in your renderer. |
| FF004 | Remove duplicate IDs. |
| FF005 | Include en and check translations. |
| FF006 | Define 1–32 fields with boolean flags. |
| FF007 | Respect field locks and visibility. |
| FF008 | Supply choices with distinct values. |
| FF009 | Check the condition source and target. |
| FF010 | Check the Admin client, API access and network. |

## 日本語

[開発者ガイド](https://formflex.biyonote.win/compatible/index.html)で、ストア接続なしのデモ、定義の作成、互換性テストを試せます。登録はストア運営者の同意後に一度だけ行い、設定変更の競合を防ぐため、返された digest を店舗・フォーム別に保存してください。フォームの表示と送信処理は連携側アプリが担当します。回答や認証情報を共有設定に含めないでください。バッジの利用申請は別途必要です。

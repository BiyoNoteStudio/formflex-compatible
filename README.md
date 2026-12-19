# FormFlex Compatible

MIT · JavaScript ESM · Node.js 22+ · TypeScript declarations included

FormFlex Compatible lets Shopify app developers give merchants control over field labels, order and visibility. Your app renders the form, validates submissions and handles the answers. You can try the local examples without a Shopify store or a FormFlex account.

[Developer guide](https://formflex.dev/compatible/) · [Interactive playground](https://formflex.dev/compatible/#sandbox) · [日本語ガイド](https://formflex.dev/ja/compatible/)

## Test a form before connecting a store

1. In the [HTML converter](https://formflex.dev/compatible/#generate-form), try the example booking form or paste sample markup with no customer data.
2. In the [manifest checker](https://formflex.dev/compatible/#verify), try a repeated field ID. The checker should flag `FF004`. Give the field a unique ID and check again.
3. Run the callback example below. The phone field becomes required only when the shopper requests a call.

## Try it locally

Run these commands in the extracted kit or repository. No account or credentials are required.

```sh
node quickstart.mjs
node check.mjs booking.json
node --test sdk.test.mjs
```

## Install the SDK

This repository contains SDK 1.2.0. For new integrations, see the [current installation instructions](https://formflex.dev/compatible/#start) and [download the SDK kit](https://formflex.dev/compatible/formflex-v1.zip). The hosted kit includes SDK 1.2.1, which adds a server-side installation check for stores where the app installation lookup is restricted.

```sh
npm install https://formflex.dev/compatible/biyonote-formflex-1.2.1.tgz
```

To reproduce the examples with the previous version, install from the Git tag.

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
3. Open **External forms** in FormFlex on any plan, including Free. Preview the layout, enable it and save. On render and submit call `FormFlex.connect({...config,admin,locale})`. Check status and warnings. Unavailable or disabled layouts fall back to your original fields. A failed registration throws. See the [server integration guide](https://formflex.dev/compatible/#integrate) before enabling merchant changes.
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

[日本語のプレイグラウンド](https://formflex.dev/ja/compatible/#sandbox)では、Shopifyストアに接続せずに動作を確認できます。[HTMLからフォーム定義を作成](https://formflex.dev/ja/compatible/#generate-form)して、[互換性テスト](https://formflex.dev/ja/compatible/#verify)で項目IDの重複や入力設定を確認できます。

このリポジトリのコードはSDK 1.2.0です。新規の連携には[開発者ガイドのSDK 1.2.1](https://formflex.dev/ja/compatible/#start)をご利用ください。「外部フォーム連携」はFreeを含む全プランで利用できます。

ストア運営者の同意後に一度だけ登録し、設定変更の競合を防ぐため、返された digest を店舗・フォーム別に保存してください。フォームの表示と送信処理は連携側アプリが担当します。回答や認証情報を共有設定に含めないでください。バッジの利用申請は別途必要です。

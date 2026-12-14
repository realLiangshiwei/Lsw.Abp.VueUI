<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpRecordModal

`AbpRecordModal` connects the editor returned by `useRecordEditor()` to the theme’s dialog. By default it renders an `AbpExtensibleForm`.

## Try it

Use **New item** to create a record, then choose **Edit** to rename it. Try cancelling and saving to see how each affects the list.

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

::: details View example source

<<< ../examples/ui-extension-workspace.vue

:::

## Editor and customization

Call `useRecordEditor()` once in the page’s `setup()` and pass the same instance to `editor`. The editor handles validation, submission and list refreshes.

- `editor.show()` opens a create form.
- `editor.show(record)` opens an edit form. Fetch the full record first if the list omits editable fields.

When `idOf(record)` returns a valid ID, the editor updates the record and reads its concurrency stamp through `stampOf(record)` if provided. Without a record or ID, it creates a record.

The default dialog provides a form and Save and Cancel buttons. Use the `header`, `default` and `footer` slots to replace the heading, content and footer. In a custom footer, call the slot’s `close()` function for Cancel so the dialog can check for unsaved changes.

Providing a `save` callback replaces `editor.save()` and makes the page responsible for submission. To track changes outside the form, combine the form’s dirty state with that of the external controls and pass the result to `dirty`. See [modal forms](/utilities/modals).

## Connect the backend

Follow the [example backend guide](/development/example-backend) to add the book catalogue service. Register `catalogExtensions` at application startup and add `CatalogModulePage.vue` to the router. The default application layout already provides toast and confirmation hosts.

::: details View backend integration source

`catalog-extensions.ts`

<<< ../examples/catalog-extensions.ts

`CatalogModulePage.vue`

<<< ../examples/CatalogModulePage.vue

:::

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpRecordModal.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name          | Type                                        | Required | Default |
| ------------- | ------------------------------------------- | -------- | ------- |
| `editor`      | `RecordEditor<R>`                           | Yes      | —       |
| `label`       | `LocalizationParam`                         | Yes      | —       |
| `createTitle` | `LocalizationParam`                         | Yes      | —       |
| `editTitle`   | `LocalizationParam \| undefined`            | No       | —       |
| `size`        | `'sm' \| 'md' \| 'lg' \| 'xl' \| undefined` | No       | —       |
| `dirty`       | `boolean \| undefined`                      | No       | —       |
| `save`        | `(() => void) \| undefined`                 | No       | —       |

### Events

No component-specific events are declared.

### Slots

| Name      | Context                                                |
| --------- | ------------------------------------------------------ |
| `default` | `() => unknown`                                        |
| `header`  | `() => unknown`                                        |
| `footer`  | `(context: { close: () => Promise<void> }) => unknown` |

<!-- component-contract:end -->

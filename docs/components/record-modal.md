<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpRecordModal

Display a useRecordEditor instance through the theme modal and extensible form.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

<<< ../examples/ui-extension-workspace.vue

Create, cancel and edit a local record. The editor owns validation, commands and refresh.

## Editor and customization

Keep one editor instance created in setup. Show() opens creation; show(record) builds an edit form. Load full detail first when the list omits edit fields. idOf chooses create/update and stampOf carries the concurrency stamp.

Default rendering supplies the form and Save/Cancel. Header/default/footer slots replace regions; custom footer uses guarded close. The save prop replaces editor.save and owns submission, while dirty includes outside controls. See [modal forms](/utilities/modals).

## Connect the backend

Install [the teaching catalogue backend](/development/example-backend), then register the extension provider and page below. The normal application layout supplies feedback hosts.

<details>
<summary>Complete service-backed example</summary>

<<< ../examples/catalog-extensions.ts

<<< ../examples/CatalogModulePage.vue

</details>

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

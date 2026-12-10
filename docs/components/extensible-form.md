<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleForm

Render the create/edit fields assembled for a reusable module.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

<<< ../examples/ui-extension-workspace.vue

Create a record and reopen it for editing. Each opening builds a fresh form from its field list.

## Build and render controls

Under the extension identifier, useExtensibleForm builds controls from the create list or the nonempty initial record’s edit list. Create a new form when changing records. toRequestBody maps ordinary/extra fields and retains loaded extras.

Field-{name} receives prop/control; bind control.value. A contributed component receives modelValue/prop/record/disabled/readonly and emits update:modelValue. Hidden controls still validate, so conditional fields need conditional validators. See [field contributions](/customization/form-fields).

## Connect the backend

Install [the teaching catalogue backend](/development/example-backend), then register the extension provider and page below. The normal application layout supplies feedback hosts.

<details>
<summary>Complete service-backed example</summary>

<<< ../examples/catalog-extensions.ts

<<< ../examples/CatalogModulePage.vue

</details>

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpExtensibleForm.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name     | Type                | Required | Default |
| -------- | ------------------- | -------- | ------- |
| `form`   | `ExtensibleForm<R>` | Yes      | —       |
| `record` | `R \| undefined`    | No       | —       |

### Events

No component-specific events are declared.

### Slots

| Name              | Context                                                              |
| ----------------- | -------------------------------------------------------------------- |
| `field-${string}` | `(props: { prop: FormProp<R>; control: AbpFormControl }) => unknown` |

<!-- component-contract:end -->

<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleForm

`AbpExtensibleForm` renders the fields a module registers for creating or editing records.

## Try it

Click **New item** and try saving with **Name** blank. Enter a name, save the record and reopen it with **Edit**.

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

::: details View example source

<<< ../examples/ui-extension-workspace.vue

:::

## Build and render controls

`useExtensibleForm()` looks up fields under the current `EXTENSIONS_IDENTIFIER`. It uses `createFormProps` when you omit the record or pass an empty object, and `editFormProps` for a nonempty record. Create a fresh form when switching records.

Call `toRequestBody()` when submitting. It writes regular fields directly to the request body and extension fields to `extraProperties`. It also preserves previously loaded extra values that the form does not display.

- To customize one field on this page, use the `field-{name}` slot. It receives `prop` and `control`. Bind the input to `control.value`.
- To reuse a control across the module, register a field component. It receives `modelValue`, `prop`, `record`, `disabled` and `readonly` and emits `update:modelValue` when the value changes.

Hidden controls still participate in validation. When a field is conditional, apply the same condition to its validators. See [field contributions](/customization/form-fields).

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

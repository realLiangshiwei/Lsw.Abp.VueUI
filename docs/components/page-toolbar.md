<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpPageToolbar

Display the toolbar actions contributed to a reusable page.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

<<< ../examples/ui-extension-workspace.vue

New resolves the scoped page command and opens the editor.

## Action data and rendering

Data defaults to an empty array and represents current-page records in PropData.record. Use a page selection token/state for selected-id operations. GetInjected resolves scoped commands.

Text is stable identity and displayText changes the label. Component receives action data for richer controls; the action slot receives action/data for a local override. Custom controls wire their own interaction. Permission/visible filter actions; commands own busy and refresh. See [toolbar customization](/customization/toolbar-actions).

## Connect the backend

Install [the teaching catalogue backend](/development/example-backend), then register the extension provider and page below. The normal application layout supplies feedback hosts.

<details>
<summary>Complete service-backed example</summary>

<<< ../examples/catalog-extensions.ts

<<< ../examples/CatalogModulePage.vue

</details>

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpPageToolbar.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name   | Type                        | Required | Default    |
| ------ | --------------------------- | -------- | ---------- |
| `data` | `readonly R[] \| undefined` | No       | `() => []` |

### Events

No component-specific events are declared.

### Slots

| Name     | Context                                                                                      |
| -------- | -------------------------------------------------------------------------------------------- |
| `action` | `(props: { action: ToolbarAction<readonly R[]>; data: PropData<readonly R[]>; }) => unknown` |

<!-- component-contract:end -->

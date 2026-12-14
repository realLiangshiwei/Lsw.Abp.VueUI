<script setup>
import Example from "../examples/ui-extension-workspace.vue";
</script>

# AbpPageToolbar

`AbpPageToolbar` displays the toolbar actions a module registers for the current page.

## Try it

Click **New item** to open the editor. Save the new record and check the updated list.

<ClientOnly><DocsDemo :example="Example" note="This example only changes local in-memory records; reloading resets them." /></ClientOnly>

::: details View example source

<<< ../examples/ui-extension-workspace.vue

:::

## Action data and rendering

The `data` prop defaults to an empty array. Pass the current page of records so actions can read them through `PropData.record`. For bulk actions, read selected IDs from the page’s selection state or use `getInjected` to resolve a page-scoped selection token or command.

| Task                     | Approach                                                                          |
| ------------------------ | --------------------------------------------------------------------------------- |
| Change a button label    | Keep `text` as the stable identifier and set `displayText` for the label          |
| Control visibility       | Use `permission` to check access and `visible` to evaluate the current conditions |
| Reuse a custom control   | Set `component` on the action. The component receives action data through `data`  |
| Customize this page only | Use the `action` slot, which receives `action` and `data`                         |

Custom controls handle their own interaction events. The command manages the busy state and refreshes the list. See [toolbar customization](/customization/toolbar-actions).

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

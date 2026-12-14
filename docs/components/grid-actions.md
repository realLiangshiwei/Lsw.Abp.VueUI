<script setup>
import Example from "../examples/GridActionsExample.vue";
</script>

# AbpGridActions

Show available actions for a record. A single action appears as a button and multiple actions appear in a menu.

## Try it

Compare the three examples. Choose **Edit** or **Archive** and check which record details the callback displays.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/GridActionsExample.vue

:::

## Configure row actions

- Pass `actions` to choose the available actions on the page. Each `RowAction` callback receives the record directly.
- Omit `actions` to look up registered `EntityAction` entries by extension identifier. Access the row through `PropData.record` and resolve services with `getInjected`.

`disabled` disables the entire control. You can also disable individual items in `actions`. Use the `trigger` slot to customize the menu button. The callback handles confirmation, busy state and refresh. See [row actions](/customization/entity-actions).

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpGridActions.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name        | Type                                   | Required | Default     |
| ----------- | -------------------------------------- | -------- | ----------- |
| `record`    | `R`                                    | Yes      | —           |
| `index`     | `number \| undefined`                  | No       | `0`         |
| `actions`   | `readonly RowAction<R>[] \| undefined` | No       | `undefined` |
| `disabled`  | `boolean \| undefined`                 | No       | `false`     |
| `text`      | `string \| undefined`                  | No       | `undefined` |
| `ariaLabel` | `string \| undefined`                  | No       | `undefined` |

### Events

No component-specific events are declared.

### Slots

| Name      | Context         |
| --------- | --------------- |
| `trigger` | `() => unknown` |

<!-- component-contract:end -->

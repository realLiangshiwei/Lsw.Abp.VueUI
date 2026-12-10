<script setup>
import Example from "../examples/GridActionsExample.vue";
</script>

# AbpGridActions

Display one record’s commands as a button or compact menu.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/GridActionsExample.vue

The callbacks display local feedback; connect your page commands for business operations.

## Explicit and contributed actions

With actions supplied, RowAction receives the record directly; the caller supplies the available list. With actions omitted, the extension identifier resolves EntityAction contributions with PropData.record/getInjected. One visible action renders a button; several render a menu.

Disabled applies to the whole control, while an explicit action can disable one item. The trigger slot customizes the menu button. Commands own confirmation, busy state and refresh. See [row action customization](/customization/entity-actions).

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

<script setup>
import Example from "../examples/SpinnerExample.vue";
</script>

# AbpSpinner

Show indeterminate progress beside the content being loaded.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/SpinnerExample.vue

The page controls spinner visibility and sets aria-busy on its content.

## Label and placement

Give the spinner a specific label. Size changes its appearance. Derive visibility from request state and show the resulting content, empty state or error when complete.

For a button command, use AbpButton loading to combine progress and disabled state. [Request lifecycle](/utilities/requests) covers cancellation.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpSpinner.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name      | Type                   | Required | Default |
| --------- | ---------------------- | -------- | ------- |
| `size`    | `AbpSize \| undefined` | No       | `'md'`  |
| `label`   | `string \| undefined`  | No       | —       |
| `overlay` | `boolean \| undefined` | No       | —       |

### Events

No component-specific events are declared.

### Slots

No named slots.

<!-- component-contract:end -->

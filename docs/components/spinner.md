<script setup>
import Example from "../examples/SpinnerExample.vue";
</script>

# AbpSpinner

Show a loading indicator while a request is in progress.

## Try it

Click **Toggle loading** and watch the indicator and status text change.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/SpinnerExample.vue

:::

## Show loading state

Describe what is loading with `label` and set the indicator size with `size`. Use the request state to control visibility and set `aria-busy` on the content region. When the request finishes, show the content, an empty state or an error.

For button actions, use [AbpButton](./button) with `loading` to show progress and disable clicks. For cancellation, see [request lifecycle](/utilities/requests).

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

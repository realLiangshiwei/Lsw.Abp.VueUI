<script setup>
import Example from "../examples/ButtonExample.vue";
</script>

# AbpButton

Trigger a page action or submit a form. A loading button shows progress and prevents repeated clicks.

## Try it

Click **Save** and watch the button and save count. Compare it with the permanently disabled **Delete** button.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/ButtonExample.vue

:::

## Form submission and loading

The default `type` is `button`. To [submit a form](/utilities/forms), set `type="submit"` and handle the form’s `submit` event. Bind `loading` to the request state and reset it when the request finishes. A loading button shows progress, disables clicks and sets `aria-busy`.

Set `variant` to reflect the action, for example `primary`, `secondary` or `danger`. Adjust the appearance with `outline`, `size` and `block`. Use `icon-class` for an icon font or the `icon` slot for a custom icon. Give icon-only buttons an `aria-label`.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpButton.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name        | Type                                                                                                                   | Required | Default     |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- | -------- | ----------- |
| `type`      | `'button' \| 'submit' \| 'reset' \| undefined`                                                                         | No       | `'button'`  |
| `variant`   | `'primary' \| 'secondary' \| 'success' \| 'danger' \| 'warning' \| 'info' \| 'light' \| 'dark' \| 'link' \| undefined` | No       | `'primary'` |
| `size`      | `AbpSize \| undefined`                                                                                                 | No       | `'md'`      |
| `outline`   | `boolean \| undefined`                                                                                                 | No       | —           |
| `loading`   | `boolean \| undefined`                                                                                                 | No       | —           |
| `disabled`  | `boolean \| undefined`                                                                                                 | No       | —           |
| `iconClass` | `string \| undefined`                                                                                                  | No       | —           |
| `block`     | `boolean \| undefined`                                                                                                 | No       | —           |
| `ariaLabel` | `string \| undefined`                                                                                                  | No       | —           |

### Events

| Name    | Payload               |
| ------- | --------------------- |
| `click` | `[event: MouseEvent]` |

### Slots

| Name      | Context         |
| --------- | --------------- |
| `default` | `() => unknown` |
| `icon`    | `() => unknown` |

<!-- component-contract:end -->

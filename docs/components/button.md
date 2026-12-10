<script setup>
import Example from "../examples/ButtonExample.vue";
</script>

# AbpButton

Use AbpButton for page and form commands with consistent icons, variants and loading state.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/ButtonExample.vue

Save updates local state after a short delay. Compare loading and disabled actions.

## Submit and loading

Type defaults to button. Inside a form, use type="submit" and handle the form’s submit event. Loading displays progress, disables the button and sets aria-busy; reset it when the command completes.

Use primary, secondary or danger for intent. Outline, size and block adjust appearance. Icon-class selects an icon font; the icon slot supplies custom rendering. Give an icon-only button aria-label. [Form submission](/utilities/forms) shows a complete request.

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

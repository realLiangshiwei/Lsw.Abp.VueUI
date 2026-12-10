<script setup>
import Example from "../examples/ModalExample.vue";
</script>

# AbpModal

Present a focused editing task with controlled visibility and guarded cancellation.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/ModalExample.vue

Edit a value, then try Cancel, Escape and Save. This isolated example provides its own confirmation host.

## Close and complete the task

| Path                                       | Behavior                      |
| ------------------------------------------ | ----------------------------- |
| Header, Escape, backdrop or footer close() | Requests guarded cancellation |
| Busy user close                            | Blocked                       |
| Dirty user close                           | Asks to discard               |
| Assign visible false                       | Application-controlled close  |

Use the footer close function for Cancel and direct visibility after a successful save. Bind dirty for custom/outside state and busy while saving. Native input/change is tracked too.

## Layout and events

Size defaults md; sm/lg/xl and centered adjust layout. Header names the dialog, or supply ariaLabel. Init fires before insertion each opening; appear/disappear report visibility. The theme manages focus. [Modal forms](/utilities/modals) shows a complete request.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpModal.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name                            | Type                                        | Required | Default |
| ------------------------------- | ------------------------------------------- | -------- | ------- |
| `visible`                       | `boolean`                                   | Yes      | —       |
| `busy`                          | `boolean \| undefined`                      | No       | —       |
| `size`                          | `'sm' \| 'md' \| 'lg' \| 'xl' \| undefined` | No       | `'md'`  |
| `centered`                      | `boolean \| undefined`                      | No       | —       |
| `dirty`                         | `boolean \| undefined`                      | No       | —       |
| `suppressUnsavedChangesWarning` | `boolean \| undefined`                      | No       | —       |
| `ariaLabel`                     | `string \| undefined`                       | No       | —       |

### Events

| Name             | Payload            |
| ---------------- | ------------------ |
| `update:visible` | `[value: boolean]` |
| `init`           | `[]`               |
| `appear`         | `[]`               |
| `disappear`      | `[]`               |

### Slots

| Name      | Context                                                |
| --------- | ------------------------------------------------------ |
| `header`  | `() => unknown`                                        |
| `default` | `() => unknown`                                        |
| `footer`  | `(context: { close: () => Promise<void> }) => unknown` |

<!-- component-contract:end -->

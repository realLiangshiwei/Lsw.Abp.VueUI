<script setup>
import Example from "../examples/NotificationHostsExample.vue";
</script>

# AbpConfirmHost

Display a dialog from `ConfirmationService` and return the user’s decision to the caller.

## Try it

Click **Ask for confirmation**. Try confirming, cancelling and closing the dialog and compare the results.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/NotificationHostsExample.vue

:::

## Handle the result

| Action                                      | Result                       |
| ------------------------------------------- | ---------------------------- |
| Confirm                                     | `ConfirmationStatus.confirm` |
| Cancel                                      | `ConfirmationStatus.reject`  |
| Press Esc or click the backdrop, if allowed | `ConfirmationStatus.dismiss` |

Continue the operation only for `confirm`. Choose a service method by severity and configure the localized title, message, button labels, icons and dismissal options.

Basic Theme includes this component in the application layout. In a custom layout, mount it in the caller’s service scope. The service handles one question at a time. A new question settles the previous one. See [notifications and confirmations](/utilities/notifications).

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpConfirmHost.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

No component-specific props.

### Events

No component-specific events are declared.

### Slots

No named slots.

<!-- component-contract:end -->

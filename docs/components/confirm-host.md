<script setup>
import Example from "../examples/NotificationHostsExample.vue";
</script>

# AbpConfirmHost

Display a ConfirmationService question and return the user’s decision.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/NotificationHostsExample.vue

Compare Confirm, Cancel and dismissal. The example reports the resulting status.

## Await the decision

Continue the command for ConfirmationStatus.confirm. Cancel returns reject and allowed Escape/backdrop closure returns dismiss. Severity methods accept localized title/message and options for labels, icons and dismissal.

Basic Theme application layout provides a host. Custom shells or isolated views provide one in the caller’s service scope. The service holds one current question; a new question settles the previous one. See [confirmation usage](/utilities/notifications).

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

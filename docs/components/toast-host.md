<script setup>
import Example from "../examples/NotificationHostsExample.vue";
</script>

# AbpToastHost

Render ToasterService messages in the intended notification region.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/NotificationHostsExample.vue

The toast’s containerKey matches the host’s container-key. The example uses isolated state.

## Host placement and lifetime

Basic Theme’s application layout already includes a default host. Add a keyed host for a separate region and resolve the same service scope as its callers.

Life defaults 5000 ms; zero/sticky keeps a message until removed. Closable and tapToDismiss control dismissal. Keep the returned id for remove, or reuse an id to replace a message. Message/title accept localization parameters. See [notifications](/utilities/notifications).

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpToastHost.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name           | Type                  | Required | Default |
| -------------- | --------------------- | -------- | ------- |
| `containerKey` | `string \| undefined` | No       | —       |

### Events

No component-specific events are declared.

### Slots

No named slots.

<!-- component-contract:end -->

<script setup>
import Example from "../examples/NotificationHostsExample.vue";
</script>

# AbpToastHost

Display notifications sent by `ToasterService`.

## Try it

Click **Show notification**. This example sends a notification to the `example` region and closes it after three seconds.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/NotificationHostsExample.vue

:::

## Placement and duration

Basic Theme includes a default host in the application layout. To display notifications elsewhere, add an `AbpToastHost` whose `container-key` matches the caller’s `containerKey`. Both must use the same service instance.

- `life` defaults to 5000 milliseconds. Set it to `0` or enable `sticky` to keep the notification visible until removed.
- `closable` controls the close button. `tapToDismiss` lets users dismiss the notification by clicking it.
- Keep the returned ID to call `remove` later. Reuse an ID to replace an existing notification.

`message` and `title` accept localization parameters. See [notifications](/utilities/notifications).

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

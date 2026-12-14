<script setup>
import Example from "../examples/PageExample.vue";
</script>

# AbpPage

Arrange the heading, toolbar and content of a page inside the application layout.

## Try it

Click **New book** to update the counter. In your application, the same button could open a creation form.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/PageExample.vue

:::

## Heading and slots

The `title` prop accepts a localization parameter. Use the `title` slot for a custom heading. Place buttons or [AbpPageToolbar](./page-toolbar) in the `toolbar` slot and page content in the default slot.

The surrounding layout displays navigation, breadcrumbs and global feedback. Choose `application`, `account` or `empty` in the [route layout](/concepts/themes#route-layout). See [list queries](/utilities/lists) for a complete example.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpPage.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name    | Type                  | Required | Default |
| ------- | --------------------- | -------- | ------- |
| `title` | `string \| undefined` | No       | —       |

### Events

No component-specific events are declared.

### Slots

| Name      | Context         |
| --------- | --------------- |
| `default` | `() => unknown` |
| `title`   | `() => unknown` |
| `toolbar` | `() => unknown` |

<!-- component-contract:end -->

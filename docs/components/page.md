<script setup>
import Example from "../examples/PageExample.vue";
</script>

# AbpPage

Place a localized page heading, toolbar and content inside the application layout.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/PageExample.vue

The toolbar command changes local state. Replace it with your page’s create command.

## Heading and slots

Title is a localization parameter. The title slot supplies a richer heading, toolbar accepts explicit buttons or AbpPageToolbar, and default contains page content.

The surrounding layout renders navigation, breadcrumbs and global feedback. Use route metadata to select application/account/empty layout. [Lists](/utilities/lists) shows a complete business page.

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

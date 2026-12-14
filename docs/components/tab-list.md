<script setup>
import Example from "../examples/TabListExample.vue";
</script>

# AbpTabList

Switch between panels using horizontal or vertical tabs.

## Try it

Click **Details** and **History** or use the arrow keys to switch panels.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/TabListExample.vue

:::

## Tabs and panels

The model stores the selected tab’s `name`. Give each tab a stable, unique name. `text` accepts a localization parameter and the `label` slot receives `item`.

`orientation` defaults to `vertical`. Arrow keys follow the orientation and text direction. Home and End select the first and last tabs.

Render the panel that matches the selected name and keep that name valid when the tabs change. Use `v-if` to recreate the panel or `KeepAlive` to preserve its state. See [profile and settings tabs](/customization/profile-settings) for registration and refresh.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpTabList.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name          | Type                                      | Required | Default      |
| ------------- | ----------------------------------------- | -------- | ------------ |
| `items`       | `readonly T[]`                            | Yes      | —            |
| `orientation` | `'vertical' \| 'horizontal' \| undefined` | No       | `'vertical'` |
| `ariaLabel`   | `string \| undefined`                     | No       | `undefined`  |
| `modelValue`  | `string`                                  | No       | `''`         |

### Events

| Name                | Payload           |
| ------------------- | ----------------- |
| `update:modelValue` | `[value: string]` |

### Slots

| Name    | Context                             |
| ------- | ----------------------------------- |
| `label` | `(context: { item: T }) => unknown` |

<!-- component-contract:end -->

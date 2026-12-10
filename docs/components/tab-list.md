<script setup>
import Example from "../examples/TabListExample.vue";
</script>

# AbpTabList

Select a named panel with vertical or horizontal tabs.

## Try it

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

<<< ../examples/TabListExample.vue

Switch panels by pointer or keyboard. The page renders the selected content.

## Names, orientation and panels

The model holds a stable tab name. Text is a localization parameter and the label slot receives item. Orientation defaults vertical; arrow keys follow orientation/direction and Home/End select the ends.

The page supplies panel components and keeps a valid selected name when items change. Use v-if for fresh state or KeepAlive for cached panels. [Profile/settings tabs](/customization/profile-settings) shows host registration and refresh.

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

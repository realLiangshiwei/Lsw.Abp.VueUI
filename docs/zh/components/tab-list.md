<script setup>
import Example from "../../examples/TabListExample.vue";
</script>

# AbpTabList

使用横向或纵向页签切换内容。

## 体验组件

用鼠标或方向键在 **Details** 和 **History** 之间切换，观察下方面板的变化。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/TabListExample.vue

:::

## 页签与面板

绑定值是当前页签的 `name`。请为每个页签提供固定且唯一的名称。`text` 接收本地化参数，`label` 插槽接收 `item`。

`orientation` 默认为 `vertical`。方向键根据排列和文字方向切换页签，Home 和 End 分别选择首尾页签。

页面根据选中的名称渲染面板。页签列表变化时，确保当前名称仍然有效。使用 `v-if` 重新创建面板，或使用 `KeepAlive` 保留面板状态。注册与刷新方式见[个人资料与设置页签](/zh/customization/profile-settings)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpTabList.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称          | 类型                                      | 必填 | 默认值       |
| ------------- | ----------------------------------------- | ---- | ------------ |
| `items`       | `readonly T[]`                            | 是   | —            |
| `orientation` | `'vertical' \| 'horizontal' \| undefined` | 否   | `'vertical'` |
| `ariaLabel`   | `string \| undefined`                     | 否   | `undefined`  |
| `modelValue`  | `string`                                  | 否   | `''`         |

### Events

| 名称                | 参数              |
| ------------------- | ----------------- |
| `update:modelValue` | `[value: string]` |

### Slots

| 名称    | 上下文                              |
| ------- | ----------------------------------- |
| `label` | `(context: { item: T }) => unknown` |

<!-- component-contract:end -->

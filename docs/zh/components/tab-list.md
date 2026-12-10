<script setup>
import Example from "../../examples/TabListExample.vue";
</script>

# AbpTabList

通过纵向或横向页签选择具名面板。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/TabListExample.vue

使用指针或键盘切换，页面呈现所选内容。

## 名称、方向与面板

模型保存稳定页签 name，text 是本地化参数，label 插槽接收 item。orientation 默认 vertical，方向键跟随排列、文字方向，Home、End 选择两端。

页面提供面板组件，列表变化时保持有效选择。v-if 使用新状态，KeepAlive 缓存面板。[资料与设置页签](/zh/customization/profile-settings)说明宿主注册与刷新。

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

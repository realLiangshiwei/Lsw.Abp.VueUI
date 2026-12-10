<script setup>
import Example from "../../examples/TypeaheadExample.vue";
</script>

# AbpTypeahead

按需搜索候选项，将选择标识与标签分别绑定。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="示例使用本地数据，不请求业务服务器。" /></ClientOnly>

<<< ../../examples/TypeaheadExample.vue

搜索、选择、清空作者，本地示例同时显示 value 与 displayValue。

## 搜索与选择模型

modelValue 保存标识，displayValue 保存可见文字；编辑时从详情 DTO 初始化两者。search 接收 term、signal 并返回候选项，minLength 默认 1，debounce 默认 300 ms。将 signal 传给服务，在回调捕获请求失败、返回空数组并保留错误状态。

item 插槽接收 item、active，empty 显示查询反馈，select 接收所选项或 null。

## 使用 Identity 用户 API

将页面复制到已安装 Identity 的应用，注册要求认证的 `/user-assignment` 路由。调用者需要 AbpIdentity.Users，将当前用户预选改为详情 DTO 的用户 id、label。

<<< ../../examples/RemoteUserLookup.vue

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpTypeahead.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称              | 类型                                                                          | 必填 | 默认值 |
| ----------------- | ----------------------------------------------------------------------------- | ---- | ------ |
| `modelValue`      | `AbpOptionValue \| undefined`                                                 | 否   | —      |
| `displayValue`    | `string \| undefined`                                                         | 否   | `''`   |
| `search`          | `(term: string, signal: AbortSignal) => Promise<readonly AbpTypeaheadItem[]>` | 是   | —      |
| `debounce`        | `number \| undefined`                                                         | 否   | `300`  |
| `minLength`       | `number \| undefined`                                                         | 否   | `1`    |
| `placeholder`     | `string \| undefined`                                                         | 否   | —      |
| `disabled`        | `boolean \| undefined`                                                        | 否   | —      |
| `readonly`        | `boolean \| undefined`                                                        | 否   | —      |
| `invalid`         | `boolean \| undefined`                                                        | 否   | —      |
| `clearable`       | `boolean \| undefined`                                                        | 否   | —      |
| `id`              | `string \| undefined`                                                         | 否   | —      |
| `name`            | `string \| undefined`                                                         | 否   | —      |
| `ariaDescribedby` | `string \| undefined`                                                         | 否   | —      |
| `ariaLabel`       | `string \| undefined`                                                         | 否   | —      |

### Events

| 名称                  | 参数                               |
| --------------------- | ---------------------------------- |
| `update:modelValue`   | `[value: AbpOptionValue]`          |
| `update:displayValue` | `[value: string]`                  |
| `select`              | `[item: AbpTypeaheadItem \| null]` |

### Slots

| 名称    | 上下文                                                              |
| ------- | ------------------------------------------------------------------- |
| `item`  | `(context: { item: AbpTypeaheadItem; active: boolean }) => unknown` |
| `empty` | `() => unknown`                                                     |

<!-- component-contract:end -->

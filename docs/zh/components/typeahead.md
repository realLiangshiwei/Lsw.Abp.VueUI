<script setup>
import Example from "../../examples/TypeaheadExample.vue";
</script>

# AbpTypeahead

输入关键词搜索候选项，分别绑定提交给 API 的值和显示给用户的文字。

## 体验组件

清空作者，输入 `Or` 并选择 **George Orwell**。观察下方的作者 ID 和姓名。

<ClientOnly><DocsDemo :example="Example" note="示例使用本地数据，不请求业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/TypeaheadExample.vue

:::

## 搜索与选择

`modelValue` 保存选中项的 ID，`displayValue` 保存显示文字。编辑记录时，从详情 DTO 初始化这两个值。

- `minLength` 默认为 1，示例设为 2。`debounce` 默认等待 300 毫秒再搜索。
- `search(term, signal)` 返回候选项。将 `signal` 传给请求方法，以便取消过期请求。请求失败时，在回调中记录错误状态并返回空数组。
- `item` 插槽接收 `item` 和 `active`，`empty` 插槽显示空结果提示。`select` 事件传出选中的对象，清空时传出 `null`。

## 搜索身份管理模块中的用户

将下方组件放入已接入身份管理模块的应用，为 `/user-assignment` 注册需要登录的路由。调用者需要 `AbpIdentity.Users` 权限。示例预选当前用户，编辑已有记录时请改用详情 DTO 中的用户 ID 和姓名。

::: details 查看 RemoteUserLookup.vue

<<< ../../examples/RemoteUserLookup.vue

:::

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

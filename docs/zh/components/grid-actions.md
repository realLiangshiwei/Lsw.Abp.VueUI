<script setup>
import Example from "../../examples/GridActionsExample.vue";
</script>

# AbpGridActions

为每条记录显示可用操作。只有一个操作时显示按钮，有多个操作时显示菜单。

## 体验组件

比较示例中三种操作数量的显示效果。选择 **Edit** 或 **Archive**，查看回调收到的记录信息。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/GridActionsExample.vue

:::

## 配置行操作

- 传入 `actions` 时，由页面决定可用操作。`RowAction` 的回调直接接收当前记录。
- 省略 `actions` 时，组件按扩展标识查找已注册的 `EntityAction`。回调可以通过 `PropData.record` 读取记录，通过 `getInjected` 获取服务。

`disabled` 禁用全部操作，也可以在 `actions` 中单独禁用某一项。用 `trigger` 插槽定制菜单按钮。确认、等待和列表刷新由操作回调处理。详见[定制行操作](/zh/customization/entity-actions)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpGridActions.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称        | 类型                                   | 必填 | 默认值      |
| ----------- | -------------------------------------- | ---- | ----------- |
| `record`    | `R`                                    | 是   | —           |
| `index`     | `number \| undefined`                  | 否   | `0`         |
| `actions`   | `readonly RowAction<R>[] \| undefined` | 否   | `undefined` |
| `disabled`  | `boolean \| undefined`                 | 否   | `false`     |
| `text`      | `string \| undefined`                  | 否   | `undefined` |
| `ariaLabel` | `string \| undefined`                  | 否   | `undefined` |

### Events

没有声明组件专有事件。

### Slots

| 名称      | 上下文          |
| --------- | --------------- |
| `trigger` | `() => unknown` |

<!-- component-contract:end -->

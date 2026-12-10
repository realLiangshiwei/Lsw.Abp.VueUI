<script setup>
import Example from "../../examples/GridActionsExample.vue";
</script>

# AbpGridActions

以按钮或紧凑菜单展示一条记录的命令。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/GridActionsExample.vue

回调显示本地反馈，业务操作可连接页面命令。

## 显式操作与贡献操作

提供 actions 时，RowAction 直接接收记录，调用者提供可用列表；省略时，扩展标识解析 EntityAction，使用 PropData.record、getInjected。一个可见操作显示按钮，多个显示菜单。

disabled 控制整个区域，显式 action 可以仅禁用一项。trigger 插槽定制菜单按钮，确认、busy、刷新由命令负责，见[行操作定制](/zh/customization/entity-actions)。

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

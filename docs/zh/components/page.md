<script setup>
import Example from "../../examples/PageExample.vue";
</script>

# AbpPage

在应用布局中组织页面标题、工具栏和正文。

## 体验组件

点击 **New book**，观察页面中的计数变化。接入业务页面时，可以在同一位置打开新建表单。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/PageExample.vue

:::

## 标题与插槽

`title` 属性接收本地化参数。需要自定义标题时使用 `title` 插槽。`toolbar` 插槽可以放置按钮或 [AbpPageToolbar](./page-toolbar)，默认插槽用于页面正文。

导航、面包屑和全局提示由外层布局显示。通过[路由布局](/zh/concepts/themes#route-layout)选择 `application`、`account` 或 `empty`。完整示例见[列表查询](/zh/utilities/lists)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpPage.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称    | 类型                  | 必填 | 默认值 |
| ------- | --------------------- | ---- | ------ |
| `title` | `string \| undefined` | 否   | —      |

### Events

没有声明组件专有事件。

### Slots

| 名称      | 上下文          |
| --------- | --------------- |
| `default` | `() => unknown` |
| `title`   | `() => unknown` |
| `toolbar` | `() => unknown` |

<!-- component-contract:end -->

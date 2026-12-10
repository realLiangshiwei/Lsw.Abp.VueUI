<script setup>
import Example from "../../examples/PageExample.vue";
</script>

# AbpPage

在应用布局中放置本地化标题、工具栏与内容。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/PageExample.vue

工具栏命令修改本地状态，可换成页面新建命令。

## 标题与插槽

title 是本地化参数，title 插槽提供复合标题，toolbar 接受显式按钮或 AbpPageToolbar，default 放页面内容。

外层布局呈现导航、面包屑与全局反馈；通过路由元数据选择 application、account、empty。[列表](/zh/utilities/lists)展示完整业务页。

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

<script setup>
import Example from "../../examples/SpinnerExample.vue";
</script>

# AbpSpinner

在请求尚未完成时显示加载指示器。

## 体验组件

点击 **Toggle loading**，观察加载图标和文字的变化。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/SpinnerExample.vue

:::

## 显示加载状态

用 `label` 说明正在加载的内容，用 `size` 调整图标大小。根据请求状态控制指示器的显示，并在内容区域设置 `aria-busy`。请求结束后显示数据、空状态或错误提示。

按钮提交时，可使用 [AbpButton](./button) 的 `loading` 同时显示进度并禁用点击。取消请求的做法见[请求生命周期](/zh/utilities/requests)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpSpinner.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称      | 类型                   | 必填 | 默认值 |
| --------- | ---------------------- | ---- | ------ |
| `size`    | `AbpSize \| undefined` | 否   | `'md'` |
| `label`   | `string \| undefined`  | 否   | —      |
| `overlay` | `boolean \| undefined` | 否   | —      |

### Events

没有声明组件专有事件。

### Slots

没有命名插槽。

<!-- component-contract:end -->

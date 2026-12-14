<script setup>
import Example from "../../examples/ButtonExample.vue";
</script>

# AbpButton

用按钮触发页面操作或提交表单。请求期间可以显示加载状态并阻止重复点击。

## 体验组件

点击 **Save**，观察保存次数和按钮状态。再对比一直禁用的 **Delete** 按钮。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ButtonExample.vue

:::

## 表单提交与加载状态

`type` 默认为 `button`。要[提交表单](/zh/utilities/forms)，设置 `type="submit"`，在表单的 `submit` 事件中处理提交。将 `loading` 绑定到请求状态，操作结束后重置。加载期间按钮会显示进度、禁用点击并设置 `aria-busy`。

用 `variant` 区分主操作（`primary`）、次要操作（`secondary`）和危险操作（`danger`）。`outline`、`size` 和 `block` 控制外观。可通过 `icon-class` 使用图标字体，也可以自定义 `icon` 插槽。只有图标时，请提供 `aria-label`。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpButton.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称        | 类型                                                                                                                   | 必填 | 默认值      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- | ---- | ----------- |
| `type`      | `'button' \| 'submit' \| 'reset' \| undefined`                                                                         | 否   | `'button'`  |
| `variant`   | `'primary' \| 'secondary' \| 'success' \| 'danger' \| 'warning' \| 'info' \| 'light' \| 'dark' \| 'link' \| undefined` | 否   | `'primary'` |
| `size`      | `AbpSize \| undefined`                                                                                                 | 否   | `'md'`      |
| `outline`   | `boolean \| undefined`                                                                                                 | 否   | —           |
| `loading`   | `boolean \| undefined`                                                                                                 | 否   | —           |
| `disabled`  | `boolean \| undefined`                                                                                                 | 否   | —           |
| `iconClass` | `string \| undefined`                                                                                                  | 否   | —           |
| `block`     | `boolean \| undefined`                                                                                                 | 否   | —           |
| `ariaLabel` | `string \| undefined`                                                                                                  | 否   | —           |

### Events

| 名称    | 参数                  |
| ------- | --------------------- |
| `click` | `[event: MouseEvent]` |

### Slots

| 名称      | 上下文          |
| --------- | --------------- |
| `default` | `() => unknown` |
| `icon`    | `() => unknown` |

<!-- component-contract:end -->

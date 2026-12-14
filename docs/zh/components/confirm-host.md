<script setup>
import Example from "../../examples/NotificationHostsExample.vue";
</script>

# AbpConfirmHost

显示 `ConfirmationService` 发出的确认对话框，并将用户的选择返回给调用方。

## 体验组件

点击 **Ask for confirmation**，分别尝试确认、取消和关闭对话框，观察返回结果。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/NotificationHostsExample.vue

:::

## 处理确认结果

| 操作                        | 返回值                       |
| --------------------------- | ---------------------------- |
| 确认                        | `ConfirmationStatus.confirm` |
| 取消                        | `ConfirmationStatus.reject`  |
| 按 Esc 或点击遮罩（允许时） | `ConfirmationStatus.dismiss` |

仅在返回 `confirm` 时继续执行操作。可以按提示级别选择服务方法，并配置本地化标题、正文、按钮文字、图标和关闭方式。

Basic Theme 的应用布局已包含此组件。自定义布局应将它放在与调用方相同的服务作用域内。服务一次只处理一个确认请求，新请求会结束上一个请求。详见[通知与确认](/zh/utilities/notifications)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpConfirmHost.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

没有组件专有参数。

### Events

没有声明组件专有事件。

### Slots

没有命名插槽。

<!-- component-contract:end -->

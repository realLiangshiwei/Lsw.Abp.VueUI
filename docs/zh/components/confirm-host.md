<script setup>
import Example from "../../examples/NotificationHostsExample.vue";
</script>

# AbpConfirmHost

显示 ConfirmationService 问题并返回用户决策。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/NotificationHostsExample.vue

比较确认、取消与关闭，示例显示对应状态。

## 等待决策

仅在 ConfirmationStatus.confirm 时继续命令。取消返回 reject，允许的 Escape、背景关闭返回 dismiss。各级别方法接受本地化标题、消息及按钮、图标、关闭选项。

Basic Theme 应用布局已提供宿主，自定义外壳、隔离视图在调用者服务作用域提供一个。服务保存一个当前问题，新问题结束旧问题，见[确认用法](/zh/utilities/notifications)。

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

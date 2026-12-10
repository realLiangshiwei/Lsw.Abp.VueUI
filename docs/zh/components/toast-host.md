<script setup>
import Example from "../../examples/NotificationHostsExample.vue";
</script>

# AbpToastHost

在目标通知区域呈现 ToasterService 消息。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/NotificationHostsExample.vue

toast 的 containerKey 与宿主 container-key 相同，示例使用隔离状态。

## 宿主位置与寿命

Basic Theme 应用布局已包含默认宿主。独立区域使用具名宿主，与调用者解析同一服务作用域。

life 默认 5000 ms，零或 sticky 保留消息直到移除；closable、tapToDismiss 控制关闭。保留返回 id 用于 remove，重复 id 可替换消息。message、title 接受本地化参数，见[通知](/zh/utilities/notifications)。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpToastHost.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称           | 类型                  | 必填 | 默认值 |
| -------------- | --------------------- | ---- | ------ |
| `containerKey` | `string \| undefined` | 否   | —      |

### Events

没有声明组件专有事件。

### Slots

没有命名插槽。

<!-- component-contract:end -->

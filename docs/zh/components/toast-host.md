<script setup>
import Example from "../../examples/NotificationHostsExample.vue";
</script>

# AbpToastHost

显示 `ToasterService` 发出的通知。

## 体验组件

点击 **Show notification**。示例将通知发送到 `example` 区域，3 秒后自动关闭。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/NotificationHostsExample.vue

:::

## 显示位置与持续时间

Basic Theme 的应用布局已包含默认通知区域。若要在其他位置显示通知，请添加一个 `AbpToastHost`，将它的 `container-key` 设为调用方指定的 `containerKey`，并确保两者使用同一个服务实例。

- `life` 默认为 5000 毫秒。设为 `0` 或启用 `sticky` 时，通知会一直保留到被移除。
- `closable` 控制关闭按钮，`tapToDismiss` 控制能否点击通知关闭。
- 保存返回的 ID，便可调用 `remove` 移除通知。复用同一个 ID 可以替换已有通知。

`message` 和 `title` 都接收本地化参数，详见[通知](/zh/utilities/notifications)。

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

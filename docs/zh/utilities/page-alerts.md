<script setup>
import Example from '../../examples/PageAlertsExample.vue';
</script>

# 页面提醒

将通知或恢复说明保留在当前内容附近，直到条件解决或用户关闭。

## 显示、替换与移除

<ClientOnly><DocsDemo :example="Example" note="演示使用独立的本地提示状态。" /></ClientOnly>

<<< ../../examples/PageAlertsExample.vue

usePageAlert 返回服务，show 返回 id，同 id 再次显示会替换消息。在恢复或所属页面离开时 remove；severity 默认 neutral，dismissible 默认 true。

## 渲染器与位置

Basic Theme 的 AbpPageAlerts 呈现服务状态，应用布局已经包含它；自定义主题提供对应渲染器。隔离示例将服务和渲染器放在同一作用域。

title、message 接受本地化参数及插值数组。重试放在受影响查询旁，读取成功后移除提醒。根提醒可能超过路由寿命，在清理时移除页面自己的 id；短暂完成反馈使用 [toast](./notifications)。

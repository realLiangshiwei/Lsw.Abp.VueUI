<script setup>
import Example from '../../examples/TreeExample.vue';
</script>

# AbpTree

选择、展开层级节点，支持键盘和可选移动操作。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="仅使用本地数据。拖动会报告移动请求，本示例有意保留原层级。" /></ClientOnly>

<<< ../../examples/TreeExample.vue

选择团队、展开分支并尝试操作，本地示例报告移动事件并保留样例层级。

## 节点、选择与展开

每个 AbpTreeNode 有唯一字符串 id、label 和可选 children。modelValue 是选中 id；绑定 expanded 可控制展开，省略时由 Basic Theme 内部持有。label 是已本地化文本。

icon 插槽接收 node、expanded、level，actions 接收 node。提供 ariaLabel，为自定义命令命名；方向键按文字方向导航和展开。

## 移动节点

draggable 发出 move(sourceId,targetId)，由页面更新数据或调用服务。Basic Theme 拒绝拖到自身或后代；示例显示请求的来源与目标，业务页可调用移动端点后重载 items。disabled 阻止选择和拖动，自定义插槽命令也绑定该状态。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpTree.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称         | 类型                             | 必填 | 默认值 |
| ------------ | -------------------------------- | ---- | ------ |
| `items`      | `readonly AbpTreeNode[]`         | 是   | —      |
| `modelValue` | `string \| undefined`            | 否   | —      |
| `expanded`   | `readonly string[] \| undefined` | 否   | —      |
| `disabled`   | `boolean \| undefined`           | 否   | —      |
| `draggable`  | `boolean \| undefined`           | 否   | —      |
| `ariaLabel`  | `string \| undefined`            | 否   | —      |

### Events

| 名称                | 参数                                   |
| ------------------- | -------------------------------------- |
| `update:modelValue` | `[value: string]`                      |
| `update:expanded`   | `[value: string[]]`                    |
| `move`              | `[sourceId: string, targetId: string]` |

### Slots

| 名称      | 上下文                                                                          |
| --------- | ------------------------------------------------------------------------------- |
| `icon`    | `(context: { node: AbpTreeNode; expanded: boolean; level: number }) => unknown` |
| `actions` | `(context: { node: AbpTreeNode }) => unknown`                                   |

<!-- component-contract:end -->

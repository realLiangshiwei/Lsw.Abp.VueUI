<script setup>
import Example from '../../examples/TreeExample.vue';
</script>

# AbpTree

树形控件支持选择、展开、键盘导航和拖动节点。

## 体验组件

点击 **Expand teams**，选中一个团队，再将它拖到另一个节点上。观察下方记录的来源和目标。

<ClientOnly><DocsDemo :example="Example" note="仅使用本地数据。拖动会报告移动请求，本示例有意保留原层级。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/TreeExample.vue

:::

## 选择与展开

为每个 `AbpTreeNode` 提供唯一的字符串 `id` 和本地化后的 `label`，子节点放在 `children` 中。`modelValue` 保存选中节点的 ID。绑定 `expanded` 可以控制哪些节点展开，省略时由 Basic Theme 管理。

`icon` 插槽接收 `node`、`expanded` 和 `level`，`actions` 插槽接收 `node`。使用 `ariaLabel` 为树命名，并给自定义操作添加标签。方向键按文字方向导航和展开节点。

## 移动节点

开启 `draggable` 后，拖动会触发 `move(sourceId, targetId)`。页面负责更新树的数据，也可以在移动接口调用成功后重新加载 `items`。Basic Theme 会阻止把节点拖到自身或后代节点。

`disabled` 禁止选择和拖动。自定义操作也需要绑定相同的禁用状态。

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

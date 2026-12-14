<script setup>
import Example from '../examples/TreeExample.vue';
</script>

# AbpTree

Display hierarchical data with selection, expansion, keyboard navigation and optional drag and drop.

## Try it

Click **Expand teams**, select a team and drag it onto another node. Check the reported source and target.

<ClientOnly><DocsDemo :example="Example" note="Local data only. Dragging reports a move request; this example deliberately leaves the sample hierarchy unchanged." /></ClientOnly>

::: details View example source

<<< ../examples/TreeExample.vue

:::

## Selection and expansion

Give each `AbpTreeNode` a unique string `id` and a localized `label`. Nest child nodes under `children`. The model `modelValue` holds the selected ID. Bind `expanded` to control expansion or omit it to let Basic Theme manage it.

The `icon` slot receives `node`, `expanded` and `level`. The `actions` slot receives `node`. Set `ariaLabel` on the tree and label custom actions. Arrow keys follow the text direction when navigating and expanding nodes.

## Move a node

Enable `draggable` to receive `move(sourceId, targetId)`. Update the tree on the page or reload `items` after a successful move request. Basic Theme prevents dropping a node on itself or a descendant.

`disabled` prevents selection and dragging. Apply the same disabled state to custom actions.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpTree.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name         | Type                             | Required | Default |
| ------------ | -------------------------------- | -------- | ------- |
| `items`      | `readonly AbpTreeNode[]`         | Yes      | —       |
| `modelValue` | `string \| undefined`            | No       | —       |
| `expanded`   | `readonly string[] \| undefined` | No       | —       |
| `disabled`   | `boolean \| undefined`           | No       | —       |
| `draggable`  | `boolean \| undefined`           | No       | —       |
| `ariaLabel`  | `string \| undefined`            | No       | —       |

### Events

| Name                | Payload                                |
| ------------------- | -------------------------------------- |
| `update:modelValue` | `[value: string]`                      |
| `update:expanded`   | `[value: string[]]`                    |
| `move`              | `[sourceId: string, targetId: string]` |

### Slots

| Name      | Context                                                                         |
| --------- | ------------------------------------------------------------------------------- |
| `icon`    | `(context: { node: AbpTreeNode; expanded: boolean; level: number }) => unknown` |
| `actions` | `(context: { node: AbpTreeNode }) => unknown`                                   |

<!-- component-contract:end -->

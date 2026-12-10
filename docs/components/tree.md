<script setup>
import Example from '../examples/TreeExample.vue';
</script>

# AbpTree

Select and expand hierarchical nodes with keyboard support and optional move actions.

## Try it

<ClientOnly><DocsDemo :example="Example" note="Local data only. Dragging reports a move request; this example deliberately leaves the sample hierarchy unchanged." /></ClientOnly>

<<< ../examples/TreeExample.vue

Choose a team, expand branches and try the actions. The local example reports move events while keeping its sample hierarchy unchanged.

## Nodes, selection and expansion

Each AbpTreeNode has a unique string id, label and optional children. ModelValue is the selected id. Bind expanded for controlled expansion; when omitted, Basic Theme stores it internally. Labels are already localized text.

The icon slot receives node/expanded/level and actions receives node. Give the tree ariaLabel and label custom commands. Arrow keys navigate and expand with direction awareness.

## Move a node

Draggable emits move(sourceId,targetId), and the page applies the operation to its data/service. Basic Theme rejects self/descendant drops. The example displays the requested source and target. A business page can call its move endpoint and reload items. Disabled blocks selection and drag; apply it to custom slot commands too.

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

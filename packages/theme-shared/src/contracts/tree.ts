export interface AbpTreeNode {
  id: string;
  label: string;
  children?: readonly AbpTreeNode[] | undefined;
}

export interface AbpTreeProps {
  items: readonly AbpTreeNode[];
  modelValue?: string | undefined;
  expanded?: readonly string[] | undefined;
  disabled?: boolean | undefined;
  draggable?: boolean | undefined;
  ariaLabel?: string | undefined;
}

export interface AbpTreeEmits {
  'update:modelValue': [value: string];
  'update:expanded': [value: string[]];
  move: [sourceId: string, targetId: string];
}

export interface AbpTreeSlots {
  /** Replaces the leading icon without changing the node's accessible label. */
  icon?: (context: { node: AbpTreeNode; expanded: boolean; level: number }) => unknown;
  actions?: (context: { node: AbpTreeNode }) => unknown;
}

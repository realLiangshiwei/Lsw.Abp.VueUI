import { AbpTree, type AbpTreeNode } from '@lsw-abpvue/theme-shared';
import { describe, expect, it } from 'vitest';
import { h } from 'vue';
import { findAllRendered, findRendered, renderContract, type ThemeUnderTest } from '../harness.js';

export function testTree(theme: ThemeUnderTest): void {
  const render = (disabled = false) =>
    renderContract(theme, AbpTree, {
      props: {
        items: [{ id: 'root', label: 'Root', children: [{ id: 'child', label: 'Child' }] }],
        modelValue: 'root',
        expanded: ['root'],
        ariaLabel: 'Organizations',
        disabled,
      },
      events: ['update:modelValue', 'update:expanded'],
    });
  describe('AbpTree', () => {
    it('provides the node, depth and expanded state to a custom icon', () => {
      const rendered = renderContract(theme, AbpTree, {
        props: {
          items: [{ id: 'root', label: 'Root', children: [{ id: 'child', label: 'Child' }] }],
          expanded: ['root'],
        },
        slots: {
          icon: ({
            node,
            level,
            expanded,
          }: {
            node: AbpTreeNode;
            level: number;
            expanded: boolean;
          }) => h('span', { 'data-icon': node.id }, `${node.label}:${level}:${expanded}`),
        },
      });
      expect(findRendered(rendered, '[data-icon="root"]')?.text()).toBe('Root:1:true');
      expect(findRendered(rendered, '[data-icon="child"]')?.text()).toBe('Child:2:false');
    });
    it('exposes the selected tree and its expanded children', () => {
      const rendered = render();
      expect(findRendered(rendered, '[role="tree"]')?.attributes('aria-label')).toBe(
        'Organizations',
      );
      const nodes = findAllRendered(rendered, '[role="treeitem"]');
      expect(nodes).toHaveLength(2);
      expect(nodes[0]?.attributes('aria-selected')).toBe('true');
      expect(nodes[0]?.attributes('aria-expanded')).toBe('true');
    });
    it('reports the selected child', async () => {
      const rendered = render();
      await findAllRendered(rendered, '[role="treeitem"]')[1]?.trigger('click');
      expect(rendered.emitted('update:modelValue').at(-1)).toEqual(['child']);
    });
    it('collapses an expanded node with the keyboard', async () => {
      const rendered = render();
      await findAllRendered(rendered, '[role="treeitem"]')[0]?.trigger('keydown', {
        key: 'ArrowLeft',
      });
      expect(rendered.emitted('update:expanded').at(-1)).toEqual([[]]);
    });
    it('cannot select when disabled', async () => {
      const rendered = render(true);
      await findAllRendered(rendered, '[role="treeitem"]')[1]?.trigger('click');
      expect(rendered.emitted('update:modelValue')).toHaveLength(0);
    });
  });
}

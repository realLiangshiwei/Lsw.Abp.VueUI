<script setup lang="ts" generic="R">
import { provideAbp } from '@lsw-abpvue/core';
import { AbpButton } from '@lsw-abpvue/theme-shared';
import { computed, onScopeDispose, ref, toRef, useTemplateRef } from 'vue';
import { ACTIONS } from '../defaults/texts.js';
import type { RowAction } from '../models/actions.js';
import type { PropData } from '../models/prop-data.js';
import { EXTENSIONS_ACTION_DATA, ROW_INDEX, ROW_RECORD } from '../tokens/extensions.token.js';
import { useEntityActions, useGetInjected } from '../utils/use-action-list.js';

const props = withDefaults(
  defineProps<{
    record: R;
    index?: number | undefined;
    actions?: readonly RowAction<R>[] | undefined;
    disabled?: boolean | undefined;
    /** Localization key of the label the menu opens under. */
    text?: string | undefined;
    /** Accessible label when the trigger slot displays an icon. */
    ariaLabel?: string | undefined;
  }>(),
  { index: 0, actions: undefined, disabled: false, text: undefined, ariaLabel: undefined },
);

defineSlots<{ trigger?: () => unknown }>();

const { getInjected } = useGetInjected();

const data = computed<PropData<R>>(() => ({
  record: props.record,
  index: props.index,
  getInjected,
}));

// The row is reachable from a component an action renders, the way the cells are.
provideAbp([
  { provide: ROW_RECORD, useValue: toRef(props, 'record') },
  { provide: ROW_INDEX, useValue: toRef(props, 'index') },
  { provide: EXTENSIONS_ACTION_DATA, useValue: data },
]);

const contributed = props.actions === undefined ? useEntityActions<R>(() => data.value) : undefined;
const actions = computed<readonly RowAction<R>[]>(
  () =>
    props.actions ??
    contributed?.value.map(action => ({
      ...action,
      action: () => action.action(data.value),
    })) ??
    [],
);
const open = ref(false);

/**
 * Where the menu is drawn. It has to be `fixed`: the table scrolls sideways when there
 * are more columns than fit, and a menu positioned inside that scroller is clipped by it.
 */
const toggle = useTemplateRef<HTMLElement>('toggle');
const position = ref<Record<string, string>>({ position: 'fixed', visibility: 'hidden' });

function place(): void {
  const element = toggle.value;
  if (!element) return;

  const rect = element.getBoundingClientRect();
  const rightToLeft = getComputedStyle(element).direction === 'rtl';
  const menu = element.parentElement?.querySelector<HTMLElement>('.abp-grid-actions-menu');
  if (!menu) return;
  const availableWidth = Math.max(0, window.innerWidth - 16);
  const minimumWidth = Math.min(availableWidth, Math.max(192, rect.width));
  Object.assign(menu.style, {
    position: 'fixed',
    visibility: 'hidden',
    width: 'max-content',
    minWidth: `${minimumWidth}px`,
    maxWidth: `${availableWidth}px`,
    maxHeight: 'none',
    top: '0',
    bottom: 'auto',
    left: '0',
    right: 'auto',
    margin: '0',
  });
  const desiredWidth = Math.min(
    availableWidth,
    Math.max(minimumWidth, menu.getBoundingClientRect().width, menu.scrollWidth),
  );
  const desiredHeight = menu.scrollHeight || actions.value.length * 40 + 16;
  const anchor = rightToLeft ? rect.right - desiredWidth : rect.left;
  const spaceBelow = window.innerHeight - rect.bottom - 12;
  const above = spaceBelow < desiredHeight && rect.top > spaceBelow;
  const availableHeight = Math.max(0, above ? rect.top - 12 : spaceBelow);
  const height = Math.min(desiredHeight, availableHeight);

  position.value = {
    position: 'fixed',
    visibility: 'visible',
    margin: '0',
    top: `${above ? rect.top - height - 4 : rect.bottom + 4}px`,
    bottom: 'auto',
    maxHeight: `${availableHeight}px`,
    overflowY: 'auto',
    left: `${Math.max(8, Math.min(anchor, window.innerWidth - desiredWidth - 8))}px`,
    right: 'auto',
    width: `${desiredWidth}px`,
    maxWidth: `${availableWidth}px`,
    minWidth: `${minimumWidth}px`,
  };
}

/** A menu pinned to the viewport would be left behind by whatever scrolled under it. */
function closeOnScroll(event: Event): void {
  const menu = toggle.value?.parentElement?.querySelector('.abp-grid-actions-menu');
  if (event.target instanceof Node && menu?.contains(event.target)) return;
  open.value = false;
}

function onToggle(isOpen: boolean): void {
  open.value = isOpen && !props.disabled;

  if (open.value) {
    place();
    window.addEventListener('scroll', closeOnScroll, true);
    window.addEventListener('resize', closeOnScroll);
    return;
  }

  window.removeEventListener('scroll', closeOnScroll, true);
  window.removeEventListener('resize', closeOnScroll);
  position.value = { position: 'fixed', visibility: 'hidden' };
}

onScopeDispose(() => {
  window.removeEventListener('scroll', closeOnScroll, true);
  window.removeEventListener('resize', closeOnScroll);
});

function closeMenu(): void {
  toggle.value?.focus();
  open.value = false;
}

function run(action: RowAction<R>): void {
  if (props.disabled || action.disabled) return;
  closeMenu();
  void action.action(props.record);
}

function preventDisabledToggle(event: MouseEvent): void {
  if (props.disabled) event.preventDefault();
}

/** Tabbing from the summary into the menu is not leaving it. */
function closeOnLeave(event: FocusEvent): void {
  const next = event.relatedTarget;
  if (next instanceof Node && (event.currentTarget as HTMLElement).contains(next)) return;

  open.value = false;
}
</script>

<template>
  <!-- One button stands on its own; several collapse into a disclosure, which is what
       keeps a row of five actions from being wider than the data. -->
  <AbpButton
    v-if="actions.length === 1 && actions[0]"
    size="sm"
    variant="primary"
    :class="actions[0].btnClass"
    :style="actions[0].btnStyle"
    :icon-class="actions[0].icon"
    :disabled="disabled || actions[0].disabled"
    :aria-label="
      actions[0].showOnlyIcon ? $t(actions[0].displayText ?? actions[0].text) : undefined
    "
    @click="run(actions[0])"
  >
    <template v-if="!actions[0].showOnlyIcon">{{
      $t(actions[0].displayText ?? actions[0].text)
    }}</template>
  </AbpButton>

  <details
    v-else-if="actions.length > 1"
    class="abp-grid-actions"
    :open="open"
    @toggle="onToggle(($event.target as HTMLDetailsElement).open)"
    @focusout="closeOnLeave"
    @keydown.esc.prevent.stop="closeMenu"
  >
    <summary
      ref="toggle"
      class="abp-grid-actions-toggle"
      :aria-disabled="disabled || undefined"
      :aria-expanded="open"
      :aria-label="ariaLabel"
      @click="preventDisabledToggle"
    >
      <slot name="trigger">{{ $t(text ?? ACTIONS) }}</slot>
    </summary>
    <ul class="abp-grid-actions-menu" :style="position">
      <li v-for="action in actions" :key="action.text">
        <button
          type="button"
          class="abp-grid-actions-item"
          :class="action.btnClass"
          :style="action.btnStyle"
          :disabled="disabled || action.disabled"
          @click="run(action)"
        >
          <i v-if="action.icon" :class="action.icon" aria-hidden="true" />
          <span>{{ $t(action.displayText ?? action.text) }}</span>
        </button>
      </li>
    </ul>
  </details>
</template>

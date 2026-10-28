<script setup lang="ts">
import type {
  AbpOption,
  AbpOptionValue,
  AbpSelectEmits,
  AbpSelectProps,
  AbpSelectSlots,
} from '@lsw-abpvue/theme-shared';
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
  ComboboxVirtualizer,
} from 'reka-ui';
import { computed, ref, watch } from 'vue';
import { useDirection } from '../services/direction.service.js';

const props = defineProps<AbpSelectProps>();
const emit = defineEmits<AbpSelectEmits>();
defineSlots<AbpSelectSlots>();
const { direction } = useDirection();
const open = ref(false);
const search = ref('');
const selected = computed(() => props.options.find(option => option.value === props.modelValue));
const selectedKey = computed(() => (selected.value ? String(selected.value.value) : ''));
const visible = computed(() => {
  const term = search.value.trim().toLocaleLowerCase();
  return term
    ? props.options.filter(
        option =>
          option.label.toLocaleLowerCase().includes(term) ||
          String(option.value).toLocaleLowerCase().includes(term),
      )
    : [...props.options];
});
watch(open, value => {
  if (!value) search.value = selected.value?.label ?? '';
  else if (search.value === (selected.value?.label ?? '')) search.value = '';
});
watch(
  selected,
  value => {
    if (!open.value) search.value = value?.label ?? '';
  },
  { immediate: true },
);
function displayValue(value: unknown): string {
  return props.options.find(item => String(item.value) === String(value))?.label ?? '';
}
function change(value: unknown): void {
  const option = props.options.find(item => String(item.value) === String(value));
  emit('update:modelValue', (option?.value as AbpOptionValue) ?? null);
}
const label = (option: AbpOption) => option.label;
</script>

<template>
  <ComboboxRoot
    v-model:open="open"
    :model-value="selectedKey"
    :disabled="!!(disabled || readonly)"
    :dir="direction"
    ignore-filter
    @update:model-value="change"
  >
    <input v-if="name" type="hidden" :name="name" :value="selectedKey" :disabled="disabled" />
    <ComboboxAnchor class="abp-search-select form-control" :class="{ 'is-invalid': invalid }">
      <ComboboxInput
        :id="id"
        v-model="search"
        :display-value="displayValue"
        class="abp-search-select__input"
        :placeholder="placeholder"
        :aria-label="ariaLabel"
        :aria-describedby="ariaDescribedby"
        :aria-invalid="invalid ? 'true' : undefined"
        autocomplete="off"
      />
      <ComboboxTrigger class="abp-search-select__trigger" :aria-label="$t('AbpUi::Search')"
        ><i class="bi bi-chevron-down" aria-hidden="true"
      /></ComboboxTrigger>
    </ComboboxAnchor>
    <ComboboxPortal>
      <ComboboxContent
        class="abp-search-select__content dropdown-menu show"
        position="popper"
        align="start"
        :side-offset="4"
      >
        <ComboboxViewport class="abp-search-select__viewport">
          <ComboboxEmpty v-if="!visible.length" class="dropdown-item text-body-secondary">{{
            $t('AbpUi::NoDataAvailableInDatatable')
          }}</ComboboxEmpty>
          <ComboboxVirtualizer
            v-slot="{ option }"
            :options="visible"
            :text-content="label"
            :estimate-size="38"
          >
            <ComboboxItem
              :value="String(option.value)"
              :disabled="!!option.disabled"
              class="dropdown-item d-flex justify-content-between"
            >
              <slot name="option" :option="option" :selected="option.value === modelValue">{{
                option.label
              }}</slot>
              <ComboboxItemIndicator
                ><i class="bi bi-check" aria-hidden="true"
              /></ComboboxItemIndicator>
            </ComboboxItem>
          </ComboboxVirtualizer>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxPortal>
  </ComboboxRoot>
</template>

<style scoped>
.abp-search-select {
  display: flex;
  align-items: center;
  padding: 0 0.75rem;
}
.abp-search-select:focus-within {
  border-color: var(--bs-primary);
  box-shadow: 0 0 0 0.2rem rgba(var(--bs-primary-rgb), 0.15);
}
.abp-search-select__input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  padding-block: 0.5rem;
  background: transparent;
  color: inherit;
}
.abp-search-select__trigger {
  border: 0;
  background: transparent;
  color: inherit;
  padding-inline-start: 0.5rem;
}
</style>

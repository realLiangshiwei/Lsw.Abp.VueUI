<template>
  <section class="mb-3">
    <details class="abp-tenant-filters">
      <summary class="btn btn-outline-secondary abp-filter-toggle">
        <i class="bi bi-funnel" aria-hidden="true" />
        {{ $t('Saas::Filters') }}
        <span class="abp-filter-toggle__chevron" aria-hidden="true" />
      </summary>
      <form class="row g-3 mt-1 p-3 abp-tenant-filters__panel" @submit.prevent="apply">
        <AbpFormField class="col-md-6" :label="$t('Saas::Edition')">
          <template #default="{ id }"
            ><AbpSelect :id="id" v-model="draft.editionId" :options="editionOptions"
          /></template>
        </AbpFormField>
        <AbpFormField class="col-md-6" :label="$t('Saas::DisplayName:ActivationState')">
          <template #default="{ id }"
            ><AbpSelect :id="id" v-model="draft.activationState" :options="states"
          /></template>
        </AbpFormField>
        <fieldset v-for="group in dateGroups" :key="group.label" class="col-md-6">
          <legend class="fs-6">{{ $t(group.label) }}</legend>
          <div class="row">
            <AbpFormField
              v-for="field in group.fields"
              :key="field.name"
              class="col-sm-6"
              :label="`${$t(field.label)} ${field.bound}`"
            >
              <template #default="{ id }"
                ><AbpDatePicker :id="id" v-model="draft[field.name]" type="date" clearable
              /></template>
            </AbpFormField>
          </div>
        </fieldset>
        <p v-if="invalid" role="alert">{{ $t('AbpValidation::ThisFieldIsNotValid.') }}</p>
        <div class="col-12 d-flex gap-2">
          <AbpButton type="submit" :disabled="invalid">{{ $t('AbpUi::Apply') }}</AbpButton>
          <AbpButton variant="secondary" outline @click="clear">{{ $t('AbpUi::Clear') }}</AbpButton>
        </div>
      </form>
    </details>
    <div v-if="activeFilters.length" class="d-flex flex-wrap gap-2 mt-2" aria-live="polite">
      <button
        v-for="field in activeFilters"
        :key="field.name"
        type="button"
        class="btn btn-sm btn-outline-secondary rounded-pill"
        :aria-label="`${$t('AbpUi::Clear')}: ${field.label}`"
        @click="remove(field.name)"
      >
        {{ field.label }}: {{ field.value }} <span aria-hidden="true">×</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useLocalization } from '@lsw-abpvue/core';
import { tenantActivationStateOptions, type GetTenantsInput } from '@lsw-abpvue/saas/proxy';
import {
  AbpButton,
  AbpDatePicker,
  AbpFormField,
  AbpSelect,
  type AbpOption,
} from '@lsw-abpvue/theme-shared';
import { computed, reactive, shallowRef } from 'vue';

const props = defineProps<{ editions: readonly AbpOption[] }>();
const editionOptions = computed(() => [
  { value: null, label: '-' },
  ...props.editions.filter(option => option.value !== null),
]);
const emit = defineEmits<{ apply: [filters: GetTenantsInput] }>();
const localization = useLocalization();
const empty = () => ({
  editionId: null as string | null,
  activationState: null as GetTenantsInput['activationState'],
  expirationDateMin: '',
  expirationDateMax: '',
  activationEndDateMin: '',
  activationEndDateMax: '',
});
const draft = reactive(empty());
const applied = shallowRef<GetTenantsInput>({});
const dates = [
  { name: 'expirationDateMin', label: 'Saas::DisplayName:ExpirationDate', bound: '≥' },
  { name: 'expirationDateMax', label: 'Saas::DisplayName:ExpirationDate', bound: '≤' },
  { name: 'activationEndDateMin', label: 'Saas::DisplayName:ActivationEndDate', bound: '≥' },
  { name: 'activationEndDateMax', label: 'Saas::DisplayName:ActivationEndDate', bound: '≤' },
] as const;
const dateGroups = [
  { label: 'Saas::DisplayName:ExpirationDate', fields: dates.slice(0, 2) },
  { label: 'Saas::DisplayName:ActivationEndDate', fields: dates.slice(2) },
];
const states = computed(() => [
  { value: null, label: '-' },
  ...tenantActivationStateOptions.map(option => ({
    value: option.value,
    label: localization.t(`Saas::Enum:TenantActivationState.${option.key}`),
  })),
]);
const activeFilters = computed(() => {
  const fields = [
    { name: 'editionId', label: 'Saas::Edition', bound: '' },
    { name: 'activationState', label: 'Saas::DisplayName:ActivationState', bound: '' },
    ...dates,
  ] as const;
  return fields.flatMap(field => {
    const value = applied.value[field.name];
    if (value === undefined || value === null || value === '') return [];
    const options =
      field.name === 'editionId'
        ? editionOptions.value
        : field.name === 'activationState'
          ? states.value
          : undefined;
    const display =
      options?.find(option => option.value === value)?.label ?? String(value).replace(/T.*$/, '');
    return [
      {
        name: field.name,
        label: `${localization.t(field.label)} ${field.bound}`.trim(),
        value: display,
      },
    ];
  });
});
const invalid = computed(
  () =>
    !!(
      (draft.expirationDateMin &&
        draft.expirationDateMax &&
        draft.expirationDateMin > draft.expirationDateMax) ||
      (draft.activationEndDateMin &&
        draft.activationEndDateMax &&
        draft.activationEndDateMin > draft.activationEndDateMax)
    ),
);
function apply() {
  if (invalid.value) return;
  applied.value = {
    editionId: draft.editionId,
    activationState: draft.activationState,
    ...Object.fromEntries(
      dates.map(field => [
        field.name,
        draft[field.name]
          ? `${draft[field.name]}T${field.name.endsWith('Max') ? '23:59:59.999' : '00:00:00'}`
          : undefined,
      ]),
    ),
  };
  emit('apply', applied.value);
}
function clear() {
  Object.assign(draft, empty());
  apply();
}
function remove(name: keyof ReturnType<typeof empty>): void {
  const next = { ...applied.value };
  delete next[name];
  if (name === 'editionId' || name === 'activationState') draft[name] = null;
  else draft[name] = '';
  applied.value = next;
  emit('apply', next);
}
</script>

<style scoped>
.abp-tenant-filters summary {
  list-style: none;
}
.abp-tenant-filters__panel {
  border: 1px solid var(--abp-border, var(--bs-border-color));
  border-radius: var(--bs-border-radius-lg);
  background: var(--abp-surface, var(--bs-body-bg));
}
</style>

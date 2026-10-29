<template>
  <div v-if="state.allowed.value" class="abp-cms-workspace">
    <AbpPage :title="title">
      <template #title
        >{{ heading || $t(title)
        }}<span class="abp-cms-count" aria-hidden="true">{{
          state.list.totalCount.value
        }}</span></template
      >
      <template #toolbar><AbpPageToolbar :data="state.items.value" /></template>
      <p v-if="description" class="abp-cms-description">{{ $t(description) }}</p>
      <slot name="context" />
      <div class="abp-cms-panel">
        <div v-if="$slots.filters" class="abp-cms-filters"><slot name="filters" /></div>
        <slot />
        <p
          v-if="state.error.value || state.readError.value || state.unknown.value"
          class="abp-cms-error"
          role="alert"
        >
          {{ $t('AbpUi::ErrorLoadingDatatable') }}
          <AbpButton variant="secondary" @click="refresh">{{ $t('AbpUi::Refresh') }}</AbpButton>
        </p>
        <AbpExtensibleTable
          :key="state.context.value"
          :data="state.items.value"
          :list="state.list"
          record-key="id"
          :actions-column-width="100"
          :caption="title"
          :searchable="searchable"
        >
          <template #empty>
            <div class="abp-cms-empty">
              <i class="bi bi-inbox" aria-hidden="true" />
              <h2>{{ $t('::CmsKitProUi:NoResults') }}</h2>
              <p>{{ $t('::CmsKitProUi:EmptyHint') }}</p>
            </div>
          </template>
        </AbpExtensibleTable>
      </div>
    </AbpPage>
  </div>
</template>
<script setup lang="ts" generic="R">
import { AbpExtensibleTable, AbpPage, AbpPageToolbar } from '@lsw-abpvue/components';
import { AbpButton } from '@lsw-abpvue/theme-shared';
import { computed } from 'vue';
import type { CmsKitProList } from '../utils/use-cms-list.js';
const emit = defineEmits<{ refresh: [] }>();
const props = withDefaults(
  defineProps<{
    state: CmsKitProList<R>;
    title: string;
    heading?: string | undefined;
    searchable?: boolean | undefined;
  }>(),
  { searchable: true, heading: undefined },
);
const descriptions: Record<string, string> = {
  'CmsKit::NewsletterUsers': '::CmsKitProUi:NewslettersDescription',
  'CmsKit::Polls': '::CmsKitProUi:PollsDescription',
  'CmsKit::Faqs': '::CmsKitProUi:FaqsDescription',
  'CmsKit::ManageQuestions': '::CmsKitProUi:QuestionsDescription',
  'CmsKit::PageFeedbacks': '::CmsKitProUi:FeedbacksDescription',
  'CmsKit::UrlForwarding': '::CmsKitProUi:UrlsDescription',
};
const description = computed(() => descriptions[props.title]);
function refresh() {
  props.state.invalidate();
  props.state.list.getWithoutPageReset();
  emit('refresh');
}
</script>
<style scoped>
.abp-cms-workspace {
  min-width: 0;
}
.abp-cms-workspace :deep(.abp-page-header) {
  align-items: center;
  margin-bottom: 0.5rem;
  gap: 1rem;
}
.abp-cms-workspace :deep(.abp-page-title) {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  font-size: 1.65rem;
  letter-spacing: -0.035em;
}
.abp-cms-count {
  font-size: 0.8rem;
  font-weight: 500;
  letter-spacing: normal;
  color: var(--bs-secondary-color, #65728a);
  background: var(--bs-secondary-bg, #edf0f6);
  border: 1px solid var(--bs-border-color, #dfe4ed);
  border-radius: 999px;
  padding: 0.15rem 0.55rem;
}
.abp-cms-description {
  margin: 0 0 1.5rem;
  color: var(--bs-secondary-color, #64748b);
  font-size: 0.875rem;
  line-height: 1.7;
}
.abp-cms-panel {
  min-width: 0;
  border: 1px solid var(--bs-border-color, #e2e8f0);
  border-radius: 0.8rem;
  background: var(--bs-body-bg, #fff);
  overflow: hidden;
  box-shadow: 0 2px 8px rgb(25 39 68 / 2%);
}
.abp-cms-panel :deep(.abp-extensible-table) {
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.abp-cms-panel :deep(.abp-table-head th) {
  padding: 0.8rem 1rem;
  white-space: normal;
}
.abp-cms-panel :deep(.abp-table td) {
  padding: 0.9rem 1rem;
}
.abp-cms-panel :deep(.abp-table-sort) {
  text-align: start;
}
.abp-cms-empty {
  padding: 2.5rem 1rem;
  text-align: center;
  white-space: normal;
}
.abp-cms-empty > i {
  font-size: 1.75rem;
  color: var(--bs-secondary-color, #64748b);
}
.abp-cms-empty h2 {
  font-size: 0.95rem;
  margin: 0.9rem 0 0.45rem;
}
.abp-cms-empty p {
  color: var(--bs-secondary-color, #64748b);
  font-size: 0.85rem;
  margin: 0 auto;
  max-width: 28rem;
}
.abp-cms-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: end;
  margin: 0;
  padding: 1rem;
  border-bottom: 1px solid var(--bs-border-color, #e2e8f0);
}
.abp-cms-error {
  padding: 0.75rem;
  border-inline-start: 3px solid var(--bs-danger, #c0392b);
}
@media (max-width: 600px) {
  .abp-cms-filters {
    padding: 0.75rem;
  }
}
@media (max-width: 900px) {
  .abp-cms-workspace :deep(.abp-page-header) {
    align-items: start;
    flex-wrap: wrap;
  }
}
</style>

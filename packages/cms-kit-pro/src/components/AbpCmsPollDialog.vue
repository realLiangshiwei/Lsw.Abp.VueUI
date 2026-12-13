<template>
  <AbpCmsDialog
    v-model:visible="visible"
    :state="state"
    :title="mode === 'results' ? 'CmsKit::Results' : id ? 'AbpUi::Edit' : 'CmsKit::NewPoll'"
    :ready="mode === 'results' ? !!result : !!form"
    :readonly="mode === 'results'"
    :dirty="form?.form.dirty || optionDirty"
    size="xl"
    @refresh="load"
    @save="save"
  >
    <template v-if="result">
      <h3 class="abp-cms-result-title">{{ result.question }}</h3>
      <p>
        {{ $t('CmsKit::VoteCount') }}: <strong>{{ result.pollVoteCount }}</strong>
      </p>
      <div v-for="(item, index) in result.pollResultDetails" :key="index" class="abp-cms-result">
        <div>
          <span>{{ item.text }}</span><strong
            >{{ item.voteCount }} · {{ percentage(item.voteCount) }}%</strong
          >
        </div>
        <progress
          :value="item.voteCount"
          :max="Math.max(1, result.pollVoteCount)"
          :aria-label="item.text"
        />
      </div>
      <p v-if="!result.pollVoteCount">{{ $t('CmsKit::NoVotes') }}</p>
    </template>
    <div v-else-if="form" class="abp-cms-poll-editor">
      <AbpExtensibleForm :form="form" :record="record" />
      <section class="abp-cms-options">
        <div class="abp-cms-options-heading">
          <h3>{{ $t('CmsKit::Options') }}</h3>
          <span>{{ pollOptions.length }}</span>
        </div>
        <div
          v-for="(option, index) in pollOptions"
          :key="option.id ?? index"
          class="abp-cms-option"
        >
          <span class="abp-cms-option-number">{{ index + 1 }}</span>
          <AbpInput v-model="option.text" :aria-label="`${$t('CmsKit::Options')} ${index + 1}`" />
          <div class="abp-cms-option-actions">
            <AbpButton
              variant="secondary"
              class="abp-cms-secondary-action"
              :disabled="index === 0"
              :aria-label="$t('::CmsKitProUi:MoveUp')"
              @click="move(index, -1)"
              ><i class="bi bi-arrow-up" aria-hidden="true"
            /></AbpButton>
            <AbpButton
              variant="secondary"
              class="abp-cms-secondary-action"
              :disabled="index === pollOptions.length - 1"
              :aria-label="$t('::CmsKitProUi:MoveDown')"
              @click="move(index, 1)"
              ><i class="bi bi-arrow-down" aria-hidden="true"
            /></AbpButton>
            <AbpButton
              variant="secondary"
              class="abp-cms-secondary-action abp-cms-option-delete"
              :aria-label="$t('AbpUi::Delete')"
              @click="pollOptions.splice(index, 1)"
              ><i class="bi bi-x-lg" aria-hidden="true"
            /></AbpButton>
          </div>
        </div>
        <AbpButton
          variant="secondary"
          class="abp-cms-secondary-action"
          @click="pollOptions.push({ text: '', order: pollOptions.length })"
          ><i class="bi bi-plus-lg" aria-hidden="true" /> {{ $t('CmsKit::NewOption') }}</AbpButton
        >
        <p v-if="invalidOptions" role="alert">
          {{ $t('CmsKit::Poll:YouShouldCreateAtLeastTwoOptions') }}
        </p>
      </section>
    </div>
  </AbpCmsDialog>
</template>
<script setup lang="ts">
import { AbpExtensibleForm } from '@lsw-abpvue/components';
import { inject, useLocalization, WindowService } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import {
  PollAdminService,
  type GetResultDto,
  type PollWithDetailsDto,
  type PollOptionDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import { AbpButton, AbpInput, type AbpOption } from '@lsw-abpvue/theme-shared';
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { CMS_KIT_PRO_FORM_OPTIONS } from '../tokens/form-options.token.js';
import { dateRangeValid, pollBody, pollDateInput } from '../utils/serialization.js';
import { useCmsForm } from '../utils/use-cms-form.js';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
import AbpCmsDialog from './AbpCmsDialog.vue';
const props = withDefaults(
  defineProps<{ id?: string | undefined; mode?: 'edit' | 'results' | undefined }>(),
  { mode: 'edit', id: undefined },
);
const emit = defineEmits<{ close: []; saved: [] }>();
const service = inject(PollAdminService);
const browser = inject(WindowService);
const localization = useLocalization();
const state = useCmsKitPro('polls');
const visible = ref(true);
const widgets = ref<AbpOption[]>([]);
const { form, record, build, toRequestBody } = useCmsForm<PollWithDetailsDto>(Keys.PollModal, [
  { provide: CMS_KIT_PRO_FORM_OPTIONS, useValue: { widgets, groups: ref([]) } },
]);
const pollOptions = ref<PollOptionDto[]>([]);
const initialOptions = ref('[]');
const optionDirty = computed(() => JSON.stringify(pollOptions.value) !== initialOptions.value);
const invalidOptions = ref(false);
const utcDates = ref(state.config.snapshot().clock.kind === 'Utc');
const result = shallowRef<GetResultDto>();
const policy = computed(() =>
  props.mode === 'results' ? Policy.Polls : props.id ? Policy.PollsUpdate : Policy.PollsCreate,
);
async function load() {
  if (state.unknown.value && !props.id) {
    emit('saved');
    emit('close');
    return;
  }
  if (props.mode === 'results' && props.id) {
    await state.run(
      Policy.Polls,
      options => service.getResult(props.id ?? '', options),
      value => {
        result.value = value;
      },
    );
    return;
  }
  await state.run(
    policy.value,
    async options => ({
      widgets: await service.getWidgets(options),
      poll: props.id ? await service.get(props.id, options) : undefined,
    }),
    value => {
      widgets.value = (value.widgets.items ?? []).map(item => ({
        value: item.name ?? '',
        label: item.name ?? '',
      }));
      if (value.poll?.widget && !widgets.value.some(item => item.value === value.poll?.widget))
        widgets.value.push({ label: value.poll.widget, value: value.poll.widget });
      const utc =
        state.config.snapshot().clock.kind === 'Utc' ||
        /(?:Z|[+-]\d{2}:\d{2})$/.test(value.poll?.startDate ?? '');
      utcDates.value = utc;
      const poll = value.poll;
      build(
        poll && {
          ...poll,
          startDate: pollDateInput(poll.startDate, utc),
          endDate: poll.endDate ? pollDateInput(poll.endDate, utc) : poll.endDate,
          resultShowingEndDate: poll.resultShowingEndDate
            ? pollDateInput(poll.resultShowingEndDate, utc)
            : poll.resultShowingEndDate,
        },
        {
          code: browser.nativeWindow?.crypto.randomUUID().slice(0, 8) ?? '',
          startDate: pollDateInput(new Date().toISOString(), true),
        },
      );
      pollOptions.value = value.poll?.pollOptions?.map(item => ({ ...item })) ?? [
        { text: '', order: 0 },
        { text: '', order: 1 },
      ];
      pollOptions.value.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      initialOptions.value = JSON.stringify(pollOptions.value);
    },
  );
}
function move(index: number, direction: number) {
  const next = index + direction;
  const option = pollOptions.value[index];
  if (!option || next < 0 || next >= pollOptions.value.length) return;
  pollOptions.value.splice(index, 1);
  pollOptions.value.splice(next, 0, option);
}
async function save() {
  if (!form.value?.form.validate()) return;
  invalidOptions.value =
    pollOptions.value.length < 2 || pollOptions.value.some(option => !option.text?.trim());
  if (invalidOptions.value) return;
  const values = toRequestBody();
  if (!dateRangeValid(values)) {
    form.value.form.setServerErrors([
      {
        members: ['endDate', 'resultShowingEndDate'],
        message: localization.t(
          'AbpValidation::ThisFieldMustBeGreaterThanOrEqual{0}',
          String(values.startDate ?? ''),
        ),
      },
    ]);
    return;
  }
  const body = pollBody(values, pollOptions.value, !!props.id, utcDates.value);
  await state.run(
    policy.value,
    options => (props.id ? service.update(props.id, body, options) : service.create(body, options)),
    () => {
      state.toaster.success('AbpUi::SavedSuccessfully');
      emit('saved');
      emit('close');
    },
    true,
  );
}
function percentage(count: number) {
  return result.value?.pollVoteCount ? Math.round((count / result.value.pollVoteCount) * 100) : 0;
}
watch(visible, value => {
  if (!value) emit('close');
});
onMounted(load);
</script>
<style scoped>
.abp-cms-poll-editor {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 2rem;
}
.abp-cms-options {
  padding: 1.25rem;
  border-radius: 0.8rem;
  background: var(--bs-tertiary-bg, #f6f8fb);
  align-self: start;
}
.abp-cms-options-heading,
.abp-cms-result > div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
}
.abp-cms-options-heading h3 {
  font-size: 1rem;
  margin: 0;
}
.abp-cms-option {
  display: grid;
  grid-template-columns: 1.2rem minmax(0, 1fr) auto;
  gap: 0.5rem;
  align-items: center;
  margin-block: 0.7rem;
}
.abp-cms-option-number {
  color: var(--bs-secondary-color, #64748b);
  font-variant-numeric: tabular-nums;
}
.abp-cms-option-delete {
  color: var(--bs-danger, #c53949);
}
.abp-cms-option-actions {
  display: flex;
  gap: 0.2rem;
}
.abp-cms-option-actions :deep(button) {
  padding: 0.3rem 0.45rem;
}
.abp-cms-result {
  margin-block: 1.5rem;
}
.abp-cms-result-title {
  font-size: 1.25rem;
}
.abp-cms-result > div {
  margin-bottom: 0.5rem;
}
.abp-cms-result progress {
  width: 100%;
  height: 0.6rem;
  accent-color: var(--bs-primary, #2563eb);
}
@media (max-width: 760px) {
  .abp-cms-poll-editor {
    grid-template-columns: minmax(0, 1fr);
    gap: 1rem;
  }
}
.abp-cms-poll-editor :deep(.abp-extensible-form) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem 1rem;
}
.abp-cms-poll-editor :deep(.abp-form-group:has([name='question'])) {
  grid-column: 1 / -1;
}
.abp-cms-option-actions :deep(button) {
  background: transparent;
  border-color: transparent;
  color: var(--bs-secondary-color, #64748b);
}
.abp-cms-option-actions :deep(button:hover) {
  background: var(--bs-secondary-bg, #e2e8f0);
}
.abp-cms-option-actions :deep(button:last-child) {
  color: var(--bs-danger, #dc3545);
}
@media (max-width: 600px) {
  .abp-cms-poll-editor :deep(.abp-extensible-form) {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>

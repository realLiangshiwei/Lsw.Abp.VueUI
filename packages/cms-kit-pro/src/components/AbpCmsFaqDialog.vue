<template>
  <AbpCmsDialog
    v-model:visible="visible"
    :state="state"
    :title="
      kind === 'question'
        ? id
          ? '::CmsKitProUi:EditQuestion'
          : '::CmsKitProUi:CreateNewQuestion'
        : id
          ? '::CmsKitProUi:EditSection'
          : '::CmsKitProUi:CreateSection'
    "
    :ready="!!form"
    :dirty="form?.form.dirty"
    :size="kind === 'question' ? 'xl' : 'lg'"
    @refresh="load"
    @save="save"
  >
    <AbpExtensibleForm v-if="form" :form="form" :record="record" />
    <p v-if="kind === 'section' && !groups.length">{{ $t('::CmsKitProUi:NoGroupFoundWarn') }}</p>
  </AbpCmsDialog>
</template>
<script setup lang="ts">
import { AbpExtensibleForm } from '@lsw-abpvue/components';
import { inject } from '@lsw-abpvue/core';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import {
  FaqGroupAdminService,
  FaqQuestionAdminService,
  FaqSectionAdminService,
  type FaqQuestionDto,
  type FaqSectionDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import type { AbpOption } from '@lsw-abpvue/theme-shared';
import { onMounted, ref, watch } from 'vue';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { CMS_KIT_PRO_FORM_OPTIONS } from '../tokens/form-options.token.js';
import { useCmsForm } from '../utils/use-cms-form.js';
import { useCmsKitPro } from '../utils/use-cms-kit-pro.js';
import AbpCmsDialog from './AbpCmsDialog.vue';
const props = defineProps<{
  kind: 'section' | 'question';
  id?: string | undefined;
  groupId?: string | undefined;
  sectionId?: string | undefined;
}>();
const emit = defineEmits<{ close: []; saved: [] }>();
const sections = inject(FaqSectionAdminService);
const questions = inject(FaqQuestionAdminService);
const groupService = inject(FaqGroupAdminService);
const state = useCmsKitPro('faqs');
const visible = ref(true);
const groups = ref<AbpOption[]>([]);
const { form, record, build, toRequestBody } = useCmsForm<FaqSectionDto | FaqQuestionDto>(
  props.kind === 'section' ? Keys.FaqSectionModal : Keys.FaqQuestionModal,
  [{ provide: CMS_KIT_PRO_FORM_OPTIONS, useValue: { groups, widgets: ref([]) } }],
);
const policy = props.id ? Policy.FaqsUpdate : Policy.FaqsCreate;
async function load() {
  if (state.unknown.value && !props.id) {
    emit('saved');
    emit('close');
    return;
  }
  await state.run(
    policy,
    async options => {
      if (props.kind === 'section')
        return {
          groups: await groupService.getAll(options),
          record: props.id ? await sections.get(props.id, options) : undefined,
          order: 0,
        };
      return {
        groups: [],
        record: props.id ? await questions.get(props.id, options) : undefined,
        order: props.id ? 0 : (await questions.getMaxOrder(props.sectionId ?? '', options)) + 1,
      };
    },
    value => {
      groups.value = value.groups.map(group => ({
        value: group.id ?? '',
        label: group.name ?? '',
      }));
      build(value.record, {
        groupId: props.groupId || groups.value[0]?.value || '',
        order: value.order,
      });
    },
  );
}
async function save() {
  if (!form.value?.form.validate()) return;
  const body = toRequestBody();
  const extras = body.extraProperties as Record<string, unknown> | undefined;
  await state.run<FaqSectionDto | FaqQuestionDto>(
    policy,
    options => {
      if (props.kind === 'section') {
        const input = {
          groupId: String(body.groupId ?? ''),
          name: String(body.name ?? '').trim(),
          order: Number(body.order ?? 0),
          extraProperties: extras,
        };
        return props.id
          ? sections.update(props.id, input, options)
          : sections.create(input, options);
      }
      const input = {
        title: String(body.title ?? '').trim(),
        text: String(body.text ?? ''),
        order: Number(body.order ?? 0),
        extraProperties: extras,
      };
      return props.id
        ? questions.update(props.id, input, options)
        : questions.create({ ...input, sectionId: props.sectionId ?? '' }, options);
    },
    () => {
      state.toaster.success('AbpUi::SavedSuccessfully');
      emit('saved');
      emit('close');
    },
    true,
  );
}
watch(visible, value => {
  if (!value) emit('close');
});
onMounted(load);
</script>

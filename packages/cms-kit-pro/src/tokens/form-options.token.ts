import { defineToken } from '@lsw-abpvue/core';
import type { AbpOption } from '@lsw-abpvue/theme-shared';
import type { Ref } from 'vue';

export const CMS_KIT_PRO_FORM_OPTIONS = defineToken<{
  groups: Ref<AbpOption[]>;
  widgets: Ref<AbpOption[]>;
}>('CMS_KIT_PRO_FORM_OPTIONS');

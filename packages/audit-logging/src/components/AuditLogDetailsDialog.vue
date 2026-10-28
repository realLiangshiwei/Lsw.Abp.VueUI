<template>
  <AbpModal v-if="allowed" :visible="true" size="xl" @update:visible="$event || emit('close')">
    <template #header>{{ localization.t('AbpAuditLogging::Detail') }}</template>
    <AbpSpinner v-if="loading" />
    <p v-else-if="failed" role="alert">
      {{ localization.t('AbpUi::ErrorLoadingDatatable')
      }}<AbpButton variant="secondary" @click="load">{{
        localization.t('AbpUi::Refresh')
      }}</AbpButton>
    </p>
    <section v-else-if="data" class="abp-audit-details">
      <AbpTabList
        v-model="tab"
        :items="tabs"
        orientation="horizontal"
        :aria-label="localization.t('AbpAuditLogging::Detail')"
      />
      <div
        v-if="tab === 'overall'"
        role="tabpanel"
        :aria-label="localization.t('AbpAuditLogging::Overall')"
      >
        <section v-for="group in groups" :key="group.label" class="abp-audit-details__group">
          <h3 class="h6">{{ localization.t(`AbpAuditLogging::${group.label}`) }}</h3>
          <dl class="abp-audit-details__grid">
            <div v-for="field in group.fields" :key="field.name">
              <dt>{{ localization.t(`AbpAuditLogging::${field.label}`) }}</dt>
              <dd>
                <details v-if="String(data[field.name] ?? '').length > 140">
                  <summary>{{ String(data[field.name]).slice(0, 140) }}…</summary>
                  <pre>{{ data[field.name] }}</pre>
                </details>
                <span v-else>{{ data[field.name] ?? '—' }}</span>
                <button
                  v-if="
                    data[field.name] &&
                    ['url', 'correlationId', 'exceptions', 'browserInfo'].includes(field.name) &&
                    browser.nativeWindow?.navigator.clipboard
                  "
                  type="button"
                  class="btn btn-sm btn-link"
                  :aria-label="`${localization.t('AbpAccount::CopyToClipboard')}: ${localization.t(`AbpAuditLogging::${field.label}`)}`"
                  @click="copy(String(data[field.name]))"
                >
                  <i class="bi bi-copy" aria-hidden="true" />
                </button>
              </dd>
            </div>
          </dl>
        </section>
        <dl class="abp-audit-details__grid mt-3">
          <div>
            <dt>{{ localization.t('AbpAuditLogging::Time') }}</dt>
            <dd>{{ date(data.executionTime) }}</dd>
          </div>
          <div v-if="data.impersonatorTenantId">
            <dt>{{ localization.t('AbpAuditLogging::TenantImpersonator') }}</dt>
            <dd>{{ data.impersonatorTenantName || data.impersonatorTenantId }}</dd>
          </div>
          <div v-if="data.impersonatorUserId">
            <dt>{{ localization.t('AbpAuditLogging::UserImpersonator') }}</dt>
            <dd>{{ data.impersonatorUserName }} ({{ data.impersonatorUserId }})</dd>
          </div>
          <div>
            <dt>{{ localization.t('AbpAuditLogging::ExtraProperties') }}</dt>
            <dd>
              <pre>{{ JSON.stringify(data.extraProperties, null, 2) }}</pre>
            </dd>
          </div>
        </dl>
      </div>
      <div
        v-else-if="tab === 'actions'"
        class="table-responsive"
        role="tabpanel"
        :aria-label="localization.t('AbpAuditLogging::Actions')"
      >
        <table class="table table-striped">
          <thead>
            <tr>
              <th v-for="key in ['Actions', 'Duration', 'Parameters']" :key="key" scope="col">
                {{ localization.t(`AbpAuditLogging::${key}`) }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(action, index) in data.actions" :key="action.id ?? index">
              <th scope="row">{{ action.serviceName }} - {{ action.methodName }}</th>
              <td>{{ action.executionDuration }}</td>
              <td>
                <details>
                  <summary>{{ localization.t('AbpAuditLogging::Parameters') }}</summary>
                  <pre style="white-space: pre-wrap; overflow-wrap: anywhere">{{
                    action.parameters
                  }}</pre>
                </details>
              </td>
            </tr>
            <tr v-if="!data.actions?.length">
              <td colspan="3">{{ localization.t('AbpUi::NoDataAvailableInDatatable') }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else role="tabpanel" :aria-label="localization.t('AbpAuditLogging::Changes')">
        <EntityChangeDetails
          v-for="(change, index) in data.entityChanges"
          :key="change.id ?? index"
          :item-with-user-name="{ entityChange: change, userName: data.userName }"
        />
      </div>
    </section>
    <template #footer="{ close }"
      ><AbpButton variant="secondary" @click="close">{{
        localization.t('AbpAuditLogging::Close')
      }}</AbpButton></template
    >
  </AbpModal>
</template>
<script setup lang="ts">
import { AbpTabList } from '@lsw-abpvue/components';
import { AuditLogsService, type AuditLogDto } from '@lsw-abpvue/audit-logging/proxy';
import { inject, WindowService } from '@lsw-abpvue/core';
import { AbpButton, AbpModal, AbpSpinner, useToaster } from '@lsw-abpvue/theme-shared';
import { computed, ref, watch } from 'vue';
import { useAuditLogging } from '../utils/use-audit-logging.js';
import { useAuditRequest } from '../utils/use-audit-request.js';
import { AuditLogResponseError } from '../utils/response-error.js';
import EntityChangeDetails from './EntityChangeDetails.vue';
const props = defineProps<{ logId: string }>();
const emit = defineEmits<{ close: [] }>();
const service = inject(AuditLogsService);
const browser = inject(WindowService);
const toaster = useToaster();
const { allowed, context, localization, date } = useAuditLogging();
const { data, loading, failed, run, reset } = useAuditRequest<AuditLogDto>(context);
const tab = ref('overall');
const tabs = computed(() => [
  { name: 'overall', text: 'AbpAuditLogging::Overall' },
  {
    name: 'actions',
    text: `${localization.t('AbpAuditLogging::Actions')} (${data.value?.actions?.length ?? 0})`,
  },
  ...(data.value?.entityChanges?.length
    ? [
        {
          name: 'changes',
          text: `${localization.t('AbpAuditLogging::Changes')} (${data.value.entityChanges.length})`,
        },
      ]
    : []),
]);
const groups = [
  {
    label: 'HttpRequest',
    fields: [
      { name: 'httpStatusCode', label: 'HttpStatusCode' },
      { name: 'httpMethod', label: 'HttpMethod' },
      { name: 'url', label: 'Url' },
      { name: 'executionDuration', label: 'Duration' },
    ],
  },
  {
    label: 'User',
    fields: [
      { name: 'userName', label: 'UserName' },
      { name: 'clientIpAddress', label: 'ClientIpAddress' },
      { name: 'clientName', label: 'ClientName' },
      { name: 'browserInfo', label: 'BrowserInfo' },
    ],
  },
  {
    label: 'Overall',
    fields: [
      { name: 'applicationName', label: 'ApplicationName' },
      { name: 'correlationId', label: 'CorrelationId' },
      { name: 'exceptions', label: 'Exceptions' },
      { name: 'comments', label: 'Comments' },
    ],
  },
] as const;
async function copy(value: string): Promise<void> {
  try {
    await browser.nativeWindow?.navigator.clipboard.writeText(value);
    toaster.success('AbpUi::CopiedToTheClipboard');
  } catch {
    toaster.error('AbpUi::Error');
  }
}
async function load(): Promise<void> {
  if (!allowed.value || !props.logId) return reset();
  tab.value = 'overall';
  const id = props.logId;
  await run(async signal => {
    const value = await service.get(id, { signal, skipHandleError: true });
    if (value.id !== id) throw new AuditLogResponseError();
    return value;
  });
}
watch(() => props.logId, load, { immediate: true });
watch(context, () => emit('close'), { flush: 'sync' });
</script>

<style scoped>
.abp-audit-details__group {
  margin-top: 1.25rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--bs-border-color);
}
.abp-audit-details__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
  gap: 0.75rem 1.5rem;
  margin: 0;
}
.abp-audit-details__grid dt {
  color: var(--bs-secondary-color);
  font-size: 0.875rem;
  font-weight: 500;
}
.abp-audit-details__grid dd {
  margin: 0.25rem 0 0;
  overflow-wrap: anywhere;
}
.abp-audit-details__grid pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.abp-audit-details summary {
  cursor: pointer;
  overflow-wrap: anywhere;
}
</style>

import { computed, ref, watch } from 'vue';
import {
  ConfigStateService,
  defineService,
  inject,
  onServiceDestroy,
  PermissionService,
} from '@lsw-abpvue/core';
import { ABP_ROUTER } from '@lsw-abpvue/core/router';
import { ToolbarAction } from '@lsw-abpvue/components';
import { IdentityComponents, type IdentityConfigOptions } from '@lsw-abpvue/identity';
import type { IdentityUserDto } from '@lsw-abpvue/identity/proxy';
import { ToasterService } from '@lsw-abpvue/theme-shared';
import { ReportService } from './report-service';

export const ReportCommand = defineService('ReportCommand', () => {
  const reports = inject(ReportService);
  const toaster = inject(ToasterService);
  const config = inject(ConfigStateService);
  const permission = inject(PermissionService);
  const router = inject(ABP_ROUTER, { optional: true });
  const busy = ref(false);
  const allowed = computed(
    () =>
      config.snapshot().currentUser.isAuthenticated && permission.isGranted('AbpIdentity.Users'),
  );
  const context = computed(() =>
    JSON.stringify([
      config.snapshot().currentUser.id,
      config.snapshot().currentTenant.id,
      allowed.value,
      router?.currentRoute.value.fullPath,
    ]),
  );
  let generation = 0;
  let request: AbortController | undefined;
  function cancel(): void {
    generation += 1;
    request?.abort();
    request = undefined;
    busy.value = false;
  }
  onServiceDestroy(watch(context, cancel, { flush: 'sync' }));
  onServiceDestroy(cancel);
  return {
    async run(): Promise<void> {
      if (busy.value || !allowed.value) return;
      const own = generation;
      request = new AbortController();
      busy.value = true;
      try {
        const report = await reports.get(new Date().getUTCFullYear(), request.signal);
        if (own !== generation) return;
        toaster.info(
          { key: 'BookStore::ReportTotal', defaultValue: 'Report total: {0}' },
          undefined,
          { messageLocalizationParams: [String(report.total)] },
        );
      } catch {
        /* The request error handlers report the failure. */
      } finally {
        if (own === generation) {
          busy.value = false;
          request = undefined;
        }
      }
    },
  };
});
export const reportToolbar = {
  toolbarActionContributors: {
    [IdentityComponents.Users]: [
      actions =>
        actions.addTail(
          ToolbarAction.create<readonly IdentityUserDto[]>({
            text: 'BookStore::Report',
            permission: 'AbpIdentity.Users',
            icon: 'bi bi-bar-chart',
            action: data => data.getInjected(ReportCommand).run(),
          }),
        ),
    ],
  },
} satisfies IdentityConfigOptions;

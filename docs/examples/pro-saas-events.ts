import {
  ConfigStateService,
  EventBusService,
  inject,
  PermissionService,
  useSubscriptions,
} from '@lsw-abpvue/core';
import { SaasEvents } from '@lsw-abpvue/saas/config';

export function useTenantQueryInvalidation(refresh: () => void) {
  const events = inject(EventBusService);
  const config = inject(ConfigStateService);
  const permission = inject(PermissionService);
  const subscriptions = useSubscriptions();
  subscriptions.add(
    events.on(SaasEvents.TenantsChanged, event => {
      const current = config.snapshot();
      if (
        !current.currentUser.isAuthenticated ||
        event.context.userId !== (current.currentUser.id ?? null) ||
        event.context.tenantId !== (current.currentTenant.id ?? null) ||
        !permission.isGranted('Saas.Tenants')
      )
        return;
      refresh();
    }),
  );
  return subscriptions.clear;
}

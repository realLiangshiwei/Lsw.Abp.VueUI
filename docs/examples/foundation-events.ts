import { defineEvent, EventBusService, inject, useSubscriptions } from '@lsw-abpvue/core';

export const DOCUMENTATION_BOOK_CHANGED = defineEvent<{
  id: string;
  tenantId: string | null;
}>('Documentation.BookChanged');

export function useDocumentationBookEvents(
  refresh: (id: string) => void,
  currentTenantId: () => string | null,
) {
  const events = inject(EventBusService);
  const subscriptions = useSubscriptions();
  subscriptions.add(
    events.on(DOCUMENTATION_BOOK_CHANGED, payload => {
      if (payload.tenantId === currentTenantId()) refresh(payload.id);
    }),
  );
  return (id: string) => {
    events.emit(DOCUMENTATION_BOOK_CHANGED, { id, tenantId: currentTenantId() });
  };
}

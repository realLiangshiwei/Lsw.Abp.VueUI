import { inject, onActivated, onScopeDispose, type InjectionKey } from 'vue';

export interface SettingDraftRegistry {
  register(isDirty: () => boolean): () => void;
}

export const SETTING_DRAFTS: InjectionKey<SettingDraftRegistry> = Symbol('SettingDrafts');

export function useSettingDraft(isDirty: () => boolean): boolean {
  const registry = inject(SETTING_DRAFTS, undefined);
  if (!registry) return false;
  const unregister = registry.register(isDirty);
  onScopeDispose(unregister);
  return true;
}

/** Refreshes a cached settings category when the user returns to it. */
export function useSettingTabRefresh(refresh: () => void | Promise<void>): void {
  let activated = false;
  onActivated(() => {
    if (activated) void refresh();
    activated = true;
  });
}

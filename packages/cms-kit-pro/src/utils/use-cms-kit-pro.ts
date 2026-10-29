import {
  AbpHttpError,
  ConfigStateService,
  inject,
  SessionStateService,
  usePermission,
  type RestConfig,
} from '@lsw-abpvue/core';
import { CMS_KIT_PRO_FEATURES, type CmsKitProCapability } from '@lsw-abpvue/cms-kit-pro/common';
import {
  ConfirmationStatus,
  HttpErrorHandlerService,
  useConfirmation,
  useToaster,
} from '@lsw-abpvue/theme-shared';
import { computed, onScopeDispose, ref, watch } from 'vue';

const policies = {
  newsletters: 'CmsKit.Newsletter',
  polls: 'CmsKit.Poll',
  faqs: 'CmsKit.Faq',
  feedbacks: 'CmsKit.PageFeedback',
  urls: 'CmsKit.UrlShorting',
  contact: 'CmsKit.SettingManagement',
};

export function useCmsKitPro(capability: CmsKitProCapability, basePolicy = policies[capability]) {
  const config = inject(ConfigStateService);
  const session = inject(SessionStateService);
  const permission = usePermission();
  const features = inject(CMS_KIT_PRO_FEATURES);
  const errors = inject(HttpErrorHandlerService);
  const confirmation = useConfirmation();
  const toaster = useToaster();
  const busy = ref(false);
  const writing = ref(false);
  const readError = ref(false);
  const unknown = ref(false);
  const failure = ref<unknown>();
  const context = computed(() =>
    JSON.stringify([
      config.snapshot().currentUser.id,
      config.snapshot().currentUser.isAuthenticated,
      config.snapshot().currentTenant.id,
      session.getTenant()?.id,
      config.snapshot().auth.grantedPolicies,
      features.value,
    ]),
  );
  const allowed = computed(
    () =>
      config.snapshot().currentUser.isAuthenticated &&
      (session.getTenant()?.id ?? null) === (config.snapshot().currentTenant.id ?? null) &&
      features.value[capability] &&
      permission.isGranted(basePolicy),
  );
  const can = (policy = '') => allowed.value && (!policy || permission.isGranted(policy));
  let controller = new AbortController();
  let confirming = false;
  function invalidate() {
    controller.abort();
    controller = new AbortController();
    busy.value = false;
    writing.value = false;
    readError.value = false;
    unknown.value = false;
  }
  watch(context, invalidate, { flush: 'sync' });
  onScopeDispose(() => controller.abort());
  async function run<T>(
    policy: string,
    request: (options: RestConfig) => Promise<T>,
    accept: (result: T) => void,
    write = false,
  ): Promise<boolean> {
    if (busy.value || !can(policy) || (write && unknown.value)) return false;
    const signal = controller.signal;
    busy.value = true;
    writing.value = write;
    readError.value = false;
    try {
      const result = await request({ signal, skipHandleError: true });
      if (signal.aborted || !can(policy)) return false;
      if (!write) unknown.value = false;
      accept(result);
      return true;
    } catch (error) {
      if (!signal.aborted && can(policy)) {
        readError.value = !write;
        if (write)
          unknown.value = !(
            error instanceof AbpHttpError &&
            error.status >= 400 &&
            error.status < 500 &&
            error.error
          );
        if (error instanceof AbpHttpError) await errors.handle(error);
        else failure.value = error;
      }
      return false;
    } finally {
      if (!signal.aborted) {
        busy.value = false;
        writing.value = false;
      }
    }
  }
  async function remove(
    policy: string,
    message: string,
    request: (options: RestConfig) => Promise<void>,
    reload: () => void,
    name = '',
  ) {
    if (!can(policy) || busy.value || unknown.value || confirming) return;
    const signal = controller.signal;
    confirming = true;
    const answer = await confirmation
      .warn(message, 'AbpUi::AreYouSure', { messageLocalizationParams: [name] })
      .finally(() => {
        confirming = false;
      });
    if (answer !== ConfirmationStatus.confirm || signal.aborted) return;
    await run(
      policy,
      request,
      () => {
        toaster.success('AbpUi::DeletedSuccessfully');
        reload();
      },
      true,
    );
  }
  return {
    config,
    context,
    allowed,
    can,
    permission,
    busy,
    writing,
    readError,
    unknown,
    failure,
    run,
    remove,
    toaster,
    signal: () => controller.signal,
    invalidate,
  };
}
export type CmsKitProState = ReturnType<typeof useCmsKitPro>;

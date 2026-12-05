import {
  inject,
  LayoutType,
  makeEnvironmentProviders,
  onServiceDestroy,
  provideAppInitializer,
  RoutesService,
  PermissionService,
} from '@lsw-abpvue/core';
import {
  CMS_KIT_PRO_FEATURES,
  CmsKitProAdminRouteNames as Names,
  CmsKitProAdminPolicyNames as Policy,
  type CmsKitProCapability,
} from '@lsw-abpvue/cms-kit-pro/common';
import { SettingTabsService } from '@lsw-abpvue/setting-management/config';
import { defineAsyncComponent, markRaw, watch } from 'vue';

/** Registers CMS Pro navigation and lazily loaded settings. */
export function provideCmsKitProAdminConfig() {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const routes = inject(RoutesService);
      const permission = inject(PermissionService);
      const features = inject(CMS_KIT_PRO_FEATURES);
      routes.add([
        {
          name: Names.Cms,
          path: '/cms',
          layout: LayoutType.application,
          iconClass: 'bi bi-grid-1x2',
          order: 31,
        },
      ]);
      const entries: [string, string, string, CmsKitProCapability, string][] = [
        [
          Names.Newsletters,
          'newsletters',
          Policy.Newsletters,
          'newsletters',
          'bi bi-envelope-paper',
        ],
        [Names.Polls, 'polls', Policy.Polls, 'polls', 'bi bi-bar-chart'],
        [Names.Faqs, 'faqs', Policy.Faqs, 'faqs', 'bi bi-question-circle'],
        [
          Names.PageFeedbacks,
          'page-feedbacks',
          Policy.PageFeedbacks,
          'feedbacks',
          'bi bi-chat-square-text',
        ],
        [Names.UrlShorting, 'url-shorting', Policy.UrlShorting, 'urls', 'bi bi-link-45deg'],
      ];
      routes.add(
        entries.map(([name, path, requiredPolicy, , iconClass], order) => ({
          name,
          path: `/cms/${path}`,
          parentName: Names.Cms,
          requiredPolicy,
          iconClass,
          order,
        })),
      );
      onServiceDestroy(
        watch(
          features,
          enabled => {
            for (const [name, , , feature] of entries)
              routes.patch(name, { invisible: !enabled[feature] });
          },
          { immediate: true, flush: 'sync' },
        ),
      );
      onServiceDestroy(
        watch(
          () =>
            entries.some(
              ([, , policy, feature]) => features.value[feature] && permission.isGranted(policy),
            ),
          available => routes.patch(Names.Cms, { invisible: !available }),
          { immediate: true, flush: 'sync' },
        ),
      );
      inject(SettingTabsService).add([
        {
          name: 'CmsKit::Settings:Menu:CmsKitPro',
          order: 7,
          component: markRaw(
            defineAsyncComponent(() =>
              import('@lsw-abpvue/cms-kit-pro').then(m => m.AbpCmsKitProSettings),
            ),
          ),
          visible: () =>
            (features.value.contact && permission.isGranted(Policy.ContactSettings)) ||
            (features.value.feedbacks &&
              permission.isGranted(Policy.PageFeedbacksSettingManagement)),
        },
      ]);
    }),
  ]);
}

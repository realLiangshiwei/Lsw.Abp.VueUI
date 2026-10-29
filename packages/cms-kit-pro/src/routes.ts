import './styles/style.css';
import type { Component } from 'vue';
import type { RouteRecordRaw } from 'vue-router';
import { inject, PermissionService } from '@lsw-abpvue/core';
import {
  AbpReplaceableRouteContainer,
  AbpRouterOutlet,
  withResolvers,
} from '@lsw-abpvue/core/router';
import {
  CMS_KIT_PRO_FEATURES,
  CmsKitProAdminPolicyNames as Policy,
  type CmsKitProCapability,
} from '@lsw-abpvue/cms-kit-pro/common';
import AbpCmsFaqsPage from './components/AbpCmsFaqsPage.vue';
import AbpCmsFaqQuestionsPage from './components/AbpCmsFaqQuestionsPage.vue';
import AbpCmsFeedbacksPage from './components/AbpCmsFeedbacksPage.vue';
import AbpCmsNewslettersPage from './components/AbpCmsNewslettersPage.vue';
import AbpCmsPollsPage from './components/AbpCmsPollsPage.vue';
import AbpCmsUrlsPage from './components/AbpCmsUrlsPage.vue';
import { CmsKitProAdminComponents as Keys } from './enums/components.js';
import { provideCmsKitProAdmin } from './providers/cms-kit-pro.provider.js';
import { cmsKitProAdminExtensionsResolver } from './resolvers/extensions.resolver.js';
import type { CmsKitProAdminConfigOptions } from './tokens/extensions.token.js';

export function createCmsKitProAdminRoutes(
  options: CmsKitProAdminConfigOptions = {},
): RouteRecordRaw[] {
  const entries: [string, string, string, CmsKitProCapability, Component][] = [
    ['faqs', Keys.FaqSectionList, Policy.Faqs, 'faqs', AbpCmsFaqsPage],
    ['faqs/questions', Keys.FaqQuestionList, Policy.Faqs, 'faqs', AbpCmsFaqQuestionsPage],
    [
      'newsletters',
      Keys.NewsletterRecordList,
      Policy.Newsletters,
      'newsletters',
      AbpCmsNewslettersPage,
    ],
    ['polls', Keys.PollList, Policy.Polls, 'polls', AbpCmsPollsPage],
    [
      'page-feedbacks',
      Keys.PageFeedbackList,
      Policy.PageFeedbacks,
      'feedbacks',
      AbpCmsFeedbacksPage,
    ],
    ['url-shorting', Keys.ShortenedUrlList, Policy.UrlShorting, 'urls', AbpCmsUrlsPage],
  ];
  return [
    {
      path: '/cms',
      component: AbpRouterOutlet,
      meta: { requiresAuthentication: true, providers: provideCmsKitProAdmin(options) },
      children: [
        {
          path: '',
          component: AbpRouterOutlet,
          beforeEnter: () => {
            const enabled = inject(CMS_KIT_PRO_FEATURES).value;
            const permission = inject(PermissionService);
            const first = entries.find(
              ([, , policy, capability]) => enabled[capability] && permission.isGranted(policy),
            );
            return { path: first ? `/cms/${first[0]}` : '/' };
          },
        },
        ...entries.map(([path, key, requiredPolicy, capability, defaultComponent]) => ({
          path,
          component: AbpReplaceableRouteContainer,
          beforeEnter: [
            () => inject(CMS_KIT_PRO_FEATURES).value[capability] || { path: '/' },
            withResolvers([cmsKitProAdminExtensionsResolver]),
          ],
          meta: {
            requiredPolicy,
            title: path.startsWith('faqs')
              ? 'CmsKit::Faqs'
              : path === 'newsletters'
                ? 'CmsKit::NewsletterUsers'
                : path === 'polls'
                  ? 'CmsKit::Polls'
                  : path === 'page-feedbacks'
                    ? 'CmsKit::PageFeedbacks'
                    : 'CmsKit::UrlForwarding',
            replaceableComponent: { key, defaultComponent },
          },
        })),
      ],
    },
  ];
}

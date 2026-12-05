import {
  APP_INITIALIZERS,
  ConfigStateService,
  createInjector,
  RoutesService,
} from '@lsw-abpvue/core';
import { SettingTabsService } from '@lsw-abpvue/setting-management/config';
import { describe, expect, it } from 'vitest';
import { createCmsKitProAdminRoutes } from '../../src/routes.js';
import { CmsKitProAdminComponents as Keys } from '../../src/enums/components.js';
import {
  CMS_KIT_PRO_FEATURES,
  CmsKitProAdminPolicyNames as Policy,
  CmsKitProAdminRouteNames as Names,
  provideCmsKitProAdminConfig,
} from './index.js';

describe('CMS Pro configuration', () => {
  it('shows CMS navigation only when an enabled list is authorized', () => {
    const injector = createInjector([provideCmsKitProAdminConfig()]);
    try {
      const config = injector.get(ConfigStateService);
      config.setState({
        ...config.snapshot(),
        globalFeatures: { enabledFeatures: ['CmsKitPro.Polls', 'CmsKitPro.Faq'] },
      });
      for (const init of injector.get(APP_INITIALIZERS, [], { optional: true }))
        injector.runInContext(init);
      const routes = injector.get(RoutesService);
      const hidden = () => routes.flat.value.find(route => route.name === Names.Cms)?.invisible;
      expect(hidden()).toBe(true);
      config.setState({
        ...config.snapshot(),
        auth: { grantedPolicies: { [Policy.Polls]: true } },
      });
      expect(hidden()).toBe(false);
      config.setState({
        ...config.snapshot(),
        features: { values: { 'CmsKitPro.PollEnable': 'false' } },
      });
      expect(hidden()).toBe(true);
      config.setState({
        ...config.snapshot(),
        auth: { grantedPolicies: { [Policy.Faqs]: true } },
      });
      expect(hidden()).toBe(false);
      config.setState({ ...config.snapshot(), auth: { grantedPolicies: {} } });
      expect(hidden()).toBe(true);
    } finally {
      injector.destroy();
    }
  });

  it('registers only Pro navigation and keeps each feature independent', () => {
    const injector = createInjector([provideCmsKitProAdminConfig()]);
    try {
      const config = injector.get(ConfigStateService);
      config.setState({
        ...config.snapshot(),
        globalFeatures: { enabledFeatures: ['CmsKitPro.Polls'] },
        features: { values: { 'CmsKitPro.PollEnable': 'true' } },
      });
      for (const init of injector.get(APP_INITIALIZERS, [], { optional: true }))
        injector.runInContext(init);
      const routes = injector.get(RoutesService);
      expect(routes.flat.value.find(route => route.name === Names.Polls)?.invisible).toBe(false);
      expect(routes.flat.value.find(route => route.name === Names.Newsletters)?.invisible).toBe(
        true,
      );
      expect(
        routes.flat.value.some(route => /pages|blog-posts|comments/.test(route.path ?? '')),
      ).toBe(false);
      config.setState({
        ...config.snapshot(),
        features: { values: { 'CmsKitPro.PollEnable': 'FALSE' } },
      });
      expect(injector.get(CMS_KIT_PRO_FEATURES).value.polls).toBe(false);
      expect(routes.flat.value.find(route => route.name === Names.Cms)?.invisible).toBe(true);
    } finally {
      injector.destroy();
    }
  });
  it('exposes contact settings without requiring unrelated list policies', () => {
    const injector = createInjector([provideCmsKitProAdminConfig()]);
    try {
      const config = injector.get(ConfigStateService);
      config.setState({
        ...config.snapshot(),
        globalFeatures: { enabledFeatures: ['CmsKitPro.Contact'] },
        auth: { grantedPolicies: { [Policy.ContactSettings]: true } },
      });
      for (const init of injector.get(APP_INITIALIZERS, [], { optional: true }))
        injector.runInContext(init);
      expect(
        injector
          .get(SettingTabsService)
          .flat.value.find(tab => tab.name === 'CmsKit::Settings:Menu:CmsKitPro')
          ?.visible?.(),
      ).toBe(true);
    } finally {
      injector.destroy();
    }
  });
  it('maps every Pro list to its exact replacement key and policy', () => {
    const routes = createCmsKitProAdminRoutes()[0]?.children ?? [];
    expect(
      routes
        .slice(1)
        .map(route => [
          route.path,
          route.meta?.replaceableComponent?.key,
          route.meta?.requiredPolicy,
        ]),
    ).toEqual([
      ['faqs', Keys.FaqSectionList, Policy.Faqs],
      ['faqs/questions', Keys.FaqQuestionList, Policy.Faqs],
      ['newsletters', Keys.NewsletterRecordList, Policy.Newsletters],
      ['polls', Keys.PollList, Policy.Polls],
      ['page-feedbacks', Keys.PageFeedbackList, Policy.PageFeedbacks],
      ['url-shorting', Keys.ShortenedUrlList, Policy.UrlShorting],
    ]);
  });
});

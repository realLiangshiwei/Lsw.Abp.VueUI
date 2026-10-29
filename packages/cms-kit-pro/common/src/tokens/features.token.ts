import { ConfigStateService, defineService, inject } from '@lsw-abpvue/core';
import { computed } from 'vue';

export type CmsKitProCapability =
  'newsletters' | 'polls' | 'faqs' | 'feedbacks' | 'contact' | 'urls';
export const CMS_KIT_PRO_FEATURES = defineService('CMS_KIT_PRO_FEATURES', () => {
  const config = inject(ConfigStateService);
  return computed(() => {
    const { features, globalFeatures } = config.snapshot();
    const enabled = (feature: string, global: string) =>
      features.values[feature]?.toLowerCase() !== 'false' &&
      (!globalFeatures || globalFeatures.enabledFeatures.includes(global));
    return {
      newsletters: enabled('CmsKitPro.NewsletterEnable', 'CmsKitPro.Newsletter'),
      polls: enabled('CmsKitPro.PollEnable', 'CmsKitPro.Polls'),
      faqs: enabled('CmsKitPro.FaqEnable', 'CmsKitPro.Faq'),
      feedbacks: enabled('CmsKitPro.PageFeedbackEnable', 'CmsKitPro.PageFeedback'),
      contact: enabled('CmsKitPro.ContactEnable', 'CmsKitPro.Contact'),
      urls: enabled('CmsKitPro.UrlShortingEnable', 'CmsKitPro.UrlShorting'),
    };
  });
});

export const CmsKitProAdminPolicyNames = {
  Cms: 'CmsKit.Newsletter || CmsKit.Poll || CmsKit.Faq || CmsKit.PageFeedback || CmsKit.UrlShorting',
  Newsletters: 'CmsKit.Newsletter',
  NewslettersEditPreferences: 'CmsKit.Newsletter.EditPreferences',
  NewslettersImport: 'CmsKit.Newsletter.Import',
  Polls: 'CmsKit.Poll',
  PollsCreate: 'CmsKit.Poll.Create',
  PollsUpdate: 'CmsKit.Poll.Update',
  PollsDelete: 'CmsKit.Poll.Delete',
  Faqs: 'CmsKit.Faq',
  FaqsCreate: 'CmsKit.Faq.Create',
  FaqsUpdate: 'CmsKit.Faq.Update',
  FaqsDelete: 'CmsKit.Faq.Delete',
  PageFeedbacks: 'CmsKit.PageFeedback',
  PageFeedbacksUpdate: 'CmsKit.PageFeedback.Update',
  PageFeedbacksDelete: 'CmsKit.PageFeedback.Delete',
  PageFeedbacksSettings: 'CmsKit.PageFeedback.Settings',
  PageFeedbacksSettingManagement: 'CmsKit.PageFeedback.SettingManagement',
  PageFeedbacksExport: 'CmsKit.PageFeedback.Export',
  UrlShorting: 'CmsKit.UrlShorting',
  UrlShortingCreate: 'CmsKit.UrlShorting.Create',
  UrlShortingUpdate: 'CmsKit.UrlShorting.Update',
  UrlShortingDelete: 'CmsKit.UrlShorting.Delete',
  ContactSettings: 'CmsKit.SettingManagement',
} as const;

export type CmsKitProAdminPolicyName =
  (typeof CmsKitProAdminPolicyNames)[keyof typeof CmsKitProAdminPolicyNames];

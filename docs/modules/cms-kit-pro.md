# CMS Kit Pro

## Purpose and screens {#screens}

CMS Kit Pro provides the following administration screens and settings. FAQ navigation follows group → section → question. Poll editors manage ordered options, while newsletter and feedback pages provide query/export workflows.

| UI | Operations |
| --- | --- |
| Newsletters | Records, preferences, CSV template/import/export, failed-row download |
| Polls | Definitions, at least two options, dates, widget choice, results |
| FAQ | Groups, sections, ordered questions, visual/Markdown editor |
| Page feedback | Filters, details, processing notes, export and notification recipients |
| Contact settings | Recipients and supported contact behavior |
| URL forwarding | Forwarding records and regex preview |

<DocsImage src="/images/cms-kit.png" alt="VueDemo CMS administration with example data" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/cms-kit-pro \
  @lsw-abpvue/setting-management
```

```ts
import '@lsw-abpvue/cms-kit-pro/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { provideCmsKitProAdminConfig } from '@lsw-abpvue/cms-kit-pro/config';

const providers = [provideSettingManagementConfig(), provideCmsKitProAdminConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
  lazyRoutes('/cms', () =>
    import('@lsw-abpvue/cms-kit-pro').then(module => module.createCmsKitProAdminRoutes()),
  ),
];
```

The module uses `CmsKitProUi:*` texts. Its style entry includes the FAQ editor styles.

### FAQ editor

Opening the answer field loads Tiptap 3.35.2 (MIT) and DOMPurify 3.5.1 (Apache-2.0) on demand. DOMPurify sanitizes the HTML that enters and leaves the editor. Both Visual and Markdown modes save HTML in the question's `text` field.

Markdown cannot represent every HTML detail. Converting an answer to Markdown and back can change custom styles and complex table layouts. For those answers, use Visual mode and review the formatting before saving.

**Upgrading an existing app** requires the new toolbar labels. Merge the missing `CmsKitProUi:Editor*` entries from `templates/localization/cms-kit-pro/` into the backend's default application resource for each supported culture. Keep existing translations and restart the backend. See [module localization](./index#module-localization) for the CLI workflow.

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/cms/newsletters` | `CmsKitPro.Admin.NewsletterRecordList` | Newsletter records |
| `/cms/polls` | `CmsKitPro.Admin.PollList` | Polls |
| `/cms/faqs` | `CmsKitPro.Admin.FaqSectionList` | FAQ sections |
| `/cms/faqs/questions?sectionId=<id>` | `CmsKitPro.Admin.FaqQuestionList` | Questions in a section |
| `/cms/page-feedbacks` | `CmsKitPro.Admin.PageFeedbackList` | Feedback |
| `/cms/url-shorting` | `CmsKitPro.Admin.ShortenedUrlList` | URL forwarding |

| Dialog | Component key |
| --- | --- |
| Newsletter import | `CmsKitPro.Admin.NewsletterImport` |
| Poll editor | `CmsKitPro.Admin.PollModal` |
| Section editor | `CmsKitPro.Admin.FaqSectionModal` |
| Question editor | `CmsKitPro.Admin.FaqQuestionModal` |
| URL editor | `CmsKitPro.Admin.ShortenedUrlModal` |
| Feedback notification settings | `CmsKitPro.Admin.PageFeedbackSettings` |

`/cms` opens the first available page. Contact/global feedback settings appear in Setting Management.

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `CmsKit.Newsletter` | Read and export newsletter records |
| `CmsKit.Newsletter.EditPreferences` / `CmsKit.Newsletter.Import` | Preferences / import |
| `CmsKit.Poll` | Poll list/results; Create, Update, Delete suffixes for editing |
| `CmsKit.Faq` | FAQ; Create, Update, Delete suffixes for group/section/question editing |
| `CmsKit.PageFeedback` | Feedback list |
| `CmsKit.PageFeedback.Update` / `CmsKit.PageFeedback.Delete` / `CmsKit.PageFeedback.Export` | Process / delete / export feedback |
| `CmsKit.PageFeedback.Settings` | Notification-mail settings dialog |
| `CmsKit.PageFeedback.SettingManagement` | Global feedback settings category |
| `CmsKit.SettingManagement` | Contact settings category |
| `CmsKit.UrlShorting` | URL list; Create, Update, Delete suffixes for editing |

### Features

| UI | Tenant feature | Global feature |
| --- | --- | --- |
| Newsletters | `CmsKitPro.NewsletterEnable` | `CmsKitPro.Newsletter` |
| Polls | `CmsKitPro.PollEnable` | `CmsKitPro.Polls` |
| FAQ | `CmsKitPro.FaqEnable` | `CmsKitPro.Faq` |
| Feedback | `CmsKitPro.PageFeedbackEnable` | `CmsKitPro.PageFeedback` |
| Contact | `CmsKitPro.ContactEnable` | `CmsKitPro.Contact` |
| URL forwarding | `CmsKitPro.UrlShortingEnable` | `CmsKitPro.UrlShorting` |

A tenant feature is allowed when absent and disabled by case-insensitive false. Its global feature must be in the enabled set. API requests use `apis.CmsKitAdmin.url`.

### Page options

Lists and exports use applied filters. New polls start with two options, a generated code and a start time.

<DocsImage src="/images/modules/cms-poll-editor.png" alt="Editing a poll and its options" :width="1440" :height="1000" />

FAQ questions can be reordered with Up/Down. Notification-recipient settings are in CMS; SMTP transport settings remain in the Emailing category. URL preview uses browser regex syntax, with saved forwarding evaluated by the backend.

## Common customizations {#customizations}

| Target | Contributors / record |
| --- | --- |
| NewsletterRecordList | Columns/actions/toolbar; `NewsletterRecordDto` |
| PollList / PollModal | List + create/edit fields; `PollDto` |
| FaqSectionList / FaqSectionModal | List + create/edit fields; `FaqSectionWithQuestionCountDto` |
| FaqQuestionList / FaqQuestionModal | List + create/edit fields; `FaqQuestionDto` |
| PageFeedbackList | Columns/actions/toolbar; `PageFeedbackDto` |
| ShortenedUrlList / ShortenedUrlModal | List + create/edit fields; `ShortenedUrlDto` |

Keys in this table use the `CmsKitPro.Admin.` prefix. Pass `CmsKitProAdminConfigOptions` to `createCmsKitProAdminRoutes(options)`.

The complete example changes the poll-results label while using `CMS_KIT_PRO_PAGE.execute('results', record)` to open the existing results view. Add `InspectPollResults` to the default application resource and pass `cmsPollOptions` to the route factory.

<<< ../examples/pro-cms-poll-actions.ts

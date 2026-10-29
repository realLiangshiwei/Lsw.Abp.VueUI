# CMS Kit Pro

`@lsw-abpvue/cms-kit-pro` implements the ABP 10.7 CMS Kit Pro administration UI. It covers
newsletters, polls, FAQ, page feedback, contact settings and URL forwarding. Base CMS Kit
pages, blogs, menus and public website widgets are separate modules and are not included.

Install the matching licensed backend module and enable the required global and tenant
features. The frontend uses standard ABP endpoints and does not require Vue-specific APIs.
Your application must already register core, authentication, a theme and Setting Management.

```ts
import '@lsw-abpvue/cms-kit-pro/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideCmsKitProAdminConfig } from '@lsw-abpvue/cms-kit-pro/config';

const providers = [provideCmsKitProAdminConfig()];
const routes = [
  lazyRoutes('/cms', () =>
    import('@lsw-abpvue/cms-kit-pro').then(module => module.createCmsKitProAdminRoutes()),
  ),
];
```

The CLI template selects `cms-kit-pro` when the backend references CMS Kit Pro Application
or HTTP API packages. Explicit `--modules` selections also require `setting-management`.

| Area | Route or entry | Operations |
| --- | --- | --- |
| Newsletters | `/cms/newsletters` | Search by email, preference and source; details; edit preferences; CSV export; CSV import, template and failed-record downloads |
| Polls | `/cms/polls` | Create, edit, delete; options and ordering; dates and display settings; counts and result bars |
| FAQ | `/cms/faqs` | Groups, sections and questions; rich text/Markdown editing; question ordering |
| Questions | `/cms/faqs/questions?sectionId=…` | Manage a section's questions |
| Page feedback | `/cms/page-feedbacks` | Filters; details; handling and notes; delete; Excel export; notification email settings |
| URL forwarding | `/cms/url-shorting` | Create, edit destination, delete; isolated regex preview |
| Contact and feedback settings | Settings → CMS Pro | Contact receiver, automatic handling and required negative-feedback notes |

Lists, exports and pagination share the applied filters. An unfinished filter draft does not
change an export. Failed saves retain input and server validation. If a write's result is
unknown, refresh before retrying; an uncertain create returns to the list for inspection.
Changes to user, tenant, permissions or features cancel obsolete work and close its dialogs.

`CmsKitProAdminComponents` preserves all official `CmsKitPro.Admin.*` keys. Pass the five
contributor maps to `createCmsKitProAdminRoutes`: `entityActionContributors`,
`entityPropContributors`, `toolbarActionContributors`, `createFormPropContributors` and
`editFormPropContributors`. Lists and forms use their corresponding generated DTOs.
`CMS_KIT_PRO_PAGE` exposes commands to actions. Object extensions and undisplayed extra
properties survive edits. Generated proxies are available from `/proxy`, and shared feature
state is available from `/common` or `/config`.

Permissions remain `CmsKit.*`; features remain `CmsKitPro.*Enable`. Contact settings use
`CmsKit.SettingManagement`. Page feedback's global settings use
`CmsKit.PageFeedback.SettingManagement`; notification email settings use
`CmsKit.PageFeedback.Settings`. Each entry also checks its global feature.

FAQ uses `@toast-ui/editor` 3.2.2 (MIT), loaded when the answer editor opens, with usage
statistics disabled. Its styles are included in the module stylesheet. Regex preview runs in
a worker with a deadline; browser preview does not replace the backend's .NET matching rules.
No frontend localization dictionary is installed: labels come from the backend `CmsKit`
resource and its inherited resources.

The CLI merges UI labels from `templates/localization/cms-kit-pro` into the backend application resource, preserving existing translations. For direct installation, merge these language files into `Domain.Shared/Localization/{ApplicationName}`. The newsletter paging API has no sorting parameter, so its columns do not expose ineffective sort buttons.

The administration pages share a compact header and list panel. FAQ groups use a searchable selector above the full-width section list, with a bounded, scrolling option panel. Row actions appear in the first column; section names open their questions. Less common feedback filters
can be collapsed without changing the applied query or export.

The application backend supplies the `CmsKitProUi:*` labels for FAQ, import, filter
and status text. Action `text` identifiers remain compatible with Angular; optional
`displayText` controls the visible label.

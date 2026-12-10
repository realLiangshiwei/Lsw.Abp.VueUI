# Add a toolbar command

Add a command beside the Users page title. Start with the current-page count, or connect the supplied report service.

## Result

<DocsImage src="/images/customization/toolbar-action.png" alt="A contributed command in the Users toolbar" :width="1440" :height="1000" />

## 1. Add the action

Save as `src/identity-options.ts`. This action reports how many records are displayed on the current page.

<<< ../examples/user-toolbar.ts

## 2. Register it on the existing route

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userToolbar } from './identity-options';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userToolbar)),
);
```

Replace the existing Identity route with identityRoute and retain provideIdentityConfig. Add BookStore::CurrentPageCount and BookStore::CurrentPageCountMessage to the backend resource.

## Use the report service

Install ReportAppService from [the teaching backend](/development/example-backend). Its report counts catalogue records for the current tenant and UTC year. Copy these two files and pass reportToolbar to createIdentityRoutes instead of userToolbar; add BookStore::Report/ReportTotal.

<<< ../examples/report-service.ts

<<< ../examples/report-toolbar.ts

## Action options and context

Text identifies the action; displayText changes its visible label. Icon styles the button, permission/visible control availability, and component supplies a custom Vue control. The action slot customizes one toolbar instance.

A `ToolbarAction<readonly R[]>` receives the current-page array in PropData.record and resolves page commands through getInjected. Selected ids belong to the page’s selection state. The command owns its busy state and refresh. See [PageToolbar](/components/page-toolbar).

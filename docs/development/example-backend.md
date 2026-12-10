# Run the teaching backend

Install three application services in an existing ABP development solution, then verify real catalogue, user-setting and report requests. These teaching endpoints are separate from the four framework endpoints consumed by the Vue infrastructure.

## 1. Prepare an authorized solution

Use [a new](/guide/new-solution) or [existing](/guide/existing-solution) solution with Identity and Setting Management. Begin with its single-host development configuration, existing application-module dependencies and conventional HTTP controllers. Sign in as a user granted AbpIdentity.Users, which the samples reuse to avoid a permission-definition exercise.

The Vue examples use the `BookStore::` localization prefix. Replace it with your application's resource prefix and add the named text keys to that backend resource.

Catalogue records are shared within the current tenant; printing overrides belong to the current signed-in user. A production feature should define its own policy and domain storage. No caller-supplied tenant/user id should replace the server context.

## 2. Add the catalogue service

Create `aspnet-core/src/<Project>.Application/DocumentationSamples/DocumentationCatalogAppService.cs`:

<<< ../examples/backend/DocumentationCatalogAppService.cs

The DocumentationSamples namespace can remain unchanged. Conventional controllers expose /api/app/documentation-catalog for list, detail, create, update and delete. The list accepts filter/category/minPrice, name/price sorting and paging; it computes totalCount after filtering and before paging, with an id tie-breaker for stable order.

The singleton store is intentionally in memory and tenant-separated. It starts empty and is lost on host restart; it has no durable repository, database transaction or concurrency stamp. Input annotations provide actual server validation. Replace the storage and mapping for a production entity rather than using this example as a persistence design.

## 3. Add printing settings and reporting

Create DocumentationSamples/PrintingSettingsAppService.cs in the same Application project:

<<< ../examples/backend/PrintingSettingsAppService.cs

GET/PUT /api/app/printing-settings read and write the current user’s setting through ISettingManager. Copies defaults to 1 and accepts 1–20; the configured ABP setting store persists overrides. The setting definition is discovered from the application assembly and exposes Documentation.Printing.DefaultCopies to clients. POST /api/app/printing-settings/reset removes the user override so fallback/default behavior applies.

Add DocumentationSamples/ReportAppService.cs:

<<< ../examples/backend/ReportAppService.cs

GET /api/app/report?year=2026 counts teaching catalogue records created in that UTC year for the current tenant. Use the current year when testing newly created records. It is not a count of selected Users rows; restarting the catalogue host also resets the report’s data.

## 4. Start the host and check its API

Rebuild and restart the existing HTTP host. Keep its ConventionalControllers.Create registration pointing to the application assembly containing these classes. If conventional controllers are created from a different project, verify that assembly registration first. No Vue-specific backend package is required.

Open Swagger and confirm all three route families. A missing route points to registration/assembly discovery; a 403 points to the actual session’s policy. Check validation responses directly as well as through the UI. A UI-only validation check can stop the request before it reaches these C# annotations. In the in-memory catalogue, restart deliberately and confirm that records disappear; this makes the teaching storage boundary observable.

## 5. Connect a frontend page

Copy the complete CataloguePage from [lists](/utilities/lists), then add this record to the existing route array:

```ts
{
  path: '/catalogue',
  component: () => import('./pages/CataloguePage.vue'),
  meta: {
    requiresAuthentication: true,
    title: 'BookStore::Books',
    requiredPolicy: 'AbpIdentity.Users',
    routes: { name: 'BookStore::Books', order: 3, iconClass: 'bi bi-book' },
  },
}
```

Add BookStore::Books to localization and preserve startup/router/theme providers. The [extensible component page](/components/extensible-table) uses this same endpoint. [Printing tabs](/customization/profile-settings) use the setting service, and the [report toolbar](/customization/toolbar-actions) uses the report service. The Identity remote lookup uses its packaged API and does not need this teaching catalogue.

To inspect a typed proxy from vue/ against the running backend:

```bash
pnpm abpv proxy add --module app --dry-run
pnpm abpv proxy add --module app
```

Use insecure only for an untrusted development certificate. Inspect src/proxy/generate-proxy.json and actual namespace indexes rather than guessing imports. RestService examples deliberately do not depend on those generated paths. See [backend integration](/guide/backend).

## 6. Verify and clean up

Create at least eleven identifiable records so the default page size of ten has a second page. Combine filters, sort by price and change page size. Fetch a detail, edit it and fetch again; delete the final record of a later page and confirm a valid page is shown. An empty name or negative price must be rejected while preserving the editor’s draft.

Save Copies as 3, leave/reopen the tab and confirm GET still returns 3. Submit 0 directly through Swagger and confirm server validation rejects it. Reset the user override afterward. Compare report totals before/after creating a record, and check signed-out or policy-denied access.

Delete only this walkthrough’s records, reset its setting override and remove sample service files when no longer needed. Object-extension database persistence is a separate [object extensions](/customization/object-extensions) concern; the in-memory catalogue cannot verify it.

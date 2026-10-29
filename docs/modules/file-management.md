# File management

`@lsw-abpvue/file-management` provides a file workspace for the ABP 10.7 File Management
backend. Install and configure the backend module and its BLOB provider first.

```ts
import '@lsw-abpvue/file-management/style.css';
import '@lsw-abpvue/permission-management/style.css';
import { provideFileManagementConfig } from '@lsw-abpvue/file-management/config';
import { lazyRoutes } from '@lsw-abpvue/core/router';

const providers = [provideFileManagementConfig()];
const routes = [
  lazyRoutes('/file-management', () =>
    import('@lsw-abpvue/file-management').then(module => module.createFileManagementRoutes()),
  ),
];
```

The workspace includes a lazy directory tree, path navigation, browser history, searchable and
sortable file lists, paging, storage usage, folder creation, rename, move, recursive deletion,
private downloads, public sharing and resource permission management. The layout uses the
registered theme contracts and adapts to narrow screens and RTL.

Uploads accept native file selection and drag and drop. Names remain editable before submission;
the server checks validity and duplicates before an explicit overwrite confirmation. Progress
counts completed files. Pause finishes the current file before stopping the queue, resume skips
completed files, and cancellation aborts the current request. Unknown outcomes require a server
read before retry. This uploader does not expose Uppy-specific plugins or byte-level resumption.

Use `withFileUploadOptions({ maxFileSize, maxNumberOfFiles, allowedFileTypes, autoProceed })`
inside `provideFileManagementConfig` to configure the queue. Accepted types use extensions such
as `.pdf`, MIME types or MIME wildcards. These are frontend restrictions; the server remains
authoritative. Configure `environment.apis.FileManagement` when its API has a separate origin.

The entry policy is `FileManagement.DirectoryDescriptor`; `FileManagement.Enable` controls
visibility and direct access. Item actions honor module policies or server `canView`, `canAdd`,
`canEdit`, `canMove` and `canDelete`. Root creation requires a module-wide create policy.
Sharing and resource permission management require their dedicated policies.

The replacement key is `FileManagement.FolderContentComponent`. Pass the three contribution
maps to `createFileManagementRoutes`: `entityActionContributors`, `entityPropContributors` and
`toolbarActionContributors`. The row type is the generated `DirectoryContentDto`; toolbar data
is the current page. `FILE_MANAGEMENT_WORKSPACE` exposes the active workspace to contributions
and replacement components. Generated services and DTOs are exported from `/proxy`.

`AbpResourcePermissionManagement` is also available from `@lsw-abpvue/permission-management`
for other resource types. It reads server-defined providers and permissions and uses
`PermissionManagement.ResourcePermissionsComponent` as its replacement key.

The default grid groups folders and files; the list view shares the same search, sorting,
paging, contributed columns and actions. The directory browser collapses on phones.

Selecting `file-management` in `abpv new --modules` installs the module’s UI texts into the
backend application localization resource, preserving existing translations. For an existing
backend, merge the language files in `templates/localization/file-management` into
`Domain.Shared/Localization/{ApplicationName}`. These texts use `FileManagementUi:*` keys;
business texts continue to use the backend FileManagement resource. No runtime frontend
translation dictionary is installed.

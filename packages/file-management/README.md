# File Management

Vue file workspace for the ABP 10.7 File Management backend. Includes hierarchical directories,
search, sorting, paging, uploads, downloads, sharing, storage usage and resource permissions.
Requires the corresponding backend module and a registered ABP Vue theme.

```ts
import '@lsw-abpvue/file-management/style.css';
import '@lsw-abpvue/permission-management/style.css';
import {
  provideFileManagementConfig,
  withFileUploadOptions,
} from '@lsw-abpvue/file-management/config';
import { lazyRoutes } from '@lsw-abpvue/core/router';

const providers = [
  provideFileManagementConfig(withFileUploadOptions({ maxFileSize: 50 * 1024 * 1024 })),
];
const routes = [
  lazyRoutes('/file-management', () =>
    import('@lsw-abpvue/file-management').then(module => module.createFileManagementRoutes()),
  ),
];
```

Configure the `FileManagement` remote service in `environment.apis` for a separate API host;
otherwise the default API is used. Existing authentication, tenant and anti-forgery handling
also apply to uploads. `createFileManagementRoutes({ xsrfHeaderName })` customizes the upload
header when required by a host.

`FileManagement.FolderContentComponent` is the official replacement and contribution key.
Route options accept `entityActionContributors`, `entityPropContributors` and
`toolbarActionContributors`. `FILE_MANAGEMENT_WORKSPACE` supplies the active workspace to
contributed actions and replacement components. Generated services and DTOs are available
from `/proxy`; `/config` and `/common` avoid loading the file workspace at startup.

Uploads use native `File` and `FormData`, with editable names, server pre-checks and explicit
overwrite confirmation. File count, size, accepted types and automatic start are configurable.
Progress counts completed files. Pause finishes the current file; resume sends the remaining
files. Cancel aborts the current request. An unknown outcome requires a server read before
retry; completed files are never automatically submitted again. Uppy-specific plugins and
byte-level resumable uploads are outside this API.

The UI consumes server localization resources and module policies plus per-resource `can*`
flags. Root creation requires the module-wide create policy. Sharing and permission management
have their own policies. No theme implementation or upload library is a dependency.

The default grid groups folders and files; the list view shares the same search, sorting,
paging, contributed columns and actions. The directory browser collapses on phones.

Selecting `file-management` in `abpv new --modules` installs the module’s UI texts into the
backend application localization resource, preserving existing translations. For an existing
backend, merge the language files in `templates/localization/file-management` into
`Domain.Shared/Localization/{ApplicationName}`. These texts use `FileManagementUi:*` keys;
business texts continue to use the backend FileManagement resource. No runtime frontend
translation dictionary is installed.

# File Management Pro

## Purpose and screens {#screens}

File Management provides folder navigation, grid/list browsing, uploads, downloads, sharing and resource permissions. The directory tree and content are separate cards; the page breadcrumb identifies the module and folder links identify the current location.

<DocsImage src="/images/file-management.png" alt="VueDemo file workspace with example data" :width="1440" :height="1000" />

### Upload dialog

Choose or drop files, edit names and confirm replacement of existing names before upload. Progress counts completed files. Pause finishes the current file before stopping; Cancel aborts the current request. If a result is unknown, use Refresh to review the destination before continuing.

<DocsImage src="/images/file-upload.png" alt="VueDemo upload dialog with example data" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/file-management \
  @lsw-abpvue/permission-management
```

```ts
import '@lsw-abpvue/file-management/style.css';
import '@lsw-abpvue/permission-management/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import {
  provideFileManagementConfig,
  withFileUploadOptions,
} from '@lsw-abpvue/file-management/config';

const providers = [
  provideFileManagementConfig(
    withFileUploadOptions({ maxFileSize: 50 * 1024 * 1024, maxNumberOfFiles: 5 }),
  ),
];
const routes = [
  lazyRoutes('/file-management', () =>
    import('@lsw-abpvue/file-management').then(module => module.createFileManagementRoutes()),
  ),
];
```

The package uses selected `FileManagementUi:*` texts. The CLI merges them when this module is selected; manual delivery is covered by [module localization](./index#module-localization).

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/file-management` | `FileManagement.FolderContentComponent` | Content surface inside the file workspace |
| `?directory=<id>` | — | Select a folder; omitted selects root |

## Permissions and configuration {#permissions-configuration}

Workspace access requires sign-in, matching session/application tenant and the module feature. The entry policy is `FileManagement.DirectoryDescriptor`. After entry, the table shows the policy-or-resource-capability checks used by the UI.

### Permissions and resource capabilities

| Operation | Policy | Resource alternative |
| --- | --- | --- |
| Create directory | `FileManagement.DirectoryDescriptor.Create` | `directory.canAdd` |
| Upload file | `FileManagement.FileDescriptor.Create` | `directory.canAdd` |
| Rename / move directory | `FileManagement.DirectoryDescriptor.Update` | `record.canEdit` / `record.canMove` |
| Rename / move file | `FileManagement.FileDescriptor.Update` | `record.canEdit` / `record.canMove` |
| Delete directory / file | `FileManagement.DirectoryDescriptor.Delete` / `FileManagement.FileDescriptor.Delete` | `record.canDelete` |
| Download file | `FileManagement.FileDescriptor` | `record.canView` |
| Share file | `FileManagement.FileDescriptor.Share` | — |
| Manage directory / file permissions | `FileManagement.DirectoryDescriptor.ManagePermissions` / `FileManagement.FileDescriptor.ManagePermissions` | — |

The resource alternative is joined with OR. At the root there is no parent `canAdd`, so creation uses the corresponding Create policy. Folder selection updates browsing; an opened upload keeps its captured destination.

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `FileManagement.Enable` | Absent allowed; case-insensitive false disables |
| API address | `apis.FileManagement.url` | File API host |
| UI option | `maxFileSize` / `maxNumberOfFiles` | Optional client limits in bytes / file count; unset means no added client limit |
| UI option | `allowedFileTypes` | Extensions, MIME types or wildcards such as `.pdf` / `image/*` |
| UI option | `autoProceed` | Start on selection; off when unset |
| UI option | `xsrfHeaderName` | Route option; default `RequestVerificationToken` |

## Common customizations {#customizations}

`FileManagementConfigOptions` provides columns, row actions and toolbars for `FileManagement.FolderContentComponent` with `DirectoryContentDto`. Use `FILE_MANAGEMENT_WORKSPACE` to access the active folder and existing operations.

The example adds an Upload Here action. Add its `UploadHere` text to the default application resource and pass `fileWorkspaceOptions` to `createFileManagementRoutes(fileWorkspaceOptions)`.

<<< ../examples/pro-file-workspace-actions.ts

`canCreate(true)` reads the current access conditions and `openUpload()` opens the existing queue. Row actions can use `can(action, record)`, `open(record)`, `openDialog(...)` and `remove(record)`. Whole-content replacements use the component key in the route table.

# File Management Pro

## Purpose and screens {#screens}

Users can browse folders in a grid or list, upload, download and share files, and set access permissions for individual resources.

The folder tree and contents appear in separate cards. The page breadcrumb identifies the module, and folder links show the current location.

<DocsImage src="/images/file-management.png" alt="VueDemo file workspace with example data" :width="1440" :height="1000" />

### Upload dialog

Select or drop files, rename them if needed and confirm whether to replace existing files with the same name.

Progress counts completed files. **Pause** waits for the current file to finish. **Cancel** stops the current request. If the result is unclear, refresh the destination folder before continuing.

<DocsImage src="/images/file-upload.png" alt="VueDemo upload dialog with example data" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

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

The CLI merges the `FileManagementUi:*` translations when you select this module. To add them manually, see [module localization](./manual-integration#module-localization).

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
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

An action is available when either the policy or the resource capability allows it. At the root, no parent folder supplies `canAdd`, so creation requires the corresponding `Create` policy. Changing folders leaves the destination of an open upload dialog unchanged.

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

`canCreate(true)` checks current access and `openUpload()` opens the existing upload queue. Row actions can use `can(action, record)`, `open(record)`, `openDialog(...)` and `remove(record)`. To replace the entire content area, use the component key in the route table.

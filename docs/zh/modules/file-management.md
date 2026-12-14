# 文件管理 Pro

## 用途与界面 {#screens}

用户可以按目录浏览文件，切换网格或列表视图，上传、下载和分享文件，也可以为单个资源设置访问权限。

目录树和文件列表各占一张卡片。页面顶部的面包屑显示当前模块，目录链接显示当前位置。

<DocsImage src="/images/file-management.png" alt="VueDemo 文件工作区，示例数据" :width="1440" :height="1000" />

### 上传对话框

选择或拖入文件后，可以修改文件名。上传前请确认是否覆盖同名文件。

进度按已完成的文件数计算。暂停会等当前文件上传完毕，取消则会中止当前请求。如果无法确认上传结果，请先刷新目标目录。

<DocsImage src="/images/file-upload.png" alt="VueDemo 上传对话框，示例数据" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

CLI 会为所选模块合并 `FileManagementUi:*` 文案。手动添加这些文案的步骤见[模块本地化](./manual-integration#module-localization)。

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/file-management` | `FileManagement.FolderContentComponent` | 文件工作区的内容区域 |
| `?directory=<id>` | — | 选择目录，省略时选择根位置 |

## 权限与配置 {#permissions-configuration}

工作区要求登录、会话与应用租户一致，并启用模块功能。入口策略为 `FileManagement.DirectoryDescriptor`。进入后，界面按下表使用策略或资源能力授权。

### 权限与资源能力

| 操作 | 策略 | 资源能力替代 |
| --- | --- | --- |
| 新建目录 | `FileManagement.DirectoryDescriptor.Create` | `directory.canAdd` |
| 上传文件 | `FileManagement.FileDescriptor.Create` | `directory.canAdd` |
| 重命名 / 移动目录 | `FileManagement.DirectoryDescriptor.Update` | `record.canEdit` / `record.canMove` |
| 重命名 / 移动文件 | `FileManagement.FileDescriptor.Update` | `record.canEdit` / `record.canMove` |
| 删除目录 / 文件 | `FileManagement.DirectoryDescriptor.Delete` / `FileManagement.FileDescriptor.Delete` | `record.canDelete` |
| 下载文件 | `FileManagement.FileDescriptor` | `record.canView` |
| 分享文件 | `FileManagement.FileDescriptor.Share` | — |
| 管理目录 / 文件权限 | `FileManagement.DirectoryDescriptor.ManagePermissions` / `FileManagement.FileDescriptor.ManagePermissions` | — |

满足表中的策略或资源能力之一即可执行对应操作。根目录没有上级目录的 `canAdd`，因此创建文件或目录需要相应的 `Create` 权限。切换目录不会改变已打开的上传对话框的目标目录。

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `FileManagement.Enable` | 未配置时默认启用，设为 `false` 时关闭（不区分大小写） |
| API 地址 | `apis.FileManagement.url` | 文件 API 宿主 |
| UI 选项 | `maxFileSize` / `maxNumberOfFiles` | 可选客户端限制，单位为字节 / 文件数；未设置时不加该项客户端限制 |
| UI 选项 | `allowedFileTypes` | 扩展名、MIME 类型或通配符，如 `.pdf`、`image/*` |
| UI 选项 | `autoProceed` | 选择后自动开始，未设置时关闭 |
| UI 选项 | `xsrfHeaderName` | 路由选项，默认 `RequestVerificationToken` |

## 常见定制 {#customizations}

`FileManagementConfigOptions` 为 `FileManagement.FolderContentComponent` 与 `DirectoryContentDto` 提供列、行操作和工具栏。通过 `FILE_MANAGEMENT_WORKSPACE` 访问当前目录及已有操作。

下面的示例添加了 **Upload Here** 操作。把 `UploadHere` 文案加到默认应用资源，通过 `createFileManagementRoutes(fileWorkspaceOptions)` 传入。

<<< ../../examples/pro-file-workspace-actions.ts

`canCreate(true)` 检查当前权限，`openUpload()` 打开现有上传队列。行操作可以调用 `can(action, record)`、`open(record)`、`openDialog(...)` 和 `remove(record)`。替换整个内容区域时，请使用路由表中的组件键。

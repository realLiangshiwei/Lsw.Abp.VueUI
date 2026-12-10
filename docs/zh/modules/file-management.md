# 文件管理 Pro

## 用途与界面 {#screens}

文件管理提供目录导航、网格/列表浏览、上传、下载、分享与资源权限。目录树和内容分别位于卡片，页面面包屑标识模块，目录链接标识当前位置。

<DocsImage src="/images/file-management.png" alt="VueDemo 文件工作区，示例数据" :width="1440" :height="1000" />

### 上传对话框

选择或拖入文件，编辑名称，上传前确认同名文件替换。进度按完成文件数计算；暂停会等待当前文件结束，取消会中止当前请求。结果未知时，先点击刷新复查目标，再继续操作。

<DocsImage src="/images/file-upload.png" alt="VueDemo 上传对话框，示例数据" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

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

本模块使用按需添加的 `FileManagementUi:*` 文案，CLI 选中模块时会合并；手工交付见[模块本地化](./index#module-localization)。

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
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

资源能力与策略按“或”组合。根位置没有父目录 `canAdd`，创建使用对应 Create 策略。切换目录会更新浏览，已打开上传保留捕获的目标目录。

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `FileManagement.Enable` | 缺值允许，不区分大小写的 false 关闭 |
| API 地址 | `apis.FileManagement.url` | 文件 API 宿主 |
| UI 选项 | `maxFileSize` / `maxNumberOfFiles` | 可选客户端限制，单位为字节 / 文件数；未设置时不加该项客户端限制 |
| UI 选项 | `allowedFileTypes` | 扩展名、MIME 类型或通配符，如 `.pdf`、`image/*` |
| UI 选项 | `autoProceed` | 选择后自动开始，未设置时关闭 |
| UI 选项 | `xsrfHeaderName` | 路由选项，默认 `RequestVerificationToken` |

## 常见定制 {#customizations}

`FileManagementConfigOptions` 为 `FileManagement.FolderContentComponent` 与 `DirectoryContentDto` 提供列、行操作和工具栏。通过 `FILE_MANAGEMENT_WORKSPACE` 访问当前目录及已有操作。

下面例子增加“上传到这里”操作。把 `UploadHere` 文案加到默认应用资源，通过 `createFileManagementRoutes(fileWorkspaceOptions)` 传入。

<<< ../../examples/pro-file-workspace-actions.ts

`canCreate(true)` 读取当前访问条件，`openUpload()` 打开已有队列。行操作可使用 `can(action, record)`、`open(record)`、`openDialog(...)`、`remove(record)`；整体替换内容区域使用路由表中的组件 key。

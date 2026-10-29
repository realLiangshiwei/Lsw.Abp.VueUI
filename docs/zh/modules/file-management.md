# 文件管理

`@lsw-abpvue/file-management` 为 ABP 10.7 File Management 后端提供文件工作区。
先安装对应后端模块并配置 BLOB 存储提供者。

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

工作区包含按需加载的目录树、路径导航、浏览器历史、搜索、排序、分页、存储用量，
以及新建目录、改名、移动、递归删除、私有下载、公开分享和资源权限管理。
界面通过主题契约渲染，支持窄屏和 RTL。

上传支持文件选择与拖放。提交前可以修改目标文件名，服务端检查有效性与重名，
覆盖已有文件需要确认。进度按已完成文件数显示；暂停等待当前文件结束，恢复时跳过
已成功文件，取消会中断当前请求。结果未知时先读取服务端再允许重试。
不提供 Uppy 专属插件接口或字节级断点续传。

在 `provideFileManagementConfig` 内使用
`withFileUploadOptions({ maxFileSize, maxNumberOfFiles, allowedFileTypes, autoProceed })`
配置队列。文件类型可填 `.pdf` 等扩展名、MIME 或 MIME 通配符。这些是前端限制，
最终校验由后端决定。独立 API 地址通过 `environment.apis.FileManagement` 配置。

入口策略为 `FileManagement.DirectoryDescriptor`，`FileManagement.Enable` 同时控制菜单
和直接访问。操作依据全局策略或后端的 `canView`、`canAdd`、`canEdit`、`canMove`、
`canDelete`；根目录创建要求模块级 Create。分享与资源权限管理各有独立策略。

可替换 key 为 `FileManagement.FolderContentComponent`。将 `entityActionContributors`、
`entityPropContributors`、`toolbarActionContributors` 三组贡献者传给
`createFileManagementRoutes`；行数据为生成的 `DirectoryContentDto`，工具栏数据为当前页。
`FILE_MANAGEMENT_WORKSPACE` 向贡献者及替换组件提供当前工作区，生成服务和 DTO 从 `/proxy` 导出。

其它资源可复用 `@lsw-abpvue/permission-management` 的 `AbpResourcePermissionManagement`。
它读取服务端定义的主体提供者和资源权限，替换 key 为
`PermissionManagement.ResourcePermissionsComponent`。

默认网格将文件夹与文件分组，可切换为列表；两种视图共用搜索、排序、分页、自定义列和操作。手机上的目录栏可折叠。

通过 `abpv new --modules` 选择 `file-management` 时，CLI 会将界面文案合并到后端应用本地化资源，保留已有翻译。接入已有后端时，将 `templates/localization/file-management` 的语言文件合并到 `Domain.Shared/Localization/{ApplicationName}`。界面专属文案使用 `FileManagementUi:*`，业务文案继续使用后端 FileManagement 资源，运行时不安装前端词典。

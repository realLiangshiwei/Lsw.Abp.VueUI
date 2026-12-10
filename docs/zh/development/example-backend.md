# 运行教学后端

在已有 ABP 开发方案中安装三个应用服务，再验证真实目录、用户设置和报告请求。这些教学端点不同于 Vue 基础设施消费的四个框架端点。

## 1. 准备已授权方案

使用包含 Identity 与 Setting Management 的[新方案](/zh/guide/new-solution)或[已有方案](/zh/guide/existing-solution)。先采用单宿主开发配置、已有应用模块依赖及约定 HTTP 控制器。以拥有 AbpIdentity.Users 的用户登录；样例复用该策略，避免额外的权限定义练习。

Vue 示例使用 `BookStore::` 本地化前缀。将它替换为应用自己的资源前缀，并在对应后端资源中添加命名的文本键。

目录记录在当前租户内共享，打印覆盖属于当前登录用户。生产功能应定义自己的策略与领域存储，不应以调用方提交的租户/用户 id 代替服务器上下文。

## 2. 添加目录服务

创建 `aspnet-core/src/<Project>.Application/DocumentationSamples/DocumentationCatalogAppService.cs`：

<<< ../../examples/backend/DocumentationCatalogAppService.cs

DocumentationSamples 命名空间可保留。约定控制器公开 /api/app/documentation-catalog 的列表、详情、创建、更新、删除。列表接收 filter/category/minPrice、name/price 排序和分页，totalCount 在筛选后、分页前计算，并以 id 补充稳定排序。

单例存储特意使用内存并按租户隔离，初始为空，宿主重启后丢失，没有持久仓储、数据库事务或并发戳。输入注解提供真实服务端验证。生产实体应替换存储及映射，不能把样例当成持久化设计。

## 3. 添加打印设置和报告

在同一 Application 项目创建 DocumentationSamples/PrintingSettingsAppService.cs：

<<< ../../examples/backend/PrintingSettingsAppService.cs

GET/PUT /api/app/printing-settings 通过 ISettingManager 读取、保存当前用户设置。Copies 默认 1，接受 1–20，覆盖值由已配置的 ABP 设置存储持久化。设置定义从应用程序集发现，并向客户端公开 Documentation.Printing.DefaultCopies。POST /api/app/printing-settings/reset 移除用户覆盖，恢复后备/默认行为。

再添加 DocumentationSamples/ReportAppService.cs：

<<< ../../examples/backend/ReportAppService.cs

GET /api/app/report?year=2026 统计当前租户在该 UTC 年创建的教学目录记录；测试新记录时使用当前年份。它不是已选 Users 行数，目录宿主重启后，报告数据也随之重置。

## 4. 启动宿主并检查 API

重新构建、启动现有 HTTP 宿主。其 ConventionalControllers.Create 应指向包含这些类的应用程序集；若从其他项目创建约定控制器，先核对程序集注册。不需要 Vue 专用后端包。

打开 Swagger，确认三组路由。路由缺失应排查注册/程序集发现，403 应排查当前会话策略；除 UI 外，也要直接检查验证响应。

仅 UI 校验可能在请求触达 C# 注解前就已拦截，因此也要直接验证接口响应。对内存 catalogue 刻意重启一次并确认记录消失，让教学存储边界可以实际观察。

## 5. 连接前端页面

从[列表](/zh/utilities/lists)复制完整 CataloguePage，再把下面记录加入已有路由数组：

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

添加 BookStore::Books 本地化并保留启动、路由器和主题 provider。[扩展组件页面](/zh/components/extensible-table)使用同一端点，[打印标签](/zh/customization/profile-settings)使用设置服务，[报告工具栏](/zh/customization/toolbar-actions)使用报告服务。Identity 远程查找使用其已有 API，不依赖教学目录。

在 vue/ 对运行中的后端检查类型代理：

```bash
pnpm abpv proxy add --module app --dry-run
pnpm abpv proxy add --module app
```

insecure 仅用于不受信任的开发证书。检查 src/proxy/generate-proxy.json 和实际命名空间索引，不要猜导入路径。RestService 示例特意不依赖这些生成路径，参见[后端集成](/zh/guide/backend)。

## 6. 验证与清理

创建至少十一条易识别记录，让默认每页十条出现第二页。组合筛选、按价格排序并改变条数。读取详情、编辑、再次读取，删除较后页最后一条并确认页面有效。空名称或负价格必须被拒绝，同时保留编辑草稿。

把 Copies 保存为 3，离开并重新打开，确认 GET 仍返回 3；在 Swagger 直接提交 0，确认服务端验证拒绝，之后重置用户覆盖。比较新增记录前后的报告总数，并检查未登录或策略被拒绝的访问。

只删除本练习记录，重置设置覆盖，不再需要时移除样例服务文件。对象扩展数据库持久化是独立的[对象扩展](/zh/customization/object-extensions)专题，内存目录无法验证它。

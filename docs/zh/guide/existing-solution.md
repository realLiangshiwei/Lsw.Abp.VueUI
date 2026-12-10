# 接入已有解决方案

`switch-ui` 为已有 ABP 后端添加 Vue，可以保留原 UI 逐步迁移，也可以把原 UI 改名备份。它不会迁移 Angular / React 业务组件，也不会安装缺少的后端模块。

## 检查转换内容

先提交或用其他方式保存已有工作。在解决方案根目录运行：

```bash
abpv switch-ui --dry-run
abpv switch-ui --mode keep --port 5173
```

第一个命令只显示拟执行文本变化与改名，第二个保留 `angular/`、`react/` 并在另一个端口创建 Vue。希望把这两个旧 UI 目录改名留存时，使用默认 `replace` 模式。目标 Vue 目录已存在时，两种模式都会先备份它，已有备份名称会保留。Git 脏工作区会被拒绝，除非传入 `--force`；只在已明确保存工作时使用它。

## 理解目录发现

```text
Acme.BookStore/
├── aspnet-core/
├── angular/
└── vue/
```

可以从此根目录、后端或前端目录及其子目录运行。`--solution` 接受根目录或后端路径，平铺后端也能识别并保持原位。`--dir` 相对项目根，不能逃出项目或与独立的 `aspnet-core/` 目录重叠；平铺布局中，Vue 位于根目录下自己的子目录。转换根据实际后端 Application / HTTP 引用选择 UI，包括 PRO 变体与被排除的可选模块。

[CLI 手册](/zh/cli/#switch-ui)列出全部生成选项。只有远程后端、没有本地源码时，改用 `new --no-backend`，再手工配置服务端。

## 同步后端与客户端数据库

CLI 更新前端来源、客户端 RootUrl、CORS、重定向白名单及已有 AngularUrl 等相关配置。JSON 编辑保留注释，不改变 C# 实现代码；修改前备份，失败时回滚自己的文件修改。

这些配置与**持久化的 OpenIddict 客户端**是两件事。转换后在 DbMigrator 项目目录重新运行初始化。保留两套 UI 时，分别允许来源与回调 URL，并使用不同端口。配置变化后重新启动 API 与认证宿主。

使用 `--skip-backend-config` 时自行同步这些值。选中 Chat / File / CMS 所需的补充文案会输出到前端 `.abpvue/backend-localization/`，供手工合并；仅 OSS 应用不需要这些词典。添加 UI 块不能创建后端尚未提供的权限或功能。

## 启动并验证 Vue

```bash
cd vue
pnpm install
pnpm abpv doctor
pnpm dev
```

打开输出地址，登录、刷新、访问有权限模块、检查 My account 并退出。登录失败时检查浏览器发往 API 与认证服务的请求。独立认证服务解决方案要保留 API 地址与 issuer 的区别。

生成前端包含模块 UI，不包含原业务页面的翻译。逐步迁移业务页面：生成应用代理、编写 Vue 路由，保留后端 DTO、权限与本地化名称。[Angular 迁移](./angular-migration)解释差异。

## 继续或撤销集成

某个生成阶段失败后，先检查报告阶段与文件变化，再决定重试。备份帮助恢复文件，依赖安装和数据库初始化则是独立动作。恢复原 UI 时，还原已审核配置变化与前端目录，必要时重新初始化或配置客户端 URL。替换方案通过自己的应用验证前，保留原源码与数据。

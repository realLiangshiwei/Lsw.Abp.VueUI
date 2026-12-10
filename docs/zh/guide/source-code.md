# 维护包源码

本地源码释放把已安装包的发布源码复制到应用，保留原导入名称。当贡献者、插槽或组件替换无法表达修改，而且你愿意跨版本维护复制的实现时，再选择它。

## 选择定制边界

| 需求 | 优先方式 |
| --- | --- |
| 修改模块列、操作或字段 | 模块支持的贡献者选项。 |
| 修改某个页面或控件实现 | 稳定组件替换或自定义主题控件。 |
| 修改生成的业务页面 | 直接编辑应用页面。 |
| 修改超出这些契约的包内部实现 | 仅释放必要包的源码。 |

源码释放不等于安装模块。先使用包管理器安装，并按模块文档完成接入。`abpv add-package` 不带 `--with-source-code` 时会拒绝操作，并提示使用包管理器。

## 预览并释放

在前端目录运行：

```bash
pnpm abpv add-package --list-source-ready
pnpm abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
pnpm abpv add-package @lsw-abpvue/identity --with-source-code
pnpm install
```

```text
vue/
├── packages/identity/
├── src/
├── tsconfig.json
└── .abpvue/source-code.json
```

路径与构建别名将原包名解析到本地源码，不需要全局替换应用导入。源码需要的已发布运行时依赖会成为应用直接依赖。构建前重新安装：源码移到应用后，pnpm 严格依赖布局无法继续借用原包私有 node_modules。

源码记录保存包、路径与原发布版本，已有目标目录受保护，不同 scope 下相同 basename 的包不能静默共用目录。将审核后的源码、别名、清单变化和记录一起纳入版本控制。

## 有选择地释放多个包

```bash
pnpm abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
```

`all` 选择可释放模块包，框架与主题包需要明确名称。命令要求包已安装，`new --skip-install --with-source-code ...` 会把复制延后到安装之后。命令行为见 [CLI 源码释放](/zh/cli/#add-package)。

不要为修改一页就释放全部包。接管的实现越多，就需要人工比对越多上游修改。混用复制包与已安装包时，保持拥有 token 的共享依赖只有一份实例。

## 升级本地副本

`abpv update` 与 `doctor` 会报告已释放源码。Update 可以摘要相关新变更记录，但不合并实现、不替换本地文件，也不推进原源码版本记录。npm 版本变化不会更新本地别名选中的代码。

将记录基线与目标源码比对，应用相关修复并协调应用改动，再运行类型检查、构建及受影响后端与浏览器流程。明确保存源码基线与人工合并历史，不把变更摘要视作自动迁移。

## 恢复使用安装包

移除复制目录、TypeScript 路径、对应构建别名，以及 `.abpvue/source-code.json` 中的条目。保留或恢复兼容 npm 依赖并重新安装。确认解析回到发布包，应用不再依赖仅本地存在的修改后，再删除恢复分支或备份。

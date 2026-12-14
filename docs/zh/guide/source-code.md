# 定制包源码

如果需要修改包的内部实现，可以把已安装包的源码复制到应用中，保留原来的导入路径。此后，**上游的修复需要手动合并到本地副本**。

## 什么时候需要复制源码 {#选择定制边界}

- 修改内置模块的列、操作或字段，先看[页面扩展](/zh/concepts/extensions)。
- 修改某个页面或控件，先考虑插槽、[组件替换](/zh/customization/replacement)或自定义主题控件。
- 修改应用自己生成的业务页面，直接编辑页面文件。

如果这些方式无法满足需求，再复制需要修改的包。

## 预览并复制 {#预览并释放}

以[身份管理](/zh/modules/identity)为例，先用包管理器安装 `@lsw-abpvue/identity` 并完成模块接入。然后在前端目录中列出可复制的模块并预览变更。

```bash
pnpm abpv add-package --list-source-ready
pnpm abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
```

确认包名、版本和目标路径后，复制源码并安装新增的依赖。

```bash
pnpm abpv add-package @lsw-abpvue/identity --with-source-code
pnpm install
```

检查前端目录中的这些文件。

```text
vue/
├── packages/identity/
├── package.json
├── tsconfig.json
└── .abpvue/source-code.json
```

- **源码**放在 `packages/identity/`。CLI 会拒绝覆盖已有目录，也会拒绝将两个同名包复制到同一目录。
- **导入路径**由 `tsconfig.json` 中的 `paths` 指向本地源码。模板的 Vite 配置会读取这些路径生成别名，应用仍可从 `@lsw-abpvue/identity` 导入。
- **依赖**仍包含原来的 npm 包。CLI 会将本地源码缺少的依赖补到应用的 `package.json`，以便 pnpm 能在新目录中解析它们。
- **来源记录**保存在 `.abpvue/source-code.json`，包含包名、原始版本和本地路径。请将记录与源码、配置和依赖变更一起纳入版本控制。

## 复制多个包 {#有选择地释放多个包}

多个包名用逗号分隔。`all` 选择项目直接依赖的模块包，框架和主题包需单独指定。例如，要同时复制所有模块和 Basic Theme，可在尚未复制这些包的项目中运行以下命令。

```bash
pnpm abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
pnpm install
```

混用本地源码和已安装包时，确保定义[注入 token](/zh/concepts/dependency-injection) 的共享包只有一份实例。

如果创建项目时同时指定了 `--skip-install` 和 `--with-source-code`，请先安装依赖，再手动运行 CLI 提示的 [add-package 命令](/zh/cli/#add-package)。

## 升级本地副本

`pnpm abpv doctor` 和 `pnpm abpv update` 会列出本地副本。升级 npm 依赖后，应用仍会加载本地源码。`update` 可以显示相关变更摘要，原始版本记录和本地文件保持不变。

1. 从 `.abpvue/source-code.json` 查出复制时的版本，对比该版本与目标版本的上游源码。
2. 手动合并相关修复，保留项目自己的修改，记录已合并的版本和变更。
3. 运行 `pnpm typecheck` 和 `pnpm build`，再验证受影响的页面和后端请求。

## 恢复使用安装包

1. 保存本地修改，移除复制的目录、对应的 TypeScript 路径和 `.abpvue/source-code.json` 中的记录。若手动配置过构建别名，一并移除。
2. 确认 `package.json` 中保留了兼容版本的 npm 包，运行 `pnpm install` 并重启开发服务器。
3. 确认导入解析到已安装的包，检查依赖本地修改的功能是否仍能正常工作，再清理备份。

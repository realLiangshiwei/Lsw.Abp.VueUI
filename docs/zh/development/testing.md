# 测试应用

应用需要验证多个边界：类型组合、组件/服务行为、真实后端契约、浏览器认证流程。生成应用包含 typecheck/build 脚本，目前不会生成应用 Vitest 配置。

## 选择测试边界

| 检查 | 覆盖内容 |
| --- | --- |
| 类型检查与构建 | 公开导入、DTO 使用及打包 |
| 组件/服务测试 | 明确 provider 下的可见行为 |
| 真实后端集成 | 已认证端点、验证及数据往返 |
| 浏览器流程 | 回调、路由刷新、CORS、权限及键盘交互 |

从重要行为开始：被拒绝操作不可用、保存被拒绝时保留输入、迟请求不覆盖当前数据、已确认修改刷新正确上下文。测试应断言这些结果，而不是内部 ref 名称。

## 配置应用单元测试

生成的应用有独立的锁文件。请把以下两项添加到应用 `pnpm-workspace.yaml` 的
`overrides` 中，让 `@vue/test-utils` 的间接依赖与本仓库使用相同的安全修复版本。

```yaml
overrides:
  'js-beautify@2.0.3>glob': '14.0.9'
  'editorconfig@3.0.2>minimatch': '11.0.12'
```

在生成的前端目录中安装测试工具。

```bash
pnpm add -D vitest@4.1.12 @vue/test-utils@2.6.0 happy-dom@21.0.4 @vitejs/plugin-vue@6.1.1
```

创建 vitest.config.ts：

```ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.spec.ts'],
    clearMocks: true,
  },
});
```

增加 test/test:run 脚本：

```json
{
  "test": "vitest",
  "test:run": "vitest run"
}
```

这些项应加入 package.json 的 scripts。最小配置使用显式导入，不复现应用自动导入插件；测试依赖自动导入的页面时，需刻意配置相同插件。单元组件测试不要执行生产 main.ts 完成初始化。

## 验证公开权限契约

把组件复制到 src/components/PermissionButton.vue：

<<< ../../examples/PermissionButton.vue

在其旁边放置完整测试：

<<< ../../examples/PermissionButton.spec.ts

注入器注册 Core 配置，但不运行应用初始化器，因此不发后端请求。ABP_INJECTOR_KEY 把注入器桥接到 Vue wrapper。测试先拒绝策略，再更新 ConfigStateService、等待渲染并断言用户可见按钮；先卸载组件，后销毁注入器。

## 提供依赖与生命周期

测试应用服务的消费者时，可用符合类型的 useValue provider 替换服务，实现必须满足公开 token 契约。服务通过 injector.get 或 injector.runInContext 解析；生命周期组合函数应放在 setup 或正确销毁的 effect scope 中。

使用本地化、路由或主题浮层的组件，需要对应全局属性、插件、provider 和宿主。createAbpApp 可用于集成设置，但正常 Core 初始化会加载后端配置；应明确这是实际集成测试，还是有意替换配置依赖。

验证竞态时，用刻意忽略取消的延迟 Promise 替换公开服务或 RestService；结束前切换用户、租户或策略，断言旧详情不重开、旧行不替换新上下文、旧完成不报告成功。同时检查正常完成，避免保护逻辑吞掉有效结果。等待实际 Promise 和 Vue 更新，不以固定睡眠同步。卸载 wrapper，销毁自己创建的注入器，移除附加 DOM 容器，并清理定时器/监听器，否则 Teleport 对话框会进入下一场景。服务作用域泄漏的测试可能单独通过，却在套件中失败。

## 验证真实后端

对方案实际版本使用隔离开发账户和易识别记录，按其支持流程认证，检查验证、租户上下文、并发戳及额外属性往返。写入成功后发起新的 GET，断言已保存的值。

元数据夹具应标明为离线输入；实时策略、数据库映射与客户端重定向注册使用真实后端检查。集成清理不能删除无关记录或重置共享开发数据。

## 验证浏览器流程

覆盖登录回调、直接路由刷新、会话/策略恢复、My account 和退出返回，再检查权限拒绝、待处理请求期间切换租户、保存失败、放弃确认及键盘焦点。排查 CORS/cookie 应检查实际请求，它们属于浏览器边界，而不是单元 DOM 行为。

修改后运行应用检查：

```bash
pnpm test:run
pnpm typecheck
pnpm build
```

## 框架及主题作者检查

仓库门禁检查公开声明、tarball 消费者、架构规则与包体积。完整文档示例检查类型，选定示例在仓库测试执行。应用按上面的配置添加自己的后端与浏览器测试。

主题作者可使用 @lsw-abpvue/theme-shared/testing 的 runThemeContractTests 检查键盘、焦点、禁用契约，并结合真实模块页面视觉检查。参见[主题编写](/zh/customization/create-theme)、[HTTP 失败](/zh/core/http-errors)、[部署验证](/zh/development/deployment)。

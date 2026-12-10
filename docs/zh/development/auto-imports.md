# 自动导入

模板通过 unplugin-auto-import、unplugin-vue-components 在 Vite 构建时插入静态导入，在 abp-auto-imports.ts 配置覆盖范围。文档示例使用显式导入，也可在此预设之外使用。

## 理解构建转换

```vue
<script setup lang="ts">
const count = ref(0);
</script>

<template>
  <AbpButton @click="count++">{{ count }}</AbpButton>
</template>
```

启用模板预设后，构建会导入这里用到的 Vue ref 和主题契约组件。不启用预设时，等价源码是：

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { AbpButton } from '@lsw-abpvue/theme-shared';

const count = ref(0);
</script>

<template>
  <AbpButton @click="count++">{{ count }}</AbpButton>
</template>
```

只有匹配的应用源码中实际使用的符号才会被导入。预设面向应用 `src` 下的文件，排除 node_modules 以及 raw、style、url 请求。它既不是全局 JavaScript 运行环境，也不会扫描所有已安装包。

## 预设范围与显式导入

`abp-auto-imports.ts` 是由应用维护的预设来源。其中列出 Vue、Vue Router 函数、选定的 core 与 theme-shared 辅助函数、支持的 Abp 组件和部分 TypeScript 类型。组件插件也会发现应用自己的 `src/components`。

业务服务类、生成代理、DTO 以及预设未列出的 API 使用显式导入。安装了包不意味着它的所有 API 都能省略导入。只有确实需要应用级快捷方式时才添加映射；可复用包优先使用显式导入，避免让自己的构建依赖消费者的预设。

CSS 仍在应用入口显式导入。解析 AbpButton 会导入它的契约组件，但仍需主题 provider 提供实现。导入语法、组件注册和依赖注入分别承担不同职责。

## 区分 Vue 注入和 ABP 注入

在应用预设中，`inject` 指 Vue 的注入函数。core 的注入器映射为 `injectAbp`，避免名称混淆。其显式写法是：

```ts
import { inject as injectAbp, RestService } from '@lsw-abpvue/core';

const rest = injectAbp(RestService);
```

自动导入不会创建注入上下文。`injectAbp` 仍需在 setup、provider 工厂或显式注入上下文中同步运行。在事件回调或 await 之前捕获服务。缺少 provider 或定义 token 的包出现重复实例仍然属于 DI 问题，修改导入别名不能修复生命周期。见[依赖注入](/zh/concepts/dependency-injection)。

## 类型声明与编辑器行为

插件在前端根目录生成 `auto-imports.d.ts` 和 `components.d.ts`。确保 TypeScript 项目包含它们。这些声明向编辑器与类型检查器描述配置的导入，并不负责在运行时实现导入。

修改预设而不是生成的声明内容，然后重启 Vite，让解析与声明保持一致。如果编辑器认识名称但构建失败，检查插件是否实际运行、文件是否匹配 include 规则。如果构建正常而类型检查失败，检查生成声明和 tsconfig 的包含范围。

释放到项目中的包源码仍需解析到 core 等定义 token 的包的唯一实例。预设关闭了自动导入插件自身的依赖扫描；包身份由源码 aliases 和应用的 Vite 解析负责。

## 分别控制生成与构建行为

`abpv generate` 读取 package.json 中的 `abpVue.autoImports`，决定生成页面是否省略通用导入。`--no-auto-imports` 要求该次生成使用显式导入。这个开关控制输出源码，不会移除 Vite 插件。

要停止应用构建中的自动导入，从 vite.config.ts 移除 `abpAutoImports(...)` 插件安装，并为受影响的应用文件补全显式导入。同时调整 package manifest 偏好，使后续页面生成保持一致。辅助函数本身不会读取 `abpVue.autoImports` 作为运行期开关。

修改任一行为后都要进行应用类型检查与构建。旧配置留下的声明文件可能掩盖运行时缺失的导入。生成选项见 [CLI](/zh/cli/)，文件归属见[项目结构](/zh/development/structure)。

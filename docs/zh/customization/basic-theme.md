# 配置 Basic Theme

CLI 已在 `src/main.ts` 中注册 Basic Theme。使用生成的应用时，可以直接修改名称、标志和配色。如果要在已有 Vue 应用中添加主题，请先[注册主题](#注册主题)。

## 界面效果

<DocsImage src="/images/customization/custom-theme.png" alt="应用主题与共享控件" :width="1440" :height="1000" />

## 修改品牌与强调色

1. 修改 `public/dynamic-env.json` 中的 `application.name`，刷新应用即可看到默认标志中的名称变化。
2. 如需显示图片，将文件放入 `public/`，并把 `application.logoUrl` 设为实际部署地址。例如，部署在域名根目录时，`public/logo.svg` 对应 `/logo.svg`。部署在子路径时需包含路径前缀。此时应用名称用作图片的替代文本。
3. 新建 `src/brand.css`，写入下方变量。在 `src/main.ts` 的主题样式导入之后加入 `import './brand.css'`。切换浅色与深色模式，查看主按钮配色。

```css
:root,
[data-bs-theme='light'] {
  --abp-accent: #0f766e;
  --abp-accent-rgb: 15, 118, 110;
  --abp-accent-hover: #115e59;
  --abp-accent-soft: #ccfbf1;
}

[data-bs-theme='dark'] {
  --abp-accent: #0e7490;
  --abp-accent-rgb: 14, 116, 144;
  --abp-accent-hover: #155e75;
  --abp-accent-soft: #12303b;
}
```

修改十六进制强调色时，请同步更新 `--abp-accent-rgb`。更改标志结构或添加菜单项的步骤见[品牌与菜单](./layout)。

## 选择浅色、深色或跟随系统

在组件的 `<script setup>` 中调用 `useThemeMode()`，将下面的处理函数绑定到主题切换控件。

```ts
import { useThemeMode } from '@lsw-abpvue/theme-basic';

const themeMode = useThemeMode();
const useSystemTheme = () => themeMode.set('system');
const toggleTheme = () => themeMode.toggle();
```

`themeMode.mode.value` 表示保存的偏好。选择 `system` 时，`themeMode.resolved.value` 跟随操作系统，返回 `light` 或 `dark`。`toggle()` 会根据当前显示模式切换明暗并保存选择。Basic Theme 也会根据当前语言调整文字方向。

## 注册主题

如果已配置 [Core 与路由](/zh/modules/manual-integration)，请确认安装了以下依赖。

```bash
pnpm add @lsw-abpvue/account-core @lsw-abpvue/theme-shared \
  @lsw-abpvue/theme-basic bootstrap bootstrap-icons
```

在 `src/main.ts` 中添加以下导入，应用自己的 CSS 最后加载。

```ts
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@lsw-abpvue/theme-basic/style.css';
import { provideAbpThemeBasic } from '@lsw-abpvue/theme-basic';
```

在 `createAbpApp` 的 `providers` 数组中添加一次 `provideAbpThemeBasic()`，放在路由之后、控件覆盖配置之前。这一步会注册共享服务、控件和布局。

## 布局与单个控件

通过 [`meta.layout`](/zh/concepts/themes#route-layout) 为单个路由选择应用布局、账户布局或空布局。更换共享控件时可以[注册替换组件](./replacement#替换单个主题控件)。如果需要自行提供整套控件与布局，请看[实现主题](./create-theme)。

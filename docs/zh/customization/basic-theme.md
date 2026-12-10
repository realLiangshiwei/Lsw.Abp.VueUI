# 配置 Basic Theme

使用默认 Bootstrap 主题配置应用品牌、强调色与浅深色偏好。

## 界面效果

<DocsImage src="/images/customization/custom-theme.png" alt="应用主题与共享控件" :width="1440" :height="1000" />

## 注册主题

生成应用已配置 Basic Theme。手工应用完成 Core、路由配置后，安装依赖并将提供者加入 createAbpApp。

```bash
pnpm add @lsw-abpvue/theme-basic bootstrap bootstrap-icons
```

```ts
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@lsw-abpvue/theme-basic/style.css';
import { provideAbpThemeBasic } from '@lsw-abpvue/theme-basic';

const theme = provideAbpThemeBasic();
```

应用 CSS 放在这些导入之后。

## 修改品牌与强调色

在 dynamic-env.json 设置 application.name、application.logoUrl；本地 logo 放入 public，并使用实际部署路径。

在应用 CSS 覆盖 --abp-accent、--abp-accent-rgb、--abp-accent-hover、--abp-accent-soft，深色变量放在 [data-bs-theme='dark'] 下。更丰富的 logo 和菜单见[品牌与菜单](./layout)。

## 选择浅色、深色或跟随系统

```ts
import { useThemeMode } from '@lsw-abpvue/theme-basic';

const themeMode = useThemeMode();
const useSystemTheme = () => themeMode.set('system');
const toggleTheme = () => themeMode.toggle();
```

在 setup 调用 useThemeMode。mode 是保存的偏好，resolved 是实际浅深色结果，system 跟随系统变化。Basic Theme 也跟随本地化方向显示 RTL。

## 布局与单个控件

路由 meta.layout 选择 application、account 或 empty。应用布局包括导航、面包屑和反馈宿主。修改单个控件见[组件替换](./replacement)，采用其他 UI 体系见[实现主题](./create-theme)。

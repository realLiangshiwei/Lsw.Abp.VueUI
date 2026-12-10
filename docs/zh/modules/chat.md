# 聊天 Pro

## 用途与界面 {#screens}

聊天模块提供会话页、联系人/历史查询、未读导航图标及消息设置。HTTP 加载历史并发送消息，SignalR 更新会话及未读状态，发送失败的消息保留在发件箱，可重试或移除。

打开聊天后清除导航未读计数；应用打开期间，草稿及发件箱按当前用户、租户、服务端保留。

<DocsImage src="/images/modules/chat-conversation.png" alt="含历史消息的会话" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

```bash
pnpm add @lsw-abpvue/chat \
  @lsw-abpvue/setting-management
```

```ts
import '@lsw-abpvue/chat/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { provideChatConfig } from '@lsw-abpvue/chat/config';

const providers = [provideSettingManagementConfig(), provideChatConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
  lazyRoutes('/chat', () =>
    import('@lsw-abpvue/chat').then(module => module.createChatRoutes()),
  ),
];
```

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/chat` | `Chat.ChatComponent` | 会话页，从导航图标进入 |
| `/setting-management` | — | 聊天设置分类 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `Chat.Messaging` | 会话及消息界面 |
| `Chat.SettingManagement` | 聊天设置分类 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `Chat.Enable` | 缺值允许，不区分大小写的 false 关闭 |
| 设置 | `Volo.Chat.Messaging.SendMessageOnEnter` | Enter 发送的初始偏好 |
| API 地址 | `apis.Chat.url` | 聊天 HTTP 基地址 |
| API 地址 | `apis.Chat.signalRUrl` | Hub 基地址，依次回退到 Chat.url、默认 API |

连接在所选基地址后追加 `/signalr-hubs/chat`。独立宿主需配置对应 WebSocket/传输代理路由。本模块使用按需添加的 `ChatUi:*` 文案，见[模块本地化](./index#module-localization)。

## 常见定制 {#customizations}

| 公开入口 | 定制 |
| --- | --- |
| `AbpChatPage` / `ChatComponents.Chat` | 组合或替换会话页 |
| `ChatConfigService` (`/config`) | 未读、草稿、发件箱及连接状态 |
| `CHAT_CONNECTION_FACTORY` (`/config`) | 提供实现 on/onreconnected/onclose/start/stop 的连接 |

不同会话布局使用页面替换，路由工厂不提供 CRUD 贡献映射。

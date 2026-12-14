# 聊天 Pro

## 用途与界面 {#screens}

聊天模块支持即时消息、联系人和聊天记录搜索、未读消息提醒及消息设置。发送失败的消息会留在发件箱中，可以重试或移除。

打开聊天页面后，导航栏的未读计数会清零。应用打开期间，草稿和发件箱按用户、租户和服务器分别保存。

<DocsImage src="/images/modules/chat-conversation.png" alt="含历史消息的会话" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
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
| 功能 | `Chat.Enable` | 未配置时默认启用，设为 `false` 时关闭（不区分大小写） |
| 设置 | `Volo.Chat.Messaging.SendMessageOnEnter` | Enter 发送的初始偏好 |
| API 地址 | `apis.Chat.url` | 聊天 HTTP 基地址 |
| API 地址 | `apis.Chat.signalRUrl` | Hub 基地址，依次回退到 Chat.url、默认 API |

聊天模块通过 HTTP 加载历史记录、发送消息，通过 SignalR 更新会话和未读状态。连接地址为所选基地址加 `/signalr-hubs/chat`。独立部署时，请为 WebSocket 等传输方式配置相应的代理路由。

添加 `ChatUi:*` 文案的步骤见[模块本地化](./manual-integration#module-localization)。

## 常见定制 {#customizations}

| 公开入口 | 定制 |
| --- | --- |
| `AbpChatPage` / `ChatComponents.Chat` | 组合或替换会话页 |
| `ChatConfigService` (`/config`) | 未读、草稿、发件箱及连接状态 |
| `CHAT_CONNECTION_FACTORY` (`/config`) | 提供实现 on/onreconnected/onclose/start/stop 的连接 |

不同会话布局使用页面替换，路由工厂不提供 CRUD 贡献映射。

# Chat Pro

## Purpose and screens {#screens}

Chat provides a conversation page, contact/history search, an unread navigation icon and messaging settings. HTTP loads history and sends messages; SignalR updates conversations and unread state. Failed outgoing messages remain in the outbox for retry or removal.

Opening Chat clears the navigation unread count. Drafts and outbox state are kept for the current user, tenant and server while the application is open.

<DocsImage src="/images/modules/chat-conversation.png" alt="A conversation with message history" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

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

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/chat` | `Chat.ChatComponent` | Conversation page; entered from the navigation icon |
| `/setting-management` | — | Chat settings category |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `Chat.Messaging` | Conversation and messaging UI |
| `Chat.SettingManagement` | Chat settings category |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `Chat.Enable` | Absent allowed; case-insensitive false disables |
| Setting | `Volo.Chat.Messaging.SendMessageOnEnter` | Initial send-on-Enter preference |
| API address | `apis.Chat.url` | Chat HTTP base URL |
| API address | `apis.Chat.signalRUrl` | Hub base; falls back to Chat.url and then default API |

The connection appends `/signalr-hubs/chat` to the selected base URL. A separate host needs the corresponding WebSocket/transport proxy route. The module uses selected `ChatUi:*` texts; see [module localization](./index#module-localization).

## Common customizations {#customizations}

| Public entry | Customization |
| --- | --- |
| `AbpChatPage` / `ChatComponents.Chat` | Compose or replace the conversation page |
| `ChatConfigService` (`/config`) | Unread, drafts, outbox and connection state |
| `CHAT_CONNECTION_FACTORY` (`/config`) | Provide a connection implementing on/onreconnected/onclose/start/stop |

Use page replacement for a different conversation layout. The route factory has no CRUD contributor maps.

# Chat Pro

## Purpose and screens {#screens}

Chat lets users exchange messages, search contacts and conversation history, and configure messaging settings. The navigation bar shows an unread count. Users can retry or remove failed messages in the outbox.

Opening Chat clears the unread count. While the application is open, it keeps separate drafts and outboxes for each user, tenant and server.

<DocsImage src="/images/modules/chat-conversation.png" alt="A conversation with message history" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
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

Chat uses HTTP for message history and sending, and SignalR for live conversations and unread counts. The connection URL appends `/signalr-hubs/chat` to the selected base URL. A separate host needs proxy routes for WebSocket and other transports.

To add the `ChatUi:*` translations, see [module localization](./manual-integration#module-localization).

## Common customizations {#customizations}

| Public entry | Customization |
| --- | --- |
| `AbpChatPage` / `ChatComponents.Chat` | Compose or replace the conversation page |
| `ChatConfigService` (`/config`) | Unread, drafts, outbox and connection state |
| `CHAT_CONNECTION_FACTORY` (`/config`) | Provide a connection implementing on/onreconnected/onclose/start/stop |

Use page replacement for a different conversation layout. The route factory has no CRUD contributor maps.

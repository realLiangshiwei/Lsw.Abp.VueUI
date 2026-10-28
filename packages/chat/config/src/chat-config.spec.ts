import {
  APP_INITIALIZERS,
  AuthService,
  ConfigStateService,
  createInjector,
  EnvironmentService,
  RoutesService,
  WindowService,
  type Injector,
} from '@lsw-abpvue/core';
import { ABP_ROUTER } from '@lsw-abpvue/core/router';
import { ChatMessageSide, ContactService, ConversationService } from '@lsw-abpvue/chat/proxy';
import { SettingTabsService } from '@lsw-abpvue/setting-management/config';
import { NavItemsService, ToasterService } from '@lsw-abpvue/theme-shared';
import { flushPromises } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { createChatRoutes } from '../../src/routes.js';
import { provideChatConfig } from './providers/chat-config.provider.js';
import {
  CHAT_CONNECTION_FACTORY,
  ChatConfigService,
  type ChatConnection,
} from './services/chat-config.service.js';

const injectors: Injector[] = [];
afterEach(() => {
  injectors.splice(0).forEach(injector => injector.destroy());
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function hub() {
  const handlers = new Map<string, (...args: unknown[]) => void>();
  let reconnected = () => {};
  let closed = () => {};
  const connection: ChatConnection = {
    on: (method, callback) => {
      handlers.set(method, callback);
    },
    onreconnected: callback => {
      reconnected = callback;
    },
    onclose: callback => {
      closed = callback;
    },
    start: vi.fn(async () => {}),
    stop: vi.fn(async () => {}),
  };
  return { connection, handlers, reconnect: () => reconnected(), close: () => closed() };
}

function setup(options: { browser?: boolean; count?: () => Promise<number> } = {}) {
  const connections: ReturnType<typeof hub>[] = [];
  const factory = vi.fn<(url: string, token: () => string) => ChatConnection>(() => {
    const entry = hub();
    connections.push(entry);
    return entry.connection;
  });
  const router = createRouter({ history: createMemoryHistory(), routes: [] });
  const count = vi.fn(options.count ?? (async () => 4));
  const injector = createInjector([
    provideChatConfig(),
    { provide: AuthService, useValue: { getAccessToken: () => 'token' } },
    {
      provide: WindowService,
      useValue: { nativeWindow: options.browser === false ? undefined : window },
    },
    { provide: ABP_ROUTER, useValue: router },
    { provide: ContactService, useValue: { getTotalUnreadMessageCount: count } },
    {
      provide: EnvironmentService,
      useValue: {
        getEnvironment: () => ({
          apis: {
            default: { url: 'https://default.example' },
            Chat: { url: 'https://chat.example', signalRUrl: 'https://signal.example/' },
          },
        }),
      },
    },
    { provide: CHAT_CONNECTION_FACTORY, useValue: factory },
  ]);
  injectors.push(injector);
  const config = injector.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    currentUser: { ...config.snapshot().currentUser, id: 'user-a', isAuthenticated: true },
    currentTenant: { id: 'tenant-a', isAvailable: true },
    auth: { grantedPolicies: { 'Chat.Messaging': true, 'Chat.SettingManagement': true } },
    features: { values: { 'Chat.Enable': 'true' } },
  });
  for (const initialize of injector.get(APP_INITIALIZERS, [])) injector.runInContext(initialize);
  return {
    injector,
    config,
    router,
    factory,
    connections,
    count,
    chat: injector.get(ChatConfigService),
  };
}

describe('chat configuration', () => {
  it('keeps composing state during navigation and clears it when the tenant changes', async () => {
    const { chat, config, connections, router } = setup();
    await flushPromises();
    chat.setDraft('alice', 'unfinished message');
    chat.setActiveContact('alice');
    chat.setSendOnEnter(false);
    router.addRoute({ path: '/home', component: { template: '<div />' } });
    router.addRoute({ path: '/chat', component: { template: '<div />' } });
    await router.push('/home');
    await router.push('/chat');
    connections[0]?.reconnect();
    await flushPromises();

    expect(chat.drafts.value.alice?.text).toBe('unfinished message');
    expect(chat.activeContactId.value).toBe('alice');
    expect(chat.sendOnEnter.value).toBe(false);
    config.setState({ ...config.snapshot(), currentTenant: { id: 'tenant-b', isAvailable: true } });
    expect(chat.drafts.value).toEqual({});
    expect(chat.activeContactId.value).toBeUndefined();
    expect(chat.sendOnEnter.value).toBe(true);
  });

  it('registers the official route, icon, settings tab, and replacement key', async () => {
    const { injector, factory, chat } = setup();
    await flushPromises();
    expect(injector.get(RoutesService).flat.value).toContainEqual(
      expect.objectContaining({
        name: 'Chat',
        path: '/chat',
        invisible: true,
        requiredPolicy: 'Chat.Messaging',
      }),
    );
    expect(injector.get(NavItemsService).flat.value).toContainEqual(
      expect.objectContaining({ name: 'Chat.ChatIconComponent', requiredPolicy: 'Chat.Messaging' }),
    );
    expect(injector.get(SettingTabsService).flat.value).toContainEqual(
      expect.objectContaining({
        name: 'Chat::Feature:ChatGroup',
        requiredPolicy: 'Chat.SettingManagement',
      }),
    );
    expect(createChatRoutes()[0]?.children?.[0]?.meta?.replaceableComponent).toMatchObject({
      key: 'Chat.ChatComponent',
    });
    expect(factory).toHaveBeenCalledWith(
      'https://signal.example/signalr-hubs/chat',
      expect.any(Function),
    );
    expect(factory.mock.calls[0]?.[1]()).toBe('token');
    expect(chat.unreadMessagesCount.value).toBe(4);
  });

  it('forwards live events and displays a plain-text notification outside the chat page', async () => {
    const { connections, injector, chat } = setup();
    await flushPromises();
    const events: unknown[] = [];
    const stop = chat.listenToMessages(event => events.push(event));
    connections[0]?.handlers.get('ReceiveMessage')?.({
      senderUserId: 'user-b',
      senderName: 'Alice',
      text: '<script>x</script>',
    });
    await flushPromises();
    expect(events).toEqual([expect.objectContaining({ type: 'message' })]);
    expect(injector.get(ToasterService).toasts.value[0]?.message).toBe(
      '_::Alice: <script>x</script>',
    );
    connections[0]?.handlers.get('DeleteMessage')?.('message-1');
    connections[0]?.handlers.get('DeleteConversation')?.('user-b');
    expect(events).toContainEqual({ type: 'deleteMessage', messageId: 'message-1' });
    expect(events).toContainEqual({ type: 'deleteConversation', userId: 'user-b' });
    stop();
  });

  it('replaces the connection on tenant changes and ignores the old connection', async () => {
    const { config, connections, chat } = setup();
    await flushPromises();
    const events: unknown[] = [];
    chat.listenToMessages(event => events.push(event));
    config.setState({ ...config.snapshot(), currentTenant: { id: 'tenant-b', isAvailable: true } });
    await flushPromises();
    expect(connections).toHaveLength(2);
    expect(connections[0]?.connection.stop).toHaveBeenCalledOnce();
    connections[0]?.handlers.get('ReceiveMessage')?.({ senderUserId: 'old', text: 'old' });
    connections[1]?.handlers.get('ReceiveMessage')?.({ senderUserId: 'new', text: 'new' });
    expect(events).toEqual([{ type: 'message', message: { senderUserId: 'new', text: 'new' } }]);
    config.setState({ ...config.snapshot(), features: { values: { 'Chat.Enable': 'false' } } });
    expect(connections[1]?.connection.stop).toHaveBeenCalledOnce();
    expect(chat.unreadMessagesCount.value).toBe(0);
  });

  it('does not start a browser connection during server rendering', () => {
    const { factory } = setup({ browser: false });
    expect(factory).not.toHaveBeenCalled();
  });
});

describe('chat recovery', () => {
  it('does not announce recovery on an initial connection or a different tenant', async () => {
    const { chat, config } = setup();
    const events: unknown[] = [];
    chat.listenToMessages(event => events.push(event));
    await flushPromises();
    expect(events).toEqual([]);
    config.setState({ ...config.snapshot(), currentTenant: { id: 'tenant-b', isAvailable: true } });
    await flushPromises();
    expect(chat.connected.value).toBe(true);
    expect(events).toEqual([]);
  });

  it('notifies the open page when a replacement connection starts after reconnects are exhausted', async () => {
    const { chat, connections, factory } = setup();
    await flushPromises();
    const events: unknown[] = [];
    chat.listenToMessages(event => events.push(event));
    vi.useFakeTimers();
    connections[0]?.close();
    await vi.advanceTimersByTimeAsync(5000);
    expect(factory).toHaveBeenCalledTimes(2);
    expect(chat.connected.value).toBe(true);
    expect(events).toContainEqual({ type: 'reconnected' });
  });

  it('clears only the remotely deleted conversation from composing state', async () => {
    const { chat, injector, connections } = setup();
    vi.spyOn(injector.get(ConversationService), 'sendMessage').mockRejectedValue(
      new TypeError('offline'),
    );
    const alice = {
      userId: 'alice',
      hasChatPermission: true,
      lastMessageSide: ChatMessageSide.Sender,
      unreadMessageCount: 0,
    };
    const bob = { ...alice, userId: 'bob' };
    chat.sendMessage(alice, 'failed Alice');
    chat.sendMessage(bob, 'failed Bob');
    await flushPromises();
    chat.setDraft('alice', 'draft Alice', alice);
    chat.setDraft('bob', 'draft Bob', bob);
    chat.setActiveContact('alice');
    connections[0]?.handlers.get('DeleteConversation')?.('alice');
    expect(chat.drafts.value.alice).toBeUndefined();
    expect(chat.drafts.value.bob?.text).toBe('draft Bob');
    expect(chat.outbox.value.map(item => item.contact.userId)).toEqual(['bob']);
    expect(chat.activeContactId.value).toBeUndefined();
  });
});

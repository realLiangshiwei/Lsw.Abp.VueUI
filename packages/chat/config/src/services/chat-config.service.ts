import { HubConnectionBuilder, type HubConnection } from '@microsoft/signalr';
import {
  ContactService,
  ConversationService,
  ChatMessageSide,
  type ChatContactDto,
  type ChatMessageDto,
} from '@lsw-abpvue/chat/proxy';
import {
  AuthService,
  AbpHttpError,
  ConfigStateService,
  defineService,
  defineToken,
  EnvironmentService,
  inject,
  onServiceDestroy,
  PermissionService,
  WindowService,
  type ServiceOf,
} from '@lsw-abpvue/core';
import { ABP_ROUTER } from '@lsw-abpvue/core/router';
import { ToasterService } from '@lsw-abpvue/theme-shared';
import { computed, ref, shallowRef, watch } from 'vue';
import { ChatPolicyNames } from '../enums/chat.js';

export interface ChatMessage {
  senderUserId: string;
  senderUsername?: string | undefined;
  senderName?: string | undefined;
  senderSurname?: string | undefined;
  text: string;
}

export interface ChatDraft {
  text: string;
  contact?: ChatContactDto | undefined;
}

export interface ChatOutgoingMessage extends ChatMessageDto {
  contact: ChatContactDto;
  state: 'sending' | 'failed';
  error?: string | undefined;
}

export type ChatEvent =
  | { type: 'message'; message: ChatMessage }
  | { type: 'sent'; userId: string; message: ChatMessageDto }
  | { type: 'deleteMessage'; messageId: string }
  | { type: 'deleteConversation'; userId: string }
  | { type: 'reconnected' };

export interface ChatConnection {
  on(method: string, callback: (...args: unknown[]) => void): void;
  onreconnected(callback: () => void): void;
  onclose(callback: () => void): void;
  start(): Promise<void>;
  stop(): Promise<void>;
}

/** Creates the authenticated real-time connection for a chat server. */
export const CHAT_CONNECTION_FACTORY = defineToken<
  (url: string, accessToken: () => string) => ChatConnection
>('CHAT_CONNECTION_FACTORY', {
  factory:
    () =>
    (url, accessToken): HubConnection =>
      new HubConnectionBuilder()
        .withUrl(url, { accessTokenFactory: accessToken })
        .withAutomaticReconnect()
        .build(),
});

export const ChatConfigService = defineService('ChatConfigService', () => {
  const config = inject(ConfigStateService);
  const environment = inject(EnvironmentService);
  const permission = inject(PermissionService);
  const auth = inject(AuthService);
  const contacts = inject(ContactService);
  const conversations = inject(ConversationService);
  const router = inject(ABP_ROUTER);
  const toaster = inject(ToasterService);
  const platform = inject(WindowService);
  const createConnection = inject(CHAT_CONNECTION_FACTORY);
  const unread = ref(0);
  const connected = ref(false);
  const drafts = shallowRef<Record<string, ChatDraft>>({});
  const activeContactId = ref<string>();
  const sendOnEnter = ref(true);
  const outbox = shallowRef<ChatOutgoingMessage[]>([]);
  const sendRequests = new Map<string, AbortController>();
  let sequence = 0;
  const listeners = new Set<(event: ChatEvent) => void>();
  const enabled = computed(
    () => config.snapshot().features.values['Chat.Enable']?.toLowerCase() !== 'false',
  );
  const context = computed(() => {
    const state = config.snapshot();
    if (
      !state.currentUser.isAuthenticated ||
      !state.currentUser.id ||
      !enabled.value ||
      !permission.isGranted<string>(ChatPolicyNames.Messaging)
    )
      return '';
    const apis = environment.getEnvironment().apis;
    const url = apis.Chat?.signalRUrl || apis.Chat?.url || apis.default.url;
    return JSON.stringify([state.currentUser.id, state.currentTenant.id ?? null, url]);
  });
  let connection: ChatConnection | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let countRequest: AbortController | undefined;
  let generation = 0;
  let initialized = false;
  let stopContext: (() => void) | undefined;
  let stopRoute: (() => void) | undefined;
  let stateKey = '';

  function setDraft(userId: string, text: string, contact?: ChatContactDto): void {
    if (!context.value) return;
    const next = { ...drafts.value };
    if (text) next[userId] = { text, contact };
    else delete next[userId];
    drafts.value = next;
  }

  function clearConversation(userId: string): void {
    setDraft(userId, '');
    for (const item of outbox.value.filter(entry => entry.contact.userId === userId)) {
      sendRequests.get(item.id)?.abort();
      sendRequests.delete(item.id);
    }
    outbox.value = outbox.value.filter(entry => entry.contact.userId !== userId);
    if (activeContactId.value === userId) activeContactId.value = undefined;
  }

  async function deliver(item: ChatOutgoingMessage): Promise<void> {
    const scope = context.value;
    const request = new AbortController();
    sendRequests.set(item.id, request);
    outbox.value = outbox.value.map(entry =>
      entry.id === item.id ? { ...entry, state: 'sending' } : entry,
    );
    try {
      const message = await conversations.sendMessage(
        { targetUserId: item.contact.userId, message: item.message ?? '' },
        { signal: request.signal, skipHandleError: true },
      );
      if (request.signal.aborted || context.value !== scope) return;
      outbox.value = outbox.value.filter(entry => entry.id !== item.id);
      emit({ type: 'sent', userId: item.contact.userId, message });
    } catch (error) {
      if (!request.signal.aborted && context.value === scope) {
        const detail =
          error instanceof AbpHttpError
            ? [
                error.error?.message,
                ...(error.error?.validationErrors ?? []).map(item => item.message),
              ]
                .filter(Boolean)
                .join('\n') || undefined
            : undefined;
        outbox.value = outbox.value.map(entry =>
          entry.id === item.id ? { ...entry, state: 'failed', error: detail } : entry,
        );
      }
    } finally {
      sendRequests.delete(item.id);
    }
  }

  function sendMessage(contact: ChatContactDto, text: string): void {
    if (!context.value || !contact.hasChatPermission || !text.trim() || text.length > 4096) return;
    const item: ChatOutgoingMessage = {
      id: `outgoing-${++sequence}`,
      contact,
      message: text,
      messageDate: new Date().toISOString(),
      isRead: false,
      readDate: '',
      side: ChatMessageSide.Sender,
      state: 'sending',
    };
    outbox.value = [...outbox.value, item];
    if (drafts.value[contact.userId]?.text === text) setDraft(contact.userId, '');
    void deliver(item);
  }

  function emit(event: ChatEvent): void {
    for (const listener of listeners) listener(event);
  }

  function report(error: unknown): void {
    if (import.meta.env.DEV) console.warn('[chat]', error);
  }

  async function refreshUnread(): Promise<void> {
    countRequest?.abort();
    if (!context.value || router.currentRoute.value.path === '/chat') {
      unread.value = 0;
      return;
    }
    const request = new AbortController();
    countRequest = request;
    try {
      const count = await contacts.getTotalUnreadMessageCount({
        signal: request.signal,
        skipHandleError: true,
      });
      if (!request.signal.aborted) unread.value = count;
    } catch (error) {
      if (!request.signal.aborted) report(error);
    }
  }

  function disconnect(): void {
    generation += 1;
    clearTimeout(retry);
    countRequest?.abort();
    unread.value = 0;
    connected.value = false;
    const old = connection;
    connection = undefined;
    if (old) void old.stop().catch(report);
  }

  function connect(key: string): void {
    const reconnecting = stateKey === key;
    if (stateKey !== key) {
      stateKey = key;
      drafts.value = {};
      for (const request of sendRequests.values()) request.abort();
      sendRequests.clear();
      outbox.value = [];
      activeContactId.value = undefined;
      sendOnEnter.value =
        config
          .snapshot()
          .setting.values['Volo.Chat.Messaging.SendMessageOnEnter']?.toLowerCase() !== 'false';
    }
    disconnect();
    if (!key || !platform.nativeWindow) return;
    const own = generation;
    const [, , baseUrl] = JSON.parse(key) as [string, string | null, string];
    const hub = createConnection(
      `${baseUrl.replace(/\/$/, '')}/signalr-hubs/chat`,
      () => auth.getAccessToken() ?? '',
    );
    connection = hub;
    hub.on('ReceiveMessage', value => {
      if (own !== generation || !value || typeof value !== 'object') return;
      const message = value as Partial<ChatMessage>;
      if (typeof message.senderUserId !== 'string' || typeof message.text !== 'string') return;
      emit({ type: 'message', message: message as ChatMessage });
      if (router.currentRoute.value.path !== '/chat') {
        const sender =
          [message.senderName, message.senderSurname].filter(Boolean).join(' ') ||
          message.senderUsername ||
          '';
        const body = message.text.length > 50 ? `${message.text.slice(0, 49)}...` : message.text;
        toaster.info(`_::${sender}: ${body}`, 'Chat::NewChatMessage', {
          iconClass: 'bi-chat-dots',
        });
      }
      void refreshUnread();
    });
    hub.on('DeleteMessage', value => {
      if (own === generation && typeof value === 'string') {
        emit({ type: 'deleteMessage', messageId: value });
        void refreshUnread();
      }
    });
    hub.on('DeleteConversation', value => {
      if (own === generation && typeof value === 'string') {
        clearConversation(value);
        emit({ type: 'deleteConversation', userId: value });
        void refreshUnread();
      }
    });
    hub.onreconnected(() => {
      if (own !== generation) return;
      connected.value = true;
      emit({ type: 'reconnected' });
      void refreshUnread();
    });
    hub.onclose(() => {
      if (own !== generation) return;
      connected.value = false;
      retry = setTimeout(() => connect(key), 5000);
    });
    void hub
      .start()
      .then(() => {
        if (own !== generation) return;
        connected.value = true;
        if (reconnecting) emit({ type: 'reconnected' });
        void refreshUnread();
      })
      .catch(error => {
        if (own !== generation) return;
        report(error);
        retry = setTimeout(() => connect(key), 5000);
      });
    void refreshUnread();
  }

  function init(): void {
    if (initialized) return;
    initialized = true;
    stopContext = watch(context, connect, { immediate: true, flush: 'sync' });
    stopRoute = watch(
      () => router.currentRoute.value.path,
      () => void refreshUnread(),
    );
  }

  onServiceDestroy(() => {
    stopContext?.();
    stopRoute?.();
    disconnect();
    drafts.value = {};
    for (const request of sendRequests.values()) request.abort();
    sendRequests.clear();
    outbox.value = [];
    activeContactId.value = undefined;
    listeners.clear();
  });

  return {
    init,
    enabled,
    connected: computed(() => connected.value),
    unreadMessagesCount: computed(() => unread.value),
    drafts: computed(() => drafts.value),
    setDraft,
    clearConversation,
    outbox: computed(() => outbox.value),
    sendMessage,
    retryMessage: (id: string): void => {
      const item = outbox.value.find(entry => entry.id === id && entry.state === 'failed');
      if (item && context.value) void deliver(item);
    },
    discardMessage: (id: string): void => {
      outbox.value = outbox.value.filter(entry => entry.id !== id || entry.state !== 'failed');
    },
    activeContactId: computed(() => activeContactId.value),
    setActiveContact: (userId: string | undefined): void => {
      activeContactId.value = context.value ? userId : undefined;
    },
    sendOnEnter: computed(() => sendOnEnter.value),
    setSendOnEnter: (enabled: boolean): void => {
      sendOnEnter.value = enabled;
    },
    refreshUnread,
    listenToMessages: (callback: (event: ChatEvent) => void): (() => void) => {
      listeners.add(callback);
      return () => listeners.delete(callback);
    },
  };
});
export type ChatConfigService = ServiceOf<typeof ChatConfigService>;

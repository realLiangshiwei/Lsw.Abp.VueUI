import {
  CHAT_CONNECTION_FACTORY,
  ChatConfigService,
  type ChatEvent,
} from '@lsw-abpvue/chat/config';
import {
  ChatMessageSide,
  ContactService,
  ConversationService,
  type ChatContactDto,
  type ChatMessageDto,
} from '@lsw-abpvue/chat/proxy';
import {
  ABP_INJECTOR_KEY,
  AuthService,
  ConfigStateService,
  createInjector,
  LocalizationService,
  type Injector,
} from '@lsw-abpvue/core';
import { ConfirmationService, ConfirmationStatus } from '@lsw-abpvue/theme-shared';
import { ABP_ROUTER } from '@lsw-abpvue/core/router';
import { plainTheme } from '@lsw-abpvue/theme-shared/testing';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import ChatPage from './ChatPage.vue';

const wrappers: VueWrapper[] = [];
const injectors: Injector[] = [];
afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount());
  injectors.splice(0).forEach(injector => injector.destroy());
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const contacts: ChatContactDto[] = [
  {
    userId: 'alice',
    name: 'Alice',
    hasChatPermission: true,
    lastMessageSide: ChatMessageSide.Receiver,
    lastMessage: 'Hello',
    lastMessageDate: '2026-01-02T00:00:00Z',
    unreadMessageCount: 1,
  },
  {
    userId: 'bob',
    name: 'Bob',
    hasChatPermission: true,
    lastMessageSide: ChatMessageSide.Sender,
    lastMessage: 'Hi',
    lastMessageDate: '2026-01-01T00:00:00Z',
    unreadMessageCount: 0,
  },
];
function message(id: string, text: string, side = ChatMessageSide.Receiver): ChatMessageDto {
  return {
    id,
    message: text,
    messageDate: '2026-01-02T00:00:00Z',
    isRead: false,
    readDate: '',
    side,
  };
}
function deferred<T>() {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>(done => {
    resolve = done;
  });
  return { promise, resolve };
}
async function settle() {
  await flushPromises();
  await nextTick();
}

async function render(
  overrides: {
    contacts?: Partial<ContactService>;
    conversations?: Partial<ConversationService>;
    searching?: boolean;
    selectInitial?: boolean;
  } = {},
) {
  let listener: ((event: ChatEvent) => void) | undefined;
  const currentContacts = contacts.map(item => ({ ...item }));
  const contactService = {
    apiName: 'Chat',
    getContacts: vi.fn(async () => currentContacts.map(item => ({ ...item }))),
    getTotalUnreadMessageCount: vi.fn(async () => 1),
    ...overrides.contacts,
  } satisfies ContactService;
  const conversations = {
    apiName: 'Chat',
    getConversation: vi.fn(async ({ targetUserId }) => ({
      messages: [message('new', `new-${targetUserId}`), message('old', `old-${targetUserId}`)],
    })),
    sendMessage: vi.fn(async ({ message: text }) => message('sent', text, ChatMessageSide.Sender)),
    markConversationAsRead: vi.fn(async ({ targetUserId }) => {
      const contact = currentContacts.find(item => item.userId === targetUserId);
      if (contact) contact.unreadMessageCount = 0;
    }),
    deleteMessage: vi.fn(async () => {}),
    deleteConversation: vi.fn(async () => {}),
    ...overrides.conversations,
  } satisfies ConversationService;
  const injector = createInjector([
    ...plainTheme.providers,
    { provide: ContactService, useValue: contactService },
    { provide: ConversationService, useValue: conversations },
    { provide: AuthService, useValue: { getAccessToken: () => 'test-token' } },
    { provide: ABP_ROUTER, useValue: createRouter({ history: createMemoryHistory(), routes: [] }) },
    {
      provide: CHAT_CONNECTION_FACTORY,
      useValue: () => ({
        on: () => {},
        onreconnected: () => {},
        onclose: () => {},
        start: async () => {},
        stop: async () => {},
      }),
    },
  ]);
  injectors.push(injector);
  const config = injector.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    currentUser: { ...config.snapshot().currentUser, id: 'me', isAuthenticated: true },
    currentTenant: { id: 'tenant-a', isAvailable: true },
    auth: {
      grantedPolicies: { 'Chat.Messaging': true, 'Chat.Searching': overrides.searching !== false },
    },
    features: { values: { 'Chat.Enable': 'true' } },
  });
  vi.spyOn(injector.get(LocalizationService), 't').mockImplementation(value =>
    typeof value === 'string' ? value : value.key,
  );
  vi.spyOn(injector.get(ConfirmationService), 'warn').mockResolvedValue(ConfirmationStatus.confirm);
  const chat = injector.get(ChatConfigService);
  const subscribe = chat.listenToMessages;
  vi.spyOn(chat, 'listenToMessages').mockImplementation(callback => {
    listener = callback;
    return subscribe(callback);
  });
  chat.init();
  const page = mount(ChatPage, { global: { provide: { [ABP_INJECTOR_KEY]: injector } } });
  wrappers.push(page);
  await settle();
  if (overrides.selectInitial !== false) {
    await page.find('.abp-chat__contact-button').trigger('click');
    await settle();
  }
  const button = (name: string) => {
    const found = page.findAll('button').find(item => item.text().includes(name));
    if (!found) throw new TypeError(`Button ${name} not found`);
    return found;
  };
  return {
    page,
    config,
    contactService,
    conversations,
    button,
    emit: (event: ChatEvent) => listener?.(event),
    injector,
  };
}

describe('chat page', () => {
  it('keeps conversations unread until the user chooses one', async () => {
    const { page, conversations } = await render({ selectInitial: false });
    expect(page.find('textarea').exists()).toBe(false);
    expect(conversations.markConversationAsRead).not.toHaveBeenCalled();
    expect(page.text()).toContain('::ChatUi:Welcome');
  });

  it('starts a new chat through a separate people search and returns to recent conversations', async () => {
    const { page, contactService } = await render({ selectInitial: false });
    await page.get('button[aria-label="::ChatUi:NewChat"]').trigger('click');
    await settle();
    expect(page.get('h1').text()).toBe('::ChatUi:NewChat');
    expect(contactService.getContacts).toHaveBeenLastCalledWith(
      expect.objectContaining({ includeOtherContacts: true }),
      expect.anything(),
    );
    await page.get('.abp-chat__contact-button').trigger('click');
    await settle();
    expect(page.get('h1').text()).toBe('::ChatUi:Chats');
    expect(page.find('textarea').exists()).toBe(true);
    expect(contactService.getContacts).toHaveBeenLastCalledWith(
      expect.objectContaining({ includeOtherContacts: false }),
      expect.anything(),
    );
  });

  it('restores the active conversation and its draft after leaving the page', async () => {
    const { page, injector } = await render();
    await page.get('textarea').setValue('saved draft');
    page.unmount();
    const returned = mount(ChatPage, { global: { provide: { [ABP_INJECTOR_KEY]: injector } } });
    wrappers.push(returned);
    await settle();
    expect((returned.get('textarea').element as HTMLTextAreaElement).value).toBe('saved draft');
    expect(returned.text()).toContain('::ChatUi:Draft');
  });

  it('restores a failed first message even when the backend has no recent conversation', async () => {
    const newcomer = {
      ...contacts[0],
      userId: 'newcomer',
      name: 'New person',
      hasChatPermission: true,
      lastMessageSide: ChatMessageSide.Sender,
      unreadMessageCount: 0,
      lastMessage: '',
    };
    const { page, injector } = await render({
      selectInitial: false,
      contacts: {
        getContacts: vi.fn(async input => (input.includeOtherContacts ? [newcomer] : [])),
      },
      conversations: {
        getConversation: vi.fn(async () => ({ messages: [] })),
        sendMessage: vi.fn(async () => {
          throw new TypeError('offline');
        }),
      },
    });
    await page.get('button[aria-label="::ChatUi:NewChat"]').trigger('click');
    await settle();
    await page.get('.abp-chat__contact-button').trigger('click');
    await page.get('textarea').setValue('first hello');
    await page.get('form').trigger('submit');
    await settle();
    expect(page.get('.abp-chat__contact-button').text()).toContain('first hello');
    page.unmount();
    const returned = mount(ChatPage, { global: { provide: { [ABP_INJECTOR_KEY]: injector } } });
    wrappers.push(returned);
    await settle();
    expect(returned.get('h2').text()).toBe('New person');
    expect(returned.get('.abp-chat__send-error').text()).toContain('::ChatUi:Retry');
    expect(returned.get('.abp-chat__bubble').text()).toContain('first hello');
  });

  it('loads conversations in chronological order and marks the selected contact as read', async () => {
    const { page, conversations } = await render();
    const text = page.text();
    expect(text.indexOf('old-alice')).toBeLessThan(text.indexOf('new-alice'));
    expect(text).toContain('Chat::YouHaveAnUnreadMessage');
    expect(conversations.markConversationAsRead).toHaveBeenCalledWith(
      { targetUserId: 'alice' },
      expect.objectContaining({ skipHandleError: true }),
    );
    expect(page.find('input[type="search"]').exists()).toBe(true);
  });

  it('groups messages by day without repeating the date for each message', async () => {
    const { page } = await render({
      conversations: {
        getConversation: vi.fn(async () => ({
          messages: [
            { ...message('third', 'third'), messageDate: '2026-01-03T12:00:00Z' },
            { ...message('second', 'second'), messageDate: '2026-01-02T12:01:00Z' },
            { ...message('first', 'first'), messageDate: '2026-01-02T12:00:00Z' },
          ],
        })),
      },
    });

    expect(page.findAll('.abp-chat__day')).toHaveLength(2);
    expect(page.findAll('.abp-chat__message-footer time')).toHaveLength(3);
  });

  it('does not search other users without the searching permission', async () => {
    const { page, contactService } = await render({ searching: false });
    expect(page.find('button[aria-label="::ChatUi:NewChat"]').exists()).toBe(false);
    expect(contactService.getContacts).toHaveBeenCalledWith(
      expect.objectContaining({ includeOtherContacts: false }),
      expect.anything(),
    );
  });

  it('keeps a draft when returning to the contact list and reopening a conversation', async () => {
    const { page, button } = await render();
    await page.find('textarea').setValue('unfinished message');
    await page.find('button[aria-label="AbpUi::Back"]').trigger('click');
    expect(page.find('textarea').exists()).toBe(false);
    await button('Alice').trigger('click');
    await settle();
    expect((page.find('textarea').element as HTMLTextAreaElement).value).toBe('unfinished message');
  });

  it('explains when the selected contact cannot receive messages', async () => {
    const { page } = await render({
      contacts: {
        getContacts: vi.fn(async () =>
          contacts.slice(0, 1).map(contact => ({ ...contact, hasChatPermission: false })),
        ),
      },
    });
    await page.find('textarea').setValue('hello');
    expect(page.text()).toContain('Chat::Volo.Chat:010004');
    expect(page.find('button[type="submit"]').attributes('disabled')).toBeDefined();
  });

  it('keeps drafts per contact and keeps a failed message available', async () => {
    const { page, button, conversations } = await render({
      conversations: {
        sendMessage: vi.fn(async () => {
          throw new Error('failed');
        }),
      },
    });
    await page.find('textarea').setValue('draft for Alice');
    await button('Bob').trigger('click');
    await settle();
    expect((page.find('textarea').element as HTMLTextAreaElement).value).toBe('');
    await page.find('textarea').setValue('draft for Bob');
    await button('Alice').trigger('click');
    await settle();
    expect((page.find('textarea').element as HTMLTextAreaElement).value).toBe('draft for Alice');
    await page.find('form').trigger('submit');
    await settle();
    expect(conversations.sendMessage).toHaveBeenCalledWith(
      {
        targetUserId: 'alice',
        message: 'draft for Alice',
      },
      expect.objectContaining({ skipHandleError: true }),
    );
    expect(page.text()).toContain('::ChatUi:SendFailed');
    expect(page.text()).toContain('::ChatUi:Retry');
    expect((page.find('textarea').element as HTMLTextAreaElement).value).toBe('');
    await button('Bob').trigger('click');
    await settle();
    expect((page.find('textarea').element as HTMLTextAreaElement).value).toBe('draft for Bob');
  });

  it('does not show an old conversation response after changing tenant', async () => {
    const slow = deferred<{ messages: ChatMessageDto[] }>();
    const getConversation = vi.fn(() => slow.promise);
    const { page, config } = await render({ conversations: { getConversation } });
    config.setState({
      ...config.snapshot(),
      currentTenant: { id: 'tenant-b', isAvailable: true },
      auth: { grantedPolicies: {} },
    });
    slow.resolve({ messages: [message('old-private', 'old private message')] });
    await settle();
    expect(page.text()).not.toContain('old private message');
    expect(page.find('textarea').exists()).toBe(false);
  });

  it('reloads a selected conversation for incoming messages and removes remote deletions', async () => {
    const { page, conversations, emit } = await render();
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'new arrival' } });
    await settle();
    expect(conversations.getConversation).toHaveBeenCalledTimes(2);
    expect(conversations.markConversationAsRead).toHaveBeenCalledTimes(2);
    emit({ type: 'deleteMessage', messageId: 'new' });
    await settle();
    expect(page.text()).not.toContain('new-alice');
    emit({ type: 'deleteConversation', userId: 'alice' });
    await settle();
    expect(page.find('textarea').exists()).toBe(false);
  });

  it('keeps incoming messages unread while the user is choosing a new contact', async () => {
    const { page, conversations, emit } = await render();
    const readCalls = vi.mocked(conversations.markConversationAsRead).mock.calls.length;
    await page.get('button[aria-label="::ChatUi:NewChat"]').trigger('click');
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'while choosing' } });
    await settle();
    expect(conversations.markConversationAsRead).toHaveBeenCalledTimes(readCalls);
  });
});

describe('chat paging and sending', () => {
  it('returns focus to the composer after clicking Send', async () => {
    const { page, conversations } = await render();
    document.body.append(page.element);
    const input = page.get('textarea').element as HTMLTextAreaElement;
    await page.get('textarea').setValue('keep typing');
    const submit = page.get('button[type="submit"]').element as HTMLButtonElement;
    submit.focus();
    submit.click();
    await settle();
    expect(conversations.sendMessage).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('');
  });

  it('keeps the Enter to send preference collapsed beside the composer', async () => {
    const { page, conversations } = await render();
    const options = page.get('form details');
    expect(options.attributes('open')).toBeUndefined();
    await options.get('summary').trigger('click');
    const preference = page.get('form input[type="checkbox"]');
    await preference.setValue(false);
    await page.get('textarea').setValue('a new line');
    await page.get('textarea').trigger('keydown.enter');
    expect(conversations.sendMessage).not.toHaveBeenCalled();
    await page.get('textarea').trigger('keydown.enter', { ctrlKey: true });
    expect(conversations.sendMessage).toHaveBeenCalledTimes(1);
  });

  it('follows an outgoing message after its asynchronous confirmation changes the layout', async () => {
    const confirmation = deferred<ChatMessageDto>();
    const { page } = await render({
      conversations: { sendMessage: vi.fn(() => confirmation.promise) },
    });
    const box = page.get('.abp-chat__messages').element as HTMLElement;
    Object.defineProperties(box, {
      scrollHeight: {
        get: () => (box.querySelector('[aria-label="::ChatUi:Sent"]') ? 2300 : 1800),
        configurable: true,
      },
      clientHeight: { value: 400, configurable: true },
    });
    box.scrollTop = 300;
    await page.get('.abp-chat__messages').trigger('scroll');
    await page.get('textarea').setValue('outgoing message');
    await page.get('form').trigger('submit');
    await settle();
    confirmation.resolve(message('confirmed', 'outgoing message', ChatMessageSide.Sender));
    await settle();
    expect(box.scrollTop).toBe(2300);
  });

  it('preserves a deliberate scroll away while an outgoing message is being confirmed', async () => {
    const confirmation = deferred<ChatMessageDto>();
    const { page } = await render({
      conversations: { sendMessage: vi.fn(() => confirmation.promise) },
    });
    const box = page.get('.abp-chat__messages').element as HTMLElement;
    Object.defineProperties(box, {
      scrollHeight: { value: 1800, configurable: true },
      clientHeight: { value: 400, configurable: true },
    });
    await page.get('textarea').setValue('outgoing message');
    await page.get('form').trigger('submit');
    await settle();
    box.scrollTop = 300;
    await page.get('.abp-chat__messages').trigger('scroll');
    confirmation.resolve(message('confirmed', 'outgoing message', ChatMessageSide.Sender));
    await settle();
    expect(box.scrollTop).toBe(300);
  });

  it('follows incoming messages in a hidden tab without marking them as read', async () => {
    let arrived = false;
    const { page, conversations, emit } = await render({
      conversations: {
        getConversation: vi.fn(async () => ({
          messages: arrived
            ? [message('arrival', 'new arrival'), message('existing', 'existing message')]
            : [message('existing', 'existing message')],
        })),
      },
    });
    const box = page.get('.abp-chat__messages').element as HTMLElement;
    Object.defineProperties(box, {
      scrollHeight: {
        get: () => (box.textContent?.includes('new arrival') ? 1880 : 1800),
        configurable: true,
      },
      clientHeight: { value: 400, configurable: true },
    });
    box.scrollTop = 1400;
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    const readCalls = vi.mocked(conversations.markConversationAsRead).mock.calls.length;
    arrived = true;
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'new arrival' } });
    await settle();
    expect(page.text()).toContain('new arrival');
    expect(box.scrollTop).toBe(1880);
    expect(conversations.markConversationAsRead).toHaveBeenCalledTimes(readCalls);
  });

  it('shows consecutive outgoing messages immediately without blocking the composer', async () => {
    const first = deferred<ChatMessageDto>();
    const second = deferred<ChatMessageDto>();
    const sendMessage = vi.fn((input: { message: string }) =>
      input.message === 'first outgoing' ? first.promise : second.promise,
    );
    const { page } = await render({ conversations: { sendMessage } });
    await page.get('textarea').setValue('first outgoing');
    await page.get('form').trigger('submit');
    expect((page.get('textarea').element as HTMLTextAreaElement).value).toBe('');
    await page.get('textarea').setValue('second outgoing');
    await page.get('form').trigger('submit');
    expect(sendMessage).toHaveBeenCalledTimes(2);
    expect(page.text()).toContain('first outgoing');
    expect(page.text()).toContain('second outgoing');
    second.resolve(message('second-id', 'second outgoing', ChatMessageSide.Sender));
    first.resolve(message('first-id', 'first outgoing', ChatMessageSide.Sender));
    await settle();
    expect(
      page.findAll('.abp-chat__bubble').filter(item => item.text().includes('first outgoing')),
    ).toHaveLength(1);
  });

  it('retries a failed message in its original conversation after switching away', async () => {
    let failed = true;
    const sendMessage = vi.fn(async () => {
      if (failed) throw new TypeError('offline');
      return message('retried', 'retry me', ChatMessageSide.Sender);
    });
    const { page, button } = await render({ conversations: { sendMessage } });
    await page.get('textarea').setValue('retry me');
    await page.get('form').trigger('submit');
    await settle();
    await button('Bob').trigger('click');
    await settle();
    await button('Alice').trigger('click');
    await settle();
    failed = false;
    await button('::ChatUi:Retry').trigger('click');
    await settle();
    expect(sendMessage).toHaveBeenCalledTimes(2);
    expect(page.text()).not.toContain('::ChatUi:SendFailed');
    expect(
      page.findAll('.abp-chat__bubble').filter(item => item.text().includes('retry me')),
    ).toHaveLength(1);
  });

  it('keeps older messages and the reading position when a new message arrives', async () => {
    const initial = Array.from({ length: 50 }, (_, index) =>
      message(`message-${index}`, `text-${index}`),
    );
    const latest = message('new-arrival', 'new arrival');
    let refreshed = false;
    const getConversation = vi.fn(async () => ({
      messages: refreshed ? [latest, ...initial.slice(0, 49)] : initial,
    }));
    const { page, conversations, emit } = await render({ conversations: { getConversation } });
    const box = page.get('.abp-chat__messages').element as HTMLElement;
    Object.defineProperties(box, {
      scrollHeight: { value: 1800, configurable: true },
      clientHeight: { value: 400, configurable: true },
    });
    box.scrollTop = 300;
    const readCalls = vi.mocked(conversations.markConversationAsRead).mock.calls.length;
    refreshed = true;
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'new arrival' } });
    await settle();

    expect(page.text()).toContain('text-49');
    expect(page.text()).toContain('new arrival');
    expect(box.scrollTop).toBe(300);
    expect(conversations.markConversationAsRead).toHaveBeenCalledTimes(readCalls);
    await page.get('button[aria-label="::ChatUi:JumpToLatest"]').trigger('click');
    await settle();
    expect(box.scrollTop).toBe(1800);
    expect(conversations.markConversationAsRead).toHaveBeenCalledTimes(readCalls + 1);
  });

  it('finishes loading older messages before refreshing a new arrival', async () => {
    const initial = Array.from({ length: 50 }, (_, index) =>
      message(`message-${index}`, `text-${index}`),
    );
    const older = deferred<{ messages: ChatMessageDto[] }>();
    let refreshed = false;
    const getConversation = vi.fn(async (input: { skipCount?: number | undefined }) => {
      if (input.skipCount) return older.promise;
      return {
        messages: refreshed ? [message('new', 'new arrival'), ...initial.slice(0, 49)] : initial,
      };
    });
    const { page, emit } = await render({ conversations: { getConversation } });
    await page.find('.abp-chat__messages').trigger('scroll');
    refreshed = true;
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'new arrival' } });
    older.resolve({ messages: [message('older', 'older message')] });
    await settle();

    expect(page.text()).toContain('older message');
    expect(page.text()).toContain('new arrival');
  });

  it('fills the gap after reconnecting when more than one page of messages arrived', async () => {
    const original = message('original', 'previous message');
    const missed = Array.from({ length: 60 }, (_, index) =>
      message(`missed-${index}`, `missed message ${index}`),
    );
    let disconnected = false;
    const getConversation = vi.fn(async (input: { skipCount?: number | undefined }) => ({
      messages: disconnected
        ? [...missed, original].slice(input.skipCount ?? 0, (input.skipCount ?? 0) + 50)
        : [original],
    }));
    const { page, emit } = await render({ conversations: { getConversation } });
    disconnected = true;
    emit({ type: 'reconnected' });
    await settle();

    expect(getConversation).toHaveBeenCalledWith(
      expect.objectContaining({ skipCount: 50, maxResultCount: 50 }),
      expect.anything(),
    );
    expect(page.text()).toContain('previous message');
    expect(page.text()).toContain('missed message 59');
    expect(page.text()).toContain('missed message 0');
  });

  it('loads older messages when the conversation is scrolled to the top', async () => {
    const newest = Array.from({ length: 50 }, (_, index) =>
      message(`new-${index}`, `message-${index}`),
    );
    const getConversation = vi.fn(async (input: { skipCount?: number | undefined }) => ({
      messages: input.skipCount ? [message('older', 'older message')] : newest,
    }));
    const { page, conversations } = await render({ conversations: { getConversation } });
    await page.find('.abp-chat__messages').trigger('scroll');
    await settle();
    expect(conversations.getConversation).toHaveBeenLastCalledWith(
      expect.objectContaining({ targetUserId: 'alice', skipCount: 50, maxResultCount: 50 }),
      expect.anything(),
    );
    expect(page.text()).toContain('older message');
    await page.find('.abp-chat__messages').trigger('scroll');
    await settle();
    expect(conversations.getConversation).toHaveBeenCalledTimes(2);
  });

  it('sends on Enter and keeps Shift+Enter available for a newline', async () => {
    const { page, conversations } = await render();
    await page.find('textarea').setValue('hello');
    await page.find('textarea').trigger('keydown.enter', { shiftKey: true });
    expect(conversations.sendMessage).not.toHaveBeenCalled();
    await page.find('textarea').trigger('keydown.enter');
    await settle();
    expect(conversations.sendMessage).toHaveBeenCalledWith(
      {
        targetUserId: 'alice',
        message: 'hello',
      },
      expect.anything(),
    );
    expect(page.text()).toContain('hello');
    expect(page.text()).not.toContain('Chat::YouHaveAnUnreadMessage');
    expect((page.find('textarea').element as HTMLTextAreaElement).value).toBe('');
  });

  it('requests matching contacts when search is allowed', async () => {
    const { page, contactService } = await render();
    await page.get('button[aria-label="::ChatUi:NewChat"]').trigger('click');
    await page.find('input[type="search"]').setValue('Bob');
    await new Promise(resolve => setTimeout(resolve, 350));
    await settle();
    expect(contactService.getContacts).toHaveBeenLastCalledWith(
      { filter: 'Bob', includeOtherContacts: true },
      expect.anything(),
    );
  });
});

describe('chat boundaries', () => {
  it('clears the outbox and ignores a completed send after the tenant changes', async () => {
    const pending = deferred<ChatMessageDto>();
    const { page, config, injector } = await render({
      conversations: { sendMessage: vi.fn(() => pending.promise) },
    });
    await page.get('textarea').setValue('private pending text');
    await page.get('form').trigger('submit');
    expect(injector.get(ChatConfigService).outbox.value).toHaveLength(1);
    config.setState({
      ...config.snapshot(),
      currentTenant: { id: 'tenant-b', isAvailable: true },
      auth: { grantedPolicies: {} },
    });
    pending.resolve(message('old-sent', 'private pending text', ChatMessageSide.Sender));
    await settle();
    expect(injector.get(ChatConfigService).outbox.value).toEqual([]);
    expect(injector.get(ChatConfigService).drafts.value).toEqual({});
    expect(page.text()).not.toContain('private pending text');
  });

  it('does not restore a stale unread count after a read receipt', async () => {
    const stale = deferred<ChatContactDto[]>();
    const read = deferred<void>();
    let pending = false;
    const getContacts = vi.fn(async () =>
      pending ? stale.promise : contacts.map(item => ({ ...item, unreadMessageCount: 0 })),
    );
    const { page, emit } = await render({
      contacts: { getContacts },
      conversations: { markConversationAsRead: vi.fn(() => read.promise) },
    });
    pending = true;
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'new' } });
    pending = false;
    read.resolve();
    await settle();
    stale.resolve(contacts.map(item => ({ ...item })));
    await settle();
    expect(page.find('.abp-chat__contact--selected .badge').exists()).toBe(false);
  });

  it('discards an old contact search as soon as the filter changes', async () => {
    const stale = deferred<ChatContactDto[]>();
    const getContacts = vi.fn(async (input: { filter?: string | undefined }) => {
      if (input.filter === 'old') return stale.promise;
      return contacts.map(item => ({ ...item }));
    });
    const { page } = await render({ contacts: { getContacts } });
    const search = page.find('input[type="search"]');
    await search.setValue('old');
    await new Promise(resolve => setTimeout(resolve, 350));
    await search.setValue('new');
    const first = contacts[0];
    if (!first) throw new TypeError('The contact fixture is empty.');
    stale.resolve([{ ...first, userId: 'stale', name: 'Stale result' }]);
    await settle();
    expect(page.text()).not.toContain('Stale result');
    await new Promise(resolve => setTimeout(resolve, 350));
    await settle();
    expect(getContacts).toHaveBeenLastCalledWith(
      { filter: 'new', includeOtherContacts: false },
      expect.anything(),
    );
  });

  it('limits message deletion to the configured period and sender', async () => {
    const sent = {
      ...message('sent', 'recent', ChatMessageSide.Sender),
      messageDate: new Date().toISOString(),
    };
    const received = { ...message('received', 'received'), messageDate: sent.messageDate };
    const expired = {
      ...message('expired', 'expired', ChatMessageSide.Sender),
      messageDate: new Date(Date.now() - 120_000).toISOString(),
    };
    const { page, config, conversations } = await render({
      conversations: {
        getConversation: vi.fn(async () => ({ messages: [sent, received, expired] })),
      },
    });
    config.setState({
      ...config.snapshot(),
      setting: {
        values: {
          'Volo.Chat.Messaging.DeletingMessages': 'EnabledWithDeletionPeriod',
          'Volo.Chat.Messaging.MessageDeletionPeriod': '60',
          'Volo.Chat.Messaging.DeletingConversations': 'Enabled',
        },
      },
    });
    await settle();
    const deletes = page
      .findAll('button')
      .filter(button => button.text() === '::ChatUi:DeleteMessage');
    expect(deletes).toHaveLength(1);
    await deletes[0]?.trigger('click');
    await settle();
    expect(conversations.deleteMessage).toHaveBeenCalledWith({
      targetUserId: 'alice',
      messageId: 'sent',
    });
    expect(page.text()).not.toContain('recent');
    expect(page.text()).toContain('expired');
  });
});

describe('chat message consistency', () => {
  it.each(['initial', 'older'] as const)(
    'ignores remote deletions while an %s history request finishes',
    async mode => {
      const stale = deferred<{ messages: ChatMessageDto[] }>();
      const { page, emit } = await render({
        conversations: {
          getConversation: vi.fn(async input =>
            mode === 'initial' || input.skipCount
              ? stale.promise
              : {
                  messages: Array.from({ length: 50 }, (_, i) => message(`item-${i}`, `item-${i}`)),
                },
          ),
        },
      });
      if (mode === 'older') await page.get('.abp-chat__messages').trigger('scroll');
      emit({ type: 'deleteMessage', messageId: 'removed' });
      stale.resolve({
        messages: [message('removed', 'removed message'), message('kept', 'kept message')],
      });
      await settle();
      expect(page.text()).toContain('kept message');
      expect(page.text()).not.toContain('removed message');
    },
  );

  it('does not restore a deleted message from an already running refresh', async () => {
    const stale = deferred<{ messages: ChatMessageDto[] }>();
    let calls = 0;
    const snapshot = [message('new', 'new-alice'), message('old', 'old-alice')];
    const { page, emit } = await render({
      conversations: {
        getConversation: vi.fn(async () =>
          ++calls === 1 ? { messages: snapshot } : stale.promise,
        ),
      },
    });
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'incoming' } });
    emit({ type: 'deleteMessage', messageId: 'old' });
    await settle();
    expect(page.text()).not.toContain('old-alice');
    stale.resolve({ messages: snapshot });
    await settle();
    expect(page.text()).not.toContain('old-alice');
  });

  it('does not restore a local deletion from an already running refresh', async () => {
    const stale = deferred<{ messages: ChatMessageDto[] }>();
    let calls = 0;
    const snapshot = [
      message('new', 'new-alice'),
      message('old', 'old-alice', ChatMessageSide.Sender),
    ];
    const { page, emit, conversations } = await render({
      conversations: {
        getConversation: vi.fn(async () =>
          ++calls === 1 ? { messages: snapshot } : stale.promise,
        ),
      },
    });
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'incoming' } });
    const remove = page
      .findAll('button')
      .find(button => button.text() === '::ChatUi:DeleteMessage');
    if (!remove) throw new TypeError('Delete message action unavailable');
    await remove.trigger('click');
    await settle();
    expect(conversations.deleteMessage).toHaveBeenCalledWith({
      targetUserId: 'alice',
      messageId: 'old',
    });
    expect(page.text()).not.toContain('old-alice');
    stale.resolve({ messages: snapshot });
    await settle();
    expect(page.text()).not.toContain('old-alice');
  });

  it('clears failed outgoing messages when the conversation is deleted without a live echo', async () => {
    let deleted = false;
    const { page, conversations } = await render({
      contacts: {
        getContacts: vi.fn(async () =>
          contacts.filter(item => !deleted || item.userId !== 'alice').map(item => ({ ...item })),
        ),
      },
      conversations: {
        sendMessage: vi.fn(async () => {
          throw new TypeError('offline');
        }),
        deleteConversation: vi.fn(async () => {
          deleted = true;
        }),
      },
    });
    await page.get('textarea').setValue('failed outgoing');
    await page.get('form').trigger('submit');
    await settle();
    await page.get('.abp-chat__conversation-header summary').trigger('click');
    const remove = page
      .findAll('button')
      .find(button => button.text().includes('::ChatUi:DeleteConversation'));
    if (!remove) throw new TypeError('Delete conversation action unavailable');
    await remove.trigger('click');
    await settle();
    expect(conversations.deleteConversation).toHaveBeenCalledWith({ targetUserId: 'alice' });
    expect(
      page.findAll('.abp-chat__contact-button').some(button => button.text().includes('Alice')),
    ).toBe(false);
  });

  it('cancels an outgoing request and ignores its late confirmation after deleting the conversation', async () => {
    const pending = deferred<ChatMessageDto>();
    let deleted = false;
    const { page, conversations } = await render({
      contacts: {
        getContacts: vi.fn(async () =>
          contacts.filter(item => !deleted || item.userId !== 'alice'),
        ),
      },
      conversations: {
        sendMessage: vi.fn(() => pending.promise),
        deleteConversation: vi.fn(async () => {
          deleted = true;
        }),
      },
    });
    await page.get('textarea').setValue('still sending');
    await page.get('form').trigger('submit');
    await settle();
    const signal = vi.mocked(conversations.sendMessage).mock.calls[0]?.[1]?.signal;
    const remove = page
      .findAll('button')
      .find(button => button.text() === '::ChatUi:DeleteConversation');
    if (!remove) throw new TypeError('Delete conversation action unavailable');
    await remove.trigger('click');
    await settle();
    expect(signal?.aborted).toBe(true);
    pending.resolve(message('late', 'still sending', ChatMessageSide.Sender));
    await settle();
    expect(page.text()).not.toContain('still sending');
    expect(
      page.findAll('.abp-chat__contact-button').some(button => button.text().includes('Alice')),
    ).toBe(false);
  });

  it('keeps missed messages before a more recent local send when refreshing', async () => {
    const dated = (id: string, time: string, side = ChatMessageSide.Receiver) => ({
      ...message(id, id, side),
      messageDate: time,
    });
    const original = dated('original', '2026-01-02T10:00:00Z');
    const missed = dated('missed', '2026-01-02T10:01:00Z');
    const local = dated('local-send', '2026-01-02T10:02:00Z', ChatMessageSide.Sender);
    const newest = dated('newest', '2026-01-02T10:03:00Z');
    let refresh = false;
    const { page, emit } = await render({
      conversations: {
        getConversation: vi.fn(async () => ({
          messages: refresh ? [newest, local, missed, original] : [original],
        })),
        sendMessage: vi.fn(async () => local),
      },
    });
    await page.get('textarea').setValue('local-send');
    await page.get('form').trigger('submit');
    await settle();
    refresh = true;
    emit({ type: 'message', message: { senderUserId: 'alice', text: 'newest' } });
    await settle();
    expect(page.findAll('.abp-chat__bubble p').map(item => item.text())).toEqual([
      'original',
      'missed',
      'local-send',
      'newest',
    ]);
  });
});

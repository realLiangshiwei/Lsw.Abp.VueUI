<template>
  <main
    v-if="allowed"
    ref="pageRoot"
    class="abp-chat"
    :class="{ 'abp-chat--conversation-open': selected && !newChat }"
    :aria-label="localization.t('::ChatUi:Chats')"
    @keydown="onKeydown"
  >
    <aside
      ref="contactsPanel"
      class="abp-chat__contacts"
      tabindex="-1"
      :aria-label="localization.t('::ChatUi:Chats')"
    >
      <header class="abp-chat__contacts-header">
        <button
          v-if="newChat"
          type="button"
          class="abp-chat__icon-button"
          :aria-label="localization.t('AbpUi::Back')"
          @click="closeNewChat"
        >
          <i class="bi bi-arrow-left" aria-hidden="true" />
        </button>
        <h1>{{ localization.t(newChat ? '::ChatUi:NewChat' : '::ChatUi:Chats') }}</h1>
        <button
          v-if="canSearch && !newChat"
          type="button"
          class="abp-chat__icon-button abp-chat__new"
          :title="localization.t('::ChatUi:NewChat')"
          :aria-label="localization.t('::ChatUi:NewChat')"
          @click="startConversation"
        >
          <i class="bi bi-pencil-square" aria-hidden="true" />
        </button>
      </header>
      <div class="abp-chat__search">
        <i class="bi bi-search" aria-hidden="true" />
        <input
          ref="searchInput"
          v-model="filter"
          type="search"
          :placeholder="localization.t(newChat ? '::ChatUi:SearchPeople' : '::ChatUi:SearchChats')"
          :aria-label="localization.t(newChat ? '::ChatUi:SearchPeople' : '::ChatUi:SearchChats')"
          aria-keyshortcuts="Control+k Meta+k"
        />
      </div>
      <div class="abp-chat__contacts-list">
        <div v-if="contactsLoading && !orderedContacts.length" class="abp-chat__list-state">
          <AbpSpinner />
        </div>
        <div v-else-if="contactsFailed" class="abp-chat__list-state" role="alert">
          <p>{{ localization.t('AbpUi::ErrorLoadingDatatable') }}</p>
          <AbpButton variant="secondary" @click="loadContacts()">{{
            localization.t('AbpUi::Refresh')
          }}</AbpButton>
        </div>
        <template v-else>
          <div v-if="!orderedContacts.length" class="abp-chat__list-state">
            <i class="bi bi-chat-square" aria-hidden="true" />
            <p>
              {{ localization.t(filter || newChat ? '::ChatUi:NoMatches' : '::ChatUi:NoChats') }}
            </p>
            <AbpButton
              v-if="canSearch && !newChat && !filter"
              variant="link"
              @click="startConversation"
              >{{ localization.t('::ChatUi:NewChat') }}</AbpButton
            >
          </div>
          <button
            v-for="contact in orderedContacts"
            :key="contact.userId"
            type="button"
            class="abp-chat__contact-button"
            :class="{
              'abp-chat__contact--selected': selected?.userId === contact.userId && !newChat,
              'abp-chat__contact--unread': contact.unreadMessageCount,
            }"
            :aria-current="selected?.userId === contact.userId && !newChat ? 'true' : undefined"
            @click="selectContact(contact)"
            @keydown.down.prevent="moveContactFocus($event, 1)"
            @keydown.up.prevent="moveContactFocus($event, -1)"
          >
            <span class="abp-chat__avatar" aria-hidden="true">{{ initials(contact) }}</span>
            <span class="abp-chat__contact-text">
              <span class="abp-chat__contact-line"
                ><strong>{{ contactName(contact) }}</strong
                ><time
                  v-if="!newChat && contact.lastMessageDate"
                  :datetime="contact.lastMessageDate"
                  >{{ formatContactDate(contact.lastMessageDate) }}</time
                ></span
              >
              <span class="abp-chat__contact-line">
                <span v-if="newChat" class="abp-chat__preview">{{
                  contact.username ? `@${contact.username}` : ''
                }}</span>
                <span
                  v-else
                  class="abp-chat__preview"
                  :class="{ 'abp-chat__preview--draft': drafts[contact.userId] }"
                  ><template v-if="drafts[contact.userId]"
                    ><span>{{ localization.t('::ChatUi:Draft') }}: </span
                    >{{ drafts[contact.userId]?.text }}</template
                  ><template v-else>{{ contact.lastMessage }}</template></span
                >
                <span v-if="!newChat && contact.unreadMessageCount" class="badge">{{
                  contact.unreadMessageCount
                }}</span>
              </span>
            </span>
          </button>
        </template>
      </div>
    </aside>
    <section class="abp-chat__conversation">
      <template v-if="selected">
        <header class="abp-chat__conversation-header">
          <button
            type="button"
            class="abp-chat__icon-button abp-chat__back"
            :aria-label="localization.t('AbpUi::Back')"
            @click="showContacts"
          >
            <i class="bi bi-arrow-left" aria-hidden="true" />
          </button>
          <span class="abp-chat__avatar" aria-hidden="true">{{ initials(selected) }}</span>
          <div class="abp-chat__conversation-name">
            <h2>{{ contactName(selected) }}</h2>
            <span v-if="selected.username && selected.username !== contactName(selected)"
              >@{{ selected.username }}</span
            >
          </div>
          <span v-if="!chat.connected.value" class="abp-chat__connection" role="status">{{
            localization.t('::ChatUi:Reconnecting')
          }}</span>
          <details
            v-if="selected.lastMessage && canDeleteConversation"
            :name="menuGroup"
            class="abp-chat__actions"
            @toggle="positionActions"
          >
            <summary class="abp-chat__icon-button" :aria-label="localization.t('AbpUi::Actions')">
              <i class="bi bi-three-dots-vertical" aria-hidden="true" />
            </summary>
            <div class="abp-chat__action-menu">
              <button type="button" class="abp-chat__danger" @click="deleteConversation(selected)">
                <i class="bi bi-trash" aria-hidden="true" />{{
                  localization.t('::ChatUi:DeleteConversation')
                }}
              </button>
            </div>
          </details>
        </header>
        <div class="abp-chat__timeline">
          <div
            ref="chatBox"
            class="abp-chat__messages"
            tabindex="0"
            :aria-label="contactName(selected)"
            @scroll="onScroll"
          >
            <div v-if="messagesLoading && !messages.length" class="abp-chat__list-state">
              <AbpSpinner />
            </div>
            <div v-if="messagesFailed" class="abp-chat__list-state" role="alert">
              <p>{{ localization.t('AbpUi::ErrorLoadingDatatable') }}</p>
              <AbpButton variant="secondary" @click="loadConversation()">{{
                localization.t('AbpUi::Refresh')
              }}</AbpButton>
            </div>
            <p
              v-if="!messages.length && !messagesLoading && !messagesFailed"
              class="abp-chat__message-empty"
            >
              {{ localization.t('Chat::NoMessageYet') }}
            </p>
            <ol v-if="messages.length" class="abp-chat__message-list">
              <template v-for="(item, index) in messages" :key="item.id">
                <li v-if="startsDay(item, messages[index - 1])" class="abp-chat__day">
                  <time :datetime="item.messageDate">{{ formatDay(item.messageDate) }}</time>
                </li>
                <li
                  v-if="unreadAtOpen && index === Math.max(0, messages.length - unreadAtOpen)"
                  class="abp-chat__unread"
                >
                  <span>{{
                    unreadAtOpen === 1
                      ? localization.t('Chat::YouHaveAnUnreadMessage')
                      : localization.t('Chat::YouHave{0}UnreadMessages', unreadAtOpen)
                  }}</span>
                </li>
                <li
                  class="abp-chat__message-row"
                  :class="{
                    'abp-chat__message--sent': item.side === ChatMessageSide.Sender,
                    'abp-chat__message--grouped': followsMessage(item, messages[index - 1]),
                  }"
                >
                  <div
                    class="abp-chat__bubble"
                    :class="{
                      'abp-chat__bubble--failed': isOutgoing(item) && item.state === 'failed',
                    }"
                  >
                    <p>{{ item.message }}</p>
                    <div class="abp-chat__message-footer">
                      <i
                        v-if="isOutgoing(item) && item.state === 'sending'"
                        class="bi bi-clock"
                        :aria-label="localization.t('::ChatUi:Sending')"
                      /><time :datetime="item.messageDate" :title="formatDate(item.messageDate)">{{
                        formatTime(item.messageDate)
                      }}</time>
                      <i
                        v-if="item.side === ChatMessageSide.Sender && !isOutgoing(item)"
                        class="bi bi-check2"
                        :aria-label="localization.t('::ChatUi:Sent')"
                        :title="localization.t('::ChatUi:Sent')"
                      />
                    </div>
                    <div
                      v-if="isOutgoing(item) && item.state === 'failed'"
                      class="abp-chat__send-error"
                      role="status"
                    >
                      <span>{{ item.error || localization.t('::ChatUi:SendFailed') }}</span>
                      <div>
                        <button type="button" @click="chat.retryMessage(item.id)">
                          {{ localization.t('::ChatUi:Retry') }}</button><button
                          type="button"
                          @click="chat.discardMessage(item.id)"
                        >
                          {{ localization.t('AbpUi::Close') }}
                        </button>
                      </div>
                    </div>
                  </div>
                  <details
                    :name="menuGroup"
                    class="abp-chat__actions abp-chat__message-actions"
                    @toggle="positionActions"
                  >
                    <summary
                      class="abp-chat__icon-button"
                      :aria-label="localization.t('AbpUi::Actions')"
                    >
                      <i class="bi bi-three-dots" aria-hidden="true" />
                    </summary>
                    <div class="abp-chat__action-menu">
                      <button type="button" @click="copyMessage(item)">
                        <i class="bi bi-copy" aria-hidden="true" />{{
                          localization.t('::ChatUi:Copy')
                        }}</button
                      ><button
                        v-if="mayDelete(item)"
                        type="button"
                        class="abp-chat__danger"
                        :disabled="deleting"
                        @click="deleteMessage(item)"
                      >
                        <i class="bi bi-trash" aria-hidden="true" />{{
                          localization.t('::ChatUi:DeleteMessage')
                        }}
                      </button>
                    </div>
                  </details>
                </li>
              </template>
            </ol>
          </div>
          <div v-if="messagesLoading && messages.length" class="abp-chat__loading-older">
            <AbpSpinner />
          </div>
          <button
            v-if="hasNewMessages || !nearEnd"
            type="button"
            class="abp-chat__jump"
            :aria-label="localization.t('::ChatUi:JumpToLatest')"
            @click="jumpToLatest"
          >
            <span v-if="hasNewMessages">{{ localization.t('Chat::NewChatMessage') }}</span><i
              class="bi bi-arrow-down"
              aria-hidden="true"
            />
          </button>
        </div>
        <form class="abp-chat__composer" @submit.prevent="send">
          <div class="abp-chat__compose-box">
            <textarea
              ref="messageInput"
              v-model="message"
              rows="1"
              :placeholder="localization.t('Chat::TypeMessage')"
              :aria-label="localization.t('Chat::TypeMessage')"
              :maxlength="4096"
              @keydown.enter="sendWithEnter"
            /><button
              type="submit"
              class="abp-chat__send"
              :aria-label="localization.t('Chat::Send')"
              :title="localization.t('Chat::Send')"
              :disabled="!message.trim() || !selected.hasChatPermission"
            >
              <i class="bi bi-send-fill" aria-hidden="true" />
            </button>
          </div>
          <p v-if="!selected.hasChatPermission" class="abp-chat__permission">
            {{ localization.t('Chat::Volo.Chat:010004') }}
          </p>
          <div class="abp-chat__composer-meta">
            <span>{{
              localization.t(
                sendOnEnter ? '::ChatUi:ShiftEnterNewLine' : '::ChatUi:CtrlEnterToSend',
              )
            }}</span>
            <details :name="menuGroup" class="abp-chat__actions" @toggle="positionActions">
              <summary
                class="abp-chat__icon-button"
                :aria-label="localization.t('::ChatUi:EnterToSend')"
                :title="localization.t('::ChatUi:EnterToSend')"
              >
                <i class="bi bi-sliders2" aria-hidden="true" />
              </summary>
              <div class="abp-chat__action-menu">
                <label
                  ><input v-model="sendOnEnter" type="checkbox" />{{
                    localization.t('::ChatUi:EnterToSend')
                  }}</label
                >
              </div>
            </details>
          </div>
        </form>
      </template>
      <div v-else class="abp-chat__empty">
        <span class="abp-chat__empty-icon" aria-hidden="true"
          ><i class="bi bi-chat-square-heart"
        /></span>
        <h2>{{ localization.t('::ChatUi:Welcome') }}</h2>
        <p>{{ localization.t('::ChatUi:WelcomeHint') }}</p>
        <AbpButton v-if="canSearch" variant="primary" @click="startConversation">{{
          localization.t('::ChatUi:NewChat')
        }}</AbpButton>
      </div>
    </section>
  </main>
</template>
<script setup lang="ts">
import {
  ChatConfigService,
  ChatPolicyNames,
  type ChatEvent,
  type ChatOutgoingMessage,
} from '@lsw-abpvue/chat/config';
import {
  ChatMessageSide,
  ContactService,
  ConversationService,
  type ChatContactDto,
  type ChatMessageDto,
} from '@lsw-abpvue/chat/proxy';
import {
  ConfigStateService,
  DocumentService,
  WindowService,
  inject,
  useLocalization,
  usePermission,
} from '@lsw-abpvue/core';
import {
  AbpButton,
  AbpSpinner,
  ConfirmationStatus,
  useConfirmation,
  ToasterService,
} from '@lsw-abpvue/theme-shared';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';

const chat = inject(ChatConfigService);
const contactService = inject(ContactService);
const conversationService = inject(ConversationService);
const config = inject(ConfigStateService);
const permission = usePermission();
const localization = useLocalization();
const confirmation = useConfirmation();
const documentService = inject(DocumentService);
const platform = inject(WindowService);
const toaster = inject(ToasterService);
const pageRoot = ref<HTMLElement>();
const menuGroup = useId();
const allowed = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    chat.enabled.value &&
    permission.isGranted<string>(ChatPolicyNames.Messaging),
);
const canSearch = computed(
  () => allowed.value && permission.isGranted<string>(ChatPolicyNames.Searching),
);
const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    allowed.value,
    canSearch.value,
  ]),
);
const settings = computed(() => config.snapshot().setting.values);
const deletingMessages = computed(
  () => settings.value['Volo.Chat.Messaging.DeletingMessages'] ?? 'Enabled',
);
const canDeleteConversation = computed(
  () =>
    deletingMessages.value === 'Enabled' &&
    (settings.value['Volo.Chat.Messaging.DeletingConversations'] ?? 'Enabled') === 'Enabled',
);
const contacts = ref<ChatContactDto[]>([]);
const selected = ref<ChatContactDto>();
const history = ref<ChatMessageDto[]>([]);
const deletedMessageIds = new Set<string>();
const outgoing = computed(() =>
  chat.outbox.value.filter(item => item.contact.userId === selected.value?.userId),
);
const messages = computed(() => {
  const result: (ChatMessageDto | ChatOutgoingMessage)[] = [...history.value];
  for (const item of outgoing.value) {
    const index = result.findIndex(existing => existing.messageDate > item.messageDate);
    if (index < 0) result.push(item);
    else result.splice(index, 0, item);
  }
  return result;
});
const unreadAtOpen = ref(0);
const filter = ref('');
const newChat = ref(false);
const contactsLoading = ref(false);
const contactsFailed = ref(false);
const messagesLoading = ref(false);
const refreshing = ref(false);
const messagesFailed = ref(false);
const hasNewMessages = ref(false);
const nearEnd = ref(true);
const allMessagesLoaded = ref(false);
const deleting = ref(false);
const sendOnEnter = computed({
  get: () => chat.sendOnEnter.value,
  set: value => chat.setSendOnEnter(value),
});
const drafts = chat.drafts;
const chatBox = ref<HTMLElement>();
const contactsPanel = ref<HTMLElement>();
const searchInput = ref<HTMLInputElement>();
const messageInput = ref<HTMLTextAreaElement>();
const message = computed({
  get: () => (selected.value ? (drafts.value[selected.value.userId]?.text ?? '') : ''),
  set: value => {
    if (selected.value) chat.setDraft(selected.value.userId, value, selected.value);
  },
});
const orderedContacts = computed(() => {
  const list = new Map(contacts.value.map(contact => [contact.userId, contact]));
  if (!newChat.value) {
    for (const draft of Object.values(drafts.value)) {
      if (draft.contact && !list.has(draft.contact.userId))
        list.set(draft.contact.userId, draft.contact);
    }
    for (const item of chat.outbox.value) {
      const contact = list.get(item.contact.userId) ?? item.contact;
      list.set(
        contact.userId,
        item.messageDate >= (contact.lastMessageDate ?? '')
          ? { ...contact, lastMessage: item.message, lastMessageDate: item.messageDate }
          : contact,
      );
    }
  }
  const query = filter.value.trim().toLocaleLowerCase();
  return [...list.values()]
    .filter(
      contact =>
        !query ||
        `${contactName(contact)} ${contact.username ?? ''}`.toLocaleLowerCase().includes(query),
    )
    .sort((a, b) => {
      if (newChat.value) return contactName(a).localeCompare(contactName(b));
      if (!!drafts.value[a.userId] !== !!drafts.value[b.userId])
        return drafts.value[a.userId] ? -1 : 1;
      if (!!a.lastMessage !== !!b.lastMessage) return a.lastMessage ? -1 : 1;
      return (b.lastMessageDate ?? '').localeCompare(a.lastMessageDate ?? '');
    });
});
let contactRequest: AbortController | undefined;
let conversationRequest: AbortController | undefined;
let filterTimer: ReturnType<typeof setTimeout> | undefined;
let unreadTimer: ReturnType<typeof setTimeout> | undefined;
let refreshPending = false;
let revision = 0;

function mergeMessages(...pages: ChatMessageDto[][]): ChatMessageDto[] {
  const merged = new Map<string, ChatMessageDto>();
  for (const page of pages)
    for (const item of page) if (!deletedMessageIds.has(item.id)) merged.set(item.id, item);
  return [...merged.values()].sort((a, b) => a.messageDate.localeCompare(b.messageDate));
}

function removeMessage(messageId: string): void {
  deletedMessageIds.add(messageId);
  history.value = history.value.filter(item => item.id !== messageId);
}

function contactName(contact: ChatContactDto): string {
  return [contact.name, contact.surname].filter(Boolean).join(' ') || contact.username || '';
}
function initials(contact: ChatContactDto): string {
  return contactName(contact)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toLocaleUpperCase() ?? '')
    .join('');
}
function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(
    config.snapshot().localization.currentCulture.cultureName || undefined,
    { dateStyle: 'short', timeStyle: 'short' },
  ).format(date);
}
function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(
    config.snapshot().localization.currentCulture.cultureName || undefined,
    {
      timeStyle: 'short',
    },
  ).format(date);
}
function formatDay(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  if (date.toDateString() === new Date().toDateString()) return localization.t('AbpUi::Today');
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return localization.t('::ChatUi:Yesterday');
  return new Intl.DateTimeFormat(
    config.snapshot().localization.currentCulture.cultureName || undefined,
    {
      dateStyle: 'medium',
    },
  ).format(date);
}
function startsDay(item: ChatMessageDto, previous?: ChatMessageDto): boolean {
  const date = new Date(item.messageDate);
  return (
    !Number.isNaN(date.getTime()) &&
    (!previous || date.toDateString() !== new Date(previous.messageDate).toDateString())
  );
}
function followsMessage(item: ChatMessageDto, previous?: ChatMessageDto): boolean {
  return (
    !!previous &&
    previous.side === item.side &&
    !startsDay(item, previous) &&
    new Date(item.messageDate).getTime() - new Date(previous.messageDate).getTime() < 120000
  );
}
function formatContactDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const today = date.toDateString() === new Date().toDateString();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (!today && date.toDateString() === yesterday.toDateString())
    return localization.t('::ChatUi:Yesterday');
  return new Intl.DateTimeFormat(
    config.snapshot().localization.currentCulture.cultureName || undefined,
    today ? { timeStyle: 'short' } : { dateStyle: 'short' },
  ).format(date);
}
function mayDelete(item: ChatMessageDto): boolean {
  if ('state' in item) return false;
  if (item.side !== ChatMessageSide.Sender || !item.id) return false;
  if (deletingMessages.value === 'Enabled') return true;
  if (deletingMessages.value !== 'EnabledWithDeletionPeriod') return false;
  const period = Number(settings.value['Volo.Chat.Messaging.MessageDeletionPeriod']);
  return (
    Number.isFinite(period) && Date.now() <= new Date(item.messageDate).getTime() + period * 1000
  );
}
function isOutgoing(item: ChatMessageDto): item is ChatOutgoingMessage {
  return 'state' in item;
}
function isNearEnd(box: HTMLElement | undefined): boolean {
  return !box || box.scrollHeight - box.scrollTop - box.clientHeight <= 72;
}
function isReadingConversation(): boolean {
  return !newChat.value && documentService.nativeDocument?.visibilityState !== 'hidden';
}
async function scrollToEnd(showUnread = false): Promise<void> {
  await nextTick();
  const box = chatBox.value;
  if (!box) return;
  const unread = showUnread ? box.querySelector<HTMLElement>('.abp-chat__unread') : null;
  box.scrollTop = unread
    ? box.scrollTop + unread.getBoundingClientRect().top - box.getBoundingClientRect().top
    : box.scrollHeight;
  nearEnd.value = isNearEnd(box);
}
async function loadContacts(restoreActive = false): Promise<void> {
  contactRequest?.abort();
  if (!allowed.value) return;
  const own = revision;
  const request = new AbortController();
  contactRequest = request;
  contactsLoading.value = true;
  contactsFailed.value = false;
  try {
    const result = await contactService.getContacts(
      {
        filter: filter.value.trim(),
        includeOtherContacts: canSearch.value && newChat.value,
      },
      { signal: request.signal, skipHandleError: true },
    );
    if (request.signal.aborted || own !== revision) return;
    contacts.value = result;
    if (selected.value)
      selected.value =
        result.find(item => item.userId === selected.value?.userId) ?? selected.value;
    if (restoreActive && !selected.value && chat.activeContactId.value) {
      const remembered =
        result.find(item => item.userId === chat.activeContactId.value) ??
        drafts.value[chat.activeContactId.value]?.contact ??
        chat.outbox.value.find(item => item.contact.userId === chat.activeContactId.value)?.contact;
      if (remembered) selectContact(remembered, false);
    }
  } catch {
    if (!request.signal.aborted && own === revision) contactsFailed.value = true;
  } finally {
    if (!request.signal.aborted && own === revision) contactsLoading.value = false;
  }
}
async function markRead(userId: string, own: number): Promise<void> {
  try {
    await conversationService.markConversationAsRead(
      { targetUserId: userId },
      { skipHandleError: true },
    );
    if (own !== revision) return;
    contacts.value = contacts.value.map(item =>
      item.userId === userId ? { ...item, unreadMessageCount: 0 } : item,
    );
    if (selected.value?.userId === userId) {
      selected.value = { ...selected.value, unreadMessageCount: 0 };
      clearTimeout(unreadTimer);
      unreadTimer = setTimeout(() => {
        unreadAtOpen.value = 0;
      }, 5000);
    }
    void loadContacts();
    void chat.refreshUnread();
  } catch {
    // Opening or refreshing this conversation retries a failed read receipt.
  }
}
async function loadConversation(mode: 'initial' | 'older' | 'refresh' = 'initial'): Promise<void> {
  const userId = selected.value?.userId;
  if (!userId || !allowed.value) return;
  if (mode === 'refresh' && (messagesLoading.value || refreshing.value)) {
    refreshPending = true;
    return;
  }
  if (mode === 'older' && (messagesLoading.value || refreshing.value || allMessagesLoaded.value))
    return;
  conversationRequest?.abort();
  const request = new AbortController();
  conversationRequest = request;
  const own = revision;
  const box = chatBox.value;
  if (mode === 'refresh') refreshing.value = true;
  else messagesLoading.value = true;
  messagesFailed.value = false;
  try {
    const result = await conversationService.getConversation(
      {
        targetUserId: userId,
        skipCount: mode === 'older' ? history.value.length : 0,
        maxResultCount: 50,
      },
      { signal: request.signal, skipHandleError: true },
    );
    if (request.signal.aborted || own !== revision || selected.value?.userId !== userId) return;
    const received = [...(result.messages ?? [])];
    const known = new Set(history.value.map(item => item.id));
    const fetched = new Set(received.map(item => item.id));
    let overlaps = received.some(item => known.has(item.id));
    let offset = received.length;
    let hasMore = received.length === 50;
    while (mode === 'refresh' && known.size && !overlaps && hasMore) {
      const older = await conversationService.getConversation(
        { targetUserId: userId, skipCount: offset, maxResultCount: 50 },
        { signal: request.signal, skipHandleError: true },
      );
      if (request.signal.aborted || own !== revision || selected.value?.userId !== userId) return;
      const chunk = older.messages ?? [];
      const fresh = chunk.filter(item => !fetched.has(item.id));
      received.push(...fresh);
      fresh.forEach(item => fetched.add(item.id));
      overlaps = fresh.some(item => known.has(item.id));
      offset += chunk.length;
      hasMore = chunk.length === 50 && fresh.length > 0;
    }
    const previousHeight = box?.scrollHeight ?? 0;
    const previousTop = box?.scrollTop ?? 0;
    const followLatest = isNearEnd(box) && !newChat.value;
    const page = received.reverse();
    if (mode === 'refresh' && history.value.length && overlaps) {
      const existing = new Set(history.value.map(item => item.id));
      const hasAdded = page.some(item => !existing.has(item.id) && !deletedMessageIds.has(item.id));
      history.value = mergeMessages(history.value, page);
      if (!followLatest && hasAdded) hasNewMessages.value = true;
    } else {
      history.value = mode === 'older' ? mergeMessages(page, history.value) : mergeMessages(page);
      allMessagesLoaded.value = !hasMore;
    }
    if (mode === 'older') {
      await nextTick();
      if (box) box.scrollTop += box.scrollHeight - previousHeight;
    } else if (mode === 'refresh' && !followLatest) {
      await nextTick();
      if (box) box.scrollTop = previousTop;
    } else {
      void scrollToEnd(mode === 'initial');
      if (isReadingConversation() && (mode === 'refresh' || selected.value.unreadMessageCount))
        void markRead(userId, own);
    }
  } catch {
    if (!request.signal.aborted && own === revision) messagesFailed.value = true;
  } finally {
    if (!request.signal.aborted && own === revision && selected.value?.userId === userId) {
      if (mode === 'refresh') refreshing.value = false;
      else messagesLoading.value = false;
      if (refreshPending) {
        refreshPending = false;
        void loadConversation('refresh');
      }
    }
  }
}
function selectContact(contact: ChatContactDto, focus = true): void {
  const filtered = newChat.value || !!filter.value;
  newChat.value = false;
  filter.value = '';
  clearTimeout(filterTimer);
  if (filtered) void loadContacts();
  chat.setActiveContact(contact.userId);
  if (focus && (platform.nativeWindow?.innerWidth ?? 0) > 767)
    void nextTick(() => messageInput.value?.focus());
  if (selected.value?.userId === contact.userId) return;
  conversationRequest?.abort();
  clearTimeout(unreadTimer);
  selected.value = contact;
  unreadAtOpen.value = contact.unreadMessageCount;
  history.value = [];
  allMessagesLoaded.value = false;
  messagesLoading.value = false;
  refreshing.value = false;
  refreshPending = false;
  hasNewMessages.value = false;
  nearEnd.value = true;
  messagesFailed.value = false;
  if (contact.lastMessage) void loadConversation();
}
function showContacts(): void {
  conversationRequest?.abort();
  clearTimeout(unreadTimer);
  selected.value = undefined;
  chat.setActiveContact(undefined);
  history.value = [];
  messagesLoading.value = false;
  refreshing.value = false;
  refreshPending = false;
  hasNewMessages.value = false;
  messagesFailed.value = false;
  unreadAtOpen.value = 0;
  void nextTick(() => contactsPanel.value?.focus());
}
function startConversation(): void {
  newChat.value = true;
  filter.value = '';
  clearTimeout(filterTimer);
  void loadContacts();
  void nextTick(() => searchInput.value?.focus());
}
function closeNewChat(): void {
  newChat.value = false;
  filter.value = '';
  clearTimeout(filterTimer);
  void loadContacts();
}
function onScroll(): void {
  closeActions();
  const box = chatBox.value;
  if (!box) return;
  nearEnd.value = isNearEnd(box);
  if (hasNewMessages.value && isNearEnd(box) && isReadingConversation()) {
    hasNewMessages.value = false;
    if (selected.value) void markRead(selected.value.userId, revision);
  }
  if (box.scrollTop < 100) void loadConversation('older');
}
async function jumpToLatest(): Promise<void> {
  hasNewMessages.value = false;
  nearEnd.value = true;
  await scrollToEnd();
  if (selected.value) void markRead(selected.value.userId, revision);
}
function sendWithEnter(event: KeyboardEvent): void {
  if (
    (sendOnEnter.value || event.ctrlKey || event.metaKey) &&
    !event.shiftKey &&
    !event.isComposing
  ) {
    event.preventDefault();
    void send();
  }
}
function send(): void {
  const contact = selected.value;
  const text = message.value;
  if (
    !contact ||
    !text.trim() ||
    text.length > 4096 ||
    !contact.hasChatPermission ||
    !allowed.value
  )
    return;
  unreadAtOpen.value = 0;
  clearTimeout(unreadTimer);
  nearEnd.value = true;
  chat.sendMessage(contact, text);
  messageInput.value?.focus({ preventScroll: true });
  if (hasNewMessages.value) void jumpToLatest();
  else void scrollToEnd();
}
function closeActions(): void {
  pageRoot.value?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(menu => {
    menu.open = false;
  });
}
function positionActions(event: Event): void {
  const details = event.currentTarget as HTMLDetailsElement;
  if (!details.open) return;
  const menu = details.querySelector<HTMLElement>('.abp-chat__action-menu');
  const trigger = details.querySelector('summary');
  const window = platform.nativeWindow;
  if (!menu || !trigger || !window) return;
  const rect = trigger.getBoundingClientRect();
  menu.style.left = `${Math.max(8, Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8))}px`;
  menu.style.top = `${Math.max(8, rect.bottom + menu.offsetHeight + 8 > window.innerHeight ? rect.top - menu.offsetHeight - 4 : rect.bottom + 4)}px`;
}
function dismissActions(event: PointerEvent): void {
  pageRoot.value?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(menu => {
    if (!menu.contains(event.target as Node)) menu.open = false;
  });
}
function onKeydown(event: KeyboardEvent): void {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    searchInput.value?.focus();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    const open = pageRoot.value?.querySelector<HTMLDetailsElement>('details[open]');
    if (open) {
      open.open = false;
      open.querySelector('summary')?.focus();
    } else if (filter.value) filter.value = '';
    else if (newChat.value) closeNewChat();
    else showContacts();
  }
}
function moveContactFocus(event: KeyboardEvent, step: number): void {
  const buttons = [
    ...(contactsPanel.value?.querySelectorAll<HTMLButtonElement>('.abp-chat__contact-button') ??
      []),
  ];
  const index = buttons.indexOf(event.currentTarget as HTMLButtonElement);
  buttons[(index + step + buttons.length) % buttons.length]?.focus();
}
async function copyMessage(item: ChatMessageDto): Promise<void> {
  closeActions();
  try {
    const clipboard = platform.nativeWindow?.navigator.clipboard;
    if (!clipboard) {
      toaster.error('::ChatUi:CopyFailed');
      return;
    }
    await clipboard.writeText(item.message ?? '');
    toaster.success('AbpUi::CopiedToTheClipboard');
  } catch {
    toaster.error('::ChatUi:CopyFailed');
  }
}
async function deleteMessage(item: ChatMessageDto): Promise<void> {
  closeActions();
  const userId = selected.value?.userId;
  if (!userId || deleting.value || !mayDelete(item)) return;
  const own = revision;
  if (
    (await confirmation.warn('::ChatUi:DeleteMessageWarning', '::ChatUi:DeleteMessage')) !==
      ConfirmationStatus.confirm ||
    own !== revision ||
    selected.value?.userId !== userId
  )
    return;
  deleting.value = true;
  try {
    await conversationService.deleteMessage({ targetUserId: userId, messageId: item.id });
    if (own !== revision) return;
    if (selected.value?.userId === userId) removeMessage(item.id);
    void loadContacts();
  } catch {
    // The shared HTTP error handler reports the failure.
  } finally {
    if (own === revision) deleting.value = false;
  }
}
async function deleteConversation(contact: ChatContactDto): Promise<void> {
  closeActions();
  if (deleting.value || !canDeleteConversation.value) return;
  const own = revision;
  if (
    (await confirmation.warn(
      '::ChatUi:DeleteConversationWarning',
      '::ChatUi:DeleteConversation',
    )) !== ConfirmationStatus.confirm ||
    own !== revision
  )
    return;
  deleting.value = true;
  try {
    await conversationService.deleteConversation({ targetUserId: contact.userId });
    if (own !== revision) return;
    chat.clearConversation(contact.userId);
    if (selected.value?.userId === contact.userId) {
      selected.value = undefined;
      history.value = [];
      hasNewMessages.value = false;
    }
    void loadContacts();
    void chat.refreshUnread();
  } catch {
    // The shared HTTP error handler reports the failure.
  } finally {
    if (own === revision) deleting.value = false;
  }
}
function onEvent(event: ChatEvent): void {
  if (!allowed.value) return;
  if (event.type === 'sent' && selected.value?.userId === event.userId) {
    if (!history.value.some(item => item.id === event.message.id)) {
      history.value = mergeMessages(history.value, [event.message]);
    }
  }
  if (event.type === 'deleteMessage') removeMessage(event.messageId);
  if (event.type === 'deleteConversation' && selected.value?.userId === event.userId) {
    selected.value = undefined;
    history.value = [];
    hasNewMessages.value = false;
  }
  if (event.type === 'message' && selected.value?.userId === event.message.senderUserId) {
    void loadConversation('refresh');
  }
  if (event.type === 'reconnected' && selected.value) void loadConversation('refresh');
  void loadContacts();
}
const unsubscribe = chat.listenToMessages(onEvent);
function resumeConversation(): void {
  if (selected.value && isReadingConversation()) void loadConversation('refresh');
}
const resizeObserver =
  typeof ResizeObserver === 'undefined'
    ? undefined
    : new ResizeObserver(() => {
        if (nearEnd.value) void scrollToEnd();
      });
watch(chatBox, (box, previous) => {
  if (previous) resizeObserver?.unobserve(previous);
  if (box) resizeObserver?.observe(box);
});
watch(messages, () => {
  if (isNearEnd(chatBox.value) && !messagesLoading.value && !newChat.value) void scrollToEnd();
});
watch(
  () => selected.value?.userId,
  () => deletedMessageIds.clear(),
  { flush: 'sync' },
);
onMounted(() => {
  documentService.nativeDocument?.addEventListener('pointerdown', dismissActions);
  documentService.nativeDocument?.addEventListener('visibilitychange', resumeConversation);
});
watch(message, () => {
  void nextTick(() => {
    const input = messageInput.value;
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = `${input.scrollHeight}px`;
  });
});
watch(
  filter,
  () => {
    clearTimeout(filterTimer);
    contactRequest?.abort();
    contactsLoading.value = false;
    filterTimer = setTimeout(() => void loadContacts(), 300);
  },
  { flush: 'sync' },
);
watch(
  context,
  () => {
    revision++;
    contactRequest?.abort();
    conversationRequest?.abort();
    clearTimeout(unreadTimer);
    contacts.value = [];
    selected.value = undefined;
    history.value = [];
    unreadAtOpen.value = 0;
    filter.value = '';
    clearTimeout(filterTimer);
    newChat.value = false;
    contactsLoading.value = false;
    messagesLoading.value = false;
    refreshing.value = false;
    refreshPending = false;
    hasNewMessages.value = false;
    deleting.value = false;
    if (allowed.value) void loadContacts(true);
  },
  { immediate: true, flush: 'sync' },
);
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  documentService.nativeDocument?.removeEventListener('pointerdown', dismissActions);
  documentService.nativeDocument?.removeEventListener('visibilitychange', resumeConversation);
  revision++;
  contactRequest?.abort();
  conversationRequest?.abort();
  clearTimeout(filterTimer);
  clearTimeout(unreadTimer);
  unsubscribe();
});
</script>
<style scoped src="../styles/style.css"></style>

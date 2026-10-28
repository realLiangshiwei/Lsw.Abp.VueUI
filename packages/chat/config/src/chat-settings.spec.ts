import {
  ChatDeletingConversations,
  ChatDeletingMessages,
  SettingsService,
  type ChatSettingsDto,
} from '@lsw-abpvue/chat/proxy';
import {
  ABP_INJECTOR_KEY,
  ConfigStateService,
  createInjector,
  LocalizationService,
  type Injector,
} from '@lsw-abpvue/core';
import { plainTheme } from '@lsw-abpvue/theme-shared/testing';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ChatSettings from './components/ChatSettings.vue';

const injectors: Injector[] = [];
const wrappers: VueWrapper[] = [];
afterEach(() => {
  wrappers.splice(0).forEach(wrapper => wrapper.unmount());
  injectors.splice(0).forEach(injector => injector.destroy());
  vi.restoreAllMocks();
});

async function render(overrides: Partial<SettingsService> = {}) {
  const service = {
    apiName: 'Chat',
    get: vi.fn(async (): Promise<ChatSettingsDto> => ({
      deletingMessages: ChatDeletingMessages.Enabled,
      deletingConversations: ChatDeletingConversations.Enabled,
      messageDeletionPeriod: 0,
    })),
    update: vi.fn(async () => {}),
    setSendOnEnterSetting: vi.fn(async () => {}),
    ...overrides,
  } satisfies SettingsService;
  const injector = createInjector([
    ...plainTheme.providers,
    { provide: SettingsService, useValue: service },
  ]);
  injectors.push(injector);
  const config = injector.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    currentUser: { ...config.snapshot().currentUser, id: 'me', isAuthenticated: true },
    auth: { grantedPolicies: { 'Chat.SettingManagement': true } },
    features: { values: { 'Chat.Enable': 'true' } },
  });
  vi.spyOn(config, 'refreshAppState').mockResolvedValue(config.snapshot());
  vi.spyOn(injector.get(LocalizationService), 't').mockImplementation(value =>
    typeof value === 'string' ? value : value.key,
  );
  const page = mount(ChatSettings, { global: { provide: { [ABP_INJECTOR_KEY]: injector } } });
  wrappers.push(page);
  await flushPromises();
  return { page, config, service };
}

describe('chat settings', () => {
  it('saves the deletion mode and period and refreshes the configuration', async () => {
    const { page, service, config } = await render();
    await page.find('select').setValue('3');
    await page.find('input[type="number"]').setValue('60');
    await page.find('form').trigger('submit');
    await flushPromises();
    expect(service.update).toHaveBeenCalledWith({
      deletingMessages: ChatDeletingMessages.EnabledWithDeletionPeriod,
      deletingConversations: ChatDeletingConversations.Enabled,
      messageDeletionPeriod: 60,
    });
    expect(config.refreshAppState).toHaveBeenCalledOnce();
  });

  it('does not submit an invalid deletion period and retains a failed draft', async () => {
    const update = vi.fn(async () => {
      throw new Error('failed');
    });
    const { page } = await render({ update });
    await page.find('select').setValue('3');
    await page.find('input[type="number"]').setValue('-1');
    await page.find('form').trigger('submit');
    expect(update).not.toHaveBeenCalled();
    expect(page.text()).toContain('AbpValidation::ThisFieldIsInvalid.');
    await page.find('input[type="number"]').setValue('2147483648');
    await page.find('form').trigger('submit');
    expect(update).not.toHaveBeenCalled();
    await page.find('input[type="number"]').setValue('42');
    await page.find('form').trigger('submit');
    await flushPromises();
    expect(update).toHaveBeenCalledOnce();
    expect((page.find('input[type="number"]').element as HTMLInputElement).value).toBe('42');
  });

  it('clears the form when the user loses settings permission', async () => {
    const { page, config } = await render();
    config.setState({ ...config.snapshot(), auth: { grantedPolicies: {} } });
    await flushPromises();
    expect(page.find('form').exists()).toBe(false);
  });
});

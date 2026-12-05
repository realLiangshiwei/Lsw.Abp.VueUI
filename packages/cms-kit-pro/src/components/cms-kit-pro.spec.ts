import { EntityProp, FormProp, PropType } from '@lsw-abpvue/components';
import {
  ABP_INJECTOR_KEY,
  AbpHttpError,
  ConfigStateService,
  createInjector,
  LocalizationService,
  WindowService,
  type ProviderInput,
} from '@lsw-abpvue/core';
import {
  CMS_KIT_PRO_FEATURES,
  CmsKitProAdminPolicyNames as Policy,
} from '@lsw-abpvue/cms-kit-pro/common';
import {
  FaqGroupAdminService,
  FaqQuestionAdminService,
  FaqSectionAdminService,
  NewsletterRecordAdminService,
  PageFeedbackAdminService,
  PollAdminService,
  UrlShortingAdminService,
  ContactSettingService,
  PageFeedbackSettingsService,
  type PollWithDetailsDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import {
  ConfirmationService,
  ConfirmationStatus,
  HttpErrorHandlerService,
  ValidationErrorService,
} from '@lsw-abpvue/theme-shared';
import { plainTheme } from '@lsw-abpvue/theme-shared/testing';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { computed, defineComponent, h, nextTick, type Component } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { provideCmsKitProAdmin } from '../providers/cms-kit-pro.provider.js';
import { cmsKitProAdminExtensionsResolver } from '../resolvers/extensions.resolver.js';
import type { CmsKitProAdminConfigOptions } from '../tokens/extensions.token.js';
import AbpCmsPollsPage from './AbpCmsPollsPage.vue';
import AbpCmsPollDialog from './AbpCmsPollDialog.vue';
import AbpCmsFaqDialog from './AbpCmsFaqDialog.vue';
import AbpCmsNewslettersPage from './AbpCmsNewslettersPage.vue';
import AbpCmsNewsletterDialog from './AbpCmsNewsletterDialog.vue';
import AbpCmsFeedbacksPage from './AbpCmsFeedbacksPage.vue';
import AbpCmsUrlDialog from './AbpCmsUrlDialog.vue';
import AbpCmsFaqsPage from './AbpCmsFaqsPage.vue';
import AbpCmsFaqGroupDialog from './AbpCmsFaqGroupDialog.vue';
import AbpCmsFaqQuestionsPage from './AbpCmsFaqQuestionsPage.vue';
import AbpCmsFeedbackDialog from './AbpCmsFeedbackDialog.vue';
import AbpCmsFeedbackMailDialog from './AbpCmsFeedbackMailDialog.vue';
import AbpCmsSettingsForm from './AbpCmsSettingsForm.vue';
import AbpCmsKitProSettings from './AbpCmsKitProSettings.vue';
import AbpCmsCell from './AbpCmsCell.vue';

const poll: PollWithDetailsDto = {
  id: 'poll',
  question: 'Choose a format',
  code: 'format',
  name: 'Weekly poll',
  widget: 'sidebar',
  startDate: '2026-01-01T00:00:00Z',
  creationTime: '2026-01-01T00:00:00Z',
  allowMultipleVote: true,
  voteCount: 3,
  showVoteCount: true,
  showResultWithoutGivingVote: false,
  showHoursLeft: true,
  extraProperties: { retained: 'original' },
  pollOptions: [
    { id: 'one', text: 'Articles', order: 0, voteCount: 2 },
    { id: 'two', text: 'Video', order: 1, voteCount: 1 },
  ],
};
const views: VueWrapper[] = [];
const injectors: ReturnType<typeof createInjector>[] = [];
afterEach(() => {
  views.splice(0).forEach(view => view.unmount());
  injectors.splice(0).forEach(injector => injector.destroy());
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});
async function settle() {
  await flushPromises();
  await nextTick();
}
function deferred<T>() {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>(done => {
    resolve = done;
  });
  return { promise, resolve };
}
const rejected = (status: number) =>
  new AbpHttpError({
    method: 'PUT',
    url: '/test',
    status,
    statusText: 'Rejected',
    error: {
      message: 'Choose another value',
      validationErrors: [{ members: ['question'], message: 'A different question is required' }],
    },
  });
async function render(
  component: Component,
  props: Record<string, unknown> = {},
  providers: ProviderInput[] = [],
  contributions: CmsKitProAdminConfigOptions = {},
  policies = Object.values(Policy) as string[],
  path = '/cms',
) {
  const download = vi.fn();
  const injector = createInjector([
    ...plainTheme.providers,
    ...provideCmsKitProAdmin(contributions),
    {
      provide: CMS_KIT_PRO_FEATURES,
      useValue: computed(() => ({
        newsletters: true,
        polls: true,
        faqs: true,
        feedbacks: true,
        contact: true,
        urls: true,
      })),
    },
    {
      provide: WindowService,
      useValue: { nativeWindow: undefined, open: vi.fn(), downloadBlob: download },
    },
    ...providers,
  ]);
  injectors.push(injector);
  const config = injector.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    currentUser: { ...config.snapshot().currentUser, id: 'operator', isAuthenticated: true },
    auth: { grantedPolicies: Object.fromEntries(policies.map(policy => [policy, true])) },
  });
  vi.spyOn(injector.get(LocalizationService), 't').mockImplementation(key =>
    typeof key === 'string' ? key : (key.key ?? ''),
  );
  const errors = vi
    .spyOn(injector.get(HttpErrorHandlerService), 'handle')
    .mockImplementation(async error => {
      injector.get(ValidationErrorService).dispatch(error.error?.validationErrors);
      return null;
    });
  vi.spyOn(injector.get(ConfirmationService), 'warn').mockResolvedValue(ConfirmationStatus.confirm);
  injector.runInContext(cmsKitProAdminExtensionsResolver);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: defineComponent(() => () => null) }],
  });
  await router.push(path);
  const view = mount(defineComponent({ setup: () => () => h(component, props) }), {
    attachTo: document.body,
    global: {
      plugins: [router],
      provide: { [ABP_INJECTOR_KEY]: injector },
      mocks: { $t: (key: string) => key },
    },
  });
  views.push(view);
  await settle();
  async function click(label: string) {
    const button = view.findAll('button').find(item => item.text().trim() === label);
    if (!button) throw new TypeError(`Missing button: ${label}`);
    await button.trigger('click');
    await settle();
  }
  async function field(label: string, value: string) {
    const found = view.findAll('label').find(item => item.text().includes(label));
    const id = found?.attributes('for');
    if (!id) throw new TypeError(`Missing field: ${label}`);
    await view.get(`[id="${id}"]`).setValue(value);
    await settle();
  }
  return { view, config, injector, download, errors, click, field };
}
function pollService(overrides: Partial<PollAdminService> = {}) {
  return {
    getWidgets: vi.fn(async () => ({ items: [{ name: 'sidebar' }] })),
    get: vi.fn(async () => structuredClone(poll)),
    getList: vi.fn(async () => ({ items: [poll], totalCount: 1 })),
    update: vi.fn(async () => poll),
    create: vi.fn(async () => poll),
    delete: vi.fn(async () => {}),
    getResult: vi.fn(async () => ({
      question: poll.question,
      pollVoteCount: 3,
      pollResultDetails: [
        { text: 'Articles', voteCount: 2 },
        { text: 'Video', voteCount: 1 },
      ],
    })),
    ...overrides,
  };
}

describe('CMS Pro editing', () => {
  it('keeps row actions before CMS content columns', async () => {
    const { view } = await render(AbpCmsPollsPage, {}, [
      { provide: PollAdminService, useValue: pollService() },
    ]);
    expect(view.findAll('thead th')[0]?.text()).toBe('AbpUi::Actions');
  });
  it('preserves offset dates returned by MongoDB when the application clock is unspecified', async () => {
    const service = pollService();
    const { field, click } = await render(AbpCmsPollDialog, { id: 'poll' }, [
      { provide: PollAdminService, useValue: service },
    ]);
    await field('CmsKit::Question', 'Updated without moving the start date');
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledWith(
      'poll',
      expect.objectContaining({ startDate: poll.startDate.replace('Z', '.000Z') }),
      expect.anything(),
    );
  });
  it('loads poll details and preserves option identifiers, hidden extras and immutable voting mode', async () => {
    const service = pollService();
    const { field, click } = await render(AbpCmsPollDialog, { id: 'poll' }, [
      { provide: PollAdminService, useValue: service },
    ]);
    await field('CmsKit::Question', 'Updated question');
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledWith(
      'poll',
      expect.objectContaining({
        question: 'Updated question',
        extraProperties: { retained: 'original' },
        pollOptions: [
          expect.objectContaining({ id: 'one', order: 0 }),
          expect.objectContaining({ id: 'two', order: 1 }),
        ],
      }),
      expect.anything(),
    );
    expect(vi.mocked(service.update).mock.calls[0]?.[1]).not.toHaveProperty('allowMultipleVote');
  });
  it('reorders poll options without replacing their identifiers', async () => {
    const service = pollService();
    const { view, click } = await render(AbpCmsPollDialog, { id: 'poll' }, [
      { provide: PollAdminService, useValue: service },
    ]);
    await view.findAll('button[aria-label="::CmsKitProUi:MoveDown"]')[0]?.trigger('click');
    await click('AbpUi::Save');
    expect(
      vi.mocked(service.update).mock.calls[0]?.[1].pollOptions?.map(item => [item.id, item.order]),
    ).toEqual([
      ['two', 0],
      ['one', 1],
    ]);
  });
  it('requires two nonempty poll options before creating', async () => {
    const service = pollService();
    const { view, field, click } = await render(AbpCmsPollDialog, {}, [
      { provide: PollAdminService, useValue: service },
    ]);
    await field('CmsKit::Question', 'A new question');
    await field('::CmsKitProUi:Code', 'new-poll');
    await click('AbpUi::Save');
    expect(service.create).not.toHaveBeenCalled();
    expect(view.text()).toContain('CmsKit::Poll:YouShouldCreateAtLeastTwoOptions');
  });
  it('retains the draft and field errors after a recoverable server rejection', async () => {
    const service = pollService();
    vi.mocked(service.update).mockRejectedValueOnce(rejected(400));
    const { view, field, click, errors } = await render(AbpCmsPollDialog, { id: 'poll' }, [
      { provide: PollAdminService, useValue: service },
    ]);
    await field('CmsKit::Question', 'Keep this draft');
    await click('AbpUi::Save');
    expect(view.text()).toContain('A different question is required');
    expect(errors).toHaveBeenCalledTimes(1);
    await field('CmsKit::Question', 'Corrected draft');
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledTimes(2);
  });
  it('blocks another write until an uncertain result has been reread', async () => {
    const service = pollService();
    vi.mocked(service.update).mockRejectedValueOnce(rejected(500));
    const { click } = await render(AbpCmsPollDialog, { id: 'poll' }, [
      { provide: PollAdminService, useValue: service },
    ]);
    await click('AbpUi::Save');
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledTimes(1);
    await click('AbpUi::Refresh');
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledTimes(2);
  });
  it('shows result counts and percentages without requiring update permission', async () => {
    const service = pollService();
    const { view } = await render(
      AbpCmsPollDialog,
      { id: 'poll', mode: 'results' },
      [{ provide: PollAdminService, useValue: service }],
      {},
      [Policy.Polls],
    );
    expect(view.text()).toContain('67%');
    expect(view.findAll('progress')).toHaveLength(2);
    expect(view.findAll('button').some(button => button.text() === 'AbpUi::Save')).toBe(false);
  });
  it('updates only the target of an existing shortened URL', async () => {
    const service = {
      get: vi.fn(async () => ({ id: 'url', source: '/old', target: '/before', isRegex: false })),
      update: vi.fn(async () => ({})),
    };
    const { field, click } = await render(AbpCmsUrlDialog, { id: 'url' }, [
      { provide: UrlShortingAdminService, useValue: service },
    ]);
    await field('CmsKit::Target', '/after');
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledWith('url', { target: '/after' }, expect.anything());
  });
  it('uses the full FAQ section rather than the list summary when saving extras', async () => {
    const sections = {
      get: vi.fn(async () => ({
        id: 'section',
        groupId: 'group',
        name: 'Support',
        order: 2,
        extraProperties: { retained: 7 },
      })),
      update: vi.fn(async () => ({})),
    };
    const { field, click } = await render(AbpCmsFaqDialog, { id: 'section', kind: 'section' }, [
      { provide: FaqSectionAdminService, useValue: sections },
      {
        provide: FaqGroupAdminService,
        useValue: {
          getAll: vi.fn(async () => [{ id: 'group', name: 'General', sectionCount: 1 }]),
        },
      },
      { provide: FaqQuestionAdminService, useValue: {} },
    ]);
    await field('::CmsKitProUi:SectionName', 'Help');
    await click('AbpUi::Save');
    expect(sections.update).toHaveBeenCalledWith(
      'section',
      expect.objectContaining({ groupId: 'group', name: 'Help', extraProperties: { retained: 7 } }),
      expect.anything(),
    );
  });
});

describe('CMS Pro context and extensions', () => {
  it('does not query or render a list without its policy', async () => {
    const service = pollService();
    const { view } = await render(
      AbpCmsPollsPage,
      {},
      [{ provide: PollAdminService, useValue: service }],
      {},
      [],
    );
    expect(service.getList).not.toHaveBeenCalled();
    expect(view.find('table').exists()).toBe(false);
  });
  it('cancels old list responses when the user loses access', async () => {
    const pending = deferred<{ items: PollWithDetailsDto[]; totalCount: number }>();
    const service = pollService({ getList: vi.fn(() => pending.promise) });
    const { view, config } = await render(AbpCmsPollsPage, {}, [
      { provide: PollAdminService, useValue: service },
    ]);
    const signal = vi.mocked(service.getList).mock.calls[0]?.[1]?.signal;
    config.setState({ ...config.snapshot(), auth: { grantedPolicies: {} } });
    pending.resolve({ items: [poll], totalCount: 1 });
    await settle();
    expect(signal?.aborted).toBe(true);
    expect(view.text()).not.toContain('Weekly poll');
  });
  it('removes an open editor and ignores its pending read after permission revocation', async () => {
    const pending = deferred<PollWithDetailsDto>();
    const service = pollService({ get: vi.fn(() => pending.promise) });
    const { view, config, click } = await render(AbpCmsPollsPage, {}, [
      { provide: PollAdminService, useValue: service },
    ]);
    await click('CmsKit::Edit');
    config.setState({ ...config.snapshot(), auth: { grantedPolicies: {} } });
    pending.resolve(poll);
    await settle();
    expect(view.find('[role=dialog]').exists()).toBe(false);
    expect(service.update).not.toHaveBeenCalled();
  });
  it('renders contributed columns after defaults and keeps replacements idempotent', async () => {
    const service = pollService();
    const contributions: CmsKitProAdminConfigOptions = {
      entityPropContributors: {
        [Keys.PollList]: [
          props =>
            props.addTail(
              new EntityProp({
                name: 'custom',
                displayName: 'Custom column',
                type: PropType.String,
                valueResolver: () => 'Contributed value',
              }),
            ),
        ],
      },
    };
    const { view, config } = await render(
      AbpCmsPollsPage,
      {},
      [{ provide: PollAdminService, useValue: service }],
      contributions,
    );
    expect(view.text()).toContain('Contributed value');
    config.setState({
      ...config.snapshot(),
      auth: { grantedPolicies: { ...config.snapshot().auth.grantedPolicies, other: true } },
    });
    await settle();
    expect(view.findAll('th').filter(cell => cell.text().includes('Custom column'))).toHaveLength(
      1,
    );
  });
});

describe('CMS Pro newsletters and feedback', () => {
  it('preserves a partial import report and downloads failures without repeating the import', async () => {
    const service = {
      importNewslettersFromFile: vi.fn(async () => ({
        allCount: 3,
        succeededCount: 2,
        failedCount: 1,
        isAllSucceeded: false,
        invalidNewslettersDownloadToken: 'failed-records',
      })),
      getImportInvalidNewslettersFile: vi.fn(async () => new Blob(['invalid'])),
    };
    const { view, click, download } = await render(AbpCmsNewsletterDialog, { mode: 'import' }, [
      { provide: NewsletterRecordAdminService, useValue: service },
    ]);
    const input = view.get('input[type=file]');
    Object.defineProperty(input.element, 'files', {
      value: [new File(['email\nreader@example.test'], 'subscribers.csv', { type: 'text/csv' })],
    });
    await input.trigger('change');
    await click('::CmsKitProUi:Upload');
    expect(view.text()).toContain('2 / 3');
    expect(view.findAll('button').some(button => button.text() === '::CmsKitProUi:Upload')).toBe(
      false,
    );
    expect(service.importNewslettersFromFile).toHaveBeenCalledTimes(1);
    await click('CmsKit::ExportCSV · ::CmsKitProUi:Failed');
    expect(service.getImportInvalidNewslettersFile).toHaveBeenCalledWith(
      { token: 'failed-records' },
      expect.anything(),
    );
    expect(download).toHaveBeenCalledTimes(1);
  });
  it('exports applied newsletter filters while leaving a new search draft unsubmitted', async () => {
    const service = {
      getList: vi.fn(async () => ({ items: [], totalCount: 0 })),
      getNewsletterPreferences: vi.fn(async () => []),
      getDownloadToken: vi.fn(async () => ({ token: 'csv' })),
      getCsvResponses: vi.fn(async () => new Blob(['csv'])),
    };
    const { field, click } = await render(AbpCmsNewslettersPage, {}, [
      { provide: NewsletterRecordAdminService, useValue: service },
    ]);
    await field('CmsKit::EmailAddress', 'applied@example.test');
    await click('AbpUi::Search');
    await field('CmsKit::EmailAddress', 'draft@example.test');
    await click('CmsKit::ExportCSV');
    expect(service.getCsvResponses).toHaveBeenCalledWith(
      expect.objectContaining({ emailAddress: 'applied@example.test', token: 'csv' }),
      expect.anything(),
    );
  });
  it('does not start a CSV request when the backend omits the download token', async () => {
    const service = {
      getList: vi.fn(async () => ({ items: [], totalCount: 0 })),
      getNewsletterPreferences: vi.fn(async () => []),
      getDownloadToken: vi.fn(async () => ({})),
      getCsvResponses: vi.fn(async () => new Blob()),
    };
    const { view, click } = await render(AbpCmsNewslettersPage, {}, [
      { provide: NewsletterRecordAdminService, useValue: service },
    ]);
    await click('CmsKit::ExportCSV');
    expect(service.getCsvResponses).not.toHaveBeenCalled();
    expect(view.text()).toContain('AbpUi::ErrorLoadingDatatable');
  });
  it('keeps negative boolean filters when exporting feedback', async () => {
    const service = {
      getEntityTypes: vi.fn(async () => []),
      getList: vi.fn(async () => ({ items: [], totalCount: 0 })),
      getListAsExcelFile: vi.fn(async () => new Blob()),
    };
    const { field, click } = await render(AbpCmsFeedbacksPage, {}, [
      { provide: PageFeedbackAdminService, useValue: service },
    ]);
    await field('CmsKit::IsHandled', 'false');
    await click('::CmsKitProUi:MoreFilters');
    await field('::CmsKitProUi:HasAdminNote', 'true');
    await click('::CmsKitProUi:LessFilters');
    await click('AbpUi::Search');
    await click('CmsKit::ExportExcel');
    expect(service.getListAsExcelFile).toHaveBeenCalledWith(
      expect.objectContaining({ isHandled: false, hasAdminNote: true }),
      expect.anything(),
    );
  });
});

describe('CMS Pro recovery boundaries', () => {
  it('keeps a contributed cell action in the row injection context', async () => {
    const action = vi.fn(data => data.getInjected(ConfigStateService).snapshot().currentUser.id);
    const record = { id: 'record', name: '<img src=x>' };
    const { view } = await render(AbpCmsCell, {
      record,
      prop: EntityProp.create({ name: 'name', type: PropType.String, action }),
      value: record.name,
      index: 2,
    });
    expect(view.find('img').exists()).toBe(false);
    await view.get('button').trigger('click');
    expect(action).toHaveReturnedWith('operator');
    expect(action).toHaveBeenCalledWith(expect.objectContaining({ record, index: 2 }));
  });
  it.each([
    ['isRegex', true, '::CmsKitProUi:Regex'],
    ['isRegex', false, '::CmsKitProUi:Exact'],
    ['isHandled', false, '::CmsKitProUi:Pending'],
    ['isHandled', true, '::CmsKitProUi:Handled'],
  ])('renders a concise %s state for %s', async (name, active, text) => {
    const { view } = await render(AbpCmsCell, {
      record: {},
      prop: EntityProp.create({ name, type: PropType.Boolean }),
      value: active ? 'AbpUi::Yes' : 'AbpUi::No',
      index: 0,
    });
    expect(view.text()).toBe(text);
  });
  it('offers an all state without empty select options for feedback flags', async () => {
    const { view, click } = await render(AbpCmsFeedbacksPage, {}, [
      {
        provide: PageFeedbackAdminService,
        useValue: {
          getEntityTypes: async () => [],
          getList: async () => ({ items: [], totalCount: 0 }),
        },
      },
    ]);
    await click('::CmsKitProUi:MoreFilters');
    const options = view.findAll('option[value="all"]');
    expect(options).toHaveLength(4);
    for (const option of options) expect(option.text()).toBe('::CmsKitProUi:All');
  });
  it('clears a feedback filter when the select emits its empty value', async () => {
    const service = {
      getEntityTypes: vi.fn(async () => []),
      getList: vi.fn(async () => ({ items: [], totalCount: 0 })),
    };
    const { view, field, click } = await render(AbpCmsFeedbacksPage, {}, [
      { provide: PageFeedbackAdminService, useValue: service },
    ]);
    await field('CmsKit::IsHandled', 'false');
    view.findAllComponents({ name: 'AbpSelect' })[0]?.vm.$emit('update:modelValue', null);
    await click('AbpUi::Search');
    expect(service.getList).toHaveBeenLastCalledWith(
      expect.objectContaining({ isHandled: undefined }),
      expect.anything(),
    );
  });
  it('allows an import after refreshing a failed template download', async () => {
    const service = {
      getDownloadToken: vi.fn(async () => ({})),
      getImportNewslettersSampleFile: vi.fn(async () => new Blob()),
    };
    const { view, click } = await render(AbpCmsNewsletterDialog, { mode: 'import' }, [
      { provide: NewsletterRecordAdminService, useValue: service },
    ]);
    await click('::CmsKitProUi:DownloadTemplateFile');
    await click('AbpUi::Refresh');
    expect(view.get('fieldset').attributes('disabled')).toBeUndefined();
  });
});

describe('CMS Pro FAQ and feedback workflows', () => {
  it('shows group validation only after interaction or submission', async () => {
    const service = { create: vi.fn(async () => ({ id: 'group' })) };
    const { view, click, field } = await render(AbpCmsFaqGroupDialog, {}, [
      { provide: FaqGroupAdminService, useValue: service },
    ]);
    expect(view.text()).not.toContain('AbpValidation::ThisFieldIsRequired');
    await click('AbpUi::Save');
    expect(view.text()).toContain('AbpValidation::ThisFieldIsRequired');
    expect(service.create).not.toHaveBeenCalled();
    await field('::CmsKitProUi:GroupName', 'A'.repeat(65));
    await click('AbpUi::Save');
    expect(service.create).not.toHaveBeenCalled();
  });
  it('retains group extras when renaming and supports an independent group create', async () => {
    const groups = {
      get: vi.fn(async () => ({ id: 'group', name: 'General', extraProperties: { retained: 3 } })),
      update: vi.fn(async () => ({})),
    };
    const { field, click } = await render(AbpCmsFaqGroupDialog, { id: 'group' }, [
      { provide: FaqGroupAdminService, useValue: groups },
    ]);
    await field('::CmsKitProUi:GroupName', 'Help');
    await click('AbpUi::Save');
    expect(groups.update).toHaveBeenCalledWith(
      'group',
      { name: 'Help', extraProperties: { retained: 3 } },
      expect.anything(),
    );
  });
  it('scopes a new FAQ question to its section and allows replacing the editor', async () => {
    const editor = defineComponent({
      props: { modelValue: { type: String, default: '' } },
      emits: ['update:modelValue'],
      setup(props, { emit }) {
        return () =>
          h('textarea', {
            value: props.modelValue,
            'aria-label': 'Custom answer',
            onInput: (event: Event) =>
              emit('update:modelValue', (event.target as HTMLTextAreaElement).value),
          });
      },
    });
    const customize: CmsKitProAdminConfigOptions = {
      createFormPropContributors: {
        [Keys.FaqQuestionModal]: [
          props => {
            const text = props.toArray().find(prop => prop.name === 'text');
            if (text) {
              props.dropByValue(text);
              props.addTail(new FormProp({ ...text, component: editor }));
            }
          },
        ],
      },
    };
    const questions = { getMaxOrder: vi.fn(async () => 7), create: vi.fn(async () => ({})) };
    const { view, field, click } = await render(
      AbpCmsFaqDialog,
      { kind: 'question', sectionId: 'section' },
      [
        { provide: FaqQuestionAdminService, useValue: questions },
        { provide: FaqSectionAdminService, useValue: {} },
        { provide: FaqGroupAdminService, useValue: {} },
      ],
      customize,
    );
    await field('CmsKit::Question', 'How does it work?');
    await view.get('textarea[aria-label="Custom answer"]').setValue('<p>A useful answer</p>');
    await click('AbpUi::Save');
    expect(questions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        sectionId: 'section',
        title: 'How does it work?',
        text: '<p>A useful answer</p>',
        order: 8,
      }),
      expect.anything(),
    );
  });
  it('selects from many FAQ groups and returns to all sections', async () => {
    const groups = {
      getAll: vi.fn(async () =>
        Array.from({ length: 100 }, (_, index) => ({
          id: `group-${index}`,
          name: `Support ${index}`,
          sectionCount: 1,
        })),
      ),
    };
    const sections = {
      getList: vi.fn(async () => ({
        items: [
          {
            id: 'section',
            groupId: 'group',
            name: 'Basics',
            order: 0,
            questionCount: 2,
            creationTime: '2026-01-01',
          },
        ],
        totalCount: 1,
      })),
    };
    const { field, view } = await render(AbpCmsFaqsPage, {}, [
      { provide: FaqGroupAdminService, useValue: groups },
      { provide: FaqSectionAdminService, useValue: sections },
    ]);
    const all = view.findAll('option').find(option => option.text() === '::CmsKitProUi:All');
    expect(all?.attributes('value')).not.toBe('');
    await field('::CmsKitProUi:Groups', 'group-99');
    expect(sections.getList).toHaveBeenLastCalledWith(
      expect.objectContaining({ groupId: 'group-99' }),
      expect.anything(),
    );
    await field('::CmsKitProUi:Groups', 'all');
    expect(sections.getList).toHaveBeenLastCalledWith(
      expect.objectContaining({ groupId: undefined }),
      expect.anything(),
    );
    expect(view.text()).toContain('Basics');
  });
  it('moves a question within the current section and refreshes the list', async () => {
    const questions = {
      getList: vi.fn(async () => ({
        items: [{ id: 'question', title: 'Question A', sectionId: 'section', order: 3 }],
        totalCount: 1,
      })),
      moveUp: vi.fn(async () => {}),
      moveDown: vi.fn(async () => {}),
    };
    const { click } = await render(
      AbpCmsFaqQuestionsPage,
      {},
      [
        { provide: FaqQuestionAdminService, useValue: questions },
        {
          provide: FaqSectionAdminService,
          useValue: { get: vi.fn(async () => ({ name: 'Basics' })) },
        },
      ],
      {},
      Object.values(Policy),
      '/cms/faqs/questions?sectionId=section',
    );
    await click('::CmsKitProUi:MoveUp');
    expect(questions.moveUp).toHaveBeenCalledWith('question', expect.anything());
    expect(questions.getList).toHaveBeenLastCalledWith(
      expect.objectContaining({ sectionId: 'section' }),
      expect.anything(),
    );
  });
  it('saves feedback handling and notes without resending user-supplied fields', async () => {
    const service = {
      get: vi.fn(async () => ({
        id: 'feedback',
        entityType: 'Guide',
        entityId: 'intro',
        url: '/intro',
        isUseful: false,
        isHandled: false,
        userNote: 'Please add examples',
        adminNote: '',
        creationTime: '2026-01-01',
      })),
      update: vi.fn(async () => ({})),
    };
    const { view, field, click } = await render(AbpCmsFeedbackDialog, { id: 'feedback' }, [
      { provide: PageFeedbackAdminService, useValue: service },
    ]);
    await field('::CmsKitProUi:AdminNote', 'An example is planned');
    await view.get('input[type=checkbox]').setValue(true);
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledWith(
      'feedback',
      { adminNote: 'An example is planned', isHandled: true },
      expect.anything(),
    );
  });
  it('shows feedback details as plain text without an update policy', async () => {
    const service = {
      get: vi.fn(async () => ({
        id: 'feedback',
        entityType: 'Guide',
        isUseful: true,
        isHandled: true,
        userNote: '<img src=x onerror=alert(1)>',
        adminNote: 'Resolved',
        creationTime: '2026-01-01',
      })),
    };
    const { view } = await render(
      AbpCmsFeedbackDialog,
      { id: 'feedback', readonly: true },
      [{ provide: PageFeedbackAdminService, useValue: service }],
      {},
      [Policy.PageFeedbacks],
    );
    expect(view.find('img').exists()).toBe(false);
    expect(view.text()).toContain('<img src=x onerror=alert(1)>');
    expect(view.text()).toContain('Resolved');
  });
  it('preserves notification settings for entity types no longer in the lookup', async () => {
    const service = {
      getEntityTypes: vi.fn(async () => ['Current']),
      getSettings: vi.fn(async () => [
        { id: 'legacy', entityType: 'Legacy', emailAddresses: 'old@example.test' },
      ]),
      updateSettings: vi.fn(async () => {}),
    };
    const { field, click } = await render(AbpCmsFeedbackMailDialog, {}, [
      { provide: PageFeedbackAdminService, useValue: service },
    ]);
    await field('CmsKit::EmailAddresses', 'fallback@example.test');
    await field('Current', 'new@example.test');
    await click('AbpUi::Save');
    expect(service.updateSettings).toHaveBeenCalledWith(
      {
        settings: expect.arrayContaining([
          expect.objectContaining({
            entityType: undefined,
            emailAddresses: 'fallback@example.test',
          }),
          expect.objectContaining({
            id: 'legacy',
            entityType: 'Legacy',
            emailAddresses: 'old@example.test',
          }),
          expect.objectContaining({ entityType: 'Current', emailAddresses: 'new@example.test' }),
        ]),
      },
      expect.anything(),
    );
  });
  it('does not query or update feedback after a failed detail read', async () => {
    const service = {
      get: vi.fn(async () => {
        throw rejected(404);
      }),
      update: vi.fn(async () => ({})),
    };
    const { click, view } = await render(AbpCmsFeedbackDialog, { id: 'feedback' }, [
      { provide: PageFeedbackAdminService, useValue: service },
    ]);
    expect(view.text()).toContain('AbpUi::ErrorLoadingDatatable');
    await click('AbpUi::Save');
    expect(service.update).not.toHaveBeenCalled();
  });
});

describe('CMS Pro preferences and settings', () => {
  it('uses subscription selections when saving newsletter preferences', async () => {
    const service = {
      get: vi.fn(async () => ({
        id: 'reader',
        emailAddress: 'reader@example.test',
        creationTime: '2026-01-01',
      })),
      getNewsletterPreferencesByEmailAddress: vi.fn(async () => [
        {
          preference: 'updates',
          displayPreference: 'Product updates',
          isSelectedByEmailAddress: true,
        },
      ]),
      updatePreferences: vi.fn(async () => {}),
    };
    const { view, click } = await render(
      AbpCmsNewsletterDialog,
      { id: 'reader', mode: 'preferences' },
      [{ provide: NewsletterRecordAdminService, useValue: service }],
    );
    const checkbox = view.findAll('input[type=checkbox]').at(-1);
    await checkbox?.setValue(false);
    await click('AbpUi::Save');
    expect(service.updatePreferences).toHaveBeenCalledWith(
      expect.objectContaining({
        emailAddress: 'reader@example.test',
        preferenceDetails: [{ preference: 'updates', isEnabled: false }],
      }),
      expect.anything(),
    );
  });
  it('downloads a fresh template without submitting an import', async () => {
    const service = {
      getDownloadToken: vi.fn(async () => ({ token: 'template-token' })),
      getImportNewslettersSampleFile: vi.fn(async () => new Blob(['template'])),
    };
    const { click, download } = await render(AbpCmsNewsletterDialog, { mode: 'import' }, [
      { provide: NewsletterRecordAdminService, useValue: service },
    ]);
    await click('::CmsKitProUi:DownloadTemplateFile');
    expect(service.getImportNewslettersSampleFile).toHaveBeenCalledWith(
      { token: 'template-token' },
      expect.anything(),
    );
    expect(download).toHaveBeenCalledTimes(1);
  });
  it('keeps saved settings clean when a following configuration refresh fails', async () => {
    const service = {
      get: vi.fn(async () => ({ receiverEmailAddress: 'old@example.test' })),
      update: vi.fn(async () => {}),
    };
    const { injector, field, click, view } = await render(AbpCmsSettingsForm, { kind: 'contact' }, [
      { provide: ContactSettingService, useValue: service },
      { provide: PageFeedbackSettingsService, useValue: {} },
    ]);
    vi.spyOn(injector.get(ConfigStateService), 'refreshAppState').mockRejectedValue(rejected(503));
    await field('CmsKit::ReceiverEmailAddress', 'new@example.test');
    await click('AbpUi::Save');
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledTimes(1);
    expect(view.text()).toContain('AbpUi::ErrorLoadingDatatable');
  });
  it('saves explicit false values in global feedback settings without requiring list access', async () => {
    const service = {
      get: vi.fn(async () => ({ isAutoHandled: true, requireCommentsForNegativeFeedback: true })),
      update: vi.fn(async () => {}),
    };
    const { view, injector, click } = await render(
      AbpCmsSettingsForm,
      { kind: 'feedbacks' },
      [
        { provide: ContactSettingService, useValue: {} },
        { provide: PageFeedbackSettingsService, useValue: service },
      ],
      {},
      [Policy.PageFeedbacksSettingManagement],
    );
    vi.spyOn(injector.get(ConfigStateService), 'refreshAppState').mockResolvedValue(
      injector.get(ConfigStateService).snapshot(),
    );
    await view.findAll('input[type=checkbox]')[0]?.setValue(false);
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledWith(
      { isAutoHandled: false, requireCommentsForNegativeFeedback: true },
      expect.anything(),
    );
  });
});

describe('completed CMS imports', () => {
  it('closes a completed import without asking to discard saved data', async () => {
    const service = {
      importNewslettersFromFile: vi.fn(async () => ({
        allCount: 1,
        succeededCount: 1,
        failedCount: 0,
        isAllSucceeded: true,
      })),
    };
    const { view, click, injector } = await render(AbpCmsNewsletterDialog, { mode: 'import' }, [
      { provide: NewsletterRecordAdminService, useValue: service },
    ]);
    const input = view.get('input[type=file]');
    Object.defineProperty(input.element, 'files', {
      value: [new File(['content'], 'subscribers.csv')],
    });
    await input.trigger('change');
    await click('::CmsKitProUi:Upload');
    await click('AbpUi::Close');
    expect(injector.get(ConfirmationService).warn).not.toHaveBeenCalled();
  });
});

describe('CMS Pro settings navigation', () => {
  it('preserves a contact draft when switching to feedback settings and back', async () => {
    const contact = { get: vi.fn(async () => ({ receiverEmailAddress: 'old@example.test' })) };
    const feedback = {
      get: vi.fn(async () => ({ isAutoHandled: false, requireCommentsForNegativeFeedback: false })),
    };
    const { view, field, click } = await render(AbpCmsKitProSettings, {}, [
      { provide: ContactSettingService, useValue: contact },
      { provide: PageFeedbackSettingsService, useValue: feedback },
    ]);
    await field('CmsKit::ReceiverEmailAddress', 'draft@example.test');
    await click('::CmsKitProUi:PageFeedback');
    await click('CmsKit::CmsKitPro:Contact');
    expect((view.get('input[type=email]').element as HTMLInputElement).value).toBe(
      'draft@example.test',
    );
    expect(contact.get).toHaveBeenCalledTimes(2);
  });
  it('formats newsletter details as readable dates and plain text', async () => {
    const service = {
      get: vi.fn(async () => ({
        id: 'reader',
        emailAddress: 'reader@example.test',
        creationTime: '2026-01-01T10:30:00Z',
        preferences: [{ preference: 'Updates', source: 'Website', sourceUrl: '/subscribe' }],
      })),
    };
    const { view } = await render(AbpCmsNewsletterDialog, { id: 'reader', mode: 'details' }, [
      { provide: NewsletterRecordAdminService, useValue: service },
    ]);
    expect(view.text()).toContain('Website');
    expect(view.text()).toContain('/subscribe');
    expect(view.text()).not.toContain('2026-01-01T10:30:00Z');
  });
  it('creates a normal forwarded URL without adding read-only or audit properties', async () => {
    const service = { create: vi.fn(async () => ({ id: 'url' })) };
    const { field, click } = await render(AbpCmsUrlDialog, {}, [
      { provide: UrlShortingAdminService, useValue: service },
    ]);
    await field('CmsKit::Source', '/guide');
    await field('CmsKit::Target', '/docs/start');
    await click('AbpUi::Save');
    expect(service.create).toHaveBeenCalledWith(
      { source: '/guide', target: '/docs/start', isRegex: false },
      expect.anything(),
    );
  });
});

describe('CMS Pro form omissions', () => {
  it('preserves existing poll fields removed by a form contributor', async () => {
    const service = pollService();
    const contributions: CmsKitProAdminConfigOptions = {
      editFormPropContributors: {
        [Keys.PollModal]: [
          props => {
            props.dropByValue('showHoursLeft', (prop, name) => prop.name === name);
          },
        ],
      },
    };
    const { click } = await render(
      AbpCmsPollDialog,
      { id: 'poll' },
      [{ provide: PollAdminService, useValue: service }],
      contributions,
    );
    await click('AbpUi::Save');
    expect(service.update).toHaveBeenCalledWith(
      'poll',
      expect.objectContaining({ showHoursLeft: true }),
      expect.anything(),
    );
  });
});

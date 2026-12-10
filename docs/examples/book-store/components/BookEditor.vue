<template>
  <AbpModal v-model:visible="visible" :dirty="form.dirty" :busy="busy">
    <template #header>
      <h2 class="h5 mb-0">{{ t(selected ? 'AbpUi::Edit' : 'BookStore::NewBook') }}</h2>
    </template>
    <form id="book-editor" class="d-grid gap-3" @submit.prevent="save">
      <AbpFormField
        v-slot="field"
        :label="t('BookStore::Name')"
        :errors="errorsOf('name')"
        required
      >
        <AbpInput
          :id="field.id"
          :aria-describedby="field.describedBy"
          :invalid="field.invalid"
          :model-value="form.controls.name.value"
          :disabled="busy"
          @update:model-value="form.controls.name.value = String($event ?? '')"
          @blur="form.controls.name.markAsTouched()"
        />
      </AbpFormField>
      <AbpFormField
        v-slot="field"
        :label="t('BookStore::Author')"
        :errors="errorsOf('authorId')"
        required
      >
        <AbpSelect
          :id="field.id"
          :aria-describedby="field.describedBy"
          :invalid="field.invalid"
          :model-value="form.controls.authorId.value"
          :options="authorOptions"
          :disabled="busy"
          @update:model-value="form.controls.authorId.value = String($event ?? '')"
          @blur="form.controls.authorId.markAsTouched()"
        />
      </AbpFormField>
      <AbpFormField
        v-slot="field"
        :label="t('BookStore::Type')"
        :errors="errorsOf('type')"
        required
      >
        <AbpSelect
          :id="field.id"
          :aria-describedby="field.describedBy"
          :invalid="field.invalid"
          :model-value="form.controls.type.value"
          :options="typeOptions"
          :disabled="busy"
          @update:model-value="
            form.controls.type.value = bookTypes.find(type => type === $event) ?? null
          "
          @blur="form.controls.type.markAsTouched()"
        />
      </AbpFormField>
      <AbpFormField
        v-slot="field"
        :label="t('BookStore::PublishDate')"
        :errors="errorsOf('publishDate')"
        required
      >
        <AbpDatePicker
          :id="field.id"
          v-model="form.controls.publishDate.value"
          :aria-describedby="field.describedBy"
          :invalid="field.invalid"
          :disabled="busy"
          @blur="form.controls.publishDate.markAsTouched()"
        />
      </AbpFormField>
      <AbpFormField
        v-slot="field"
        :label="t('BookStore::Price')"
        :errors="errorsOf('price')"
        required
      >
        <AbpInput
          :id="field.id"
          :aria-describedby="field.describedBy"
          :invalid="field.invalid"
          :model-value="form.controls.price.value"
          :disabled="busy"
          type="number"
          :step="0.01"
          @update:model-value="
            form.controls.price.value = $event === null || $event === '' ? null : Number($event)
          "
          @blur="form.controls.price.markAsTouched()"
        />
      </AbpFormField>
      <p
        v-for="message in form.unmatchedServerErrors"
        :key="message"
        class="alert alert-danger"
        role="alert"
      >
        {{ message }}
      </p>
    </form>
    <template #footer="{ close }">
      <AbpButton variant="secondary" outline :disabled="busy" @click="close">{{
        t('AbpUi::Cancel')
      }}</AbpButton>
      <AbpButton type="submit" form="book-editor" :loading="busy">{{ t('AbpUi::Save') }}</AbpButton>
    </template>
  </AbpModal>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue';
import { inject, useLocalization, usePermission } from '@lsw-abpvue/core';
import {
  AbpButton,
  AbpDatePicker,
  AbpFormField,
  AbpInput,
  AbpModal,
  AbpSelect,
  useAbpForm,
  useServerValidation,
  useToaster,
  useValidationMessages,
  Validators,
  type AbpOption,
} from '@lsw-abpvue/theme-shared';
import { AuthorService } from '../proxy/authors';
import { BookService, BookType, type BookDto, type CreateUpdateBookDto } from '../proxy/books';

const props = withDefaults(defineProps<{ enforcePermissions?: boolean | undefined }>(), {
  enforcePermissions: false,
});
const emit = defineEmits<{ saved: [] }>();
const books = inject(BookService);
const authors = inject(AuthorService);
const permission = usePermission();
const { t } = useLocalization();
const toaster = useToaster();
const messages = useValidationMessages();
const lifetime = new AbortController();
onBeforeUnmount(() => lifetime.abort());
const visible = ref(false);
const busy = ref(false);
const selected = shallowRef<BookDto>();
const authorOptions = shallowRef<AbpOption[]>([]);
const bookTypes = Object.values(BookType).filter(
  (value): value is BookType => typeof value === 'number',
);
const typeOptions = computed<AbpOption[]>(() =>
  bookTypes.map(value => ({ value, label: t(`BookStore::Enum:BookType.${value}`) })),
);
const form = useAbpForm({
  name: { value: '', validators: [Validators.required(), Validators.maxLength(128)] },
  authorId: { value: '', validators: [Validators.required()] },
  type: { value: null as BookType | null, validators: [Validators.required()] },
  publishDate: { value: null as string | null, validators: [Validators.required()] },
  price: { value: null as number | null, validators: [Validators.required(), Validators.min(0)] },
});
useServerValidation(form);
function errorsOf(name: keyof typeof form.controls): string[] {
  const field = form.controls[name];
  return field.touched ? messages(field.errors) : [];
}
function allowed(editing: boolean): boolean {
  return (
    !props.enforcePermissions ||
    (permission.isGranted('BookStore.Books') &&
      permission.isGranted(editing ? 'BookStore.Books.Edit' : 'BookStore.Books.Create') &&
      permission.isGranted('BookStore.Authors'))
  );
}
async function open(record?: BookDto): Promise<void> {
  if (busy.value || !allowed(Boolean(record))) return;
  busy.value = true;
  try {
    const [lookup, detail] = await Promise.all([
      authors.getList({ maxResultCount: 1000, sorting: 'name' }, { signal: lifetime.signal }),
      record?.id ? books.get(record.id, { signal: lifetime.signal }) : undefined,
    ]);
    if (lifetime.signal.aborted || !allowed(Boolean(record))) return;
    authorOptions.value = lookup.items.map(author => ({
      value: author.id ?? '',
      label: author.name ?? '',
    }));
    selected.value = detail;
    form.reset({
      name: detail?.name ?? '',
      authorId: detail?.authorId ?? '',
      type: detail?.type ?? null,
      publishDate: detail?.publishDate.slice(0, 10) ?? null,
      price: detail?.price ?? null,
    });
    visible.value = true;
  } catch {
    // The application's HTTP error handler reports the failed request.
  } finally {
    busy.value = false;
  }
}
async function save(): Promise<void> {
  if (busy.value || !visible.value || !allowed(Boolean(selected.value)) || !form.validate()) return;
  const { name, authorId, type, publishDate, price } = form.value;
  if (type === null || publishDate === null || price === null) return;
  const input: CreateUpdateBookDto = { name, authorId, type, publishDate, price };
  busy.value = true;
  try {
    if (selected.value?.id)
      await books.update(selected.value.id, input, { signal: lifetime.signal });
    else await books.create(input, { signal: lifetime.signal });
    if (lifetime.signal.aborted) return;
    visible.value = false;
    toaster.success('AbpUi::SavedSuccessfully');
    emit('saved');
  } catch {
    // Preserve the draft; server member errors are attached by useServerValidation.
  } finally {
    busy.value = false;
  }
}
defineExpose({ open });
</script>

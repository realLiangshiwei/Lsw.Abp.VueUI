<template>
  <div data-demo="form-field">
    <h3 class="h5">User extension fields</h3>
    <AbpExtensibleForm :form="form" :record="record" />
    <AbpButton @click="save">Save locally</AbpButton>
    <output v-if="saved" class="json-result"
      ><code>{{ saved }}</code></output
    >
  </div>
</template>

<script setup lang="ts">
import { onScopeDispose, ref } from 'vue';
import {
  createInjector,
  inject,
  LocalizationService,
  provideAbp,
  runInInjectionContext,
} from '@lsw-abpvue/core';
import {
  AbpExtensibleForm,
  EXTENSIONS_IDENTIFIER,
  ExtensionsService,
  FormProp,
  PropType,
  useExtensibleForm,
} from '@lsw-abpvue/components';
import { IdentityComponents } from '@lsw-abpvue/identity';
import type { IdentityUserDto } from '@lsw-abpvue/identity/proxy';
import { AbpButton, Validators } from '@lsw-abpvue/theme-shared';
import { combinedUserFormFields } from './combined-user-form-fields';

const identifier = IdentityComponents.Users;
inject(LocalizationService).addLocalization([
  {
    culture: 'en',
    resources: [
      {
        resourceName: 'BookStore',
        texts: { EmployeeCode: 'Employee code', SocialSecurityNumber: 'Social security number' },
      },
    ],
  },
]);
const registry = createInjector([]);
onScopeDispose(() => registry.destroy());
const extensions = registry.get(ExtensionsService);
const fields = extensions.editFormProps.get<IdentityUserDto>(identifier);
fields.addContributor(list =>
  list.addManyTail(
    FormProp.createMany<IdentityUserDto>([
      {
        name: 'userName',
        displayName: 'User name',
        type: PropType.String,
        validators: () => [Validators.required()],
      },
      { name: 'surname', displayName: 'Surname', type: PropType.String },
    ]),
  ),
);
for (const contribution of combinedUserFormFields.editFormPropContributors[identifier])
  fields.addContributor(contribution);
const pageInjector = provideAbp([
  { provide: EXTENSIONS_IDENTIFIER, useValue: identifier },
  { provide: ExtensionsService, useValue: extensions },
]);
const record: IdentityUserDto = {
  id: '1',
  userName: 'alex',
  surname: 'Morgan',
  isActive: true,
  emailConfirmed: true,
  phoneNumberConfirmed: false,
  lockoutEnabled: false,
  accessFailedCount: 0,
  entityVersion: 0,
  extraProperties: { EmployeeCode: 'DEV-042', SocialSecurityNumber: '12345678' },
};
const form = runInInjectionContext(pageInjector, () => useExtensibleForm(record));
const saved = ref('');
function save(): void {
  if (form.form.validate())
    saved.value = JSON.stringify(form.toRequestBody().extraProperties, null, 2);
}
</script>

<style scoped>
.json-result {
  display: block;
  margin-top: 16px;
  padding: 16px;
  overflow-x: auto;
  border: 1px solid var(--bs-border-color);
  border-radius: var(--bs-border-radius);
  background: var(--bs-tertiary-bg);
  white-space: pre;
  font-family: var(--bs-font-monospace);
  line-height: 1.6;
}
.json-result code {
  display: block;
  padding: 0;
  background: transparent;
  color: inherit;
  font: inherit;
}
</style>

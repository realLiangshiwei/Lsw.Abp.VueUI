<template>
  <BookWorkspace v-if="canRead" :key="sessionKey" />
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ConfigStateService, inject, usePermission } from '@lsw-abpvue/core';
import BookWorkspace from '../components/BookWorkspaceFinal.vue';

const config = inject(ConfigStateService);
const permission = usePermission();
const canRead = computed(
  () => config.snapshot().currentUser.isAuthenticated && permission.isGranted('BookStore.Books'),
);
const sessionKey = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    [
      'BookStore.Books.Create',
      'BookStore.Books.Edit',
      'BookStore.Books.Delete',
      'BookStore.Authors',
    ].map(policy => permission.isGranted(policy)),
  ]),
);
</script>

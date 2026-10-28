<template>
  <li class="abp-chat-icon nav-item">
    <RouterLink
      class="nav-link position-relative"
      to="/chat"
      :aria-label="localization.t('Chat::Menu:Chat')"
    >
      <i class="bi bi-chat-dots" aria-hidden="true" />
      <span v-if="chat.unreadMessagesCount.value" class="badge bg-danger">{{
        chat.unreadMessagesCount.value
      }}</span>
    </RouterLink>
  </li>
</template>
<script setup lang="ts">
import { inject, useLocalization } from '@lsw-abpvue/core';
import { RouterLink } from 'vue-router';
import { ChatConfigService } from '../services/chat-config.service.js';
const chat = inject(ChatConfigService);
const localization = useLocalization();
</script>
<style scoped>
.abp-chat-icon .badge {
  position: absolute;
  top: 0;
  right: -0.5rem;
}
</style>

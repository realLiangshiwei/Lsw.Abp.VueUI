<template>
  <AbpDynamicLayout :default-layout="LayoutType.application">
    <RouterView />
    <AbpGdprCookieConsent />
  </AbpDynamicLayout>
</template>

<script setup lang="ts">
import { LayoutType } from '@lsw-abpvue/core';
import { AbpDynamicLayout } from '@lsw-abpvue/core/router';
import { AbpGdprCookieConsent } from '@lsw-abpvue/gdpr/config';
import { RouterView } from 'vue-router';
</script>

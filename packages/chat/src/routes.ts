import { ChatPolicyNames } from '@lsw-abpvue/chat/config';
import { AbpReplaceableRouteContainer, AbpRouterOutlet } from '@lsw-abpvue/core/router';
import { defineAsyncComponent } from 'vue';
import type { RouteRecordRaw } from 'vue-router';
import { ChatComponents } from './enums/components.js';

export const AbpChatPage = defineAsyncComponent(() => import('./components/ChatPage.vue'));

export function createChatRoutes(): RouteRecordRaw[] {
  return [
    {
      path: '/chat',
      component: AbpRouterOutlet,
      meta: {
        requiresAuthentication: true,
        requiredPolicy: ChatPolicyNames.Messaging,
        hideBreadcrumb: true,
      },
      children: [
        {
          path: '',
          component: AbpReplaceableRouteContainer,
          meta: {
            title: 'Chat::Menu:Chat',
            replaceableComponent: { key: ChatComponents.Chat, defaultComponent: AbpChatPage },
          },
        },
      ],
    },
  ];
}

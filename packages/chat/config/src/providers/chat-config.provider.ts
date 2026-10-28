import {
  inject,
  LayoutType,
  makeEnvironmentProviders,
  provideAppInitializer,
  RoutesService,
  type EnvironmentProviders,
} from '@lsw-abpvue/core';
import { SettingTabsService } from '@lsw-abpvue/setting-management/config';
import { NavItemsService } from '@lsw-abpvue/theme-shared';
import { defineAsyncComponent } from 'vue';
import ChatIcon from '../components/ChatIcon.vue';
import { ChatPolicyNames, ChatRouteNames, ChatSettingTabNames } from '../enums/chat.js';
import { ChatConfigService } from '../services/chat-config.service.js';

export function provideChatConfig(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const chat = inject(ChatConfigService);
      inject(RoutesService).add([
        {
          name: ChatRouteNames.Chat,
          path: '/chat',
          requiredPolicy: ChatPolicyNames.Messaging,
          layout: LayoutType.application,
          iconClass: 'bi bi-chat-dots',
          breadcrumbText: 'Chat::Menu:Chat',
          invisible: true,
        },
      ]);
      inject(NavItemsService).add([
        {
          name: 'Chat.ChatIconComponent',
          requiredPolicy: ChatPolicyNames.Messaging,
          visible: () => chat.enabled.value,
          component: ChatIcon,
          order: 99.99,
        },
      ]);
      inject(SettingTabsService).add([
        {
          name: ChatSettingTabNames.Chat,
          order: 100,
          requiredPolicy: ChatPolicyNames.SettingManagement,
          visible: () => chat.enabled.value,
          component: defineAsyncComponent(() => import('../components/ChatSettings.vue')),
        },
      ]);
      chat.init();
    }),
  ]);
}

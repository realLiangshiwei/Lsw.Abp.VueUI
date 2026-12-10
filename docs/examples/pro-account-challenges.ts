import { AuthService, inject, type LoginParams } from '@lsw-abpvue/core';
import { AccountAuthFlowService, type AccountAuthStep } from '@lsw-abpvue/account-pro';

const stepRoutes: Record<AccountAuthStep, string> = {
  'two-factor': '/account/send-security-code',
  'recovery-code': '/account/login-with-recovery-code',
  'change-password': '/account/change-password',
  'confirm-user': '/account/confirm-user',
};

export function useLocalAccountChallenges() {
  const flow = inject(AccountAuthFlowService);
  const auth = inject(AuthService);
  const routeFor = (step: AccountAuthStep | undefined) =>
    step === undefined ? undefined : stepRoutes[step];

  return {
    challenge: flow.challenge,
    authenticated: auth.isAuthenticated,
    login: async (params: LoginParams) => routeFor(await flow.login(params)),
    verify: async (provider: string, code: string, rememberBrowser = false) =>
      routeFor(await flow.verify(provider, code, rememberBrowser)),
    recover: async (code: string) => routeFor(await flow.recover(code)),
    changePassword: async (currentPassword: string, newPassword: string) =>
      routeFor(await flow.changePassword(currentPassword, newPassword)),
    cancel: flow.clear,
  };
}

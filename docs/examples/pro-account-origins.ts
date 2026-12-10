import { provideAccountProConfig } from '@lsw-abpvue/account-pro/config';

export const accountOriginProvider = provideAccountProConfig({
  appName: 'MVC',
  redirectUrl: '/',
  hostOrigin: 'https://app.example.com',
  trustedOrigins: ['https://app.example.com', 'https://acme.example.com'],
  tenantOrigins: {
    '11111111-1111-1111-1111-111111111111': 'https://acme.example.com',
  },
  linkReturnPath: '/account/workflows',
});

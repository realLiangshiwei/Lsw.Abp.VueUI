import {
  APP_INITIALIZERS,
  ConfigStateService,
  createInjector,
  RoutesService,
} from '@lsw-abpvue/core';
import { describe, expect, it } from 'vitest';
import { fileManagementGuard } from '../../src/guards/file-management.guard.js';
import { createFileManagementRoutes } from '../../src/routes.js';
import {
  FILE_UPLOAD_OPTIONS,
  FileManagementPolicyNames,
  FileManagementRouteNames,
  provideFileManagementConfig,
  withFileUploadOptions,
} from './index.js';

describe('file management configuration', () => {
  it('preserves the official menu, entry policy and tenant feature visibility', () => {
    const injector = createInjector([
      provideFileManagementConfig(withFileUploadOptions({ maxFileSize: 1024 })),
    ]);
    try {
      for (const initialize of injector.get(APP_INITIALIZERS, [], { optional: true }))
        injector.runInContext(initialize);
      expect(injector.get(FILE_UPLOAD_OPTIONS).maxFileSize).toBe(1024);
      const routes = injector.get(RoutesService);
      expect(routes.flat.value).toContainEqual(
        expect.objectContaining({
          name: FileManagementRouteNames.FileManagement,
          path: '/file-management',
          requiredPolicy: FileManagementPolicyNames.DirectoryDescriptor,
          order: 30,
        }),
      );
      const config = injector.get(ConfigStateService);
      for (const [value, enabled] of [
        ['FALSE', false],
        ['true', true],
      ] as const) {
        config.setState({
          ...config.snapshot(),
          features: { values: { 'FileManagement.Enable': value } },
        });
        expect(injector.runInContext(fileManagementGuard)).toBe(enabled);
        expect(
          routes.flat.value.find(item => item.name === FileManagementRouteNames.FileManagement)
            ?.invisible,
        ).toBe(!enabled);
      }
    } finally {
      injector.destroy();
    }
  });
  it('requires authentication and the exact module entry policy', () => {
    expect(createFileManagementRoutes()[0]?.meta).toMatchObject({
      requiresAuthentication: true,
      requiredPolicy: 'FileManagement.DirectoryDescriptor',
    });
  });
  it('keeps the page breadcrumb visible alongside folder navigation', () => {
    expect(createFileManagementRoutes()[0]?.meta?.hideBreadcrumb).not.toBe(true);
  });
});

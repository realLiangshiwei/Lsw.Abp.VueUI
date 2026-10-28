import { defineService, inject, type AbpHttpError, type LocalizationParam } from '@lsw-abpvue/core';
import { DEFAULT_ERROR_MESSAGES } from '../defaults/error-messages.js';
import type { AbpErrorHandler } from '../models/error-handler.js';
import { ConfirmationService } from '../services/confirmation.service.js';

const HEADER = '_AbpErrorFormat';

/**
 * ABP's own error envelope: a message the backend already localized, sometimes with
 * details underneath. Business errors use one error dialog, leaving success
 * notifications and field validation to their own feedback channels.
 */
export const AbpFormatErrorHandler = defineService<AbpErrorHandler>('AbpFormatErrorHandler', () => {
  const confirmation = inject(ConfirmationService);

  return {
    priority: 40,

    canHandle: (error: AbpHttpError): boolean =>
      error.headers?.has(HEADER) === true ||
      Boolean(error.error?.message) ||
      Boolean(error.error?.code),

    handle: async (error: AbpHttpError): Promise<void> => {
      const envelope = error.error ?? {};
      const fallback: LocalizationParam = DEFAULT_ERROR_MESSAGES.default.title;

      if (envelope.details) {
        await confirmation.error(envelope.details, envelope.message ?? fallback, {
          hideCancelBtn: true,
          yesText: 'AbpUi::Close',
        });
        return;
      }

      await confirmation.error(envelope.message || fallback, envelope.message ? fallback : '', {
        hideCancelBtn: true,
        yesText: 'AbpUi::Close',
      });
    },
  };
});

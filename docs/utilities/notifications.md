# Toasts and confirmation

Use a toast for a short outcome and confirmation for a decision before continuing a command.

## Show and update a toast

Call useToaster in setup. Info/success/warn/error/show return an id for remove. Reuse an id to replace its message. Life defaults 5000 ms; zero/sticky keeps it visible. ContainerKey targets a matching ToastHost. Message/title accept localization parameters.

Basic Theme application layout includes a default host; a custom shell supplies a host in the caller’s service scope. [ToastHost](/components/toast-host) has a live example.

## Confirm a command

Place these declarations in setup and pass the actual async operation to confirmAndRun. The command proceeds only for ConfirmationStatus.confirm.

```ts
import { ConfirmationStatus, useConfirmation, useToaster } from '@lsw-abpvue/theme-shared';

const confirmation = useConfirmation();
const toaster = useToaster();
let running = false;

async function confirmAndRun(remove: () => Promise<void>): Promise<void> {
  if (running) return;
  running = true;
  try {
    const answer = await confirmation.warn('AbpUi::AreYouSure', 'AbpUi::AreYouSure');
    if (answer !== ConfirmationStatus.confirm) return;
    await remove();
    toaster.success('AbpUi::SavedSuccessfully');
  } finally {
    running = false;
  }
}
```

Cancel returns reject; allowed dismissal returns dismiss. A new question settles the previous one. Options set button texts, icon and dismissal. The application layout supplies ConfirmHost.

## Choose the feedback surface

Use [FormField](/components/form-field) for member validation, form-level messages for unmatched errors and [page alerts](./page-alerts) for persistent recovery context. HTTP handlers already display ordinary unhandled failures; a local catch can focus on retaining the draft and offering retry.

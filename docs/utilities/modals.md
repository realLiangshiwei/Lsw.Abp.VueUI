# Edit a form in a modal

Prepare a draft, open the dialog and close it after a successful request. Use the modal’s close function for cancellation.

## Complete example

Install [the teaching catalogue backend](/development/example-backend), grant AbpIdentity.Users and add BookStore::Books. Render this component from a page using the existing theme and confirmation host.

<<< ../examples/ModalFormExample.vue

The request creates a catalogue item with the entered name, category fiction and price 0. Rejection retains the draft and field errors.

## Open, save and cancel

Load/reset the form before visible becomes true. Bind dirty for the draft and busy while saving. Footer close, header, Escape and backdrop use cancellation protection; busy blocks them, dirty requests discard confirmation. After success, set visible false directly.

Native input changes count as dirty. For assignment controls outside the form, include their changes in the dirty prop. The page owns route-leave behavior.

## Size and read-only previews

Size defaults md, with sm/lg/xl available. Centered adjusts vertical placement. Header names the dialog, or provide ariaLabel. For a preview that needs no discard question:

```vue
<AbpModal
  v-model:visible="visible"
  :suppress-unsaved-changes-warning="true"
  aria-label="Preview"
>
  <p>{{ preview }}</p>
</AbpModal>
```

Here visible/preview are page state. Suppression keeps the busy close guard. Exact lifecycle and slot contracts are in [Modal](/components/modal).

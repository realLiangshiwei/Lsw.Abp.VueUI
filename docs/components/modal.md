<script setup>
import Example from "../examples/ModalExample.vue";
</script>

# AbpModal

Control the dialog with `v-model:visible`. When a user cancels an edit, the dialog can ask for confirmation before discarding changes.

## Try it

Click **Edit title**, change the title and try **Cancel** or `Escape`. Then try **Save**. The example uses `AbpConfirmHost` to show the confirmation prompt.

<ClientOnly><DocsDemo :example="Example" note="This example uses local data and does not contact a business server." /></ClientOnly>

::: details View example source

<<< ../examples/ModalExample.vue

:::

## Cancel and save

For Cancel, call `close()` from the `footer` slot. After a successful save, set `visible` directly to `false`.

| Action or state                                                             | Dialog behavior                                            |
| --------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Click the header close button or backdrop, press `Escape` or call `close()` | Checks whether the user can cancel                         |
| `busy` is `true`                                                            | Blocks user attempts to close the dialog                   |
| Unsaved changes                                                             | Asks for confirmation before discarding changes by default |
| The app sets `visible` to `false`                                           | Closes without prompting                                   |

Set `busy` to `true` during a save. The dialog tracks native `input` and `change` events in its body. Bind `dirty` to include changes from custom controls or external state.

## Layout and events

The default `size` is `md`. Other sizes are `sm`, `lg` and `xl`. Use `centered` for vertical centering. Supply a title through the `header` slot, or set `ariaLabel` when there is no title.

On each opening, the dialog emits `init` before insertion. The `appear` and `disappear` events report opening and closing. The theme manages focus. See [modal forms](/utilities/modals) for a complete save request.

<!-- component-contract:start -->

## Props, events and slots

[Source](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpModal.vue)

Types come from the public contract and defaults from the current implementation. A dash means no explicit default; optional boolean props are normally false when omitted.

### Props

| Name                            | Type                                        | Required | Default |
| ------------------------------- | ------------------------------------------- | -------- | ------- |
| `visible`                       | `boolean`                                   | Yes      | —       |
| `busy`                          | `boolean \| undefined`                      | No       | —       |
| `size`                          | `'sm' \| 'md' \| 'lg' \| 'xl' \| undefined` | No       | `'md'`  |
| `centered`                      | `boolean \| undefined`                      | No       | —       |
| `dirty`                         | `boolean \| undefined`                      | No       | —       |
| `suppressUnsavedChangesWarning` | `boolean \| undefined`                      | No       | —       |
| `ariaLabel`                     | `string \| undefined`                       | No       | —       |

### Events

| Name             | Payload            |
| ---------------- | ------------------ |
| `update:visible` | `[value: boolean]` |
| `init`           | `[]`               |
| `appear`         | `[]`               |
| `disappear`      | `[]`               |

### Slots

| Name      | Context                                                |
| --------- | ------------------------------------------------------ |
| `header`  | `() => unknown`                                        |
| `default` | `() => unknown`                                        |
| `footer`  | `(context: { close: () => Promise<void> }) => unknown` |

<!-- component-contract:end -->

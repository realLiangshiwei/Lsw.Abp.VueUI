# Page extensions

Contributors configure reusable module pages through stable keys and typed option maps. Use them to add columns, form fields and commands while keeping the module’s workflow.

The examples use the tutorial's `BookStore` localization resource. For `BookStore::Details`, add `Details` to that resource's backend JSON. In another application, use its resource prefix; see [localization](/concepts/localization).

## Create and edit workflow

<DocsClip src="/media/customization/extension-workflow.webm" poster="/images/customization/extension-workflow.png" label="Create from the contributed toolbar and edit through a row action" :width="960" :height="620" />

## Choose a customization

| Task | Guide |
| --- | --- |
| Add a table column | [Columns](/customization/table-columns) |
| Add a create/edit field | [Fields](/customization/form-fields) |
| Add a row command | [Entity actions](/customization/entity-actions) |
| Add a page command | [Toolbar](/customization/toolbar-actions) |
| Change page structure | [Component replacement](/customization/replacement) |

An application-owned business page can use explicit Vue columns and callbacks. Contributors expose the same choices to a reusable module’s host.

## Register typed options

<<< ../examples/users-extension.ts

Pass identityOptions to the existing createIdentityRoutes call. The module resolves defaults, supported backend object extensions and host contributors in that order. Each callback changes the received ordered list.

The five maps are entityPropContributors, entityActionContributors, toolbarActionContributors, createFormPropContributors and editFormPropContributors. A module’s options type lists its supported keys.

## Use the callback context

Property/action callbacks receive a row; form callbacks receive the initial record; toolbar callbacks receive the current-page array. data.getInjected resolves the active services/page commands. Cells and field components have their own Vue prop/model contracts.

Use stable property names/action text keys when removing or reordering items. [Ordering and defaults](/customization/extension-behavior) is the shared reference; [object extensions](/customization/object-extensions) explains backend-defined extra fields.

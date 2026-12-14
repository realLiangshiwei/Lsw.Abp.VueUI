# Page extensions

Use module options to add a column to the Identity user list or a field to the editor while keeping the module’s loading and saving logic. For pages you own, you can edit the Vue component directly.

## Choose an extension point

| Goal | Option |
| --- | --- |
| [Add a table column](/customization/table-columns) | `entityPropContributors` |
| [Add a row action](/customization/entity-actions) | `entityActionContributors` |
| [Add a toolbar button](/customization/toolbar-actions) | `toolbarActionContributors` |
| [Add a field to the create form](/customization/form-fields) | `createFormPropContributors` |
| [Add a field to the edit form](/customization/form-fields) | `editFormPropContributors` |

Each option groups callbacks by component key. The module’s options type lists the supported keys. To change the structure of a page, [wrap or replace the component](/customization/replacement).

## Create and edit workflow

<DocsClip src="/media/customization/extension-workflow.webm" poster="/images/customization/extension-workflow.png" label="Create from the contributed toolbar and edit through a row action" :width="960" :height="620" />

## Add a column and an action to the user list

This example adds a column to `IdentityComponents.Users`. It displays the name and falls back to the username when the name is empty. The row action shows the selected username in a notification.

<<< ../examples/users-extension.ts

Pass the options when registering the Identity routes with `createIdentityRoutes(identityOptions)`. The example uses `BookStore::SelectedUser` for the `SelectedUser` key in the backend’s `BookStore` resource. Adjust the [localization resource](./localization) for your application.

## Access data in callbacks

- Columns and row actions can read the current record.
- Form fields can read the initial record.
- Toolbar actions can read the records on the current page.

Use `data.getInjected` to access services or page commands. Custom cell and field components can also receive values through Vue props and models.

The module loads the defaults, applies supported [backend object extensions](/customization/object-extensions) and then runs the callbacks registered by the application (contributors). Each callback can modify the ordered list it receives. Use property names or action `text` keys to remove or reorder entries. See [ordering and defaults](/customization/extension-behavior).

# Components

Each guide includes a live example, its source code and an API reference. Try the component, then expand the source to see the bindings.

## Pages and forms

| Purpose | Components |
| --- | --- |
| Page structure and tabs | [Page](./page), [TabList](./tab-list) |
| Tables, row actions and paging | [DataTable](./data-table), [GridActions](./grid-actions), [Pagination](./pagination) |
| Fields, input and submission | [FormField](./form-field), [Input](./input), [Button](./button) |
| Options and switches | [Select](./select), [Toggle](./toggle) |
| Dates and times | [DatePicker](./date-picker) |
| Search suggestions | [Typeahead](./typeahead) |
| Hierarchical data | [Tree](./tree) |

To connect these components to your backend, see [list queries](/utilities/lists) and [forms and validation](/utilities/forms).

## Dialogs and feedback

Use [Modal](./modal) for dialogs and [Spinner](./spinner) for loading states. Basic Theme’s application layout already includes [ToastHost](./toast-host) for notifications and [ConfirmHost](./confirm-host) for confirmations.

## Extensible module pages

To let other applications customize a module page, use [ExtensibleTable](./extensible-table) and [PageToolbar](./page-toolbar) for lists and actions. Use [ExtensibleForm](./extensible-form) and [RecordModal](./record-modal) to create and edit records. See [page extensions](/concepts/extensions) to add columns, fields and actions.

# Contributor ordering and defaults

Use this reference when configuring columns, fields or actions. A module assembles its defaults and metadata first, then applies host contributors.

## List operations {#list-operations}

| Method | Result |
| --- | --- |
| addHead / addTail | Insert at an end |
| addByIndex(value, index) | Insert at a zero-based position |
| addBefore(value, predicate) | Insert before match; prepend when absent |
| addAfter(value, predicate) | Insert after match; append when absent |
| dropByValue / dropByValueAll | Remove first/all matches |
| toArray | Read final order |

Locate properties by name and actions by text. To replace an item, remove it and insert its replacement. Contributors modify the received list.

## Callback context

| Callback | PropData.record |
| --- | --- |
| Entity property/action | One row |
| Form property | Initial create/edit record |
| Toolbar action | Readonly current-page array |

getInjected resolves services and page commands in the active scope. Cell components receive record/index/prop/value; field components receive modelValue/prop/record/disabled/readonly and emit update:modelValue. Toolbar components receive action data.

## Property defaults

displayName defaults to name, permission to empty and visible/columnVisible to true. Sorting is opt-in. Form disabled/readonly default false, autocomplete is off, id is name and validators are empty. isExtra defaults false.

A non-nullish stored value takes precedence over defaultValue. When neither a stored value nor defaultValue is available, booleans start false, multi-select empty array, number null and other controls empty string. Create/edit forms use separate lists and are rebuilt for each record.

## Availability and rendering

Permission/columnVisible and saved hiddenColumns filter whole columns; visible filters a row value. Form visibility affects rendering while validators still read control values. Actions support text/displayText/icon, permission/visible and optional custom component.

Use the task guides for [columns](./table-columns), [fields](./form-fields), [row actions](./entity-actions) and [toolbars](./toolbar-actions).

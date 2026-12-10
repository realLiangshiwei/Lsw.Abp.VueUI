# Add a table column

Add a Contact link to Identity Users, replacing the separate email column. The built-in list, paging and editor remain available.

## Result

<DocsImage src="/images/customization/user-columns.png" alt="Users with a custom Contact column" :width="1440" :height="1000" />

## 1. Create the cell

Save this component as `src/components/ContactCell.vue`. It renders the user’s email as a link and a dash when the address is empty.

<<< ../examples/ContactCell.vue

## 2. Define the column

Save as `src/identity-options.ts` and change the component import to `./components/ContactCell.vue`. The contributor removes email and inserts contact after userName.

<<< ../examples/user-columns.ts

## 3. Apply the options

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userColumns } from './identity-options';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userColumns)),
);
```

Use identityRoute in the existing router array, replacing the previous Identity registration. Keep provideIdentityConfig in startup. Open `/identity/users` to see the link.

The internal column name is contact; its heading reuses the existing Email address text, as shown in the screenshot.

## Column options

| Option | Use |
| --- | --- |
| name / displayName | Stable identity and localized heading |
| isExtra | Read extraProperties[name] |
| valueResolver | Derive text from the record; accepts value, Promise, Ref or getter |
| component | Render a rich Vue cell with record/index/prop/value |
| sortable / columnWidth | Backend sort field and width hint |
| permission / columnVisible | Show the whole column |
| visible | Show a value for one row |

Contact is derived and has no matching backend sort field, so sortable stays false. For one table instance, use a cell-{name} slot; use a contributor to customize the reusable module. See [list ordering](./extension-behavior#list-operations).

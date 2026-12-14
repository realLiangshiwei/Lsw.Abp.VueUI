# Introduction

Lsw.Abp.VueUI is a Vue 3 frontend for ABP Framework. It includes authentication, application modules, a Bootstrap theme and a command-line interface (CLI).

This community project follows the features and extension points of the official ABP Angular UI. You can keep your ABP backend conventions and build the frontend with TypeScript, the Vue Composition API and Vue Router. An existing ABP backend needs no Vue-specific server framework.

## Key features

- [Framework services](/framework/) give you access to the current user, permissions, localization and multi-tenancy. You can [generate TypeScript proxies](./backend) from the backend API.
- [Application modules](/modules/) include pages for managing users, roles and tenants. Use [page extensions](/concepts/extensions) to add columns, form fields and actions.
- [Basic Theme](/customization/basic-theme) provides page layouts, responsive navigation and light and dark modes. Build your own pages with [components](/components/) such as tables, forms and dialogs.
- The [CLI](/cli/) can create a solution, add Vue to an existing backend and generate [application pages](./crud-page) and reusable modules.

## Get started {#start}

Check the [environment requirements](./prerequisites), then choose the guide that fits your project.

- [Create a solution](./new-solution)
- [Use an existing solution](./existing-solution) or [generate a standalone frontend from an API URL](./existing-solution#remote-backend)
- [Migrate from Angular](./angular-migration)

For a complete example, follow the [BookStore tutorial](/tutorials/) to build a book list and editor, check permissions and localize the page.

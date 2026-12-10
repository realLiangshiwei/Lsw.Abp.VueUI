# Framework

Framework topics explain the services and UI features used by applications and module pages. Read the [BookStore tutorial](/tutorials/) for a guided project, or choose a topic below for a specific task.

## Fundamentals

Start with [project structure](/development/structure), [startup](/development/startup) and [configuration](/guide/configuration). [Dependency injection](/concepts/dependency-injection) explains service registration and scope; [services and composables](/development/common-tasks) shows how application code consumes them.

[Authentication](/guide/authentication), [permissions](/concepts/permissions) and [localization](/concepts/localization) cover the shared ABP features.

## Client services

| Task | Topics |
| --- | --- |
| Read session and backend configuration | [Application state](/concepts/state), [current user](/core/current-user), [multi-tenancy](/core/multi-tenancy) |
| Call an API | [HTTP](/core/http), [typed proxies](/guide/backend), [errors](/core/http-errors), [request lifecycle](/utilities/requests) |
| Read settings and features | [Settings and features](/core/settings-features), [global features](/core/global-features) |
| Coordinate application behavior | [Events](/core/event-bus), [dates](/utilities/dates), [platform services](/utilities/platform) |

## UI development

[Routes and menus](/concepts/routes-and-menu) and [document titles](/core/title-strategy) connect pages to navigation. Use [lists](/utilities/lists), [forms](/utilities/forms) and [modal forms](/utilities/modals) to build a page, then add [notifications](/utilities/notifications) or [page alerts](/utilities/page-alerts).

The [page generator](/guide/crud-page) can create a starting page from backend metadata. [Component guides](/components/) provide interactive examples and API tables.

## Modules and customization

[Application modules](/modules/) document ready-made screens and their integration. [Customization](/concepts/extensions) covers changing their columns, actions and fields; [themes](/concepts/themes) covers appearance and layout.

To publish your own UI package, follow [module development](/development/module-development) and [package dependencies](/concepts/packages).

# Themes

A theme supplies controls and layouts for the same application and module code. Theme-shared defines the contracts; Basic Theme is the default implementation.

## Choose how much to change

| Change | Configure |
| --- | --- |
| Brand and accent colors | [Basic Theme](/customization/basic-theme) |
| Sidebar, navbar or user menu | [Branding and menus](/customization/layout) |
| One shared control | provideThemeComponents |
| Page or shell component | ReplaceableComponentsService |
| Another UI system | [Implement a theme](/customization/create-theme) |

## Controls and layouts

Module pages import controls from theme-shared. The registered theme implements thirteen controls, including [Input](/components/input), [Select](/components/select), [Tree](/components/tree) and [Modal](/components/modal). Their props, models, events and slots stay consistent across themes.

Route meta.layout selects application, account or empty. The theme renders menu data from Core and includes its feedback hosts. Register the provider and import its stylesheet during application startup.

## Services and presentation

ToasterService, ConfirmationService and PageAlertService hold feedback state; theme renderers display it. Basic Theme’s application layout already provides the default hosts. A custom layout supplies corresponding renderers in the same injector scope.

Theme implementations keep visual-library dependencies inside their package. Business modules depend on shared contracts, so the host can select a theme. See [package boundaries](./packages).

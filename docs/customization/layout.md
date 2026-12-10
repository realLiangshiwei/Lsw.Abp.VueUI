# Customize branding and menus

Change the application brand, add a sidebar page, and place links or commands in the navbar and user menu.

## Result

<DocsImage src="/images/customization/navigation.png" alt="Custom brand, Support sidebar group, Help navbar link and My activity user command" :width="1440" :height="1000" />

## Choose the menu surface

| Surface | Configure with |
| --- | --- |
| Sidebar hierarchy | RoutesService |
| Navbar item/widget | NavItemsService |
| User menu command | UserMenuService |
| Logo or shell markup | ThemeBasicComponents replacement key |

Name identifies an item, parentName sets its parent, order sorts siblings and requiredPolicy/visible control availability. A sidebar path links to a real Vue Router record.

## 1. Set the brand

Set application.name and application.logoUrl in dynamic-env.json. Place the logo in public and use its deployed URL, including a subpath when applicable. For richer markup, copy this to src/components/BrandLogo.vue.

<<< ../examples/BrandLogo.vue

## 2. Create a navbar link

Save as src/components/HelpNavItem.vue. It renders the list item, RouterLink and badge.

<<< ../examples/HelpNavItem.vue

## 3. Register navigation

Save as src/custom-navigation.ts and adjust both component imports. Add customNavigation after router, theme and module providers. Create real /help and /activity routes and add the BookStore Support/Help/New/Activity texts.

<<< ../examples/custom-navigation.ts

The example creates Support → Help, moves Identity, adds the navbar component and shows My activity while authenticated. Its user-menu action calls router.push.

## Update an item or replace a shell part

Patch by name to change text/icon/order; remove([name]) removes a branch. Component navbar items render their own links; command items use action.

ThemeBasicComponents exposes Logo, Routes, NavItems and ApplicationLayout. Register a [replacement](./replacement) after the theme defaults. A full application layout renders route content, breadcrumbs, navigation and feedback hosts.

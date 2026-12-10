# Implement a theme

Create a theme package that supplies the shared controls and three layouts while reusing the existing module pages.

## The theme surface

<DocsImage src="/images/customization/custom-theme.png" alt="Shared controls in the application theme" :width="1440" :height="1000" />

A theme provides thirteen controls listed by ABP_COMPONENT_KEYS and the application/account/empty layouts. The [component guides](/components/) show each control’s model, slots and interaction.

## 1. Implement the controls

Use the props/emits/slots types from theme-shared. Keep models controlled: emit documented values, forward field label/error attributes, and implement keyboard/focus behavior. Use useModal for shared dirty/busy closing and expose its guarded close in the footer.

Keep the visual library, CSS and icons in the theme package. Module pages import shared controls from theme-shared.

## 2. Register controls and layouts

<<< ../examples/custom-theme.ts

Pass provideCustomTheme(controls, layouts) to the existing startup providers in place of provideAbpThemeBasic. The map uses application/account/empty roles; DYNAMIC_LAYOUTS from core/router supports an alternative mapping. Import the theme stylesheet in main.ts.

## 3. Render navigation and feedback

Layouts receive page content through their default slot. RoutesService supplies sidebar data, NavItemsService supplies navbar items and UserMenuService supplies account commands. The application layout also renders matching toast, confirmation and page-alert hosts.

Use runThemeContractTests from theme-shared/testing with its ThemeUnderTest adapter, then view the module pages in your theme. For smaller changes, start with [Basic Theme](./basic-theme) or [one-control replacement](./replacement).

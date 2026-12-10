<script setup>
import Example from '../examples/CustomizationFieldsExample.vue';
</script>

# Add or customize a form field

Configure fields on a module’s create/edit forms. The examples add a backend extra property and a reusable uppercase input.

## Result

<DocsClip src="/media/customization/form-field.webm" poster="/images/customization/form-field.png" label="Typing an employee code, converting it to uppercase and saving extra properties" :width="960" :height="620" />

The local example types `abp-vue`, displays `ABP-VUE`, and shows the generated `extraProperties` after Save locally.

## 1. Configure the backend property

Define SocialSecurityNumber and its storage using [object extensions](./object-extensions). Then save this contribution as src/user-form-fields.ts. It replaces the automatic same-name mapping with explicit required/length rules.

<<< ../examples/user-form-fields.ts

## 2. Apply create/edit options

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userFormFields } from './user-form-fields';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userFormFields)),
);
```

Replace the existing Identity route and keep provideIdentityConfig. Create and edit have separate maps; the example registers the appropriate callback in both.

## 3. Supply a custom control

Declare EmployeeCode as an optional backend string extension. Save the control as src/components/CustomCodeInput.vue and its contributor as src/custom-user-control.ts, adjusting the component import. Add BookStore::EmployeeCode.

<<< ../examples/CustomCodeInput.vue

<<< ../examples/custom-user-control.ts

Combine both sets of contributors so the SocialSecurityNumber field remains available. Save as src/combined-user-form-fields.ts:

<<< ../examples/combined-user-form-fields.ts

In routes.ts, import combinedUserFormFields from './combined-user-form-fields' and pass it to createIdentityRoutes in place of userFormFields. Combine the arrays in both create and edit maps; spreading the two option objects would replace an entire map.

The component receives modelValue/prop/record/disabled/readonly and emits update:modelValue. A local field-{name} slot instead receives prop/control and binds control.value.

## Field options

| Option | Meaning |
| --- | --- |
| name / type | Control identity and default renderer |
| isExtra | Store under extraProperties |
| defaultValue | Initial value when stored value is null/undefined |
| validators | Synchronous form rules |
| options / group | Choices and field grouping |
| visible / permission | Presentation conditions |
| disabled / readonly | Editing state |
| component | Reusable control renderer |

Record predicates read the supplied record; conditions based on edited values should read current controls or the module’s form-values token. Keep conditional requirements in validators too. toRequestBody merges edited extras with loaded extras. See [form state](/utilities/forms).

## Try it locally

<ClientOnly><DocsDemo :example="Example" note="Local data using the same contributors and component APIs." /></ClientOnly>

<details>
<summary>Complete local demonstration</summary>

<<< ../examples/CustomizationFieldsExample.vue

</details>

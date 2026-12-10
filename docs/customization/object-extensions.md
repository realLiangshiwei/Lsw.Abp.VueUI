# Show a backend extra property

Define an extra property on Identity.User, then let the module map it into its table and create/edit forms.

## Form result

<DocsImage src="/images/customization/form-field.png" alt="The Social security number field in an extensible form" :width="960" :height="620" />

## 1. Define the backend property

Add this to ConfigureExtraProperties in the existing Domain.Shared `<Project>ModuleExtensionConfigurator`. Keep that configurator in solution startup.

~~~csharp
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Identity;
using Volo.Abp.ObjectExtending;
using Volo.Abp.ObjectExtending.Modularity;

ObjectExtensionManager.Instance.Modules().ConfigureIdentity(module =>
    module.ConfigureUser(entity =>
        entity.AddOrUpdateProperty<string>("SocialSecurityNumber", property =>
        {
            property.Attributes.Add(new RequiredAttribute());
            property.Attributes.Add(new StringLengthAttribute(64) { MinimumLength = 4 });
            property.UI.OnTable.IsVisible = true;
            property.UI.OnCreateForm.IsVisible = true;
            property.UI.OnEditForm.IsVisible = true;
        })));
~~~

Use your ABP database provider’s extra-property storage, or map a dedicated EF Core column and create its migration. Add the property’s display-name text to backend resources. Populate values for existing users before enabling this required rule.

## 2. Load the metadata

Restart the backend and inspect objectExtensions.modules.Identity.entities.User.properties.SocialSecurityNumber in application-configuration. API onGet/onCreate/onUpdate controls exposure; UI onTable/onCreateForm/onEditForm controls placement.

Re-enter `/identity/users` after refreshing configuration. Identity.User is the entity metadata name; Identity.UsersComponent is the page key. Supported string/number/boolean/enum/lookup metadata becomes controls and columns automatically.

## 3. Save the extra value

The request carries this member alongside the endpoint’s ordinary fields:

```json
{
  "extraProperties": {
    "SocialSecurityNumber": "12345678"
  }
}
```

useExtensibleForm.toRequestBody merges edited extras with the loaded dictionary. Ordinary business pages can apply the same merge when building their DTO. Save and reopen the user to view the returned value.

## Customize the mapped control

Use [form contributors](./form-fields) to change a field’s renderer, position or validators, removing its same-name automatic mapping first. The mapping also reads defaults, readonly, ordering and permission/feature conditions. Use [column contributors](./table-columns) for table presentation.

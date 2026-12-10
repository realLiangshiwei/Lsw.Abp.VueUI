# 显示后端附加属性

在 Identity.User 定义附加属性，由模块映射到表格与创建、编辑表单。

## 表单效果

<DocsImage src="/images/customization/form-field.png" alt="表单中的 Social security number 字段" :width="960" :height="620" />

## 1. 定义后端属性

将配置加入 Domain.Shared 现有 `<Project>ModuleExtensionConfigurator` 的 ConfigureExtraProperties，保留解决方案启动中的配置器调用。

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

使用 ABP 数据库提供者的附加属性存储，或映射独立 EF Core 列并创建迁移。在后端资源增加属性显示名。现有用户需要先补齐值，再启用这个必填规则。

## 2. 加载元数据

重启后端，在 application-configuration 查看 objectExtensions.modules.Identity.entities.User.properties.SocialSecurityNumber。API 的 onGet、onCreate、onUpdate 控制公开范围，UI 的 onTable、onCreateForm、onEditForm 控制位置。

刷新配置后重新进入 `/identity/users`。Identity.User 是实体元数据名，Identity.UsersComponent 是页面 key。支持的字符串、数字、布尔、枚举、lookup 元数据会自动映射为控件与列。

## 3. 保存附加值

请求在端点普通字段之外携带以下成员：

```json
{
  "extraProperties": {
    "SocialSecurityNumber": "12345678"
  }
}
```

useExtensibleForm.toRequestBody 将已编辑附加值与加载字典合并；普通业务页面可在构造 DTO 时采用同样合并。保存并重新打开用户即可查看返回值。

## 定制映射控件

使用[表单贡献](./form-fields)改变呈现、位置或校验器，先删除同名自动映射。映射也读取默认值、只读、排序及权限、功能条件；表格呈现使用[列贡献](./table-columns)。

# 页面扩展

想在身份管理的用户列表中增加一列，或在编辑表单中增加一个字段，可以通过模块配置扩展页面，沿用原有的加载和保存逻辑。自己开发的业务页面可以直接修改 Vue 组件。

## 选择扩展点

| 目标 | 配置项 |
| --- | --- |
| [添加表格列](/zh/customization/table-columns) | `entityPropContributors` |
| [添加行操作](/zh/customization/entity-actions) | `entityActionContributors` |
| [添加工具栏按钮](/zh/customization/toolbar-actions) | `toolbarActionContributors` |
| [添加新建字段](/zh/customization/form-fields) | `createFormPropContributors` |
| [添加编辑字段](/zh/customization/form-fields) | `editFormPropContributors` |

每个配置项按组件键组织回调函数。模块的选项类型列出了支持的键。要改变整个页面结构，可以[包装或替换组件](/zh/customization/replacement)。

## 创建与编辑流程

<DocsClip src="/media/customization/extension-workflow.webm" poster="/images/customization/extension-workflow.png" label="通过扩展工具栏创建记录，再从行操作编辑" :width="960" :height="620" />

## 为用户列表添加列和操作

以下示例为 `IdentityComponents.Users` 增加一列，优先显示姓名，姓名为空时显示用户名。行操作通过通知显示所选用户的用户名。

<<< ../../examples/users-extension.ts

在注册身份管理路由时传入 `createIdentityRoutes(identityOptions)`。示例中的 `BookStore::SelectedUser` 对应后端 `BookStore` 资源中的 `SelectedUser` 键。请根据项目调整[本地化资源](./localization)。

## 回调能访问哪些数据

- 列和行操作可以读取当前记录。
- 表单字段可以读取初始记录。
- 工具栏操作可以读取当前页的记录数组。

用 `data.getInjected` 获取服务或页面操作。自定义单元格和字段组件还可以通过 Vue 属性和模型接收值。

模块先加载默认项，再应用支持的[后端对象扩展](/zh/customization/object-extensions)，最后执行应用注册的回调（贡献者）。回调可以修改收到的有序列表。移除或重排时，请用属性名或操作的 `text` 键定位目标，详见[顺序与默认值](/zh/customization/extension-behavior)。

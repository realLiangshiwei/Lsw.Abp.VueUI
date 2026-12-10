# 页面扩展

贡献者通过稳定 key 与类型化选项配置可复用模块页面，添加列、字段和命令，同时保留模块流程。

示例使用教程中的 `BookStore` 本地化资源。`BookStore::Details` 对应后端资源 JSON 中的 `Details` 键；在其他应用中使用该应用的资源前缀，参阅[本地化](/zh/concepts/localization)。

## 创建与编辑流程

<DocsClip src="/media/customization/extension-workflow.webm" poster="/images/customization/extension-workflow.png" label="通过扩展工具栏创建记录，再从行操作编辑" :width="960" :height="620" />

## 选择定制方式

| 任务 | 指南 |
| --- | --- |
| 添加表格列 | [列](/zh/customization/table-columns) |
| 添加创建、编辑字段 | [字段](/zh/customization/form-fields) |
| 添加行命令 | [实体操作](/zh/customization/entity-actions) |
| 添加页面命令 | [工具栏](/zh/customization/toolbar-actions) |
| 改页面结构 | [组件替换](/zh/customization/replacement) |

应用自己的业务页可直接使用 Vue 列与回调；贡献者将这些选择公开给可复用模块的宿主。

## 注册类型化选项

<<< ../../examples/users-extension.ts

将 identityOptions 传给已有 createIdentityRoutes。模块按默认项、受支持后端对象扩展、宿主贡献者的顺序组装，每个回调修改收到的有序列表。

五类映射是 entityPropContributors、entityActionContributors、toolbarActionContributors、createFormPropContributors、editFormPropContributors，模块选项类型列出支持的 key。

## 使用回调上下文

属性、操作回调接收一行；表单回调接收初始记录；工具栏回调接收当前页数组。data.getInjected 解析当前服务与页面命令，单元格和字段组件各有 Vue props、模型契约。

删除、重排时使用稳定属性名或操作 text key。共用参考见[顺序与默认值](/zh/customization/extension-behavior)，后端附加字段见[对象扩展](/zh/customization/object-extensions)。

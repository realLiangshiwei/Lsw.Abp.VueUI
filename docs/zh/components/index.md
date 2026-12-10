# 组件

应用页使用显式控件，可复用模块使用扩展组件。每篇指南提供交互示例、完整源码与 API 参考。

## 构建页面

[Page](./page)组织标题与工具栏，[DataTable](./data-table)、[GridActions](./grid-actions)、[Pagination](./pagination)展示查询结果，[TabList](./tab-list)切换具名面板。

将 [Input](./input)、[Select](./select)、[Toggle](./toggle)、[DatePicker](./date-picker)、[Typeahead](./typeahead)、[Tree](./tree)绑定到页面状态；[FormField](./form-field)提供标签、错误，[Button](./button)呈现命令。

## 组合可复用模块

[ExtensibleTable](./extensible-table)、[ExtensibleForm](./extensible-form)、[PageToolbar](./page-toolbar)、[RecordModal](./record-modal)使用模块贡献注册表，共用本地示例展示完整组合。

[扩展](/zh/concepts/extensions)说明宿主配置，[表单](/zh/utilities/forms)与[列表](/zh/utilities/lists)说明状态和请求。

## 对话框与反馈

[Modal](./modal)呈现聚焦任务，[Spinner](./spinner)显示进度，[ToastHost](./toast-host)、[ConfirmHost](./confirm-host)呈现反馈服务。Basic Theme 应用布局已包含默认反馈宿主。

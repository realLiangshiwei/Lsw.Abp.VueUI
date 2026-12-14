# 组件

每个组件都有交互示例、完整源码和 API 参考。你可以先试用组件，再展开源码查看绑定方式。

## 页面与表单

| 用途 | 组件 |
| --- | --- |
| 页面结构与页签 | [Page](./page)、[TabList](./tab-list) |
| 表格、行操作与分页 | [DataTable](./data-table)、[GridActions](./grid-actions)、[Pagination](./pagination) |
| 字段、输入与提交 | [FormField](./form-field)、[Input](./input)、[Button](./button) |
| 选项与开关 | [Select](./select)、[Toggle](./toggle) |
| 日期与时间 | [DatePicker](./date-picker) |
| 搜索候选项 | [Typeahead](./typeahead) |
| 树形数据 | [Tree](./tree) |

要把这些组件接入后端，请参考[列表查询](/zh/utilities/lists)和[表单与验证](/zh/utilities/forms)。

## 对话框与反馈

[Modal](./modal) 用于对话框，[Spinner](./spinner) 显示加载状态。Basic Theme 的应用布局已包含用于通知的 [ToastHost](./toast-host) 和用于确认操作的 [ConfirmHost](./confirm-host)。

## 可扩展的模块页面

需要允许其他应用定制模块页面时，使用 [ExtensibleTable](./extensible-table) 与 [PageToolbar](./page-toolbar) 显示列表和操作，使用 [ExtensibleForm](./extensible-form) 与 [RecordModal](./record-modal) 创建和编辑记录。如何添加列、字段和操作，见[页面扩展](/zh/concepts/extensions)。

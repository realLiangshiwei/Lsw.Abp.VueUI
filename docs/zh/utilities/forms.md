# 表单状态与校验

用 useAbpForm 持有编辑值与校验，再将主题控件绑定到这些值。

## 提交完整表单

安装[教学 catalogue 后端](/zh/development/example-backend)，授予 AbpIdentity.Users。表单使用输入名称、category=fiction、price=0 创建目录项。

<<< ../../examples/FormExample.vue

处理器提交前校验，防止重复保存，成功后重置。useServerValidation 将后端错误映射到表单。

## 值、触碰与重置

| 操作 | 用途 |
| --- | --- |
| control.value | 编辑、标记 dirty，清除该成员旧服务端错误 |
| form.value | 读取当前扁平对象 |
| patch(values) | 加载提供值，保持 dirty |
| reset(values) | 设置基线，清除 dirty、touched、错误 |
| markAsTouched | 显示离开字段时的反馈 |
| validate | 标记全部 touched 并返回有效性 |

直接绑定 control.value。打开另一记录使用 reset，同草稿的明确更新可使用 patch。

## 内置与条件规则

Validators 提供必填、长度、数值边界和范围、email、url、pattern、compare。可选空值通过 required 之外的规则，必须勾选接受时显式要求 true。

自定义校验器返回 null 或 rule、key、params，并通过 context.valueOf 读取其他字段。

<<< ../../examples/custom-validation.ts

隐藏、禁用控件保留校验器，条件必填同时写入规则与字段可见性。校验器同步运行，远程检查使用独立请求状态。

## 显示校验消息

在 setup 调用 useValidationMessages，在 computed 转换错误；将希望显示的消息传给 FormField，通常在 touched 或提交后显示。请求前注册 useServerValidation(form)。

服务端成员匹配不区分大小写并使用路径末段；unmatchedServerErrors 放在表单层展示，拒绝保存后保留草稿。对话框用法见[模态表单](./modals)，字段呈现见 [FormField](/zh/components/form-field)。

<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleForm

`AbpExtensibleForm` 根据模块注册的字段显示新建或编辑表单。

## 体验组件

点击 **New item**，先将 **Name** 留空尝试保存。填入名称并保存，再用 **Edit** 打开这条记录。

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ui-extension-workspace.vue

:::

## 创建表单与渲染控件

`useExtensibleForm()` 按当前的 `EXTENSIONS_IDENTIFIER` 查找字段。未传记录或传入空对象时使用 `createFormProps`，传入非空记录时使用 `editFormProps`。切换记录时要重新创建表单。

提交时调用 `toRequestBody()`。普通字段直接写入请求体，扩展字段写入 `extraProperties`。已加载但未显示在表单中的扩展值也会保留。

- 只在当前页面定制某个字段时，使用 `field-{name}` 插槽。它接收 `prop` 和 `control`。请将输入值绑定到 `control.value`。
- 要在模块中复用控件，可为字段注册组件。组件接收 `modelValue`、`prop`、`record`、`disabled` 和 `readonly`，并通过 `update:modelValue` 回传修改。

隐藏的控件仍会参与校验。按条件显示字段时，校验规则也要检查相应条件。详见[字段贡献](/zh/customization/form-fields)。

## 接入后端

按照[教学后端指南](/zh/development/example-backend)添加图书目录服务。在应用启动时注册 `catalogExtensions`，再将 `CatalogModulePage.vue` 添加到路由。默认应用布局已提供消息提示和确认对话框。

::: details 查看后端接入示例源码

`catalog-extensions.ts`

<<< ../../examples/catalog-extensions.ts

`CatalogModulePage.vue`

<<< ../../examples/CatalogModulePage.vue

:::

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpExtensibleForm.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称     | 类型                | 必填 | 默认值 |
| -------- | ------------------- | ---- | ------ |
| `form`   | `ExtensibleForm<R>` | 是   | —      |
| `record` | `R \| undefined`    | 否   | —      |

### Events

没有声明组件专有事件。

### Slots

| 名称              | 上下文                                                               |
| ----------------- | -------------------------------------------------------------------- |
| `field-${string}` | `(props: { prop: FormProp<R>; control: AbpFormControl }) => unknown` |

<!-- component-contract:end -->

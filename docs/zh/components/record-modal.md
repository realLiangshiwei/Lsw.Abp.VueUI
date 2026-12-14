<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpRecordModal

`AbpRecordModal` 将 `useRecordEditor()` 创建的编辑器连接到主题对话框，默认用 `AbpExtensibleForm` 显示表单。

## 体验组件

用 **New item** 创建一条记录，再用 **Edit** 修改名称。分别试试取消和保存，比较列表中的结果。

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ui-extension-workspace.vue

:::

## 编辑器与定制

在页面的 `setup()` 中调用一次 `useRecordEditor()`，将同一个实例传给 `editor`。编辑器负责校验、提交和刷新列表。

- `editor.show()` 打开新建表单。
- `editor.show(record)` 打开编辑表单。列表记录缺少编辑字段时，先请求完整详情。

保存时，若 `idOf(record)` 返回有效 ID，编辑器会更新该记录，如已配置 `stampOf`，还会通过 `stampOf(record)` 读取并发戳。没有记录或 ID 时，编辑器会创建记录。

默认对话框提供表单、保存和取消按钮。用 `header`、`default` 和 `footer` 插槽分别替换标题、内容和页脚。自定义页脚的取消按钮应调用插槽提供的 `close()`，以便检查未保存的修改。

传入 `save` 会替换默认的 `editor.save()`，提交逻辑由页面负责。若还需跟踪表单外的控件，请将表单和外部控件的修改状态合并后传给 `dirty`。详见[模态表单](/zh/utilities/modals)。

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

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpRecordModal.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称          | 类型                                        | 必填 | 默认值 |
| ------------- | ------------------------------------------- | ---- | ------ |
| `editor`      | `RecordEditor<R>`                           | 是   | —      |
| `label`       | `LocalizationParam`                         | 是   | —      |
| `createTitle` | `LocalizationParam`                         | 是   | —      |
| `editTitle`   | `LocalizationParam \| undefined`            | 否   | —      |
| `size`        | `'sm' \| 'md' \| 'lg' \| 'xl' \| undefined` | 否   | —      |
| `dirty`       | `boolean \| undefined`                      | 否   | —      |
| `save`        | `(() => void) \| undefined`                 | 否   | —      |

### Events

没有声明组件专有事件。

### Slots

| 名称      | 上下文                                                 |
| --------- | ------------------------------------------------------ |
| `default` | `() => unknown`                                        |
| `header`  | `() => unknown`                                        |
| `footer`  | `(context: { close: () => Promise<void> }) => unknown` |

<!-- component-contract:end -->

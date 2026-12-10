<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleForm

呈现为可复用模块组装的创建、编辑字段。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

<<< ../../examples/ui-extension-workspace.vue

创建记录后重新打开编辑，每次打开从相应字段列表建立新表单。

## 建立与呈现控件

在扩展标识下，useExtensibleForm 从创建列表或非空初始记录的编辑列表建立控件，换记录时新建表单。toRequestBody 映射普通、附加字段并保留已加载附加值。

field-{name} 接收 prop、control，绑定 control.value。贡献组件接收 modelValue/prop/record/disabled/readonly，发出 update:modelValue。隐藏控件仍参与校验，条件字段应使用条件校验器，见[字段贡献](/zh/customization/form-fields)。

## 接入后端

安装[教学 catalogue 后端](/zh/development/example-backend)，再注册下面的扩展提供者与页面。正常应用布局已提供反馈宿主。

<details>
<summary>完整服务端接入示例</summary>

<<< ../../examples/catalog-extensions.ts

<<< ../../examples/CatalogModulePage.vue

</details>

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

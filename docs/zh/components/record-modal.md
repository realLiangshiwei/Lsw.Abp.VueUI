<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpRecordModal

通过主题模态框与扩展表单呈现 useRecordEditor 实例。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

<<< ../../examples/ui-extension-workspace.vue

创建、取消、编辑本地记录，编辑器持有校验、命令和刷新。

## 编辑器与定制

保留在 setup 创建的同一个编辑器。show() 打开创建，show(record) 建立编辑表单；列表缺少编辑字段时先读取完整详情。idOf 选择创建、更新，stampOf 携带并发标记。

默认呈现表单与保存、取消；header、default、footer 替换对应区域，自定义页脚使用受保护 close。save 属性替换 editor.save 并接管提交，dirty 可计入外部控件修改，见[模态表单](/zh/utilities/modals)。

## 接入后端

安装[教学 catalogue 后端](/zh/development/example-backend)，再注册下面的扩展提供者与页面。正常应用布局已提供反馈宿主。

<details>
<summary>完整服务端接入示例</summary>

<<< ../../examples/catalog-extensions.ts

<<< ../../examples/CatalogModulePage.vue

</details>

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

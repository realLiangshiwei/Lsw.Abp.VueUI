<script setup>
import Example from "../../examples/SpinnerExample.vue";
</script>

# AbpSpinner

在正在加载的内容旁显示不确定进度。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/SpinnerExample.vue

页面控制指示器可见性，并为内容设置 aria-busy。

## 标签与位置

提供具体 label，size 调整外观。从请求状态派生可见性，完成后展示内容、空状态或错误。

按钮命令使用 AbpButton loading，将进度与禁用组合。[请求生命周期](/zh/utilities/requests)说明取消。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpSpinner.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称      | 类型                   | 必填 | 默认值 |
| --------- | ---------------------- | ---- | ------ |
| `size`    | `AbpSize \| undefined` | 否   | `'md'` |
| `label`   | `string \| undefined`  | 否   | —      |
| `overlay` | `boolean \| undefined` | 否   | —      |

### Events

没有声明组件专有事件。

### Slots

没有命名插槽。

<!-- component-contract:end -->

<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpPageToolbar

显示可复用页面的工具栏贡献操作。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

<<< ../../examples/ui-extension-workspace.vue

New 解析作用域页面命令并打开编辑器。

## 操作数据与呈现

data 默认空数组，在 PropData.record 表示当前页记录。所选 id 操作使用页面选择 token 或状态，getInjected 解析作用域命令。

text 为稳定标识，displayText 改标签。component 接收操作数据以呈现复合控件，action 插槽接收 action、data 供本地覆盖；自定义控件自行连接交互。permission、visible 过滤操作，busy 与刷新由命令负责，见[工具栏定制](/zh/customization/toolbar-actions)。

## 接入后端

安装[教学 catalogue 后端](/zh/development/example-backend)，再注册下面的扩展提供者与页面。正常应用布局已提供反馈宿主。

<details>
<summary>完整服务端接入示例</summary>

<<< ../../examples/catalog-extensions.ts

<<< ../../examples/CatalogModulePage.vue

</details>

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpPageToolbar.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称   | 类型                        | 必填 | 默认值     |
| ------ | --------------------------- | ---- | ---------- |
| `data` | `readonly R[] \| undefined` | 否   | `() => []` |

### Events

没有声明组件专有事件。

### Slots

| 名称     | 上下文                                                                                       |
| -------- | -------------------------------------------------------------------------------------------- |
| `action` | `(props: { action: ToolbarAction<readonly R[]>; data: PropData<readonly R[]>; }) => unknown` |

<!-- component-contract:end -->

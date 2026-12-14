<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpPageToolbar

`AbpPageToolbar` 显示模块为当前页面注册的工具栏操作。

## 体验组件

点击 **New item** 打开编辑器。保存新记录后，查看列表中的变化。

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ui-extension-workspace.vue

:::

## 操作数据与呈现

`data` 默认为空数组。传入当前页的记录后，工具栏操作可通过 `PropData.record` 读取这些记录。批量操作需要选中项的 ID 时，从页面的选择状态读取，或用 `getInjected` 按注入令牌获取页面作用域内的选择状态或命令。

| 需求             | 做法                                                    |
| ---------------- | ------------------------------------------------------- |
| 修改按钮文案     | 保持 `text` 作为稳定标识，用 `displayText` 设置显示文本 |
| 控制操作是否可见 | 用 `permission` 检查权限，用 `visible` 判断当前条件     |
| 复用自定义控件   | 给操作配置 `component`，组件通过 `data` 接收操作数据    |
| 只在当前页面定制 | 使用 `action` 插槽，读取 `action` 和 `data`             |

自定义控件需自行绑定交互事件。操作命令负责管理执行状态并刷新列表。详见[工具栏定制](/zh/customization/toolbar-actions)。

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

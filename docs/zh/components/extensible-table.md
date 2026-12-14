<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleTable

`AbpExtensibleTable` 使用模块注册的列和行操作，并通过 `list` 管理排序和分页。

## 体验组件

点击 **Name** 排序，再用 **Edit** 修改一条记录。保存后查看列表中的名称和顺序。

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ui-extension-workspace.vue

:::

## 注册表、数据与插槽

挂载组件前，提供 `EXTENSIONS_IDENTIFIER` 和已注册列与行操作的 `ExtensionsService`。页面负责查询数据和刷新列表。

- 把当前页记录传给 `data`。`list` 提供排序状态、页码和 `totalCount`。
- 通过 `persistKey` 保存隐藏列偏好。未指定时，表格沿用 `list.persistKey`。
- 通过 `recordKey` 指定稳定的记录标识，让 `selected` 和 `expanded` 在排序、翻页后仍能匹配原记录。

`permission`、`columnVisible` 和 `hiddenColumns` 决定整列是否显示。`visible` 只决定某条记录的单元格是否显示值。`__actions` 是操作列的保留名称。

在当前页面中，用 `cell-{name}` 定制单元格，用 `actions` 替换行操作，或用 `content` 替换整个表格。要修改模块的列定义，见[列贡献](/zh/customization/table-columns)。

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

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpExtensibleTable.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称                 | 类型                            | 必填 | 默认值      |
| -------------------- | ------------------------------- | ---- | ----------- |
| `data`               | `readonly R[]`                  | 是   | —           |
| `list`               | `ListService`                   | 是   | —           |
| `recordKey`          | `string \| undefined`           | 否   | `undefined` |
| `actionsText`        | `string \| undefined`           | 否   | `undefined` |
| `actionsColumnWidth` | `number \| undefined`           | 否   | `undefined` |
| `actionsPosition`    | `'start' \| 'end' \| undefined` | 否   | `'start'`   |
| `caption`            | `string \| undefined`           | 否   | `undefined` |
| `selectable`         | `boolean \| undefined`          | 否   | `false`     |
| `expandable`         | `boolean \| undefined`          | 否   | `false`     |
| `searchable`         | `boolean \| undefined`          | 否   | `false`     |
| `persistKey`         | `string \| undefined`           | 否   | `undefined` |
| `selected`           | `string[]`                      | 否   | `() => []`  |
| `expanded`           | `string[]`                      | 否   | `() => []`  |
| `hiddenColumns`      | `string[]`                      | 否   | `() => []`  |

### Events

| 名称                   | 参数                |
| ---------------------- | ------------------- |
| `update:selected`      | `[value: string[]]` |
| `update:expanded`      | `[value: string[]]` |
| `update:hiddenColumns` | `[value: string[]]` |

### Slots

| 名称             | 上下文                                                                        |
| ---------------- | ----------------------------------------------------------------------------- |
| `toolbar`        | `() => unknown`                                                               |
| `actions`        | `(props: { row: R; index: number }) => unknown`                               |
| `expanded-row`   | `(props: { row: R; index: number }) => unknown`                               |
| `empty`          | `() => unknown`                                                               |
| `content`        | `(props: { rows: AbpExtensibleRow<R>[]; props: EntityProp<R>[] }) => unknown` |
| `cell-${string}` | `(props: { row: R; value: PropValue; index: number }) => unknown`             |

<!-- component-contract:end -->

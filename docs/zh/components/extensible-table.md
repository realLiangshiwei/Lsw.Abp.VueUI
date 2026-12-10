<script setup>
import Example from "../../examples/ui-extension-workspace.vue";
</script>

# AbpExtensibleTable

使用模块配置的列、行操作与列表查询状态呈现表格。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="本例仅操作本地内存，重新加载会重置数据。" /></ClientOnly>

<<< ../../examples/ui-extension-workspace.vue

排序、编辑本地记录，页面持有请求器与刷新命令。

## 注册表、数据与插槽

挂载前提供 EXTENSIONS_IDENTIFIER 与已组装 ExtensionsService。data 是当前页，list 提供排序、页码和 totalCount，列偏好可使用列表 persistKey。

通过 cell-{name}、actions、content 插槽定制本地呈现。permission、columnVisible、hiddenColumns 过滤列，visible 过滤某行值，__actions 为保留名。selected、expanded 使用稳定记录 id，另见[列贡献](/zh/customization/table-columns)。

## 接入后端

安装[教学 catalogue 后端](/zh/development/example-backend)，再注册下面的扩展提供者与页面。正常应用布局已提供反馈宿主。

<details>
<summary>完整服务端接入示例</summary>

<<< ../../examples/catalog-extensions.ts

<<< ../../examples/CatalogModulePage.vue

</details>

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

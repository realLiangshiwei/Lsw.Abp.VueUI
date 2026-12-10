<script setup>
import Example from "../../examples/TableExample.vue";
</script>

# AbpDataTable

通过显式列呈现页面持有的记录，支持排序、选择与详情行。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/TableExample.vue

选择、展开行，再排序 Name 或 Price，示例排序本地数组。

## 列与查询模型

列 id 是标识、默认记录字段和排序 key。header 是本地化文本，value(row,index) 派生内容；cell-{id} 接收 row、value、index，用于链接等呈现。caption 为表格命名。

可排序标题更新 sortKey、sortOrder，服务端数据将其连接[查询状态](/zh/utilities/lists)。recordKey 为 selected、expanded 字符串 id 提供稳定身份，全选更新当前页 id 并保留其他已选 id。loading 与 empty 插槽用于请求呈现。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/components/src/components/AbpDataTable.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称         | 类型                                | 必填 | 默认值      |
| ------------ | ----------------------------------- | ---- | ----------- |
| `columns`    | `readonly AbpTableColumn<R>[]`      | 是   | —           |
| `data`       | `readonly R[]`                      | 是   | —           |
| `recordKey`  | `AbpTableRecordKey<R> \| undefined` | 否   | `undefined` |
| `caption`    | `string \| undefined`               | 否   | `undefined` |
| `selectable` | `boolean \| undefined`              | 否   | `false`     |
| `expandable` | `boolean \| undefined`              | 否   | `false`     |
| `loading`    | `boolean \| undefined`              | 否   | `false`     |
| `emptyText`  | `string \| undefined`               | 否   | `undefined` |
| `sortKey`    | `string`                            | 否   | `''`        |
| `sortOrder`  | `SortOrder`                         | 否   | `''`        |
| `selected`   | `string[]`                          | 否   | `() => []`  |
| `expanded`   | `string[]`                          | 否   | `() => []`  |

### Events

| 名称               | 参数                 |
| ------------------ | -------------------- |
| `update:sortKey`   | `[value: string]`    |
| `update:sortOrder` | `[value: SortOrder]` |
| `update:selected`  | `[value: string[]]`  |
| `update:expanded`  | `[value: string[]]`  |

### Slots

| 名称             | 上下文                                                          |
| ---------------- | --------------------------------------------------------------- |
| `toolbar`        | `() => unknown`                                                 |
| `expanded-row`   | `(props: { row: R; index: number }) => unknown`                 |
| `empty`          | `() => unknown`                                                 |
| `cell-${string}` | `(props: { row: R; value: unknown; index: number }) => unknown` |

<!-- component-contract:end -->

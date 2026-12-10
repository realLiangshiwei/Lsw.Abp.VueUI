# 分页列表与偏好

通过 useListService 连接服务端筛选、排序、分页，再用 DataTable 呈现返回记录。

## 运行目录页

先安装[教学后端](/zh/development/example-backend)。复制为 src/pages/CataloguePage.vue，注册要求认证的 `/catalogue` 路由，增加 BookStore::Books。示例组合筛选、选择与创建、编辑、删除。

<<< ../../examples/ListExample.vue

## 查询与刷新

hookToQuery 启动初读，接收 query、signal，将 signal 传给服务。query 包含 filter、sorting、skipCount、maxResultCount，page 从 0 开始，size 默认 10。filter 变化重置页码，默认防抖 300 ms。

get 回到第零页，getWithoutPageReset 重读当前页。只发布最新结果，查询失败保留旧行并通过 error、requestStatus 表达，示例提供重试。

## 组合筛选与排序

额外筛选保存在页面 ref，由请求器合并，watcher 调用 get。排序和数量的重置由页面决定，示例在 hookToQuery 前注册相应 watcher。sortOrder 为空时只发送字段名，含义由端点决定。

示例创建后回第零页，更新保持页码，删除后选择有效剩余页。选择使用稳定 id，筛选变化时清空。

## 保存显示偏好

persistKey 按用户保存数量与排序，ExtensibleTable 可用相同 key 保存隐藏列。保持 key 稳定，filter、page、selection 仍是页面状态。

呈现选项见 [DataTable](/zh/components/data-table)、[Pagination](/zh/components/pagination)与[扩展列](/zh/customization/table-columns)。

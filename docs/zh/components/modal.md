<script setup>
import Example from "../../examples/ModalExample.vue";
</script>

# AbpModal

以受控可见性与取消保护呈现聚焦编辑任务。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/ModalExample.vue

编辑值后尝试取消、Escape 和保存。隔离示例自带确认宿主。

## 取消与完成任务

| 路径                             | 行为           |
| -------------------------------- | -------------- |
| 标题、Escape、背景、页脚 close() | 请求受保护取消 |
| busy 时用户关闭                  | 被阻止         |
| dirty 时用户关闭                 | 询问放弃       |
| 设置 visible false               | 应用控制关闭   |

取消使用页脚 close，保存成功直接改变可见性。为自定义、外部状态绑定 dirty，保存时绑定 busy；原生 input、change 也会被跟踪。

## 布局与事件

size 默认 md，sm、lg、xl、centered 调整布局。header 为对话框命名，也可提供 ariaLabel。init 每次打开在插入前触发，appear、disappear 报告可见性，主题管理焦点。[模态表单](/zh/utilities/modals)提供完整请求。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpModal.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称                            | 类型                                        | 必填 | 默认值 |
| ------------------------------- | ------------------------------------------- | ---- | ------ |
| `visible`                       | `boolean`                                   | 是   | —      |
| `busy`                          | `boolean \| undefined`                      | 否   | —      |
| `size`                          | `'sm' \| 'md' \| 'lg' \| 'xl' \| undefined` | 否   | `'md'` |
| `centered`                      | `boolean \| undefined`                      | 否   | —      |
| `dirty`                         | `boolean \| undefined`                      | 否   | —      |
| `suppressUnsavedChangesWarning` | `boolean \| undefined`                      | 否   | —      |
| `ariaLabel`                     | `string \| undefined`                       | 否   | —      |

### Events

| 名称             | 参数               |
| ---------------- | ------------------ |
| `update:visible` | `[value: boolean]` |
| `init`           | `[]`               |
| `appear`         | `[]`               |
| `disappear`      | `[]`               |

### Slots

| 名称      | 上下文                                                 |
| --------- | ------------------------------------------------------ |
| `header`  | `() => unknown`                                        |
| `default` | `() => unknown`                                        |
| `footer`  | `(context: { close: () => Promise<void> }) => unknown` |

<!-- component-contract:end -->

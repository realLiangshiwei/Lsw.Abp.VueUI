<script setup>
import Example from "../../examples/ModalExample.vue";
</script>

# AbpModal

用 `v-model:visible` 控制对话框的显示和关闭。用户取消编辑时，对话框会询问是否放弃未保存的修改。

## 体验组件

点击 **Edit title** 修改标题，尝试点击 **Cancel** 或按 `Escape`，再试试 **Save**。示例用 `AbpConfirmHost` 显示确认提示。

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

::: details 查看示例源码

<<< ../../examples/ModalExample.vue

:::

## 取消与保存

取消按钮应调用 `footer` 插槽提供的 `close()`。保存成功后，直接将 `visible` 设为 `false`。

| 操作或状态                                                 | 对话框行为             |
| ---------------------------------------------------------- | ---------------------- |
| 点击标题栏关闭按钮、点击遮罩、按 `Escape` 或调用 `close()` | 检查是否允许取消       |
| `busy` 为 `true`                                           | 阻止用户关闭对话框     |
| 有未保存的修改                                             | 默认询问是否放弃修改   |
| 应用将 `visible` 设为 `false`                              | 直接关闭，跳过取消确认 |

保存期间将 `busy` 设为 `true`。对话框会跟踪内容区域的原生 `input` 和 `change` 事件。自定义控件或外部状态的改动可通过 `dirty` 传入。

## 布局与事件

`size` 默认为 `md`，也可选 `sm`、`lg` 或 `xl`。使用 `centered` 垂直居中。用 `header` 插槽提供标题，没有标题时设置 `ariaLabel`。

每次打开时，对话框在插入页面前触发 `init`。`appear` 和 `disappear` 分别通知打开和关闭，焦点由主题管理。完整的保存请求见[模态表单](/zh/utilities/modals)。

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

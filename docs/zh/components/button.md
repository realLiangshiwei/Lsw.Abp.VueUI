<script setup>
import Example from "../../examples/ButtonExample.vue";
</script>

# AbpButton

使用 AbpButton 呈现页面与表单命令，统一图标、外观和加载状态。

## 体验组件

<ClientOnly><DocsDemo :example="Example" note="演示仅使用本地数据，不连接业务服务器。" /></ClientOnly>

<<< ../../examples/ButtonExample.vue

Save 短暂延迟后更新本地状态，可对比 loading 与 disabled。

## 提交与加载

type 默认 button。表单内使用 type="submit" 并处理 form submit。loading 显示进度、禁用按钮并设置 aria-busy，在命令完成时清除。

primary、secondary、danger 表达操作语义，outline、size、block 调整外观。icon-class 使用图标字体，icon 插槽提供自定义呈现。纯图标按钮提供 aria-label。[表单提交](/zh/utilities/forms)包含完整请求。

<!-- component-contract:start -->

## 属性、事件与插槽

[源码](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/theme-basic/src/components/AbpButton.vue)

类型来自公开契约，默认表达式来自当前实现。短横线表示没有显式默认值；省略的可选布尔属性通常为 false。

### Props

| 名称        | 类型                                                                                                                   | 必填 | 默认值      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- | ---- | ----------- |
| `type`      | `'button' \| 'submit' \| 'reset' \| undefined`                                                                         | 否   | `'button'`  |
| `variant`   | `'primary' \| 'secondary' \| 'success' \| 'danger' \| 'warning' \| 'info' \| 'light' \| 'dark' \| 'link' \| undefined` | 否   | `'primary'` |
| `size`      | `AbpSize \| undefined`                                                                                                 | 否   | `'md'`      |
| `outline`   | `boolean \| undefined`                                                                                                 | 否   | —           |
| `loading`   | `boolean \| undefined`                                                                                                 | 否   | —           |
| `disabled`  | `boolean \| undefined`                                                                                                 | 否   | —           |
| `iconClass` | `string \| undefined`                                                                                                  | 否   | —           |
| `block`     | `boolean \| undefined`                                                                                                 | 否   | —           |
| `ariaLabel` | `string \| undefined`                                                                                                  | 否   | —           |

### Events

| 名称    | 参数                  |
| ------- | --------------------- |
| `click` | `[event: MouseEvent]` |

### Slots

| 名称      | 上下文          |
| --------- | --------------- |
| `default` | `() => unknown` |
| `icon`    | `() => unknown` |

<!-- component-contract:end -->

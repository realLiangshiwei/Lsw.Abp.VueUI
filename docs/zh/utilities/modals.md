# 在模态框中编辑表单

准备草稿、打开对话框，在请求成功后关闭；取消使用模态框的 close。

## 完整示例

安装[教学 catalogue 后端](/zh/development/example-backend)，授予 AbpIdentity.Users，增加 BookStore::Books。使用已有主题与确认宿主，从页面渲染此组件。

<<< ../../examples/ModalFormExample.vue

请求使用输入名称、category=fiction、price=0 创建目录项，保存被拒绝时保留草稿与字段错误。

## 打开、保存与取消

visible 设 true 前加载、重置表单；为草稿绑定 dirty，保存时绑定 busy。页脚 close、标题、Escape、背景使用取消保护，busy 阻止关闭，dirty 询问放弃。成功后直接将 visible 设 false。

原生输入变化计入 dirty，表单外分配控件的变化也绑定到 dirty。路由离开行为由页面持有。

## 尺寸与只读预览

size 默认 md，还可用 sm、lg、xl，centered 调整垂直位置。header 为对话框命名，也可提供 ariaLabel。无需放弃询问的预览可这样设置：

```vue
<AbpModal
  v-model:visible="visible"
  :suppress-unsaved-changes-warning="true"
  aria-label="Preview"
>
  <p>{{ preview }}</p>
</AbpModal>
```

visible、preview 为页面状态，关闭警告选项仍保留 busy 保护。生命周期和插槽契约见 [Modal](/zh/components/modal)。

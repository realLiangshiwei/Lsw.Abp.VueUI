# 通知与确认

使用 toast 报告短暂结果，在继续命令前通过确认取得决策。

## 显示与更新通知

在 setup 调用 useToaster。info、success、warn、error、show 返回供 remove 使用的 id，重复 id 可替换消息。life 默认 5000 ms，零或 sticky 保留显示，containerKey 投递到匹配 ToastHost，message、title 接受本地化参数。

Basic Theme 应用布局已包含默认宿主，自定义外壳在调用者服务作用域提供宿主。[ToastHost](/zh/components/toast-host)包含交互示例。

## 确认命令

将以下声明放在 setup，把实际异步操作传给 confirmAndRun，仅在 ConfirmationStatus.confirm 时继续。

```ts
import { ConfirmationStatus, useConfirmation, useToaster } from '@lsw-abpvue/theme-shared';

const confirmation = useConfirmation();
const toaster = useToaster();
let running = false;

async function confirmAndRun(remove: () => Promise<void>): Promise<void> {
  if (running) return;
  running = true;
  try {
    const answer = await confirmation.warn('AbpUi::AreYouSure', 'AbpUi::AreYouSure');
    if (answer !== ConfirmationStatus.confirm) return;
    await remove();
    toaster.success('AbpUi::SavedSuccessfully');
  } finally {
    running = false;
  }
}
```

取消返回 reject，允许的关闭返回 dismiss，新问题结束前一个问题。选项设置按钮文字、图标与关闭方式，应用布局提供 ConfirmHost。

## 选择反馈位置

成员校验使用 [FormField](/zh/components/form-field)，未匹配错误放在表单层，持续恢复上下文使用[页面提醒](./page-alerts)。HTTP 处理器已展示普通未处理失败，本地 catch 可专注保留草稿与提供重试。

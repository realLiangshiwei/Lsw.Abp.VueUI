# 授权与权限

前端授权说明当前用户可以看到或调用什么，来源是应用配置中的 auth.grantedPolicies。前端不会根据角色名称推导授予结果，也不能代替服务端授权。

## 策略名称与生效授予

策略是后端稳定标识，例如 AbpIdentity.Users.Create，不是翻译后的标签。已认证用户仍可能没有某项策略。当前会话授予表中 true 表示允许，缺失或 false 表示拒绝。Permission Management 修改某个后端作用域的授予，PermissionService 读取当前配置中的最终结果。

权限、租户功能、全局功能回答不同问题：授予策略不启用关闭的功能，启用功能也不授予用户权限。只组合真实后端能力要求的机制。

## 命令式与响应式检查

```ts
import { computed } from 'vue';
import { usePermission } from '@lsw-abpvue/core';

const permission = usePermission();
const mayCreate = permission.isGrantedRef('AbpIdentity.Users.Create');
const mayEditOrDelete = computed(() => permission.isGranted(
  'AbpIdentity.Users.Update || AbpIdentity.Users.Delete',
));
```

isGranted 返回调用时的结果，脚本中的界面状态用 computed 包装，或使用接受普通值、ref、getter 的 isGrantedRef。不要在模块导入时保存一次布尔值并期待登录或切租户后更新。filterByPolicy(items) 根据 requiredPolicy 字段过滤当前集合，本身不返回响应式集合。

## 表达式语法与空策略

表达式支持策略名、&&、|| 和括号，AND 优先于 OR，组合要求可以用括号明确表达。它不会执行 JavaScript、函数或任意运算符。非法表达式被拒绝并在开发环境警告，未知策略名被拒绝。

空或 undefined 策略按约定通过，表示未声明策略条件。因此缺失配置不能意外变成受保护操作的空策略。已知策略类型可以改善编辑器检查，运行时仍取决于真实后端名称与授予。

## 路由、菜单与操作控件

```ts
const route = {
  path: '/reports',
  component: () => import('./pages/ReportsPage.vue'),
  meta: {
    requiresAuthentication: true,
    requiredPolicy: 'BookStore.Reports',
    routes: {
      name: 'BookStore::Menu:Reports',
      requiredPolicy: 'BookStore.Reports',
      order: 20,
    },
  },
};
```

requiresAuthentication 控制登录导航，meta.requiredPolicy 由路由守卫检查全部匹配记录，父子要求同时生效。meta.routes 贡献导航元数据，菜单单独按权限过滤，因此只隐藏菜单不是路由保护。

AbpPermission 和权限感知贡献者控制渲染。会话可能在渲染后改变时，敏感操作的点击处理器应再次检查权限。按钮隐藏或禁用只是界面决策，API 仍必须独立授权。

## 修改授予后的刷新

修改当前用户授权后，等待 ConfigStateService.refreshAppState，使权限计算值更新。编辑其他用户授权不会改变管理员当前授权。

身份变化时取消旧身份请求，并关闭权限已失效的草稿。[请求生命周期](/zh/utilities/requests)展示页面处理。

## 授权管理

操作被拒绝时，对照有效授权、匹配路由要求与端点策略。[权限管理](/zh/modules/permission-management)说明授权编辑，[认证](/zh/guide/authentication)说明会话失败。

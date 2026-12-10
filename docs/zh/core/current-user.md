# 当前用户

CurrentUserService 与 useCurrentUser 公开应用配置返回的身份，通过计算值呈现用户信息并管理依赖身份的页面状态。

## 读取服务

```ts
import { computed } from 'vue';
import { useCurrentUser } from '@lsw-abpvue/core';

const current = useCurrentUser();
const user = current.user;
const authenticated = current.isAuthenticated;
const roles = current.roles;
const displayName = computed(() => user.value.userName ?? '');
const impersonating = current.isImpersonating;
```

在 setup 中同步获取服务，公开的 user、isAuthenticated、roles、isImpersonating 都是 computed 引用。脚本中读取 .value，模板自动解包；派生标签也应保留为 computed，使登录、退出和配置刷新可以更新它们。

## 匿名与认证描述

匿名配置是有效状态，常见布尔字段和角色会归一化为 false/空值，但 id、用户名等字段可能不存在。构造资料地址或发起按用户 id 查询前，应确认 id 存在。

这些字段描述框架身份，不是完整业务档案。业务应用所需的额外领域数据应有自己的加载、失败状态，不能把它们塞进框架快照并期待刷新后保留。

## 角色、策略与模拟身份

角色名可以作为身份元数据展示，但不是权限算法，后端授予/拒绝策略的方式不止角色标签。实际 UI 条件使用[PermissionService](/zh/concepts/permissions)。

isImpersonating 表示当前描述包含模拟者用户 id，不授予模拟权限，也不启动或结束模拟。这些操作属于受支持的 Account PRO/后端流程，会验证候选会话并刷新框架状态，不能通过本地改用户对象来模拟。

## 用户变化后的刷新

认证流程会协调应用配置刷新。自定义操作改变当前用户生效声明、名称或策略时，若后端配置返回这些值，应等待 ConfigStateService.refreshAppState()。资料编辑器还可能拥有更详细的 Account 资料状态，刷新其中一种不自动替换所有独立资料 DTO。

管理员修改另一个用户记录，不应把自己的当前用户快照替换成对方。应明确究竟哪个状态归属、哪个身份的信息改变了。

## 身份变化

用户或租户变化时清理所属草稿并取消待完成读取；发布可能跨越切换的结果前核对所属身份或版本。[请求生命周期](/zh/utilities/requests)展示该模式。

资料编辑使用 Account 资料服务，有效用户、声明变化通过 ConfigStateService.refreshAppState 刷新。[认证](/zh/guide/authentication)说明会话恢复。

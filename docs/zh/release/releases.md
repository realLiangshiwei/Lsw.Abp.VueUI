# 发布记录

发布记录帮助判断目标版本是否改变应用依赖的行为。本站跟随 `main`；请将目标发布记录与已安装版本对照阅读。

## 查找已发布变化

| 来源 | 用途 |
| --- | --- |
| [GitHub Releases](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/releases) | 发布标签与相应说明。 |
| [CLI 变更记录](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/cli/CHANGELOG.md) | 当前分支的命令、生成与集成变化。 |
| [已发布 CLI 版本](https://www.npmjs.com/package/@lsw-abpvue/cli?activeTab=versions) | 注册表可用版本，dist-tag 需要另行检查。 |
| 包内 `CHANGELOG.md` | 该精确包归档随附的变化。 |

检查真正涉及的包。CLI 改进可能影响新生成应用，却不改变已维护的 Vue 页面；模块修复可能要求升级对应模块包，或手工协调已释放本地副本。

## 结合应用阅读记录

识别公开 API 与选项、后端要求、生成输出和迁移步骤的变化。比较已安装版本与目标，跨版本升级也检查中间变化。区分预发布标签与稳定通道，不假设 `latest` 会选择 alpha。

本地源码场景中，`update` 会摘要可用的相关新变更记录；缺少记录时，维护本地副本应直接比对上游实现。[升级](./upgrading)介绍完整应用流程，[兼容性](./compatibility)记录后端与平台边界。

## 报告升级问题

提供升级前后前端版本、后端与模块版本、命令或操作，以及最小可复现差异。附脱敏诊断与第一个相关错误，帮助区分包解析、生成、后端契约、本地源码或浏览器集成问题，不暴露凭据。

---
kind: upgrade-guide
description: "OLDA AI 成为默认产品品牌，并替换上游品牌图形的公共导出。"
---

# OLDA AI 产品品牌

[English](guide.md) | 中文

## 变更

Web 与桌面默认前端使用 OLDA AI 品牌和暖色配色，无需可选外观包。旧版 `@olda/dsh-skin` 入口不再产生效果。公共图形原语 `FishLogo`、`FISH_LOGO_PATH`、`FISH_LOGO_VIEWBOX`、`BrandWordmark` 与 `BrandWordmarkProps` 被移除，产品图形由 `OldaLogo` 提供。通用本地化键 `brand.localBuild` 改为 `brand.name`。品牌、主题与侧栏基础组件不能通过插件管理停用。反馈入口默认隐藏，直到显式配置 HTTPS 的 `contactFormUrl`；该字段默认为空。包标识、模型供应商、现有配置和已存储会话保留技术标识。

## 迁移

默认 OLDA 配置停用反馈命令与界面、Session Log 上传设置、模型请求会话日志贡献器、反馈 OTel 上传器及桌面统计。旧版已开启偏好不会激活停用行。本地会话、历史反馈记录与手动导出保持可用。显式安装产品统计提供方时必须配置自己的 `endpoint`，上游采集地址回退已移除。如需采用默认不上传组合，应移除自定义配置中显式重新启用这些行的 patch。

1. 将已移除原语的导入替换为 `OldaLogo`，产品名称使用本地化的 `common.brand.name`。不要嵌入旧品牌的回退内容。
2. 执行 `plugins/build.ps1`，重新构建默认客户端与 Web 资源。新配置无需 `@olda/dsh-skin`；现有配置更新应用后可通过插件管理移除它。
3. 发布桌面版本前，显式配置产品自己的反馈与更新服务。在线更新需要 `OLDA_DESKTOP_UPDATE_URL`，不再继承上游更新源。打包后的应用名称为 `OLDA AI`，安装包文件名以 `olda-ai-` 开头；更新依赖旧可执行文件名或安装包名的部署脚本。现有应用数据与协议标识保持兼容位置和值。
4. 停用全部可选业务包，确认侧栏、欢迎页、网页标题及暖色主题仍属于 OLDA AI，重启后重复验证。检查旧会话仍可打开，所选模型保留真实供应商名称。

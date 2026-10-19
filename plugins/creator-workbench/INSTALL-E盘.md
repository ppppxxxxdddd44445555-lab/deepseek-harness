# E 盘插件版安装记录

原始包：olda-dsh-creator-workbench-1.2.0-20261019-134617.zip。原包完整保留在相邻导入目录。

目标：E:/deepseek-harness/.dsh-local 的 web profile，DSH 0.2.1-alpha.4。适配版面向 DSH 0.2.1-alpha.4，使用原生聊天组件和公共数据只读接口；组合包将面板 olda-creator-workbench 分类到 TikTok Shop，保留现有 Amazon 与共享列表。

安装使用 DSH 插件管理器。入口：TikTok Shop → 达人合作。当前 demo=true，真实店铺同步、邀请和消息接口尚未接入。

回滚：通过插件管理页面移除 @olda/dsh-creator-workbench；该包提供的平台分类覆盖随之移除，业务数据保留。

统一样式包：`olda-dsh-creator-workbench-1.2.1-olda.7+dsh.0.2.1-alpha.4.tgz`，使用同一包名升级，保留现有业务数据。通过 DSH 插件管理器安装；仓库恢复清单也包含此版本。原始1.2.0适配包保留用于回退，本次未更改持久化数据格式。

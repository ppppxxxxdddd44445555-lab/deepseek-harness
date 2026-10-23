---
kind: upgrade-guide
description: "同一店铺、达人和商品的合作记录合并为一条，不再保留多轮独立有效记录。"
---

# 达人合作共用一条有效记录

[English](guide.md) | 中文

## 变更

达人合作启动时合并同一店铺、达人和商品的有效记录。保留阶段最靠后的记录，同阶段依次按更新时间、创建时间和编号决定；继承缺失信息，首个作品中的链接和广告 Code 在后续编辑时保持不变。`cooperationArchives` 保留完整原始记录，消息和邀请引用指向保留的记录。已作废记录和未关联商品的候选不合并。

重复邀请复用有效合作，追加邀请和聊天历史，不重置阶段。开始邀约要求模拟消息发送成功；寄出样品和确认发布分别要求物流资料和有效 HTTP(S) 作品链接。未提交的邀请表单重新打开时为空，不恢复已存草稿。

## 迁移

1. 升级前关闭桌面实例。使用仓库开发启动器时，将 `apps/desktop/.desktop-build/development/home` 和 `apps/desktop/.desktop-build/development/electron-user-data` 一起复制到这两个目录之外的离线备份；业务数据位于已备份 home 的 `oldaai-data` 中。使用 `plugins/development/desktop/run.ps1` 时，改为备份 `.artifacts/desktop-dev/home` 和 `.artifacts/desktop-dev/electron`。其他安装方式须成对备份实际使用的 Harness home、业务数据和 Electron 用户数据目录。
2. 用相同数据目录启动更新后的实例。合并只执行一次，记录 `db.cooperationVersion: 1`；不需要手动编辑 JSON，也不改变 Session 格式。内部备份不能代替离线副本。
3. 核对受影响店铺的合作详情：每个达人和商品组合只有一条有效记录，合并前历史区域可查看原记录，消息历史保留。只修改备注，重启实例，确认作品链接和广告 Code 仍然存在。
4. 如需恢复多轮独立记录，先关闭实例并另存当前数据，再一起恢复整套配套离线备份及兼容的旧源码。仅回退源码不能撤销合并。恢复备份会丢弃后续本地修改，也不能撤销外部平台操作。

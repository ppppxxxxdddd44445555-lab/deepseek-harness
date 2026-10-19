# 1.2.0 安装、升级与回滚

验证平台：Windows、DSH0.2.0-rc.2。保留原包和数据备份，先保存工作。

## 安装

在DSH插件页选择olda-dsh-creator-workbench-1.2.0.tgz，或使用插件管理器CLI：

```powershell
$env:DSH_HOME='C:\Users\LEGION\.dsh'
& 'C:\Users\LEGION\AppData\Local\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd' plugin --profile desktop add 'C:\Users\LEGION\Desktop\达人\olda-dsh-creator-workbench-1.2.0.tgz' --ignore-scripts --config.auto-install-peers=false
```

确认选用bundle仍为@olda/dsh-creator-workbench。替换已安装代码通常需要保存工作后重开DSH；安装成功不等于当前窗口已加载新Host／Client。不要关闭未保存的会话。

只更新本插件，不覆盖整个profile，不改ERP／邮件插件和DSH源码。macOS／Linux需替换实际路径，本轮未实机验证。

## 模型与平台

AI读取宿主默认模型，也可选择宿主已配置模型；缺凭据时到DSH模型设置配置，不在插件填写密钥。隔离环境无有效模型凭据，真实调用返回配置提示，不报告成功分析。

第三方、真实店铺同步、邀请和聊天接口仍预留；示例数据不会联系真实达人。见接口接入说明.md。

## 备份、迁移和降级

备份profile元数据、旧包及存在的原生数据域：

- $DSH_HOME/storages/olda_creator_demo.json
- $DSH_HOME/storages/olda_creator_formal.json

运行中复制只是当时快照；精确回退备份应在保存工作并停止对应Host后进行。新Host将业务版本1／2迁到3，另存对应旧版本备份；物理域版本保持1。

回到1.1.1：停止对应Host，备份版本3数据，恢复升级前版本1／2原域快照，再由插件管理器装回1.1.1，最后启动。不能只换旧代码读取版本3；新增业务不自动合并回旧格式。

## 隔离验证

本轮沿用工作区OLDA-DSH-v2验证环境的olda-v2 profile；这是目录名，安装的是1.2.0候选包。V3监听127.0.0.1:3153，不使用正式desktop。

安装时把DSH_HOME设为隔离根目录，通过CLI选择测试包。tests/start-v3-host.mjs启动Host，tests/live-v3.mjs使用独立Chrome测试配置。认证URL仅在本地测试日志，不写入交付说明。

不要同版本同路径反复覆盖不同tgz后假定已更新；测试使用唯一构建路径，并比较实际安装Host／Client与交付构建哈希。

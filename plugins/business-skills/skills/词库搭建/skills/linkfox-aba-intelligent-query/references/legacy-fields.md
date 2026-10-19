# 原业务字段对照（只作迁移参照）

以下字段表来自桌面原版，不是可调用接口。当前工具及缺口以 api.md 为准；未映射字段保持缺失或暂停依赖步骤。旧包裹、下载与平台渲染字段不代表当前能力。

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| analysisDescription | string | 是 | 精确描述查询意图的自然语言 |
| region | string | 否 | 站点代码，默认 `US`。可选值：US、DE、BR、CA、AU、JP、AE、ES、FR、IT、SA、TR、MX、SE、NL |
| createDownloadUrl | boolean | 否 | 是否生成CSV下载链接，默认 `false` |
| 字段 | 类型 | 说明 |
|------|------|------|
| success | boolean | 是否查询成功 |
| tables | array | 结果数据数组，每个元素包含 `data`（数据行）、`columns`（列定义）、`name`（Sheet名称） |
| total | integer | 结果总数 |
| downloadUrl | string | 当 `createDownloadUrl` 为 true 时返回CSV文件地址 |
| msg | string | 附加消息 |
| downloadNote | string | 下载相关提示 |
| code | string | 返回码 |
| costTime | integer | 耗时（ms） |
|---------|------|----------|
| 200 | 成功 | 正常解析 `tables` / `data` 等业务字段 |

# ERP 1.0.0 当前接口（按用户要求重新命名）

当前命名空间 local-erp-v100，协议版本4，保留 local-erp 通用接口。ERP 业务方法为 status/read/sync/mutate/calculate/media。已移除 demo 接口、生成器、模拟存储及模式路由。

店铺管理另提供仅供已认证所有者界面调用的 `store` 方法，不注册 Agent 工具。`action` 支持 `status`、`connect`（`apiKey`）、`disconnect`、`list`、`open` / `inspect`（`storeId`）、`prepare`（`storeId,fieldId,value`）、`cancel`（`proposalId`）与 `confirm`（`proposalId,confirmed:true`）。Key 不进入返回值；预览只读，确认令牌由 Host 生成并绑定当前页与原值，不能由调用方另传字段覆盖。`confirm` 只返回提交回执，不证明亚马逊保存成功；`WRITE_UNKNOWN` 后必须人工核对，不重试旧令牌。完整配置、存储与限制见 [README](README.zh.md#use-this-package)。

客户端直接访问正常业务存储。为防止旧客户端把模拟写入误发给正常数据，payload.dataMode 如果提供且不为 production，会在任何读写前返回 unsupported-mode；不提供则按既有接口执行。read.runtime 返回 version/protocol，不提供模式切换。

既有日历、采购/作业单作废、物流计费与图片接口保留；local_erp / local_erp_images 均沿用版本1。安装升级不会清空既有数据。此前独立测试域不再打开或使用，本轮未操作任何用户数据库。

以下均为历史版本说明，模拟数据相关接口已在1.0.6移除，不能作为当前接口调用。

# ERP 1.0.5 新增接口与业务规则

当前命名空间为 local-erp-v105，协议版本 3；保留 local-erp 通用接口。新客户端检查协议以避免连接旧版 Host。方法增加 demo，原有 status/read/sync/mutate/calculate/media 保留。

所有调用可传 dataMode: "production"（默认）或 "demo"。Host 在路由层将 demo 调用转入独立 local_erp_demo 域的 snapshot 表 main 记录，内含 business/cache/settings/images；不访问正式表。read.runtime.dataMode 返回实际模式。demo 模式拒绝 status 与非导入 sync，设置中的自动同步和连接路径强制关闭/留空。正式自动同步轮询在模拟期间暂停，退出后正式 read 恢复。

- demo: {dataMode:"demo",action:"load"|"clear"} 原子重建/清空完整模拟快照并返回 read。图片也只在此快照中读写。重建覆盖模拟测试改动，重复加载不积累副本。
- mutate.operation: {type:"calendarEvent",action:"save",record:{id,title,content,date,remindDate,completed,updated?}}，日期为 YYYY-MM-DD，提醒留空表示不提醒。title 最多120字、content 最多4000字，严格拒绝无效日期。旧业务无 calendarEvents 字段时按空数组处理，无需变更 local_erp schema 1。
- 日历 complete/delete 使用 {type:"calendarEvent",action:"complete"|"delete",id,expectedUpdated?,completed?}，保留既有 revision/requestId 去重与过期记录校验。
- purchaseAction 的 void 允许待提交/待下单/待到货/已完成，追加状态历史，保留到货和付款。movementAction 新增 void，仅对已完成/已盘点作业执行；原有 cancel/reject 仍用于未完成作业。
- 单据作废只修改状态、作废/更新时间及历史，不触发退货、退款或任何库存/流水回滚。已确认入库即使作废仍占用采购到货对应的已入库额度，防止重复入库。
- 新增存储域独立版本1；既有 local_erp / local_erp_images 不迁移、不清空。图像 RPC 请求大小限制沿用旧版本。

以下为历史接口说明；涉及作废、命名空间和新增字段时以本节为准。

# ERP 1.0.4 新增接口与兼容规则

客户端使用认证连接调用 /api 通道下的 local-erp-v104/{method}；Host 仍保留原 local-erp 接口兼容。read 返回 runtime.version 和 runtime.protocol，客户端拒绝与当前协议不一致的服务。错误保留业务 code、message、details；未知业务操作明确返回 unsupported-operation 和操作类型。

media 的 upload 接受单张 JPG/PNG/GIF Data URL，校验真实签名、尺寸与5MB限制后写入独立图片域，返回 erp-image:UUID。read 按 UUID 读取单图。业务记录仅保存引用，普通业务快照不附带图片内容。图片接口请求上限710万字符；业务接口仍为600万字符。

productBulk 增加 archive/restore，列表删除使用归档，保留历史。masterBulk 支持 brands/suppliers 的批量启停、归档删除及恢复，brands 另支持不可用。以上操作一次校验一次保存。不可用/停用品牌禁止新关联，但不改写已有产品品牌。

calculate 的 kind=head-freight 必须传 channelId，服务从持久化渠道读取费率，忽略客户端自行传入的渠道报价。input 含 currency、exchangeRate、cartons；每行 cartons 包含 boxes、unitsPerBox、grossWeight、weightUnit、length、width、height、lengthUnit。结果含整票件数/箱数、毛重、材积重、计费重、方数、原币/结算币运费及单品/每箱分摊。保存 kind=head-freight 的 quotes 时服务重新核算，防止保存过期客户端报价。

以下为1.0.3原有接口说明，历史状态与业务规则继续兼容。

# ERP Host / Client 接口

接口通过 DSH `connection.rpc` 的已认证连接调用。Host 注册 `POST /api/local-erp/{method}`，method 仅为 `status`、`read`、`sync`、`mutate`、`calculate`。不提供匿名 HTTP 入口或亚马逊写回接口。

客户端调用示例：

```js
const result = await ctx.connection.rpc.call('/api', 'local-erp/read', {}, signal);
if (result.ok) console.log(result.value);
// 项目内 createApi(connection).call() 会解包 value，并将失败转为 Error。
```

DSH 请求封装为 `{type:"client-request",rpcId,method:"local-erp/read",payload:{}}`；响应封装为 `{type:"server-response",rpcId,result}`。成功 result 为 `{ok:true,value}`，业务失败为 `{ok:false,error:{code,message,details}}`。格式不合法的请求返回 HTTP 400。当前 Host 请求体上限为 6,000,000 字符。

## 查询与状态

| 方法 | payload | 返回 |
| --- | --- | --- |
| `read` | `{}` | `{business,cache,settings,sync}` 完整快照 |
| `status` | `{}` | 版本、站点、设置、缓存版本和当前同步状态 |
| `status` | `{action:"doctor"}` | `{available,ready,code,message,checks}`；各检查含 `name,ok,message` |
| `status` | `{action:"stores"}` | `{stores:[{id,name,marketplace,opened?}]}`；先要求环境就绪 |

业务、缓存和设置分别保存在 `local_erp` storageDomain 的 `business`、`cache`、`settings` 表，记录键均为 `main`，schema 版本 1。业务和缓存分离，Amazon 原始字段不写入本地业务集合。内存中的运行进度不是独立历史审计库；最后成功、错误和覆盖范围同时存入缓存的资源元数据。

## 本地写入 mutate

业务写入：

```json
{
  "expectedRevision": 0,
  "requestId": "client-generated-unique-request-id",
  "operation": {
    "type": "upsert",
    "collection": "brands",
    "record": {"id":"brand-1","name":"NorthPeak","owner":"品牌所有者"}
  }
}
```

`expectedRevision` 对应最近 `read.business.revision`。写入在串行队列中校验版本；冲突返回 `revision-conflict`，details 含最新 revision，应刷新、核对并重新提交。不要盲目重试覆盖。`requestId` 可用于相同业务请求重试去重，最近 200 个已处理 ID 保存在业务记录中；长期业务幂等还由已完成单据的状态保证。

编辑从 `read` 得到的完整记录时，应原样携带服务器 `updated` 标记。现有记录的标记不匹配时，即使整个业务的 `expectedRevision` 已刷新，也会拒绝旧表单并返回 `revision-conflict`；details 提供 collection、id 和当前 updated。先核对当前记录，再调整草稿提交。到货、付款、确认单据及批量修改也会更新相关标记。

设置写入使用独立版本，不以业务版本替代：

```json
{
  "expectedSettingsRevision": 0,
  "operation": {
    "type":"settings",
    "settings":{"cliPath":"C:/path/to/official-cli/scripts/run.js","profile":"","storeIds":[],"syncIntervalMinutes":0}
  }
}
```

`expectedSettingsRevision` 对应 `read.settings.revision`，保存后递增。支持 `nodePath`、`cliPath`、`profile`、`storeIds`、`syncIntervalMinutes`；间隔 0 表示关闭。设置不接受 API Key。缓存 revision 为提交元数据，客户端不能直接修改缓存。

| operation.type | 字段与语义 |
| --- | --- |
| `upsert` | `collection,record`；新增或替换完整本地记录。编辑应携带已有记录字段，不能当作任意部分 patch |
| `delete` | `collection,id`；拒绝删除已有依赖的记录，库存、流水、作业单据禁止直接删除 |
| `batch` | `operations`，1–1000 条 `upsert`；全部验证成功后作为一次业务记录提交，失败不保留半批数据 |
| `batchProducts` | `ids,patch`；patch 支持 `status`、`owner`；产品状态为在售、开发中、不可售、停用 |
| `productBulk` | `ids,action`；action 为 edit / enable / disable / addTags / removeTags / delete / removeImages / link1688。edit 传白名单 patch，标签传 tags，采购链接传 url；有业务依赖的产品拒绝删除，整批原子提交 |
| `syncProductFields` | `ids,storeId,kind`；kind 为 images / specs。按店铺配对从美国站商品缓存补齐空白字段，已有本地值保留；缺少缓存 / 配对 / 可补字段时报错 |
| `purchaseAction` | `ids,action,expectedUpdated?,operator?`；action 为 submit / place / receive / void / urgent。批量按当前状态校验，一次提交；expectedUpdated 是采购单 id → updated 的快照映射 |
| `confirmMovement` | `id`；确认本地入库、出库、盘点或收货单据 |
| `movementAction` | `ids,action,expectedUpdated?,operator?`；action 为 submit / start / confirm / cancel / reject / urgent。expectedUpdated 为单据 id → updated 映射，批量全部验证后提交 |
| `saveStockSnapshot` | `record,operator?`；只允许海外实体仓库存，完整记录携带 updated；数量变化同时生成差异流水 |
| `stockImport` | `records,operator?`；1–1000 条库存，按仓库 / 店铺 / SKU / 仓位 / 批次去重；本地只允许未发生该 SKU 仓库流水的期初量，海外按快照差异入账 |
| `stockQuality` | `id,expectedUpdated?,defective,pendingQuality,reason,operator?`；调整次品 / 待检量，总量不变，记录 delta=0 的质检流水；原因必填 |
| `saveOrderLocal` | `record:{resource:"orders",storeId,sourceId,...}`；保存独立订单本地注记，sourceId 为缓存订单 id，已有记录携带 updated；缓存必须存在该店铺订单，平台字段不改写 |
| `receivePurchase` | `id,quantity,operator?`；登记采购到货，不增加实体库存 |
| `payPurchase` | `id,amount,operator?`；登记付款，不超过未付金额 |

本地集合为 `products,brands,pairs,suppliers,purchases,warehouses,locations,movements,stocks,transits,carriers,channels,quotes,reminders,notes`；`ledger` 为作业确认生成的只读集合。平台订单和 FBA 只通过同步或导入写入缓存。

产品使用 `sku,name,owner,status,netWeight,grossWeight,productDimensions,packageDimensions` 等字段；尺寸对象为 `{length,width,height}`，kg/cm，未知重量留空，填写尺寸时三个值必须为正数。品牌 `owner` 的 UI 名称为“品牌所有者”。配对保存 `storeId,platformId`（或 `sellerSku/sku`）与本地 `productId`，相同店铺的平台标识不得重复配对。

1.0.1 产品扩展：`spu,type,model,unit,attribute,material,category,brandId,developmentStatus,tags,barcode,images,supplierId,leadTime,cost,quote,currency,packagingType,cartonQuantity,cartonDimensions,cartonWeight,freight,createdDate,sourcing1688Url`。交期（天）及单箱数量为非负整数，未知数值为空 / null。图片最多4张，支持 HTTPS 地址或 PNG / JPEG / WebP base64；本地上传每张最多500KB，总图片数据限制约2MB。1688 链接限定 HTTPS 的 1688.com 域，仅保存本地引用。已有关联单据或库存的 SKU 不允许改名。

多属性产品保存多个普通产品记录，使用共同 `spu`、独立 `sku` 和 `variantValues`，通过 batch 一次提交，最多3个属性、50个组合。SPU 视图为这些真实 SKU 的分组，不创造汇总库存记录。产品本地导入走共享字段校验和 batch，与平台缓存报表导入分开；模板采用 `src/shared/products.mjs` 的 importFields，中英文列名均支持。更新已有 SKU 时保留未提供列，空白数值保持未知；整批校验失败不落库。

1.0.2 采购单流程：新建 upsert 仅允许待提交，编辑 upsert 不能改变状态。purchaseAction 的 submit 将待提交变为待下单，place 将待下单变为待到货，receive 为待到货单登记全部剩余数量并完成；分批实收仍使用 receivePurchase，但只允许待到货单。收货不增加在库。void 允许未完成 / 未作废且没有到货、付款或关联作业的单据，保留记录并改为已作废；urgent 标记未结束采购加急（urgent:false 可取消）。旧缓存及业务快照不自动改写。

阶段操作记录在 purchases[].actions，包含 action / from / to / time / operator；时间字段 submittedAt / orderedAt / voidedAt 由 Host 写入。receive / pay 更新既有 receipts / payments；编辑保留累计数及历史，终态单据不能编辑。新字段 storeId / settlement / urgent 为本地维护，参考商品供应商报价带入单价，采购总額按商品行 + 运费 + 额外税费 − 优惠计算；含税单价已含商品税，不重复加计商品税。列表按币种分别统计执行中未付额，不使用假定汇率混合。

采购单本地导入用 src/shared/purchases.mjs 的 purchaseImportFields 模板（每行一个 SKU）。按采购单号分组，行间基本信息必须一致，供应商 / 仓库 / SKU 必须存在；已有单号整次拒绝，避免覆盖收货付款记录。最多1000个商品行，完整校验后 batch 原子提交为待提交。导出 CSV 含状态 / 到货 / 已付，属于查看格式；重新导入时使用导入模板移除只读列。打印文件 HTML 对用户文本转义。

字段补齐中，images 读取已配对真实缓存图片；specs 仅补齐型号、单位、材质和库存属性，不使用平台数据改写净毛重、尺寸、负责人或成本。syncProductFields 是用户显式本地写入，平台只读同步本身仍不改本地资料。相同 requestId 的已完成补齐重试返回当前业务快照，不依赖来源缓存是否仍存在。

作业单据 `movements` 包含 `warehouseId,sku,kind,locationId?`；`kind` 为 `inbound,outbound,stocktake,receipts`。入库、出库和收货保存正数 `quantity`，盘点保存非负数 `actual`；收货可保存 `purchaseId`。海外仓禁止这些作业及仓位管理。确认收货可登记采购到货但不加在库；关联采购的入库不超过已到货待入库数量；出库不扣锁定库存；盘点按实盘减账面生成差异。单据状态、库存及流水同存于一个业务快照，只有持久提交成功才返回成功，重复确认已完成单据不再次记账。

1.0.3 新建作业设置 `workflowVersion:1`。入库 / 出库：待提交 → submit → 待入库 / 待出库 → confirm → 已完成，cancel → 已撤销；盘点：待盘点 → start → 盘点中 → confirm → 已盘点，cancel → 已作废；收货：待收货 → submit → 待审批 → confirm → 已完成，reject → 已驳回。终态不能编辑，重复确认不重复记账。盘点开始时由 Host 记账面量 book，确认前对应库存变化则拒绝并要求核对。未设置 workflowVersion 的旧单据保留原确认逻辑，不能依靠 upsert 跳过新单据阶段。

库存记录按 `warehouseId,storeId,sku,locationId,batch` 隔离；`quantity,locked,defective,pendingQuality` 为非负数，后三项合计不得超过总量，可用量为总量减去这三项。出库可显式指定次品部分，不能扣减锁定或待检量。入库与期初量检查启停、仓位容量以及 mixedSku / mixedBatch 混放规则。质检流水含 qualityBefore / qualityAfter；快照与出入库流水保留 stockId / 店铺 / 批次，供实际来源追溯。在途记录是独立本地运输资料，不自动增加库存。

订单注记按 `storeId,sourceId` 隔离，本地费用、标记、备注、人工译文及 shipping 单独保存在 notes。shipping 只能对非未付款 / 已取消的 FBM 订单维护，运单号必填，承运商可维护；FBA 拒绝本地发货修改。订单金额、收件信息与平台状态来自只读缓存。费用不完整时不推算利润；若平台已提供税费或退款金额则优先使用平台数值，否则允许本地维护，均不写回平台。

FBA 在库总量优先按可售 + 预留 + 不可售计算；缺失组成时使用来源明确提供的总量，否则未知。待发货属于预留部分，不能加到总量；inboundWorking / inboundShipped / inboundReceiving 属补货在途，不能当作待发货或在库。成本视图按维护的币种分别展示，未知单价或币种不补造换算。安全库存 reminders 可按店铺细分；面板内预警有实际比较，通知及检查周期目前仅持久保存配置。

## 平台同步 sync

```json
{"mode":"collect","resource":"orders","storeId":"真实店铺ID","range":{"start":"2026-10-01","end":"2026-10-15"}}
```

`resource` 为 `products,orders,fba`。`mode` 默认 collect；collect 调用真实官方 CLI，复用当前店铺页面，不导航。订单未提供 range 时默认近三十天；必须从页面可读日期控件确认同一范围。不同站点、登录失效、验证码、未知表头和未完成分页均失败。

报表导入使用相同接口：

```json
{"mode":"import","resource":"products","storeId":"真实店铺ID","text":"seller-sku,item-name,asin1,price\nMUG-001,Steel Mug,B0ABCDEFGH,19.99"}
```

text 为用户选择文件或粘贴的内容；Host 不读取任意本地文件，最多 5,000,000 字符。解析支持 CSV / TSV、UTF-8 BOM、引号、逗号及多行字段。身份字段缺失、非 USD 币种、负数、无效日期、字段数量不符或冲突重复记录会使整次导入失败。导入空文件不会清空缓存。

同一店铺在进行一个请求时，相同资源 / collect 模式 / 范围 / 设置版本的重复请求共享进行中的结果；导入、不同资源或不同范围返回 `sync-busy`。不同店铺可并发采集，持久缓存提交仍串行。完整成功包记录 `{resource,storeId,marketplace:"US",rows,complete:true,coverage,source,fetchedAt,pages?}`；错误保留原成功数据，只更新尝试状态。

资源数据按店铺隔离，商品和 FBA 根据完整资源快照替换；订单以稳定 ID 合并，保留过去范围的记录。价格、可用量等未知数字为 `null`；订单 `amount` 仅来自明确总金额，或所有必要收费字段均已知的计算结果。`itemSubtotal` 可单独已知；订单 `items[].price` 为单价，Amazon item-price 的行金额会除以数量。

当前 CLI 契约是官方 1.1.3；实际美国站 DOM 尚未联调，相关 metadata 明确区分已核对命令与未验证真实店铺。不要把 `complete:true` 的本地测试夹具记录作为外部授权或真实采集的证据。

## 费用测算 calculate

```json
{
  "input": {
    "mode":"FBA","currency":"USD","costsCurrency":"CNY","exchangeRate":7.2,
    "quantity":1,"salePrice":29.99,"grossWeight":0.5,
    "packagingDimensions":{"length":20,"width":10,"height":10},
    "purchaseCost":30,"platformFeeRate":15,"fulfilmentFee":20,
    "marketingCost":5,"afterSalesCost":0,"tax":0
  },
  "channel": {"currency":"CNY","divisor":5000,"weightStep":0.5,"minimumWeight":0,"baseFee":10,"perKgRate":20}
}
```

支持 FBA / FBM、USD / CNY；汇率定义为 **1 USD 对应多少 CNY**。售价、费用均按单件输入，quantity 为正整数。包装毛重 kg、尺寸 cm，材积重为长×宽×高 / divisor；计费重量取毛重、材积重、最低重量的最大值后按 weightStep 进位。默认材积系数 5000，进位 0.5 kg；正式报价应使用所选渠道维护值。

input.freight 有值时使用手动运费，否则使用渠道固定费用加每 kg 费率；二者均未维护时报错。支持 shippingIncome、discount、platformFee、platformFeeRate、purchaseCost、marketingCost、afterSalesCost、tax、fulfilmentFee、storageFee、otherFee。手动测算中未填写的可选费用默认 0，这是测算假设，不是平台采集数据。

返回材积重、计费重、计费规则、单件和总收入 / 成本 / 净利润、费用 detail、净利率与 ROI。换算到售价币种后逐项四舍五入到分，再乘数量；收入或成本为 0 时相应比例为 null。calculate 不直接保存，保存方案使用 mutate 的 quotes 集合。测算不调用官方报价、实时税费或汇率服务。

## 常见错误

`revision-conflict`、`sync-busy`、`validation`、`partial-result`、`invalid-record` 来自业务 / 提交层；`UNAVAILABLE`、`NOT_READY`、`PROFILE_MISMATCH`、`UNKNOWN_STORE`、`WRONG_MARKETPLACE`、`LAYOUT_CHANGED`、`PARTIAL_RESULT`、`IMPORT_INVALID`、`CLI_FAILED` 来自连接 / 导入层。保留实际 code，不把失败状态改为成功。持久存储故障也会原样拒绝写入，UI 不应提前显示已保存。

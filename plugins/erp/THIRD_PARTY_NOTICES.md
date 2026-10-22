# 第三方组件

发布包的 Host 构建包含 Zod 4.4.3，MIT 许可证副本位于 `lib/zod-LICENSE`。Zod 项目：[colinhacks/zod](https://github.com/colinhacks/zod)。

发布包的 Client 构建包含 JsBarcode 3.12.3，用于生成可打印的 CODE128 条码；MIT 许可证副本位于 `lib/jsbarcode-LICENSE`。官方项目：[lindell/JsBarcode](https://github.com/lindell/JsBarcode)。

React、Schemastery、DSH connection / slots / locale / layout / storageDomain 由已安装的 DSH 宿主提供；本包不复制宿主程序或紫鸟授权配置。

esbuild、React DOM 和 Playwright 用于开发、构建或离线验收，不作为发布包运行时组件打包。紫鸟官方 `@ziniao-open/cli` 1.2.0 为外部运行依赖，由其官方安装脚本下载并校验原生程序；用户授权由官方 CLI 保存。本仓库不复制或提交原生程序和授权文件；该依赖声明为 UNLICENSED，适用紫鸟官方条款。

图标由本项目的 SVG 路径绘制。产品、店铺、仓库和物流示例仅用于测试，生产包初始化为空。

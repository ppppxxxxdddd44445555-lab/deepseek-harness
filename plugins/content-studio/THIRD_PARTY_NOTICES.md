# 第三方组件说明

本插件 Host 使用 Node.js 内置模块，包括 `node:sqlite`、`node:zlib`、文件、加密与流接口；未打包额外 SQLite 原生扩展、FFmpeg 或供应商 SDK。

## Acorn（仅构建）

构建脚本通过 Acorn 解析用户已确认的 HTML 原型中的 JavaScript。版本由 `package-lock.json` 锁定。Acorn 属于开发依赖，不复制进 `client.js`，Host 运行时也不依赖它。

```text
MIT License

Copyright (C) 2012-2022 by various contributors (see AUTHORS)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

## 宿主提供的组件

React、Cordis、DSH 的 Client 模块表、Slot、Connection、Tools 与 Approval 由用户安装的 DSH 提供。本包不分发这些组件的另一份副本，其授权说明随 DSH 本身提供。界面 CSS、内联图形与示例内容源自用户提供的 OLDAAI 原型；本说明不为这些原型素材另行授予授权。

字体使用系统已安装字体的 CSS 名称，不打包字体文件。

## 可选 FFmpeg

用户自行选择并配置 FFmpeg 可执行程序，本插件不分发该程序。FFmpeg 不同构建的组件和授权条件可能不同，以所配置构建附带的许可证和构建信息为准。本包仅通过命令行调用它执行本机媒体处理。

## 外部服务

MiniMax、Seedance 与 Seedream 是外部服务名称，不是本包分发的软件组件。调用需要用户自己的账号、模型权限与 API 密钥，遵守相应服务条款。本包不包含这些服务的模型权重或 SDK。

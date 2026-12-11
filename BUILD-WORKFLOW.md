# UC 渲染 · 小组件打包与发布流程

本文件管「怎么把内容变成飞书里能用的插件」。内容实现（播放器、动画、交互）由另一个会话负责，本流程只做打包与发布。

## 一、角色与边界

| 角色 | 负责 | 产出位置 |
|---|---|---|
| **内容会话**（UC渲染APP） | 播放器页面、时序渲染、场景动画、交互 | `uc-redraw/anim/web/` |
| **本会话**（飞书多维表格小组件） | 打包、上传、版本号、发布配置、故障排查 | `uc-redraw/anim/block/` |

交接物只有一个：`web/` 目录下的 `index.html` + `data/` + `assets/`。

## 二、一条命令完成打包与上传

```powershell
cd "D:\公司资料\研发中心\研发设计\架构\整机功能确认10.13"
powershell -ExecutionPolicy Bypass -File uc-redraw\anim\pack-block.ps1 -Version 1.0.2 -Note "描述本次改动"
```

脚本做四件事：

1. 把 `web/` 的页面、数据、资源同步进 `block/src/block/`
2. 清理 JSON 文件里的 BOM（PowerShell 写 UTF-8 会带 BOM，工具解析会报 `Unexpected token '锘'`）
3. 检查包体积（上限 10 MB）
4. 调用 `opdev upload` 上传指定版本号

## 三、发布前置条件

| 项 | 说明 |
|---|---|
| 上传凭据 | 个人 token 存于 `~/.dsh/secrets/opdev_token.txt`，脚本自动以 `OPDEV_TOKEN` 环境变量注入，**无需登录**；token 失效会报 `not login`，需重新 `opdev token create` |
| 应用 | AppID `cli_ab9a592ac5f85d3f`（UC动画渲染，企业自建应用） |
| BlockTypeID | 记录视图 `blk_6b10e53764c08d30c26b22a1`；数据表视图另有一个，在后台对应能力页查看 |
| 版本号 | 语义化，`主.次.修订`；每次上传必须递增 |

## 四、上传之后在后台配置

打开 https://open.feishu.cn/app/cli_ab9a592ac5f85d3f/blocks/ 或后台「应用能力 → 多维表格记录视图」：

| 字段 | 填什么 |
|---|---|
| 小组件版本 | 刚上传的版本号 |
| 更新类型 | 全部更新 |
| 图标 | `app-material/icon-record-240.png`（记录视图）/ `icon-table-240.png`（数据表视图） |
| 名称 | `UC动画渲染` |
| 介绍 | `根据当前UC的时序图渲染动画` |

然后「版本管理与发布 → 创建版本 → 申请线上发布」，由企业管理员审核。

## 五、工程结构（不要随意改动）

```
block/src/
├── project.config.json        appid + blocks=["block/index"]
└── block/
    ├── index.json             blockTypeID、blockRenderType=offlineWeb、main_url
    ├── index.html             播放器（由 web/index.html 同步而来）
    ├── data/ucs.js            36 个 UC 数据
    ├── assets/logo-white.png  品牌 LOGO
    └── js/sdk/                Base JS SDK（本地打包，不依赖外网）
```

几个关键约定：

- `blockRenderType` 必须是 `offlineWeb`，`main_url` 指向 `/block/index.html`，这样本地 HTML 才能直接渲染，不必改写成 TTML。
- `js/sdk/` 是 `@lark-base-open/js-sdk` 的 ESM 分块，页面用相对路径 `./js/sdk/index.mjs` 加载，**不要改回外网 CDN**。
- 模板来自 IDE 自带资源（`block-h5_1.0.0.zip`），不是 CLI 在线下载的那套（那套会卡住）。

## 六、常见故障

| 报错 | 原因 | 处理 |
|---|---|---|
| `Unexpected token '锘'` | JSON 带 BOM | 跑打包脚本，或手工以无 BOM UTF-8 重写 |
| `not login` | token 过期或未注入 | 检查 `~/.dsh/secrets/opdev_token.txt`，必要时 `opdev token create` 换新 |
| `appType X is not valid` | 参数写错 | 合法值：`gadget`、`workplace-block`、`bitable-extensions`、`docs-addon` |
| `create` 卡在 `down template...` | 模板下载被网络阻断 | 不用 `opdev create`，直接用现成的 `block/` 工程 |
| 该 BlockTypeID 不支持当前方式开发 | 用了「小组件」图形界面项目 | 用 `offlineWeb` 方式的 block 工程上传 |
| 包体积超限 | 资源太大 | 上限 10 MB，压缩图片、剔除无用依赖 |

## 七、版本记录

每次发版在 `uc-redraw/anim/CHANGELOG.md` 顶部加一条，写清版本号、日期、改了什么、对应上传命令。

---

## 八、内容会话交接（2026-12-11）

内容实现已拆成两个独立工程，放在仓库 `justinliuSD007/uc-anim` 的 `uc-anim/` 与 `func-graph/` 两个目录，各自只有一个 block，不再出现"方向键选 block"的交互。

### 8.1 两个工程

| 工程 | 插件 | block | 页面版本 |
|---|---|---|---|
| `uc-anim/` | UC 动画渲染（记录视图） | `blk_6b10e53764c08d30c26b22a1` | v2026-12-03.4 |
| `func-graph/` | 功能可视化（数据表视图） | `blk_69b37ee54d034cbdebb53ff8` | v0.2.8 |

打包命令：

```powershell
powershell -File uc-anim\pack.ps1   -Version 1.1.5 -Note "记录视图更新"
powershell -File func-graph\pack.ps1 -Version 1.1.6 -Note "数据表视图更新"
```

两个 `pack.ps1` 都自动注入 `OPDEV_TOKEN`，只上传本工程自己的 block。

### 8.2 这一轮的关键改动

1. **SDK 改为传统脚本**：`@lark-base-open/js-sdk` 用 esbuild 打成 IIFE，产物 `vendor/api-bundle.js`（998 KB，全局名 `BaseSDK`）。原因是小组件 WebView 里 ESM 的 `import()` 加载分块失败，RPC 永远等不到响应。
2. 页面优先取 `window.BaseSDK`，取不到才退回 ESM 加载，两条路都留。
3. 两个工程各自带 `vendor/`，互不跨目录引用。

### 8.3 未解决的故障与需要确认的事

数据表视图上传一直返回：

```
Error: invalid parameter
Code: 1000040126
```

试过 `main_url` 写 `/block-data/index.html` 与 `/index.html`、完整字段与精简字段、版本 `0.2.6` 与 `1.1.5`，结果相同。同脚本上传记录视图时服务端提示的是"版本要大于 1.1.4"，说明上传管道本身可用，只有数据表视图这个 block 被拒。

怀疑点：后台「多维表格数据表视图」能力仍显示"未完成必填项配置"，小组件版本与更新类型均为空，可能在能力启用前服务端拒绝首版上传。

### 8.4 页面内建的诊断

`func-graph` 页面顶部有一条状态条，会逐行打印：

- 当前版本与所处阶段；
- SDK 加载路径；
- `iframe` 状态、`location.search`、宿主 referrer；
- **收到的 postMessage 条数与样本**。

在真机上打开后，请把那几行文字回传给内容会话。两种结果指向不同的处理方向：

| 状态条显示 | 含义 | 处理方 |
|---|---|---|
| `未收到任何 postMessage` | 宿主未建立通道，能力可能未启用 | 打包会话查后台配置 |
| `收到 N 条消息：…` | 通道已建立，SDK 握手参数不匹配 | 内容会话换 SDK 版本或握手方式 |

### 8.5 旧工程的处理

`block/`、`web/` 与根目录的 `index.html`、`graph.html` 仍保留，用于 GitHub Pages 预览。新工程验证通过后可以删除，避免同一份代码两处维护。

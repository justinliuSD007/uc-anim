# 小组件打包与更新

本文件规定两个飞书多维表格小组件从改代码到用户在插件里看到新版的完整流程。执行时按顺序做，每一步都有验证方式。

**执行人**：内容会话。**完成标准**：从改代码一直做到第五节验证通过，即在插件里看到新版本号。只推到仓库不算完成。

## 一、对象与编号

| 项 | 值 |
|---|---|
| 企业自建应用 | `cli_a939c2f8ec3b9cb2` |
| UC动画渲染 · 记录视图 | `blk_69b37ee54d034cbdeba8b48a` |
| 功能可视化 · 数据表视图 | `blk_69b37ee54d034cbdebb53ff8` |
| 开发者后台 | https://open.feishu.cn/app/cli_a939c2f8ec3b9cb2/blocks/ |

编号写错会在上传时报 `invalid parameter`，且报错不会指出是哪一个编号错。改这些编号前先核对本表。

## 二、源码位置

页面源码以仓库中的两个独立工程为准：

```
uc-anim/src/block/index.html           UC动画渲染的页面
uc-anim/src/block/index.json           该 block 的清单
uc-anim/src/project.config.json        应用与入口声明

func-graph/src/block-data/index.html   功能可视化的页面
func-graph/src/block-data/index.json   该 block 的清单
func-graph/src/project.config.json     应用与入口声明
```

`web/`、`block/`、根目录的 `index.html` 与 `graph.html` 是拆分前的副本，仅为兼容旧的打包脚本和 GitHub Pages 预览保留。修改页面时以两个工程为准，改完再同步副本。

## 三、日常更新：一条命令

在项目根目录执行：

```powershell
powershell -ExecutionPolicy Bypass -File uc-redraw\anim\pack-all.ps1
```

脚本按下列顺序处理两个插件：

1. 从仓库拉取页面，算内容哈希；
2. 与 `.build-state.json` 里的记录比对，内容一致则跳过；
3. 内容有变化时，把该插件版本号的末位加一；
4. 按官方结构组装发布包，检查体积不超过 10 MB；
5. 用个人 token 上传，成功后写回 `.build-state.json`。

只看有没有变化、暂不上传：

```powershell
powershell -ExecutionPolicy Bypass -File uc-redraw\anim\pack-all.ps1 -DryRun
```

只更新其中一个：

```powershell
powershell -ExecutionPolicy Bypass -File uc-redraw\anim\pack-view.ps1   # UC动画渲染
powershell -ExecutionPolicy Bypass -File uc-redraw\anim\pack-data.ps1   # 功能可视化
```

## 四、上传之后必须做的事

上传只完成"文件到了飞书"，还没有对外生效。要在后台把它挂上：

1. 打开开发者后台，进入对应能力页：UC动画渲染选「多维表格记录视图」，功能可视化选「多维表格数据表视图」；
2. 「小组件版本」选刚上传的版本号；
3. 「更新类型」选全量更新；
4. 填图标、名称、介绍：

| 插件 | 图标 | 名称 | 介绍 |
|---|---|---|---|
| UC动画渲染 | `uc-redraw/anim/app-material/icon-record-240.png` | UC动画渲染 | 根据当前 UC 的时序图渲染动画 |
| 功能可视化 | `uc-redraw/anim/app-material/icon-table-240.png` | 功能可视化 | 将功能的关系、活动分析可视化 |

5. 保存后进入「版本管理与发布」，创建版本并申请线上发布。

## 五、验证新版真的生效

1. 在多维表格里关掉插件标签页再打开，或直接刷新；
2. 页面顶部状态条会显示版本号，应该等于第三步输出的新版本号；
3. 功能可视化还要看状态条后续内容：
   - 显示「记录…」说明已经读到表格数据；
   - 显示「未收到任何 postMessage」说明宿主通道没建立，转第六节。

## 六、版本号与发布记录

发布记录在 `uc-redraw/anim/.build-state.json`：

```json
{
  "record": { "version": "1.0.9", "hash": "…", "at": "2026-12-11 17:20" },
  "data":   { "version": "1.0.7", "hash": "…", "at": "2026-12-11 17:21" }
}
```

| 字段 | 含义 |
|---|---|
| version | 已上传到飞书的版本号 |
| hash | 该版本对应页面的内容哈希 |
| at | 上传时间 |

版本号的递增规则：

| 当前版本 | 下一次 |
|---|---|
| 1.0.18 | 1.0.19 |
| 1.0.19 | 1.0.20 |
| 1.0.20 | 2.0.0 |
| 2.0.0 | 2.0.1 |

子版本上限为 20。到达 1.0.20 之后，下一次直接进大版本 2.0.0，不出现 1.0.21。这条规则写在 `pack-all.ps1` 的 `Bump-Version` 里，脚本自动执行，人工不需要算。

两条规则：

1. **这份记录与飞书后台必须一致**。换机器或记录丢失时，先看后台当前版本，再手工把 `version` 填回去，否则下一次上传会因为"版本要大于 X"被拒；
2. **不要手工改 `hash`**。哈希由脚本写入，手改会让"是否需要更新"判断失真。

## 七、故障对照

| 现象 | 原因 | 处理 |
|---|---|---|
| `invalid parameter`，码 `1000040126` | AppID 与 BlockTypeID 不同源，或编号写错 | 对照第一节核对两处编号 |
| `Version should be greater than the latest version` | 发布记录落后于飞书侧实际版本 | 把 `.build-state.json` 里该插件的 `version` 改成后台显示的版本，再执行一次 |
| `not login` | 个人 token 失效 | 在开发者后台重新生成，覆盖 `~/.dsh/secrets/opdev_token.txt` |
| 打包卡在「请选择一个 block」 | 工程里配了多个 block，命令行了等交互 | 用两个独立工程分别打包，一次只含一个 block |
| 后台打开插件 `Not Found` | 包结构与清单不匹配 | 重新跑打包脚本，不要手工改包结构 |
| 插件显示内置快照 | SDK 没连上宿主 | 看状态条：未收到 postMessage 属于宿主侧；收到消息但仍超时属于 SDK 握手侧 |
| 包体积超限 | 资源变大 | 精简 `vendor/` 或页面资源，上限 10 MB |

## 八、凭据

| 凭据 | 位置 | 用途 |
|---|---|---|
| GitHub token | `~/.dsh/secrets/github_pat.txt` | 从仓库拉页面、提交改动 |
| 飞书个人 token | `~/.dsh/secrets/opdev_token.txt` | 免登录上传 |

两份都只存本机用户目录，不写入仓库。

## 九、包结构约定

脚本生成的发布包由四部分组成：

```
view-dist/  或 view-dist-data/
├── index.html            页面，位于包根目录
├── index.json            blockTypeID 与 blockRenderType
├── project.config.json   appid 与 blocks
└── vendor/               SDK 与接口包
```

三条硬性约定：

1. 入口页面放在包根目录，清单里的 `blocks` 写 `["index"]`；
2. 所有 JSON 保存为不带 BOM 的 UTF-8，带 BOM 会让工具报 `Unexpected token`；
3. 包体积不超过 10 MB。

以上结构由脚本生成，人工只需要确认，不要手工调整。

## 十、SDK 的处理

页面里的 Base SDK 是本地打包的传统脚本 `vendor/api-bundle.js`，全局名 `BaseSDK`。这样处理是因为小组件 WebView 里 ESM 的 `import()` 加载分块会失败，导致所有接口调用超时。

页面取 SDK 的顺序是：先取 `window.BaseSDK`，取不到再退回 `vendor/sdk/index.mjs`。两条路都保留，不要删掉任何一条。

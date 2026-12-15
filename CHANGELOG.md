# U
## 功能可视化 v2.0.15 — 2026-12-15

**UC 点击改为插件内时序图弹层，打开时实时重读记录（页面 v0.9.7–v0.9.8）**

- 点 UC 标签/标题不再直接开记录详情，改为弹层内用 `seq.js` 渲染完整时序图；弹层带「打开记录」「在 A04 表中打开」「关闭」
- 时序图来自 A04 记录「时序图源码」字段，每次打开调用 `getRecordById` 重读最新内容；读取失败退回缓存
- 上传版本：功能可视化 2.0.15；UC 动画渲染 1.0.9 未变

## 功能可视化 v2.0.14 — 2026-12-15

**去只读/可编辑文字标签；修复 UC 点击跳记录视图（页面 v0.9.5–v0.9.6）**

- 详情面板去掉「只读」「可编辑」文字标签，两类字段仅靠样式区分（灰底虚线 / 白底实线 + 编辑按钮）
- 修复：UC 点击监听原先绑在已不再调用的 `openUC` 内，导致点击无反应；改为渲染时注册捕获阶段监听，覆盖卡片 UC 标签与明细 UC 分组标题
- 上传版本：功能可视化 2.0.14；UC 动画渲染 1.0.9 未变

## 功能可视化 v2.0.13 — 2026-12-15

**详情面板只读/可编辑视觉规范 + 行内编辑；UC 点击打开记录视图（页面 v0.9.4）**

- 通用视觉规范：只读派生字段（所属一级功能、承载行为、依赖行为、发出/接收接口、下级功能、数据缺口）用浅灰底、虚线边框、灰色「只读」标签；表内可编辑字段（功能定义、功能性能要求、实现约束）用白底实线、靛蓝「可编辑」标签与右上「编辑」按钮
- 功能定义、功能性能要求、实现约束支持行内编辑：保存经 `setCellValue` 写回并回读校验，成功后刷新树与明细
- 功能树中点 UC 标签/标题改为 `ui.showRecordDetailDialog` 打开该 UC 的记录视图；A04 UC 图页明细新增「打开记录视图」按钮
- 上传版本：功能可视化 2.0.13；UC 动画渲染 1.0.9 未变

## 功能可视化 v2.0.12 — 2026-12-15

**A04 场景用例视图：UC 总览 + 分域用例图；功能树细节收敛（对应页面 v0.8.9–v0.9.3）**

- 新增 `ucview.js`：在 A04 表上，插件按表字段生成 UC 总览（6 个产品特性域、37 个 UC、主执行者）与分域用例图（主执行者→UC 连线、UC 节点标注相关方、同域 extend 虚线、跨域 extend 列表、UC 明细）
- 主执行者/相关方/转出关系从 `时序图源码` 解析，功能域、UC 编号与名称取自 A04 字段
- 功能树里 UC 标签与明细中的 UC 标题可点击，跳转到 A04 的「功能可视化」视图
- 功能树顶部统计行移除；页头标题跟随线上表名（`getTableMetaList`）
- 新增 `seq.js`（静态时序图渲染，供后续使用）；打包脚本附带 `tree.js`/`seq.js`/`ucview.js`
- 上传版本：功能可视化 2.0.12；UC 动画渲染 1.0.9 未变

## 功能可视化 v2.0.11 — 2026-12-15

**功能树交互与视觉完善（对应页面 v0.8.4–v0.8.8）**

- 树连接线补全：父卡片到每个子卡片有竖线＋横线，末项收口
- 节点独立折叠：有子项的卡片左侧 ▾/▸，折叠状态跨搜索保持；顶部另有全部展开/折叠
- 隐藏「是否调整 = 删去」的功能（A10 共 5 条），头部显示「已隐去删去 5」
- 详情面板「所属一级功能」改只读，调整父级统一走拖拽
- 一级功能（靛蓝）与二级功能（青绿）配色区分，附三色图例
- 卡片右上徽标精简为「X 处缺」＋「新增/修改」；行为、UC 仍在第二行与明细
- 上游修复：改父级写回值改为单个 IOpenLink 对象，写入后回读校验
- 上传版本：功能可视化 2.0.11；UC 动画渲染 1.0.9 未变

## 功能可视化 v2.0.6 — 2026-12-15（本次迭代起点）

**功能树基线：按表字段渲染 A09 / A10 功能树，可回滚**

- 页面：`graph.html` + `tree.js`（v0.7.4），功能表（含功能编号/功能名称/层级）自动进入树视图，其余表仍走字段卡片关系视图
- 树的数据全部来自表字段：父子取「所属一级功能」链接，不按编号猜测；徽标取承载行为/接口/是否调整
- 数据缺口标注：未归组、无承载行为、无二级功能、无功能定义、无接口；另有「缺口清单」面板
- 页头表名走 `TBL_NAMES` 映射，不再显示 `tbl…` 原始 ID
- 已上传版本：功能可视化 2.0.6，UC 动画渲染 1.0.9（未变）
- 回滚方式：检出本条目对应的仓库标签 `v2.0.6`，重新执行打包上传即可


C 演示动画 · 版本日志

本文件记录「UC 演示动画」应用的全部变更。每次更新在三处留痕：**本文件新增一条**、仓库提交、部署更新。

约定：
- 版本号 `主.次.修订`；新增功能进次版本，修问题进修订号。
- 日期用 `YYYY-MM-DD`。
- 每条写清：改了什么、影响哪些文件、怎么验证。

---

## v1.1.1 — 2026-12-03

**上传凭据改为个人 token，发版不再依赖登录态**

- 个人 token 存于 `~/.dsh/secrets/opdev_token.txt`，脚本以 `OPDEV_TOKEN` 环境变量注入
- 验证：设置 `OPDEV_TOKEN` 后 `whoami` 被禁用（预期），`upload` 直接成功，全程无交互
- `pack-block.ps1` 第 4 步自动读 token，缺失时才回落到登录态
- `BUILD-WORKFLOW.md` 同步更新前置条件与故障表
- 上传版本 1.1.1（内容同 1.1.0，用于验证免登录链路）

## 功能可视化 v1.0.0 — 2026-12-11

**数据表视图插件首版上传**

- 插件名称「功能可视化」，挂载位置：多维表格数据表视图
- BlockTypeID `blk_69b37ee54d034cbdebb53ff8`，与「UC动画渲染」同属应用 `cli_a939c2f8ec3b9cb2`
- 页面取自仓库 `block/src/block-data/index.html`，按官方 dist 结构重建（根目录 `index.html`，`index.json` 去掉 `main_url`）
- 携带 `vendor/sdk/` 与 `vendor/api-bundle.js`
- 包体积 2.08 MB，版本 `1.0.0`

## v1.0.4 — 2026-12-04

**记录视图插件打通：随记录切换 UC**

- 改用官方 `@lark-opdev/block-bitable-api`（webpack 打成 UMD，`vendor/api-bundle.js`）
- 页面优先用官方 API，取出当前记录 `reczz...` 与「时序图源码」字段，渲染对应 UC
- 实测：打开 UC-08 记录，插件标题显示「UC-08 执行一次飞行任务」，顶部状态 `SDK ok | 记录 ... | 字段源码「时序图源码」`
- 新应用：AppID `cli_a939c2f8ec3b9cb2`、BlockTypeID `blk_69b37ee54d034cbdeba8b48a`
- 包结构按官方 dist 规范：根目录 `index.html` + `index.json`（无 main_url）+ `project.config.json`（`blocks:["index"]`）
- 新增 `pack-view.ps1` 一键打包上传

## v1.1.0 — 2026-12-03

**小组件上传成功（记录视图）**

- 内容会话更新播放器（alt/opt 标准渲染、`?step=` 定位），同步进小组件工程
- Base SDK 本地打包进包内（`js/sdk/`），运行时不再请求外网
- 上传版本 1.1.0，包体积 1.82 MB
- 工程结构：`block/src/project.config.json` + `block/src/block/index.json`（`blockRenderType: offlineWeb`）
- 新增 `pack-block.ps1` 一键打包上传、`BUILD-WORKFLOW.md` 流程文档

## v0.9.1 — 2026-12-03

**摆脱外部托管依赖**

- 播放器整体打包进小组件：`widget/public/player/`（index.html + data + assets）
- 小组件 iframe 改用包内相对路径 `./player/index.html`，运行时不发任何外部请求
- 好处：不消耗 Netlify 额度、不受网络可达性影响、离线可用
- 小组件包体：约 1.5 MB（上限 10 MB）
- 公网预览站建议改用 **GitHub Pages** 为主（无 credit 计量），Netlify 仅作备用

## v0.9.0 — 2026-12-03

**记录视图小组件工程搭建（未发布）**

- 新建 `widget/` 工程：React + Vite + `@lark-base-open/js-sdk@^1.0.2`
- 薄壳逻辑：读当前记录的「时序图源码」字段 → `postMessage` 推给播放器 iframe
- `block.json` 填 BlockTypeID `blk_6b10e53764c08d30c26b22a1`
- 构建产物 `widget/dist/`（index.html 0.4 KB、主包 954 KB）
- 阻塞项：上传需「飞书开发者工具」GUI，npm CLI 依赖的 `@bdeefe/feishu-devtools-core` 不在公共源
- 影响文件：`widget/package.json`、`widget/src/main.tsx`、`widget/block.json`、`widget/README.md`

## v0.8.0 — 2026-12-03

**alt/opt 按 mermaid 标准渲染**

- 分支由「三根断线」改为**跨行框**：从 `alt` 顶部到 `end` 底部完整框住
- 左上角标签页显示 `alt <guard>`；`else` 用虚线分隔并标注 guard
- 分支进行中框线用品牌洋红加粗，结束后转灰
- 影响文件：`web/index.html`（`drawSeq` 重写、新增 `blockRanges`）

**新增 `?step=N` 定位**

- 可直接跳到某一步，用于调试与评审定位
- 例：`https://uc-anim.netlify.app/?uc=UC-06&step=20`

## v0.7.0 — 2026-12-03

**支持外部传入时序图**

- 04_场景用例 新增字段「时序图源码」（`fldnn9Ochl`），已同步 36 个 UC 的 mermaid
- 播放器新增 `postMessage` 接收：`{type:"uc-mermaid", uc, title, mermaid}`
- 新增同步脚本 `anim/sync_mermaid_field.js`：文档 → 字段
- 影响文件：`web/index.html`、`anim/sync_mermaid_field.js`

## v0.6.0 — 2026-12-03

**部署落定**

- Netlify 作为主用站点（`https://uc-anim.netlify.app/`），已关访问保护
- GitHub Pages 作为备用（`https://justinliusd007.github.io/uc-anim/`），源为 `main` 分支根目录
- 仓库 `justinliuSD007/uc-anim` 转公开，`wrangler.jsonc` + `.assetsignore` 保留以支持后续 Workers 部署
- 排除的平台：`*.workers.dev`、`*.vercel.app` 在当前网络不可达

## v0.5.0 — 2026-12-03

**深链与记录联动**

- 支持 `?uc=UC-06` 直接打开指定 UC
- Base SDK 联动增强：`getSelection` / `getActiveRecordId` / `onSelectionChange` / `onRecordModify` / `window.focus` 多路兜底
- 影响文件：`web/index.html`

## v0.4.0 — 2026-12-03

**品牌化（高域 VIS）**

- 配色：品牌紫蓝 `#42469A`、品牌洋红 `#AB3E90`、页头品牌渐变
- LOGO：白色透明横版置于页头，高 26px
- 字体：`鸿蒙 → 微软雅黑 → 系统字体` 优先级取用
- 语义色：ACT 绿 `#2E7D32`、IF 紫蓝 `#42469A`、异常红 `#C0392B`
- 影响文件：`web/index.html`、`web/assets/logo-white.png`、`01_规范与交付物/高域UI设计规范.md`

## v0.3.0 — 2026-12-03

**侧边栏适配**

- 默认纵向布局（多维表格侧边栏最小宽 410px），宽屏（>900px）自动切左右双栏
- 窄屏字号、按钮、间距压缩
- 影响文件：`web/index.html`

## v0.2.0 — 2026-12-03

**网页版播放器**

- 单页应用，内嵌 36 个 UC 数据（`data/ucs.js`，165 KB）
- 左屏时序推演（逐条推进、当前行高亮、底部信息条显示 ACT/IF 编号与主体或方向）
- 右屏场景渲染（角色分地面/席位/空中/系统四区、消息小包沿弧线飞向接收方）
- 播放控制：播放 / 暂停 / 上一步 / 下一步 / 重播；UC 下拉切换
- 影响文件：`web/index.html`、`web/data/ucs.js`、`anim/dump_all.js`

## v0.1.0 — 2026-11-30

**视频版样片（已被网页版取代）**

- Python + PIL 逐帧渲染，imageio 自带 ffmpeg 合成 MP4
- UC-06 样片：40 秒、1.5 MB；封面 → 时序推演 → 分镜卡 → 正常结果
- 已弃用：改为网页实时渲染后不再使用
- 影响文件：`anim/render.py`、`anim/dump_uc.js`、`anim/out/UC-06.mp4`

---

## 更新流程（每次照做）

1. 改代码：`web/index.html` 或 `widget/`
2. 若 UC 内容有变：`node uc-redraw/anim/dump_all.js` 重新导出，再 `node uc-redraw/anim/sync_mermaid_field.js` 同步字段
3. 同步到发布目录：`web/` → `anim/dist-repo/`
4. 推送：`gh.ps1 push uc-redraw/anim/dist-repo uc-anim "<说明>"`（git 端口不通时改用 API 提交）
5. **在本文件顶部新增一条版本记录**
6. 验证：打开线上地址，确认改动生效

## 版本一览

| 版本 | 日期 | 要点 |
|---|---|---|
| v1.1.1 | 2026-12-03 | token 免登录取代扫码登录 |
| 功能可视化 v1.0.0 | 2026-12-11 | 数据表视图插件首版上传 |
| v1.0.4 | 2026-12-04 | 记录视图打通，随记录切换 UC |
| v1.1.0 | 2026-12-03 | 小组件 1.1.0 上传成功 |
| v0.9.1 | 2026-12-03 | 播放器打包进小组件，摆脱外部托管 |
| v0.9.0 | 2026-12-03 | 记录视图小组件工程（未发布） |
| v0.8.0 | 2026-12-03 | alt/opt 标准渲染 + step 定位 |
| v0.7.0 | 2026-12-03 | 时序图源码字段 + postMessage |
| v0.6.0 | 2026-12-03 | Netlify 主用 / GitHub Pages 备用 |
| v0.5.0 | 2026-12-03 | 深链 ?uc= + 记录联动 |
| v0.4.0 | 2026-12-03 | 高域 VIS 品牌化 |
| v0.3.0 | 2026-12-03 | 侧边栏适配 |
| v0.2.0 | 2026-12-03 | 网页版播放器 |
| v0.1.0 | 2026-11-30 | 视频版样片（已弃用） |

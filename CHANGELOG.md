# UC 演示动画 · 版本日志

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

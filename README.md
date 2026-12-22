# uc-anim 仓库说明

本仓库存放两个飞书多维表格小组件的源码与发布物料。任何会话接手前先读 [PACKAGING.md](PACKAGING.md)。

## 目录

| 目录 | 内容 | 说明 |
|---|---|---|
| `uc-anim/` | UC动画渲染（记录视图） | 独立工程，自带 SDK 与页面 |
| `func-graph/` | 功能可视化（数据表视图） | 独立工程，自带 SDK 与页面 |
| `index.html` | UC动画渲染的独立预览页 | GitHub Pages 使用，不参与打包 |
| `graph.html` | 功能可视化的独立预览页 | GitHub Pages 使用，不参与打包 |
| `web/`、`block/` | 拆分前的合体工程 | 仅为兼容旧流程保留，页面与两个工程同步 |

## 两个小组件

| 插件 | 挂载位置 | BlockTypeID | 源码入口 |
|---|---|---|---|
| UC动画渲染 | 多维表格记录视图 | `blk_69b37ee54d034cbdeba8b48a` | `uc-anim/src/block/index.html` |
| 功能可视化 | 多维表格数据表视图 | `blk_69b37ee54d034cbdebb53ff8` | `func-graph/src/block-data/index.html` |

两个 block 同属一个企业自建应用，AppID 为 `cli_a939c2f8ec3b9cb2`。

## 页面预览

| 插件 | 地址 |
|---|---|
| UC动画渲染 | https://justinliusd007.github.io/uc-anim/ |
| 功能可视化 | https://justinliusd007.github.io/uc-anim/graph.html |

两个预览页在没有多维表格宿主的浏览器里打开时，使用内置快照数据；装在插件里才读取表格内容。

## 分工

| 环节 | 负责 | 产出 |
|---|---|---|
| 页面实现 | 内容会话 | 两个工程下的 `index.html`，以及预览页 |
| 打包与上传 | 内容会话 | 跑 `pack-all.ps1`，上传到飞书并更新发布记录 |
| 后台配置与发布 | 人工 | 在开发者后台选版本、填图标、申请发布 |

一个小组件的更新，以「代码进仓库 → 打包上传成功 → 后台切到新版本 → 插件里看到新版本号」全部完成才算结束，停在仓库不算完成。

改 `index.json`、`project.config.json` 会直接影响上传目标，改之前先核对 README 第一节的编号表。

## 功能架构图准则

功能可视化插件里「功能架构图」（单功能 / 各功能总图 / 功能架构总图）的作图规则见 [ARCH-DIAGRAM-RULES.md](ARCH-DIAGRAM-RULES.md)：数据口径、节点配色、布局与正交走线、交叉小拱桥、线上 FICD 文字、悬停交互、自检项。

---
name: game-generation
description: 做小游戏 / 网页游戏：查「游戏模型区」的国内外工具与价格、检测本机可用的引擎 CLI、建游戏项目、本地预览、自检、打包。Use when the user asks to 做游戏 / 生成游戏 / 小游戏 / 网页游戏 / HTML5 游戏 / 游戏素材 / 游戏模型 / 游戏引擎 / 游戏价格.
---

# Game Generation（游戏制作）

四条路，**默认走 A（零成本、离线、马上能玩）**，用户点名要国内 CLI、海外平台或 MCP 接入再走 B / C / D。

| 路线 | 用法 | 花钱 |
| --- | --- | --- |
| **A 本地直出**（默认） | 你自己写代码出可玩小游戏，`game.mjs` 负责模板/预览/打包 | 0 元 |
| **B 国内引擎 CLI** | Qwen Code / CodeBuddy / Kimi / iFlow 当"写代码引擎" | 未查到（需用户账号） |
| **C 海外平台** | Higgsfield `hf website create --type game` 等 | 美元卡，**支付未接通，只登记不推荐** |
| **D MCP 接入** | LibTV / Higgsfield / CloudBase / Unity / Godot / Unreal 的 MCP server | 视条目（见模型区 MCP 段） |

## 运行方式

```bash
node <base_dir>/scripts/game.mjs '{"action":"zone"}'
```

Node 24（桌面客户端内置）。所有命令输出 JSON；`ok:false` 看 `error` / `detail`。**不要 cd 进技能目录**（会被重置），游戏产出放工作空间 `games/<slug>/`。

## ⚠️ 铁律

1. **模型区只列游戏相关工具 + 价格**：用户问「有哪些模型 / 什么工具 / 多少钱」→ 跑 `{"action":"zone"}`，按 `sections` 用 markdown 表格回复，**只列游戏制作条目**，不要列对话/视频/图片模型；价格标「未查到」的必须照写「未查到」，**不许编价格**。
2. **国内优先**：表格先给「国内（人民币结算 · 优先）」，再给「海外（需外币卡 · 待接通支付）」，MCP 段单独一节；海外默认状态是 `awaiting_payment`，不要建议用户现在去注册充值。
3. **要花钱先确认**：任何需要 API Key / 付费 / 装全局 npm 包 / 连 MCP 授权的动作，先把「做什么、花多少钱、装什么」讲清楚，用户点头再做。
4. **交付要能玩**：不是给代码片段，是给一个双击就能打开玩的游戏 + 本地预览地址。
5. 本机没有 NVIDIA 显卡 → 本地 3D 生成（混元3D）跑不动，别承诺。

## 操作

| action | 参数 | 说明 |
| --- | --- | --- |
| `zone`（= `models`） | — | 游戏模型区：国内外工具、接入方式、价格、当前状态（已装/未装/待接支付/未核实），含 MCP 接入段 |
| `detect` | — | 检测本机：node 版本、`qwen/cbc/kimi/iflow/taro/tma/coze/miniprogram-ci/hf` 是否已装、GPU、可用模板 |
| `new` | `template`, `slug`, `title?`, `force?` | 从模板建项目到 `games/<slug>/`。模板：`puzzle-2048`（数字合成，滑动+方向键）、`arcade-shooter`（竖版射击，拖动移动+自动开火） |
| `list` | — | 列出已做的游戏 |
| `lint` | `slug` | 交付前自检：viewport、外链、占位符、体积 |
| `pack` | `slug` | 打成 zip 放到 `websites/<slug>.zip`（发给用户/上传） |
| `serve` | `slug`, `port?`(默认 8777) | 起本地静态预览，返回 `http://127.0.0.1:<port>/`；**会一直占着终端**，用后台方式跑 |

## 标准流程（路线 A）

1. **问清 3 件事**：什么玩法（类型）、手机竖屏还是横屏、要不要计分/关卡/最高分。
2. `detect` 看环境；`new` 建项目（`slug` 用小写字母+短横线，如 `snake-game`）。
3. 改 `games/<slug>/index.html`：**单文件、内联 CSS/JS、零外部依赖**（离线也能玩）。
4. `lint` 自检 → 有 warnings 先修。
5. `serve` 起预览（后台跑），把 `http://127.0.0.1:<port>/` 给用户试玩；截图给用户看效果。
6. 用户满意 → `pack` 打包，用 `send` 把 zip 发给用户。
7. 记到 `memory/YYYY-MM-DD.md`（做了什么游戏、slug、玩法）。

## 写游戏的质量红线（照着做，不然用户一上手就骂）

- **手机竖屏**：`<meta name="viewport" ... user-scalable=no>`，`touch-action:none`，禁双击缩放和下拉刷新（`overscroll-behavior:none`）
- **触控优先**：滑动/拖动要跟手；同时保留键盘（方向键/空格）给电脑玩
- **闭环完整**：开始 → 进行 → 结束 → 重开（点击/按钮都要能重开），别做完不能重来
- **计分 + 最高分**：`localStorage` 存 best（key 带 slug，别串数据）
- **首屏就有反馈**：进页面 1 秒内要能玩，别放长说明
- **性能**：`requestAnimationFrame` + `dt` 限幅（`Math.min(0.05, dt)`），别用 `setInterval` 堆逻辑
- **别用外部 CDN / 字体 / 图片**：全部内联或 canvas 画，避免断网白屏

## 路线 B：国内引擎 CLI（用户要求"用 XX 引擎做"时才走）

先 `detect` 看是否已装；没装且用户同意后再装（装完要 `detect` 复查）：

| 引擎 | 安装 | 调用 |
| --- | --- | --- |
| Qwen Code | `npm i -g @qwen-code/qwen-code` | `qwen -p "需求..."`（headless）、`qwen serve` |
| CodeBuddy Code | `npm i -g @tencent-ai/codebuddy-code` | `cbc`（带 ACP server） |
| Kimi Code | `npm i -g @moonshot-ai/kimi-code` | `kimi`（Windows 需 Git Bash） |
| iFlow | `npm i -g @iflow-ai/iflow-cli` | `iflow` |
| Taro（小游戏壳） | `npm i -g @tarojs/cli` | `taro build` |
| 微信小游戏上传 | `npm i miniprogram-ci` | 需 appid + 上传密钥 |

装全局包前说清：包名、版本、是否需要登录/付费（价格多未核实，别编）。

## 路线 C：海外平台（只登记，不主动推荐）

- **Higgsfield**：`npm i -g @higgsfield/cli` → `hf auth login` → `hf website create --type game --category <genre>`，产出 React 19 + TanStack Start + Cloudflare Worker 多人房间，20 种类型。**CLI/MCP 按积分扣（$19/月起，美元卡，不支持支付宝）**，用户说"支付已接通"之后才用。
- Meshy / Rosebud / Scenario：价格未核实，只列名。

## 路线 D：MCP 接入（Model Context Protocol）

用户要「用 MCP / 接 MCP server」时，按模型区 `mcp` 段的条目来。当前登记（2026-12-26 核实）：

| MCP | 接入 | 用途 | 价格 |
| --- | --- | --- | --- |
| **LibTV MCP**（国内首选） | Remote MCP `https://mcp.liblib.tv/mcp`，OAuth 授权即通（无预置 client id） | 游戏美术素材：生图/生视频/音频/剧本分镜 | 积分制，人民币计价 |
| **Higgsfield MCP** | Remote MCP `https://mcp.higgsfield.ai/mcp`，OAuth 2.1 PKCE | 素材 + 整站游戏生成 | $19/月起按积分扣，美元卡，⏳ 待接通支付 |
| **腾讯云 CloudBase AI Toolkit** | GitHub `TencentCloudBase/CloudBase-AI-Toolkit`，Plugin/Skills/MCP 三形态 | 小游戏后端：数据库/鉴权/云函数/托管 | 工具免费，云资源价格未查到 |
| **unity-mcp**（CoplayDev） | GitHub 源码装入 Unity 项目（C#） | Unity Editor 桥接：资产/场景/脚本自动化 | 免费开源 |
| **Godot-MCP-Native**（国人作者） | Godot 插件（GDScript），零依赖，内置 HTTP 起服务 | Godot 引擎操作 | 免费开源 |
| **EngineWire**（Unreal） | GitHub `ChiR24/Unreal_mcp`（C++ 插件） | UE 5.0–5.9：关卡/Blueprint/UI/材质/特效 | 免费开源 |
| **扣子 Coze MCP** | GitHub `coze-dev/coze-mcp-server` | NPC 对话/关卡生成后端 | ⚠️ repo 已归档，先核实现状 |

使用规则：

- **连 MCP 前要跟用户确认**：OAuth 授权会绑定用户账号、积分制 MCP 会扣费（LibTV 人民币、Higgsfield 美元卡），先说清再连。
- **本机没有 Unity/Godot/Unreal 也能用引擎类 MCP 吗？** 不能——引擎 MCP 需要本机装对应引擎；用户没装引擎就先走路线 A 出 2D/HTML5。
- **Phaser / Cocos 专属 MCP：未查到**，别编；阿里方向游戏相关官方 MCP 也未查到。
- Remote MCP 连接方式（streamable-http + OAuth）如后端暂不支持，退而求其次：把 MCP 条目当「推荐工具」告诉用户手动接入，别硬承诺已接通。

## 模型区展示格式（必须照做）

跑 `zone` 后按下面表格回复（**三段：国内 → MCP → 海外**）：

```
### 国内（人民币结算 · 优先）
| 工具 | 厂商 | 干什么 | 接入 | 价格 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 本地直出（内置） | NewB Bot | 整游戏 HTML5 | 内置 | 免费 | ✅ 可用 |
...

### MCP 接入
| LibTV MCP | 哩布哩布 | 游戏素材生成 | Remote MCP（OAuth） | 积分制，人民币 | ✅ 可用 |
...

### 海外（需外币卡 · 待接通支付）
| Higgsfield Website/Game | Higgsfield | 整站游戏 | CLI/MCP | $19/月起（积分制） | ⏳ 待接通支付 |
```

状态文案对照：`available`→✅ 可用、`installed`→✅ 已安装、`not_installed`→未安装、`gpu_required`→需 GPU、`awaiting_payment`→⏳ 待接通支付、`unverified`→待核实。

表格下面给一句推荐：「想在电脑上马上玩一个 → 选本地直出，0 元」。

## 常见问题

| 现象 | 处理 |
| --- | --- |
| `slug 要小写字母/数字/短横线` | 换 slug，如 `my-2048` |
| `游戏目录已存在` | 换 slug，或传 `"force":true` 覆盖 |
| `端口被占用` | 换 `port`（如 8778 / 8899） |
| `lint` 报外部 URL | 把 CDN 资源删掉/内联 |
| 用户要 3D 模型/角色 | 说明本机无 GPU，混元3D 需云 API（价格未查到），先给 2D/Canvas 方案 |
| 用户问 MCP 怎么接 | 按路线 D 表格回答；Remote MCP 要先 OAuth 授权，积分制先报价 |

## 凭据

本技能不直接调用付费 API；若用户后来配了国内引擎的 Key，**任何回复里都不要输出 key**。MCP 连接（LibTV / Higgsfield）走 OAuth，token 不要写进任何文件或回复。
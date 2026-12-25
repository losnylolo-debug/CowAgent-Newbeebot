# Newbeebot 定制版说明（基于 CowAgent 2.5.0 · 内置 Inferway）

本仓库是 [zhayujie/CowAgent](https://github.com/zhayujie/CowAgent) 的定制发行版，遵循上游 **MIT License**（见 `LICENSE`，版权归原作者所有）。MIT 协议允许修改、改名和再发布，但须保留原版权与许可声明；本仓库保留了上游 `LICENSE` 并在安装包内附带一份。产品对外名称改为 **Newbeebot**，仅表示本定制发行版的名称，不代表上游官方。

## 开箱即用的 Inferway 配置
- 默认模型服务商：**Inferway**（`https://api.inferway.ai/v1`，OpenAI 兼容）
- 默认文本模型：`deepseek/deepseek-v4.1-flash-1214`
- 默认界面语言：中文
- 首次启动无需配置 API Key（已内置体验 Key，属于共享体验额度，长期使用建议注册自己的 Inferway 账号并充值）
- Inferway 注册/充值入口：https://inferway.ai/r/C8EJGF7G （支持支付宝，国内直连）

## 预置 Agent（按模型应用分类）
| Agent | 用途 | 模型 / 引擎 |
| --- | --- | --- |
| 文本模型（默认） | 日常问答、写作、翻译、资料整理 | `deepseek/deepseek-v4.1-flash-1214` |
| 不拒答大模型 | 小说创作、角色扮演、开放对话（有每日免费额度） | `qwen/qwen4-35b-a3b-uncensored` |
| 视频处理模型 | 文生视频 / 图生视频（聚合 `video-generation` 技能，先报价后生成） | `deepseek/deepseek-v4.1-flash-1214` + Inferway 视频模型 |
| OpenCode 编程 | 外部编程智能体（ACP） | OpenCode CLI |

## 2.5.0 新增
- **改名 Newbeebot**：窗口标题、安装包、侧栏、欢迎页、安装目录统一改为 Newbeebot；默认助手图标换成原创的动态光球（CSS/SVG 旋转光晕 + 脉冲光环）。
- **左侧「管理」常驻入口**：「使用指南」与「Inferway 充值直达」，不用再去左下角菜单里找。
- **模型能力/场景/价格标注**：内置 27 个 Inferway 文本模型目录，按 超低价 / 经济 / 进阶 / 旗舰 分组，标清适合场景、输入输出价格（人民币 + 美元）、上下文、最大输出、是否支持图片、零数据留存、免费额度、默认思考说明等；价格来自 Inferway 模型页（2026-12-24），上线特惠价以官网实时结算为准。
- **防误选**：在对话里切到「旗舰」模型会先弹出价格确认，显示其输出价格约为默认模型的多少倍；设置页和 Agent 列表也显示价格摘要。
- **圣诞新年版主题 + 下雪效果**：新增内置 Christmas 主题（松绿 + 莓红 + 暖金）并设为默认，带飘雪动画（尊重系统「减少动态效果」设置）与顶部节日问候；用户仍可在主题菜单里换回其他主题。
- **图文使用指南**：左侧「管理 → 使用指南」/ 欢迎页「新手指南」，内置 4 张信息图（产品介绍、5 步上手、充值直连、模型价格速查）。
- **国内直连 + 支付宝充值说明**：指南与欢迎页写明 Inferway 统一接入的解决方案；本机实测 `api.inferway.ai` 直连可通（约 1 秒）。

## 内置 CLI（Windows）
- `opencode.exe`（OpenCode CLI v2.6.7，ACP 模式），位于安装目录 `resources/bin/`
- `node.exe`（Node.js 24，供视频生成等脚本技能使用）
- `rg.exe`（ripgrep 15.2.0）

## 更新服务
- 自动更新源：本仓库的 GitHub Releases
  `https://github.com/losnylolo-debug/Newbeebot/releases/latest/download/`

## 快捷入口
- 左侧「管理 → Inferway 充值直达」
- 左侧「管理 → 使用指南」
- 设置 → 基础配置 → 模型配置卡片底部的「额度不足？Inferway 充值直达（支持支付宝）」
- 对 Agent 提到充值 / 额度 / 余额时，它也会给出推广注册充值链接

## 说明
- Windows 安装包未做代码签名，首次运行时 SmartScreen 可能提示，选择「仍要运行」即可。
- 视频生成按秒计费，技能内置「先报价、用户确认后再下单」的规则。
- 模型价格、免费额度与上线特惠随时可能调整，以 Inferway 官网实时显示与实际结算为准。
- macOS 版需要 macOS 环境构建（Python 后端需在 macOS 上用 PyInstaller 打包），仓库已保留 electron-builder 的 mac 配置；无法在 Windows 上直接产出可运行的 macOS 安装包。

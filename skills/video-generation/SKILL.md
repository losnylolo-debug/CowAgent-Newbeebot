---
name: video-generation
description: Generate AI videos through Inferway's video models (Wan 3.0, Seedance 2.5, MiniMax H3, HappyWan 等) — text-to-video and image-to-video from the Interactions API. Use when the user asks to create, generate, make, draw, animate a video/短视频/AI视频/文生视频/图生视频/宣传片, or to check, poll, download, list, or cancel a video generation task.
---

# Video Generation（Inferway）

所有视频生成都走 Inferway 的**异步 Interactions API**：提交任务 → 轮询 → 下载 mp4。用脚本 `scripts/video.mjs` 完成，不要自己手写 HTTP 请求（除非脚本报错需要排查）。

## ⚠️ 铁律：创建任务前必须先确认费用

视频**按下单秒数计费**（下单时冻结额度，成功才真扣费，失败不收费）。因此：

1. 用 `models` 查实时单价，算出预估总价 = 单价 × 时长；
2. 向用户列清楚：**模型、时长、比例/分辨率、单价、预估总价**；
3. 得到用户明确同意后才调用 `create`。

用户没指定模型时，给 2–3 个选项（省钱 / 均衡 / 高质）让用户选，不要替用户花钱。

## 运行方式

直接用 `node`（桌面客户端已内置 Node 24，并放在 PATH 里）。脚本在 `<base_dir>/scripts/video.mjs`。

```bash
node <base_dir>/scripts/video.mjs '{"action":"models"}'
```

所有命令输出 JSON；`ok:false` 时看 `error` / `detail` 字段。**不要 cd 进技能目录**（技能目录会被重置），保存文件用绝对路径。

## 模型菜单怎么展示（必须照做）

用户问「有哪些模型 / 什么价格 / 怎么收费 / 帮我选个模型 / 换模型」时：

1. 先运行 `{"action":"models"}`（实时数据，已按价格从低到高排好）；
2. 用 **markdown 表格** 回复，**只列视频模型**，一行一个：

   | 模型 | 分辨率 | 时长 | 模式 | 单价 | 5 秒约 | 10 秒约 |
   | --- | --- | --- | --- | --- | --- | --- |

   数据取 `name`、`resolutions`、`duration_seconds`、`modes_display`、`price_usd_per_second`、`est_cost_usd`；
3. **绝对不要列出任何对话模型、文本模型、图片模型、语音模型**，也不要提"还有其他模型"；
4. 不可用的模型（`available:false`）单独一行注明"暂不可用"，不要混在可选列表里；
5. 表格下面给一句推荐（省钱档 / 均衡档 / 高质档）；
6. 用户说"用 XX / 换成 XX 模型" → 把该模型写入 `MEMORY.md` 的"默认模型"，回复已记住。

## 操作

| action | 参数 | 说明 |
| --- | --- | --- |
| `models` | — | 列出视频模型：分辨率、比例、时长范围、每秒单价、支持模式 |
| `create` | `prompt, model, duration_seconds`；可选 `aspect_ratio` / `width,height,seed` / `first_frame` / `last_frame` / `ref_images:[...]` / `idempotency_key` | 提交生成任务，返回 `interaction_id` 和 `estimated_cost_usd` |
| `status` | `interaction_id` | 查任务状态（queued / running / succeeded / failed / cancelled / expired） |
| `wait` | `interaction_id, max_wait_seconds?` | 每 15 秒轮询直到完成，默认最多 900 秒 |
| `download` | `interaction_id, filename?, out_dir?` | 下载 mp4 到 `videos/`（默认保存在当前目录的 videos 下） |
| `list` | `limit?` | 历史任务 |
| `cancel` | `interaction_id` | 取消排队/进行中的任务 |
| `upload` | `file, purpose` | 单独上传图片（`first_frame` / `last_frame` / `ref_image`） |

**等待技巧**：bash 工具单次超时上限 600 秒。用 `wait` 时把 `max_wait_seconds` 设成 480–540 左右；如果返回 `still not finished`，**任务没有被取消**，过一会儿再调一次 `wait` 即可（同一 interaction_id）。视频一般 1–5 分钟出片，15 秒以上或高分辨率可能更久。

## 模型速查（2026-12-24 实时，价格易变，以 `models` 为准）

| 模型 ID | 分辨率 | 时长 | 模式 | $/秒 | 备注 |
| --- | --- | --- | --- | --- | --- |
| `minimax/h3-768p` | 768p (1344x768 / 768x1344) | 4–15s | 文生 / 首尾帧 / 参考图 | 0.034 | 最便宜，性价比首选 |
| `alibaba/happywan-480p` | 480p | 2–30s | 文生 | 0.035 | 便宜长片 |
| `alibaba/wan-3.0-480p` | 480p | 2–30s | 文生 / 首尾帧 / 参考图 | 0.041 | 均衡，支持图生 |
| `minimax/h3-2k` | 2K (2688x1536) | 4–15s | 文生 / 首尾帧 / 参考图 | 0.056 | 要 2K 选它 |
| `inferway/minimax-h3-uncensored-768p` | 768p | 5–10s | 仅文生 | 0.06 | 不拒答；不支持 aspect_ratio，用 width/height |
| `alibaba/happywan-720p` | 720p | 2–30s | 文生 | 0.07 | |
| `alibaba/wan-3.0-720p` | 720p | 2–30s | 文生 / 首尾帧 / 参考图 | 0.082 | 720p 主力 |
| `alibaba/wan-2.7-720p` | 720p | 2–15s | 文生 | 0.066 | |
| `bytedance/seedance-2.5-flash-480p` | 480p | 4–30s | 文生 / 首尾帧 / 参考图 | 0.067 | Flash 快速版 |
| `alibaba/happywan-1080p` | 1080p | 2–30s | 文生 | 0.14 | |
| `bytedance/seedance-2.5-flash-720p` | 720p | 4–30s | 文生 / 首尾帧 / 参考图 | 0.15 | |
| `alibaba/wan-3.0-1080p` | 1080p | 2–30s | 文生 / 首尾帧 / 参考图 | 0.17 | 1080p 均衡 |
| `bytedance/seedance-2.5-720p` | 720p | 4–30s | 文生 / 首尾帧 / 参考图 | 0.23 | 高质 |
| `bytedance/seedance-2.5-1080p` | 1080p | 4–30s | 文生 / 首尾帧 / 参考图 | 0.57 | 最高质/最贵 |
| `sand/magi-2-1080p` | 1080p 等 6 种 | 4–5s | 文生 / 首尾帧 / 参考图 | 0.016 | **当前不可用**（`available:false`） |

> 价格和可用性随时会变，**以 `models` 的实时输出为准**。选型口诀：先看用户要 9:16 还是 16:9、几秒、什么画质/预算。

**费用参考**：5 秒 480p ≈ $0.17–$0.21；10 秒 720p ≈ $0.8；15 秒 1080p ≈ $2.5 起。默认推荐 `minimax/h3-768p`（省钱）或 `alibaba/wan-3.0-480p`（便宜且支持图生）。

## 写视频提示词（prompt）要点

视频模型吃**画面描述**，不吃指令口吻。写清：

1. **镜头与主体**：景别（特写/中景/全景/航拍）、人物长相衣着、动作；
2. **场景与光线**：地点、时间、色调、光线（暖光/冷蓝/逆光）；
3. **镜头运动**：推近、横移、环绕、固定机位、手持感；
4. **分段时间线**（长视频必写）：`0-3秒：… 3-6秒：…`，衔接流畅、人物前后一致；
5. **风格**：电影感/实拍/延时/2D动画等；
6. **禁忌**：不要让画面出现文字、字幕、字母、Logo（模型写不好字，容易出乱码）；不要写"分镜表格"式的元描述；
7. 用户要求竖屏/横屏 → 传 `aspect_ratio: "9:16"` 或 `"16:9"`（某些模型要看 `models` 里的 `aspect_ratios` 是否支持）。

用户只给一句话时，可以把 prompt 扩写成 100–300 字的完整画面描述再确认给他看（**先给用户看 prompt，再下单**）。

## 图片输入（图生视频）

- 支持 `first_frame`（首帧）、`last_frame`（尾帧，仅部分模型）、`ref_images`（参考图数组，位置参考/主体参考）；
- 传**本地文件绝对路径**即可，脚本会自动 `prepare_upload` → PUT 上传 → 把 upload_id 填进 `first_frame` / `ref_image_N`；
- 格式限制：JPEG / PNG / WebP，单张 ≤ 10 MiB；
- 只有 `wan-3.0-*`、`seedance-2.5-*`、`h3-768p`、`h3-2k`、`magi-2` 支持图生；`happywan-*`、`wan-2.7-*`、`minimax-h3-uncensored-*` 只接受文本；
- 图片输入字段名是按 Inferway 能力表（`user_fields`）推断的；若接口返回 `invalid_image_input` / `mode_unavailable`，把错误原样告诉用户，并建议改用纯文本生成或换模型。

## 下载与交付

1. `wait` 返回 `ok:true` 后，调 `download`，得到本地路径（默认 `videos/<interaction_id>-<时间戳>.mp4`）；
2. 用 `send` 工具把 mp4 发给用户（本地文件路径），并在文字里说明模型、时长、花了多少；
3. 下载链接只有效约 15 分钟——过期就再调一次 `status` 或直接重新 `download` 取新链接；
4. 结果保留 7 天，过期后无法取回。

## 常见错误

| 错误码 / 现象 | 处理 |
| --- | --- |
| `payment_required` / `video_requires_purchased_funds` | 余额不足或赠金不能用于视频 → 让用户到 https://inferway.ai/r/C8EJGF7G 充值 |
| `rate_limited` (429) | 稍等再试，同参数重试时带上同一个 `idempotency_key` |
| `model_unavailable` (503) | 换一个模型或稍后重试 |
| `mode_unavailable` (422) | 该模型只接受文本，去掉图片参数 |
| `invalid_image_input` (400) | 检查图片格式/大小（JPEG/PNG/WebP ≤10MiB） |
| `activation_disabled` / `video_execution_unavailable` (503) | 视频服务暂时不可用，用同一个 `idempotency_key` 稍后重试，**不要重复下单** |

**重要**：等待超时/网络失败后不要新建任务 —— 用同一个 `idempotency_key`（或同一个 `interaction_id`）继续 `wait`，否则会重复扣费。

## 凭据

脚本自动从环境变量 `INFERWAY_API_KEY` 或 `~/.cow/config.json` 的 Inferway provider 读取 key。**任何回复里都不要输出 key、download_url 里的签名等敏感信息。**

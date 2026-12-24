// Inferway model catalog metadata: capabilities, use cases and prices.
// Prices come from https://api.inferway.ai/v1/models (effective launch price)
// and https://inferway.ai/zh/models (CNY list price, captured 2026-12-24).
// CNY launch prices are converted at the site's USD:CNY = 1:7 ratio.
// Display only: billing always follows Inferway's live pricing.

export type InferwayTier = 'value' | 'economy' | 'standard' | 'flagship'
export type InferwayCategory = 'text' | 'uncensored'

export interface InferwayModelMeta {
  id: string
  name: string
  short: string
  vendor: string
  category: InferwayCategory
  tier: InferwayTier
  tierLabel: string
  tierHint: string
  useCases: string[]
  summary: string
  inputUsd: number
  outputUsd: number
  cachedUsd: number
  listInputUsd?: number
  listOutputUsd?: number
  inputCny: number
  outputCny: number
  cachedCny: number
  listInputCny?: number
  listOutputCny?: number
  context: string
  maxOutput: string
  vision: boolean
  tools: boolean
  structured?: boolean
  zeroRetention?: boolean
  freeQuota?: boolean
  note?: string
  badges: string[]
  discount?: boolean
}

export const INFERWAY_RECHARGE_URL = 'https://inferway.ai/r/C8EJGF7G'

export const INFERWAY_MODELS: Record<string, InferwayModelMeta> = {
  "deepseek/deepseek-v4.1-flash-1214": {
    "id": "deepseek/deepseek-v4.1-flash-1214",
    "name": "DeepSeek V4.1 Flash 1214",
    "vendor": "DeepSeek",
    "category": "text",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "日常问答",
      "写作",
      "翻译",
      "资料整理"
    ],
    "summary": "日常首选，便宜够用，支持图片和工具调用",
    "inputUsd": 0.07,
    "outputUsd": 0.15,
    "cachedUsd": 0.003,
    "inputCny": 0.49,
    "outputCny": 1.05,
    "cachedCny": 0.021,
    "context": "1M",
    "maxOutput": "256K",
    "vision": true,
    "tools": true,
    "structured": true,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "默认思考，可用 reasoning_effort: none 关闭；支持图片输入",
    "badges": [
      "新手推荐"
    ],
    "discount": false
  },
  "qwen/qwen4-35b-a3b": {
    "id": "qwen/qwen4-35b-a3b",
    "name": "Qwen4 35B-A3B",
    "vendor": "Qwen",
    "category": "text",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "日常问答",
      "翻译",
      "批量处理"
    ],
    "summary": "超低价小钢炮，适合大批量处理",
    "inputUsd": 0.03,
    "outputUsd": 0.18,
    "cachedUsd": 0.0015,
    "inputCny": 0.2,
    "outputCny": 1.2,
    "cachedCny": 0.01,
    "context": "1M",
    "maxOutput": "256K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "默认思考可关闭；Inferway 自托管 NVFP4，零数据留存",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "openai/gpt-6-luna": {
    "id": "openai/gpt-6-luna",
    "name": "GPT-6 Luna",
    "vendor": "OpenAI",
    "category": "text",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "日常问答",
      "翻译",
      "批量处理"
    ],
    "summary": "OpenAI 入门款，特惠后极便宜",
    "inputUsd": 0.04,
    "outputUsd": 0.2,
    "cachedUsd": 0.008,
    "inputCny": 0.28,
    "outputCny": 1.4,
    "cachedCny": 0.056,
    "context": "1.05M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "支持图片输入、工具调用",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 0.1,
    "listOutputUsd": 0.5,
    "listInputCny": 0.7,
    "listOutputCny": 3.5
  },
  "xiaomi/mimo-v2.6-flash": {
    "id": "xiaomi/mimo-v2.6-flash",
    "name": "MiMo-V2.6 Flash",
    "vendor": "Xiaomi",
    "category": "text",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "日常问答",
      "摘要",
      "轻量任务"
    ],
    "summary": "纯文本超低价，适合简单任务",
    "inputUsd": 0.12,
    "outputUsd": 0.24,
    "cachedUsd": 0.0028,
    "inputCny": 0.84,
    "outputCny": 1.68,
    "cachedCny": 0.02,
    "context": "1M",
    "maxOutput": "128K",
    "vision": false,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "纯文本模型，不支持图片输入",
    "badges": [],
    "discount": false
  },
  "deepseek/deepseek-v4.1-flash-1214-zdr": {
    "id": "deepseek/deepseek-v4.1-flash-1214-zdr",
    "name": "DeepSeek V4.1 Flash 1214 ZDR",
    "vendor": "DeepSeek",
    "category": "text",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "日常问答",
      "写作",
      "隐私敏感内容"
    ],
    "summary": "默认版的零数据留存版本，隐私更稳",
    "inputUsd": 0.09,
    "outputUsd": 0.3,
    "cachedUsd": 0.004,
    "inputCny": 0.63,
    "outputCny": 2.1,
    "cachedCny": 0.028,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "零数据留存；默认思考可关闭",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "minimax/minimax-m3.1-flash": {
    "id": "minimax/minimax-m3.1-flash",
    "name": "MiniMax M3.1 Flash",
    "vendor": "MiniMax",
    "category": "text",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "长文总结",
      "日常问答",
      "批量处理"
    ],
    "summary": "超低价，512K 超大输出",
    "inputUsd": 0.07,
    "outputUsd": 0.3,
    "cachedUsd": 0.007,
    "inputCny": 0.49,
    "outputCny": 2.1,
    "cachedCny": 0.049,
    "context": "1M",
    "maxOutput": "512K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "自动思考不可关；最大输出 512K",
    "badges": [],
    "discount": false
  },
  "z-ai/glm-5.3-flash": {
    "id": "z-ai/glm-5.3-flash",
    "name": "GLM-5.3 Flash",
    "vendor": "Z.ai",
    "category": "text",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "日常问答",
      "翻译",
      "批量处理"
    ],
    "summary": "零留存低价版，快且便宜",
    "inputUsd": 0.11,
    "outputUsd": 0.35,
    "cachedUsd": 0.021,
    "inputCny": 0.77,
    "outputCny": 2.45,
    "cachedCny": 0.15,
    "context": "1M",
    "maxOutput": "131K",
    "vision": true,
    "tools": true,
    "structured": true,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "上游零数据留存；支持结构化输出",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "qwen/qwen4-35b-a3b-uncensored": {
    "id": "qwen/qwen4-35b-a3b-uncensored",
    "name": "Qwen4 35B-A3B Uncensored",
    "vendor": "Qwen",
    "category": "uncensored",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "小说创作",
      "角色扮演",
      "开放对话"
    ],
    "summary": "每日有免费额度，适合开放创作",
    "inputUsd": 0.048,
    "outputUsd": 0.288,
    "cachedUsd": 0.0024,
    "inputCny": 0.32,
    "outputCny": 1.92,
    "cachedCny": 0.016,
    "context": "1M",
    "maxOutput": "256K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": true,
    "note": "注册免费账户每天 150 万 token 当量（北京时间 8 点重置）；免费单次输出上限 65,536 token，充值后解锁完整 1M 上下文",
    "badges": [
      "每日免费额度",
      "零留存"
    ],
    "discount": false
  },
  "z-ai/glm-5.3-flash-uncensored": {
    "id": "z-ai/glm-5.3-flash-uncensored",
    "name": "GLM-5.3 Flash Uncensored",
    "vendor": "Z.ai",
    "category": "uncensored",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "小说创作",
      "角色扮演",
      "开放对话"
    ],
    "summary": "低价无审查，适合开放对话",
    "inputUsd": 0.15,
    "outputUsd": 0.5,
    "cachedUsd": 0.045,
    "inputCny": 1.05,
    "outputCny": 3.5,
    "cachedCny": 0.32,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "上游零数据留存",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "deepseek/deepseek-v4.1-uncensored": {
    "id": "deepseek/deepseek-v4.1-uncensored",
    "name": "DeepSeek V4.1 Flash 1214 Uncensored",
    "vendor": "DeepSeek",
    "category": "uncensored",
    "tier": "value",
    "tierLabel": "超低价",
    "tierHint": "适合日常问答和批量处理",
    "useCases": [
      "小说创作",
      "角色扮演",
      "开放对话"
    ],
    "summary": "减少不必要拒答，适合开放创作",
    "inputUsd": 0.17,
    "outputUsd": 0.55,
    "cachedUsd": 0.03,
    "inputCny": 1.19,
    "outputCny": 3.85,
    "cachedCny": 0.21,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "上游零数据留存；默认思考可关闭",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "anthropic/claude-haiku-5.5": {
    "id": "anthropic/claude-haiku-5.5",
    "name": "Claude Haiku 5.5",
    "vendor": "Anthropic",
    "category": "text",
    "tier": "economy",
    "tierLabel": "经济",
    "tierHint": "适合日常问答和轻量任务",
    "useCases": [
      "日常问答",
      "快速翻译",
      "批量处理"
    ],
    "summary": "轻量 Claude，特惠后很划算",
    "inputUsd": 0.2,
    "outputUsd": 1.0,
    "cachedUsd": 0.04,
    "inputCny": 1.4,
    "outputCny": 7.0,
    "cachedCny": 0.28,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "默认由模型决定是否思考，可关闭",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 0.5,
    "listOutputUsd": 2.5,
    "listInputCny": 3.5,
    "listOutputCny": 17.5
  },
  "z-ai/glm-5.3": {
    "id": "z-ai/glm-5.3",
    "name": "GLM-5.3",
    "vendor": "Z.ai",
    "category": "text",
    "tier": "economy",
    "tierLabel": "经济",
    "tierHint": "适合日常问答和轻量任务",
    "useCases": [
      "日常问答",
      "写作",
      "编程辅助"
    ],
    "summary": "零数据留存，日常写作与编程辅助",
    "inputUsd": 0.5,
    "outputUsd": 1.6,
    "cachedUsd": 0.08,
    "inputCny": 3.5,
    "outputCny": 11.2,
    "cachedCny": 0.56,
    "context": "1M",
    "maxOutput": "128K",
    "vision": false,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "上游零数据留存",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "openai/gpt-6.1-terra": {
    "id": "openai/gpt-6.1-terra",
    "name": "GPT-6.1 Terra",
    "vendor": "OpenAI",
    "category": "text",
    "tier": "economy",
    "tierLabel": "经济",
    "tierHint": "适合日常问答和轻量任务",
    "useCases": [
      "编程",
      "写作",
      "综合问答"
    ],
    "summary": "均衡型，编程写作都能打",
    "inputUsd": 0.4,
    "outputUsd": 2.0,
    "cachedUsd": 0.04,
    "inputCny": 2.8,
    "outputCny": 14.0,
    "cachedCny": 0.28,
    "context": "1.05M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "支持图片输入、工具调用",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 1.0,
    "listOutputUsd": 5.0,
    "listInputCny": 7.0,
    "listOutputCny": 35.0
  },
  "minimax/minimax-m4": {
    "id": "minimax/minimax-m4",
    "name": "MiniMax M4",
    "vendor": "MiniMax",
    "category": "text",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "长文总结",
      "复杂问答",
      "多轮对话"
    ],
    "summary": "自动思考，长文与多轮对话",
    "inputUsd": 0.56,
    "outputUsd": 2.17,
    "cachedUsd": 0.035,
    "inputCny": 3.5,
    "outputCny": 14.0,
    "cachedCny": 0.21,
    "context": "1M",
    "maxOutput": "256K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "自动思考不可关",
    "badges": [],
    "discount": false
  },
  "moonshotai/kimi-k3.1-pro": {
    "id": "moonshotai/kimi-k3.1-pro",
    "name": "Kimi K3.1 Pro",
    "vendor": "Kimi",
    "category": "text",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "长文档阅读",
      "写作",
      "研究分析"
    ],
    "summary": "长文档和写作强，默认带思考",
    "inputUsd": 0.5,
    "outputUsd": 3.0,
    "cachedUsd": 0.2,
    "inputCny": 3.5,
    "outputCny": 21.0,
    "cachedCny": 1.4,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "默认思考，暂不可关闭",
    "badges": [],
    "discount": false
  },
  "z-ai/glm-5.4": {
    "id": "z-ai/glm-5.4",
    "name": "GLM-5.4",
    "vendor": "Z.ai",
    "category": "text",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "日常问答",
      "写作",
      "综合任务"
    ],
    "summary": "新一代 GLM，综合能力更均衡",
    "inputUsd": 1.12,
    "outputUsd": 3.52,
    "cachedUsd": 0.208,
    "inputCny": 6.4,
    "outputCny": 22.4,
    "cachedCny": 1.6,
    "context": "1M",
    "maxOutput": "64K",
    "vision": false,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "支持图片输入、工具调用",
    "badges": [],
    "discount": false
  },
  "anthropic/claude-sonnet-5.5": {
    "id": "anthropic/claude-sonnet-5.5",
    "name": "Claude Sonnet 5.5",
    "vendor": "Anthropic",
    "category": "text",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "编程",
      "写作",
      "复杂问答"
    ],
    "summary": "中档 Claude，注意实际由 5.6 回答",
    "inputUsd": 0.8,
    "outputUsd": 4.0,
    "cachedUsd": 0.08,
    "inputCny": 5.6,
    "outputCny": 28.0,
    "cachedCny": 0.56,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "12 月 24 日 12:00 起写 5.5 实际由 5.6 回答，按 5.6 计费",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 2.0,
    "listOutputUsd": 10.0,
    "listInputCny": 14.0,
    "listOutputCny": 70.0
  },
  "anthropic/claude-sonnet-5.6": {
    "id": "anthropic/claude-sonnet-5.6",
    "name": "Claude Sonnet 5.6",
    "vendor": "Anthropic",
    "category": "text",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "编程",
      "写作",
      "复杂问答"
    ],
    "summary": "编程与写作强，Claude Code 交互暂不支持",
    "inputUsd": 0.8,
    "outputUsd": 4.0,
    "cachedUsd": 0.08,
    "inputCny": 5.6,
    "outputCny": 28.0,
    "cachedCny": 0.56,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "Claude Code 交互模式暂不支持；思考始终开启",
    "badges": [],
    "discount": false
  },
  "openai/gpt-6.2-sol": {
    "id": "openai/gpt-6.2-sol",
    "name": "GPT-6.2 Sol",
    "vendor": "OpenAI",
    "category": "text",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "编程",
      "写作",
      "复杂问答"
    ],
    "summary": "中档全能，适合编程与复杂问答",
    "inputUsd": 0.8,
    "outputUsd": 4.0,
    "cachedUsd": 0.08,
    "inputCny": 5.6,
    "outputCny": 28.0,
    "cachedCny": 0.56,
    "context": "1.05M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "支持图片输入、工具调用",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 2.0,
    "listOutputUsd": 10.0,
    "listInputCny": 14.0,
    "listOutputCny": 70.0
  },
  "inferway/qwen3.8-27b-uncensored": {
    "id": "inferway/qwen3.8-27b-uncensored",
    "name": "Qwen3.8 27B Uncensored",
    "vendor": "Qwen",
    "category": "uncensored",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "小说创作",
      "角色扮演",
      "安全研究"
    ],
    "summary": "Inferway 自托管，256K 上下文无审查",
    "inputUsd": 0.35,
    "outputUsd": 2.1,
    "cachedUsd": 0.07,
    "inputCny": 2.1,
    "outputCny": 8.4,
    "cachedCny": 0.42,
    "context": "262K",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "仅限付费，没有每日免费额度；Inferway 自托管",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "z-ai/glm-5.3-uncensored": {
    "id": "z-ai/glm-5.3-uncensored",
    "name": "GLM-5.3 Uncensored",
    "vendor": "Z.ai",
    "category": "uncensored",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "小说创作",
      "角色扮演",
      "安全研究"
    ],
    "summary": "中档无审查，适合小说与角色扮演",
    "inputUsd": 1.2,
    "outputUsd": 2.2,
    "cachedUsd": 0.28,
    "inputCny": 8.4,
    "outputCny": 15.4,
    "cachedCny": 1.96,
    "context": "1M",
    "maxOutput": "128K",
    "vision": false,
    "tools": true,
    "structured": false,
    "zeroRetention": true,
    "freeQuota": false,
    "note": "上游零数据留存",
    "badges": [
      "零留存"
    ],
    "discount": false
  },
  "moonshotai/kimi-k3.1-pro-uncensored": {
    "id": "moonshotai/kimi-k3.1-pro-uncensored",
    "name": "Kimi K3.1 Pro Uncensored",
    "vendor": "Kimi",
    "category": "uncensored",
    "tier": "standard",
    "tierLabel": "进阶",
    "tierHint": "适合编程、写作和复杂问答",
    "useCases": [
      "小说创作",
      "角色扮演",
      "长文写作"
    ],
    "summary": "长文创作向的无审查版本",
    "inputUsd": 2.0,
    "outputUsd": 4.0,
    "cachedUsd": 0.2,
    "inputCny": 14.0,
    "outputCny": 28.0,
    "cachedCny": 1.4,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "默认思考，暂不可关闭",
    "badges": [],
    "discount": false
  },
  "anthropic/claude-opus-5.5": {
    "id": "anthropic/claude-opus-5.5",
    "name": "Claude Opus 5.5",
    "vendor": "Anthropic",
    "category": "text",
    "tier": "flagship",
    "tierLabel": "旗舰",
    "tierHint": "适合复杂任务，价格较高",
    "useCases": [
      "复杂推理",
      "代码审查",
      "深度分析"
    ],
    "summary": "旗舰 Claude，复杂任务强（高价）",
    "inputUsd": 1.6,
    "outputUsd": 8.0,
    "cachedUsd": 0.16,
    "inputCny": 11.2,
    "outputCny": 56.0,
    "cachedCny": 1.12,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "支持图片输入、工具调用",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 4.0,
    "listOutputUsd": 20.0,
    "listInputCny": 28.0,
    "listOutputCny": 140.0
  },
  "anthropic/claude-opus-5.6": {
    "id": "anthropic/claude-opus-5.6",
    "name": "Claude Opus 5.6",
    "vendor": "Anthropic",
    "category": "text",
    "tier": "flagship",
    "tierLabel": "旗舰",
    "tierHint": "适合复杂任务，价格较高",
    "useCases": [
      "复杂推理",
      "代码审查",
      "深度分析"
    ],
    "summary": "最新旗舰 Claude（高价）",
    "inputUsd": 1.6,
    "outputUsd": 8.0,
    "cachedUsd": 0.16,
    "inputCny": 11.2,
    "outputCny": 56.0,
    "cachedCny": 1.12,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "Claude Code 交互模式暂不支持；思考始终开启",
    "badges": [],
    "discount": false
  },
  "anthropic/claude-fable-5.2": {
    "id": "anthropic/claude-fable-5.2",
    "name": "Claude Fable 5.2",
    "vendor": "Anthropic",
    "category": "text",
    "tier": "flagship",
    "tierLabel": "旗舰",
    "tierHint": "适合复杂任务，价格较高",
    "useCases": [
      "复杂推理",
      "长文档分析",
      "高端写作"
    ],
    "summary": "顶配 Claude，适合高难任务（高价）",
    "inputUsd": 3.2,
    "outputUsd": 16.0,
    "cachedUsd": 0.16,
    "inputCny": 22.4,
    "outputCny": 112.0,
    "cachedCny": 1.12,
    "context": "1M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "支持图片输入、工具调用",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 8.0,
    "listOutputUsd": 40.0,
    "listInputCny": 56.0,
    "listOutputCny": 280.0
  },
  "openai/gpt-6.2-astra": {
    "id": "openai/gpt-6.2-astra",
    "name": "GPT-6.2 Astra",
    "vendor": "OpenAI",
    "category": "text",
    "tier": "flagship",
    "tierLabel": "旗舰",
    "tierHint": "适合复杂任务，价格较高",
    "useCases": [
      "复杂推理",
      "编程",
      "多模态分析"
    ],
    "summary": "旗舰级，适合高难任务（高价）",
    "inputUsd": 3.2,
    "outputUsd": 16.0,
    "cachedUsd": 0.32,
    "inputCny": 22.4,
    "outputCny": 112.0,
    "cachedCny": 2.24,
    "context": "1.05M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "支持图片输入、工具调用",
    "badges": [
      "上线特惠"
    ],
    "discount": true,
    "listInputUsd": 8.0,
    "listOutputUsd": 40.0,
    "listInputCny": 56.0,
    "listOutputCny": 280.0
  },
  "openai/gpt-6.3-astra": {
    "id": "openai/gpt-6.3-astra",
    "name": "GPT-6.3 Astra",
    "vendor": "OpenAI",
    "category": "text",
    "tier": "flagship",
    "tierLabel": "旗舰",
    "tierHint": "适合复杂任务，价格较高",
    "useCases": [
      "复杂推理",
      "编程",
      "多模态分析"
    ],
    "summary": "最新旗舰，复杂推理与多模态（高价）",
    "inputUsd": 3.2,
    "outputUsd": 16.0,
    "cachedUsd": 0.32,
    "inputCny": 22.4,
    "outputCny": 112.0,
    "cachedCny": 2.24,
    "context": "1.05M",
    "maxOutput": "128K",
    "vision": true,
    "tools": true,
    "structured": false,
    "zeroRetention": false,
    "freeQuota": false,
    "note": "超过 27.2 万 token 的长上下文按更高档计价",
    "badges": [],
    "discount": false
  }
}

export const INFERWAY_MODEL_ORDER: string[] = [
  "deepseek/deepseek-v4.1-flash-1214",
  "qwen/qwen4-35b-a3b",
  "openai/gpt-6-luna",
  "xiaomi/mimo-v2.6-flash",
  "deepseek/deepseek-v4.1-flash-1214-zdr",
  "minimax/minimax-m3.1-flash",
  "z-ai/glm-5.3-flash",
  "qwen/qwen4-35b-a3b-uncensored",
  "z-ai/glm-5.3-flash-uncensored",
  "deepseek/deepseek-v4.1-uncensored",
  "anthropic/claude-haiku-5.5",
  "z-ai/glm-5.3",
  "openai/gpt-6.1-terra",
  "minimax/minimax-m4",
  "moonshotai/kimi-k3.1-pro",
  "z-ai/glm-5.4",
  "anthropic/claude-sonnet-5.5",
  "anthropic/claude-sonnet-5.6",
  "openai/gpt-6.2-sol",
  "inferway/qwen3.8-27b-uncensored",
  "z-ai/glm-5.3-uncensored",
  "moonshotai/kimi-k3.1-pro-uncensored",
  "anthropic/claude-opus-5.5",
  "anthropic/claude-opus-5.6",
  "anthropic/claude-fable-5.2",
  "openai/gpt-6.2-astra",
  "openai/gpt-6.3-astra"
]

export const DEFAULT_MODEL_ID = 'deepseek/deepseek-v4.1-flash-1214'

export const INFERWAY_TIER_META: Record<
  InferwayTier,
  { label: string; hint: string; badgeClass: string; dotClass: string }
> = {
  value: {
    label: '超低价',
    hint: '适合日常问答和批量处理',
    badgeClass: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    dotClass: 'bg-emerald-500',
  },
  economy: {
    label: '经济',
    hint: '适合日常问答和轻量任务',
    badgeClass: 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25',
    dotClass: 'bg-teal-500',
  },
  standard: {
    label: '进阶',
    hint: '适合编程、写作和复杂问答',
    badgeClass: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25',
    dotClass: 'bg-amber-500',
  },
  flagship: {
    label: '旗舰',
    hint: '适合复杂任务，价格较高，新手慎选',
    badgeClass: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/25',
    dotClass: 'bg-red-500',
  },
}

export function getInferwayModel(id?: string | null): InferwayModelMeta | undefined {
  if (!id) return undefined
  return INFERWAY_MODELS[id]
}

export function isHighPriceModel(id?: string | null): boolean {
  return getInferwayModel(id)?.tier === 'flagship'
}

/** How many times the output price is compared with the default cheap model. */
export function priceMultipleVsDefault(id?: string | null): number {
  const m = getInferwayModel(id)
  const base = INFERWAY_MODELS[DEFAULT_MODEL_ID]
  if (!m || !base || !base.outputUsd) return 1
  return Math.round((m.outputUsd / base.outputUsd) * 10) / 10
}

export function fmtPriceNumber(n: number): string {
  if (!Number.isFinite(n)) return ''
  return n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')
}

export const fmtCny = (n: number): string => `¥${fmtPriceNumber(n)}`
export const fmtUsd = (n: number): string => `$${fmtPriceNumber(n)}`

/** "输入 ¥0.49 · 输出 ¥1.05 / 百万 tokens" */
export function modelPriceText(m: InferwayModelMeta): string {
  return `输入 ${fmtCny(m.inputCny)} · 输出 ${fmtCny(m.outputCny)} / 百万 tokens`
}

/** "$0.07 / $0.15" (input / output per 1M tokens) */
export function modelUsdText(m: InferwayModelMeta): string {
  return `${fmtUsd(m.inputUsd)} / ${fmtUsd(m.outputUsd)}`
}

export function modelListPriceText(m: InferwayModelMeta): string | null {
  if (!m.discount || m.listInputCny == null || m.listOutputCny == null) return null
  return `原价 输入 ${fmtCny(m.listInputCny)} · 输出 ${fmtCny(m.listOutputCny)}`
}

/** Capability tags shown under a model row. */
export function modelCapabilityTags(m: InferwayModelMeta): string[] {
  const tags: string[] = []
  tags.push(`上下文 ${m.context}`)
  tags.push(`最大输出 ${m.maxOutput}`)
  tags.push(m.vision ? '支持图片' : '纯文本')
  if (m.tools) tags.push('工具调用')
  if (m.structured) tags.push('结构化输出')
  if (m.zeroRetention) tags.push('零数据留存')
  if (m.freeQuota) tags.push('每日免费额度')
  return tags
}

export interface AgentDisplayMeta {
  badges: string[]
  useCases: string[]
  summary: string
  priceLine: string
  priceSub?: string
  note?: string
  tone: 'value' | 'free' | 'video' | 'code' | 'standard'
}

/**
 * Friendly capability / use-case / price card for an Agent row. Falls back to
 * the Agent's own description when it is not one of the bundled Inferway ones.
 */
export function getAgentDisplayMeta(agent: {
  id?: string
  name?: string
  description?: string
  model?: string
  skills?: string[]
  engine?: unknown
}): AgentDisplayMeta {
  const skills = agent.skills || []
  if (agent.engine) {
    return {
      badges: ['编程专用', 'OpenCode 引擎'],
      useCases: ['读写代码', '运行命令', '修 bug'],
      summary: '由 OpenCode CLI 驱动，可直接读写项目文件并执行命令。',
      priceLine: '模型费用跟随对话所选模型（默认超低价）',
      priceSub: '写代码建议在对话里切到“进阶”模型，复杂任务再上“旗舰”',
      note: 'OpenCode 已内置，无需另外安装',
      tone: 'code',
    }
  }
  if (skills.includes('video-generation')) {
    return {
      badges: ['视频生成', '先报价后扣费'],
      useCases: ['文生视频', '图生视频'],
      summary: '查实时报价、写提示词、生成并下载视频片段。',
      priceLine: '视频按生成秒数计费，下单前会先给出报价',
      priceSub: '对话本身用 DeepSeek V4.1 Flash：输入 ¥0.49 / 输出 ¥1.05 每百万 tokens',
      note: '确认报价后才会调用视频模型',
      tone: 'video',
    }
  }
  let m = getInferwayModel(agent.model)
  if (!m && agent.id === 'uncensored') m = getInferwayModel('qwen/qwen4-35b-a3b-uncensored')
  if (!m && agent.id === 'default') m = INFERWAY_MODELS[DEFAULT_MODEL_ID]
  if (m) {
    const uncensored = m.category === 'uncensored'
    const badges = [...m.badges]
    if (!badges.length) badges.push(m.tierLabel)
    return {
      badges,
      useCases: m.useCases,
      summary: m.summary,
      priceLine: modelPriceText(m),
      priceSub: `美元 ${modelUsdText(m)} · 上下文 ${m.context} · 最大输出 ${m.maxOutput}`,
      note: m.freeQuota
        ? '注册免费账户每天 150 万 token 当量，超出后按上述价格计费'
        : m.discount
          ? `${modelListPriceText(m) || ''}（当前为上线特惠价）`
          : m.note,
      tone: uncensored ? 'free' : m.tier === 'value' ? 'value' : 'standard',
    }
  }
  return {
    badges: [],
    useCases: [],
    summary: agent.description || '',
    priceLine: '',
    tone: 'standard',
  }
}

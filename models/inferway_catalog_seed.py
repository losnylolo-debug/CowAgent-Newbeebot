# -*- coding: utf-8 -*-
"""Default model catalog seed for the bundled Inferway provider.

Loaded by model_catalog.ensure_inferway_catalog() so a fresh install (and an
upgrade from an earlier build) gets friendly aliases, capability tags and
context budgets for every Inferway model. User edits are never overwritten.
"""

INFERWAY_MODEL_SEED = [
    {
        "name": "deepseek/deepseek-v4.1-flash-1214",
        "alias": "DeepSeek V4.1 Flash（日常首选）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 262144
    },
    {
        "name": "qwen/qwen4-35b-a3b",
        "alias": "Qwen4 35B-A3B（超低价）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 262144
    },
    {
        "name": "openai/gpt-6-luna",
        "alias": "GPT-6 Luna（超低价）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1050000,
        "max_output_tokens": 131072
    },
    {
        "name": "xiaomi/mimo-v2.6-flash",
        "alias": "MiMo V2.6 Flash（纯文本）",
        "capabilities": [
            "text"
        ],
        "context_window": 1048576,
        "max_output_tokens": 131072
    },
    {
        "name": "deepseek/deepseek-v4.1-flash-1214-zdr",
        "alias": "DeepSeek V4.1 Flash ZDR（零留存）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "minimax/minimax-m3.1-flash",
        "alias": "MiniMax M3.1 Flash（长输出）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 524288
    },
    {
        "name": "z-ai/glm-5.3-flash",
        "alias": "GLM-5.3 Flash（零留存低价）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 134144
    },
    {
        "name": "qwen/qwen4-35b-a3b-uncensored",
        "alias": "Qwen4 35B-A3B Uncensored（免费额度）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 262144
    },
    {
        "name": "z-ai/glm-5.3-flash-uncensored",
        "alias": "GLM-5.3 Flash Uncensored（无审查）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 131072
    },
    {
        "name": "deepseek/deepseek-v4.1-uncensored",
        "alias": "DeepSeek V4.1 Uncensored（无审查）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 131072
    },
    {
        "name": "anthropic/claude-haiku-5.5",
        "alias": "Claude Haiku 5.5（轻量特惠）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "z-ai/glm-5.3",
        "alias": "GLM-5.3（零留存）",
        "capabilities": [
            "text"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "openai/gpt-6.1-terra",
        "alias": "GPT-6.1 Terra（均衡）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1050000,
        "max_output_tokens": 131072
    },
    {
        "name": "minimax/minimax-m4",
        "alias": "MiniMax M4",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 262144
    },
    {
        "name": "moonshotai/kimi-k3.1-pro",
        "alias": "Kimi K3.1 Pro（长文档）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 131072
    },
    {
        "name": "z-ai/glm-5.4",
        "alias": "GLM-5.4（均衡）",
        "capabilities": [
            "text"
        ],
        "context_window": 1048000,
        "max_output_tokens": 65536
    },
    {
        "name": "anthropic/claude-sonnet-5.5",
        "alias": "Claude Sonnet 5.5",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "anthropic/claude-sonnet-5.6",
        "alias": "Claude Sonnet 5.6（编程写作）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "openai/gpt-6.2-sol",
        "alias": "GPT-6.2 Sol（全能）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1050000,
        "max_output_tokens": 131072
    },
    {
        "name": "inferway/qwen3.8-27b-uncensored",
        "alias": "Qwen3.8 27B Uncensored（无审查）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 262144,
        "max_output_tokens": 131072
    },
    {
        "name": "z-ai/glm-5.3-uncensored",
        "alias": "GLM-5.3 Uncensored（无审查）",
        "capabilities": [
            "text"
        ],
        "context_window": 1048576,
        "max_output_tokens": 131072
    },
    {
        "name": "moonshotai/kimi-k3.1-pro-uncensored",
        "alias": "Kimi K3.1 Pro Uncensored（无审查）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1048576,
        "max_output_tokens": 131072
    },
    {
        "name": "anthropic/claude-opus-5.5",
        "alias": "Claude Opus 5.5（旗舰）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "anthropic/claude-opus-5.6",
        "alias": "Claude Opus 5.6（最新旗舰）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "anthropic/claude-fable-5.2",
        "alias": "Claude Fable 5.2（顶配）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1000000,
        "max_output_tokens": 131072
    },
    {
        "name": "openai/gpt-6.2-astra",
        "alias": "GPT-6.2 Astra（旗舰）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1050000,
        "max_output_tokens": 131072
    },
    {
        "name": "openai/gpt-6.3-astra",
        "alias": "GPT-6.3 Astra（最新旗舰）",
        "capabilities": [
            "text",
            "vision"
        ],
        "context_window": 1050000,
        "max_output_tokens": 131072
    },
    {
        "name": "alibaba/happywan-1080p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "alibaba/happywan-480p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "alibaba/happywan-720p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "alibaba/wan-2.7-1080p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "alibaba/wan-2.7-720p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "alibaba/wan-3.0-1080p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "alibaba/wan-3.0-480p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "alibaba/wan-3.0-720p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "bytedance/seedance-2.5-1080p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "bytedance/seedance-2.5-720p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "bytedance/seedance-2.5-flash-480p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "bytedance/seedance-2.5-flash-720p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "inferway/minimax-h3-uncensored-768p",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "minimax/h3-2k",
        "capabilities": [
            "video"
        ]
    },
    {
        "name": "minimax/h3-768p",
        "capabilities": [
            "video"
        ]
    }
]

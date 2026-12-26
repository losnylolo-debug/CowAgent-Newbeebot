import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CreditCard,
  MessageSquarePlus,
  ShieldCheck,
  Sparkles,
  Wallet,
  Wifi,
  X,
} from 'lucide-react'
import NewbeeOrb from '../components/NewbeeOrb'
import {
  INFERWAY_MODELS,
  INFERWAY_RECHARGE_URL,
  INFERWAY_TIER_META,
  fmtCny,
  getInferwayModel,
  DEFAULT_MODEL_ID,
  type InferwayTier,
} from '../lib/inferwayCatalog'
import guideOverview from '../assets/guide/01-overview.png'
import guideWorkflow from '../assets/guide/02-workflow.png'
import guideRecharge from '../assets/guide/03-recharge.png'
import guidePricing from '../assets/guide/04-model-pricing.png'

const openExternal = (url: string) => {
  window.open(url, '_blank', 'noopener,noreferrer')
}

const GUIDE_IMAGES = [
  {
    src: guideOverview,
    title: '产品介绍：Newbeebot 是什么',
    caption: '4 个预置 Agent 按用途分类，装好即用。',
  },
  {
    src: guideWorkflow,
    title: '使用流程：5 步上手',
    caption: '打开 → 选 Agent → 看价格选模型 → 说需求 → 继续追问。',
  },
  {
    src: guideRecharge,
    title: '充值与国内直连',
    caption: '支付宝充值、国内直连，不再卡在海外信用卡和网络上。',
  },
  {
    src: guidePricing,
    title: '模型价格速查',
    caption: '超低价 / 经济 / 进阶 / 旗舰四档，一眼看懂怎么选。',
  },
]

const TIER_ORDER: InferwayTier[] = ['value', 'economy', 'standard', 'flagship']
const TIER_SAMPLES: Record<InferwayTier, string[]> = {
  value: [
    'deepseek/deepseek-v4.1-flash-1214',
    'qwen/qwen4-35b-a3b',
    'openai/gpt-6-luna',
    'z-ai/glm-5.3-flash',
  ],
  economy: ['anthropic/claude-haiku-5.5', 'openai/gpt-6.1-terra', 'z-ai/glm-5.3'],
  standard: [
    'anthropic/claude-sonnet-5.6',
    'openai/gpt-6.2-sol',
    'moonshotai/kimi-k3.1-pro',
    'z-ai/glm-5.4',
  ],
  flagship: ['anthropic/claude-opus-5.6', 'openai/gpt-6.3-astra', 'anthropic/claude-fable-5.2'],
}

const STEPS = [
  {
    title: '打开即用',
    desc: '新装已内置 Inferway 体验 Key 和默认模型 DeepSeek V4.1 Flash，不用注册、不用填 Key，打开就能发消息。',
  },
  {
    title: '新建对话，选 Agent',
    desc: '点「+ 新对话」，按用途选：文本模型 / 不拒答大模型 / 视频处理模型 / 游戏制作模型 / OpenCode 编程。每个选项都标了适合场景和价格。',
  },
  {
    title: '选模型，先看价格标签',
    desc: '模型菜单按 超低价 → 经济 → 进阶 → 旗舰 分组，写清人民币和美元价格、上下文、最大输出、是否支持图片。',
  },
  {
    title: '直接说需求',
    desc: '写作、翻译、总结文档、看图问答、写代码都行，可以上传图片和文件；视频会先报价，确认后才生成。',
  },
  {
    title: '继续追问或换模型',
    desc: '对话下方点模型名就能切换；余额不足点左侧「管理 → Inferway 充值直达」，支付宝充值后继续用。',
  },
]

const PAINS = [
  {
    pain: '没有海外信用卡，充不了国外大模型',
    fix: 'Inferway 支持支付宝充值、按人民币计价，不用办 Visa / MasterCard，也不用换美元。',
  },
  {
    pain: '国外大模型官网 / API 连不上或很慢',
    fix: 'Inferway 国内直连，一个接口调用 Claude、GPT、DeepSeek、Qwen、GLM、Kimi 等 27 个模型，不用自己折腾网络。',
  },
  {
    pain: '不会申请、配置 API Key',
    fix: '安装包内置体验 Key，装好就能聊；额度不够时再注册自己的 Inferway 账号充值，Key 可在设置里随时替换。',
  },
]

const FAQS = [
  {
    q: '这个软件是免费开源的吗？',
    a: '是。Newbeebot 基于 MIT 开源的 CowAgent 定制，源码在 GitHub 公开，保留原版权与许可声明。应用本身免费，模型用量由 Inferway 按实际 token 计费；新装内置体验额度。',
  },
  {
    q: '体验 Key 用完了怎么办？',
    a: '点左侧「管理 → Inferway 充值直达」，注册/登录后支持支付宝充值；也可以把自己的 Key 填到「设置 → 模型配置」里。',
  },
  {
    q: '会不会不小心点到很贵的模型？',
    a: '不会无声扣费。模型按超低价 / 经济 / 进阶 / 旗舰分组，每个都标了输入、输出价格；选中旗舰模型会先弹出确认，并显示它的输出价格约为默认模型的多少倍。日常用超低价模型就够。',
  },
  {
    q: '视频生成怎么收费？',
    a: '视频处理模型会先查实时价格并给出报价，你确认后才调用视频模型，按生成秒数计费。',
  },
  {
    q: '做小游戏要花钱吗？',
    a: '游戏制作模型默认「本地直出」：直接生成单个 HTML5 游戏文件，离线可玩，0 元。要用国内引擎（Qwen Code / CodeBuddy / Kimi / iFlow）或海外平台（Higgsfield 等）时会先说明价格，你同意才会用；海外平台目前暂未接通支付。',
  },
  {
    q: '支持哪些系统？',
    a: 'Windows 10/11 安装包已发布在 GitHub Release；macOS 版需要 macOS 环境打包，进展见 Release 页面。',
  },
]

const GuidePage: React.FC = () => {
  const navigate = useNavigate()
  const [preview, setPreview] = useState<string | null>(null)
  const defaultMeta = getInferwayModel(DEFAULT_MODEL_ID)

  return (
    <div className="flex-1 overflow-y-auto bg-base">
      <div className="max-w-5xl mx-auto p-5 sm:p-8 space-y-6">
        {/* Hero */}
        <section className="relative overflow-hidden rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#123326] via-[#17402f] to-[#3a1d1d] text-white p-6 sm:p-8 shadow-lg">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-amber-400/10 blur-2xl pointer-events-none" />
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            <NewbeeOrb size={72} />
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-400/15 text-amber-200 border border-amber-400/30">
                  🎄 圣诞新年版
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/10 text-white/85 border border-white/15">
                  MIT 开源
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">欢迎使用 Newbeebot</h1>
              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-white/80 max-w-2xl">
                开箱即用的中文 AI 智能体：内置 Inferway 体验额度和 4 个按用途分类的 Agent，国内直连、支付宝充值，
                不用自己申请 Key，也不怕选错模型烧钱。
              </p>
            </div>
          </div>
          <div className="relative mt-6 flex flex-wrap gap-2.5">
            <button
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-amber-400 text-[#231a0b] text-sm font-semibold hover:bg-amber-300 cursor-pointer transition-colors"
            >
              <MessageSquarePlus size={15} /> 开始对话
            </button>
            <button
              onClick={() => openExternal(INFERWAY_RECHARGE_URL)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-white/10 text-white text-sm font-medium border border-white/20 hover:bg-white/15 cursor-pointer transition-colors"
            >
              <CreditCard size={15} /> Inferway 充值直达
            </button>
            <button
              onClick={() => navigate('/settings?tab=models')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-btn bg-white/10 text-white text-sm font-medium border border-white/20 hover:bg-white/15 cursor-pointer transition-colors"
            >
              <BookOpen size={15} /> 查看全部模型与价格
            </button>
          </div>
        </section>

        {/* Downloads */}
        <section className="rounded-xl border border-default bg-surface p-5">
          <h2 className="text-lg font-bold text-content mb-1">安装包下载（两个云盘）</h2>
          <p className="text-xs text-content-tertiary mb-4">
            Windows / macOS / 安卓全平台安装包，两个云盘任选，内容一致（Newbeebot 2.6.1）。
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => openExternal('https://pan.123pan.cn/s/O6LO22bo4N71')}
              className="text-left rounded-lg border border-default bg-inset-2 p-3.5 hover:border-accent cursor-pointer transition-colors"
            >
              <div className="text-sm font-semibold text-content flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">国内高速</span>
                123 云盘
              </div>
              <div className="mt-1 text-xs text-accent break-all">pan.123pan.cn/s/O6LO22bo4N71</div>
              <div className="mt-1 text-[11px] text-content-tertiary">免提取码、永久有效、游客可直接下载</div>
            </button>
            <button
              onClick={() => openExternal('https://github.com/losnylolo-debug/Newbeebot/releases')}
              className="text-left rounded-lg border border-default bg-inset-2 p-3.5 hover:border-accent cursor-pointer transition-colors"
            >
              <div className="text-sm font-semibold text-content flex items-center gap-2">
                <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-600 dark:text-sky-400 text-[10px] font-bold">开源</span>
                GitHub Releases
              </div>
              <div className="mt-1 text-xs text-accent break-all">github.com/losnylolo-debug/Newbeebot/releases</div>
              <div className="mt-1 text-[11px] text-content-tertiary">含 Win exe / Mac 双 dmg / 安卓 apk，源码 MIT 开源</div>
            </button>
          </div>
        </section>

        {/* Three highlights */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-default bg-surface p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-content mb-2">
              <Sparkles size={16} className="text-amber-500" /> 4 个 Agent 按用途选
            </div>
            <p className="text-xs leading-relaxed text-content-secondary">
              文本模型（日常首选）、不拒答大模型（小说 / 角色扮演，有每日免费额度）、视频处理模型（先报价后生成）、
              OpenCode 编程（内置引擎）。
            </p>
          </div>
          <div className="rounded-xl border border-default bg-surface p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-content mb-2">
              <Wallet size={16} className="text-rose-500" /> 价格透明，不怕点贵
            </div>
            <p className="text-xs leading-relaxed text-content-secondary">
              27 个模型按超低价 / 经济 / 进阶 / 旗舰分组，每个都标了适合场景、输入输出价格和上下文；
              切到旗舰会先弹价格确认。
            </p>
          </div>
          <div className="rounded-xl border border-default bg-surface p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-content mb-2">
              <Wifi size={16} className="text-emerald-600 dark:text-emerald-400" /> 国内直连 + 支付宝
            </div>
            <p className="text-xs leading-relaxed text-content-secondary">
              一个内置 Key 调用 Claude、GPT、DeepSeek、Qwen、GLM、Kimi 等模型，不用海外信用卡，也不用自己折腾网络；
              充值支持支付宝。
            </p>
          </div>
        </section>

        {/* Illustrated guide */}
        <section>
          <div className="flex items-end justify-between gap-3 mb-3">
            <div>
              <h2 className="text-lg font-bold text-content">图文使用指南</h2>
              <p className="text-xs text-content-tertiary mt-0.5">点击图片可放大查看，四张图讲清产品、流程、充值和价格。</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {GUIDE_IMAGES.map((g) => (
              <button
                key={g.title}
                type="button"
                onClick={() => setPreview(g.src)}
                className="group text-left rounded-xl border border-default bg-surface overflow-hidden hover:border-accent cursor-pointer transition-colors"
              >
                <img src={g.src} alt={g.title} className="block w-full h-auto" />
                <div className="p-3">
                  <div className="text-sm font-semibold text-content group-hover:text-accent transition-colors">
                    {g.title}
                  </div>
                  <div className="mt-1 text-xs text-content-tertiary">{g.caption}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Steps */}
        <section className="rounded-xl border border-default bg-surface p-5">
          <h2 className="text-lg font-bold text-content mb-4">5 步上手</h2>
          <ol className="space-y-3.5">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex items-start gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-rose-500 text-[#231a0b] text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-content">{s.title}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-content-secondary">{s.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Pricing tiers */}
        <section className="rounded-xl border border-default bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-bold text-content">模型怎么选？先看价格档</h2>
              <p className="text-xs text-content-tertiary mt-0.5">
                单位：人民币 / 每百万 tokens（输入 / 输出）。默认模型 {defaultMeta?.name}：
                输入 {defaultMeta ? fmtCny(defaultMeta.inputCny) : ''} / 输出 {defaultMeta ? fmtCny(defaultMeta.outputCny) : ''}。
              </p>
            </div>
            <button
              onClick={() => navigate('/settings?tab=models')}
              className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
            >
              全部 {Object.keys(INFERWAY_MODELS).length} 个模型 <ArrowRight size={12} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {TIER_ORDER.map((tier) => {
              const info = INFERWAY_TIER_META[tier]
              return (
                <div key={tier} className="rounded-lg border border-default bg-inset-2 p-3.5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${info.badgeClass}`}>
                      {info.label}
                    </span>
                    <span className="text-xs text-content-tertiary">{info.hint}</span>
                  </div>
                  <ul className="space-y-1.5">
                    {TIER_SAMPLES[tier].map((id) => {
                      const m = getInferwayModel(id)
                      if (!m) return null
                      return (
                        <li key={id} className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="min-w-0 truncate text-content-secondary">
                            {m.name}
                            {m.discount && <span className="ml-1 text-[10px] text-emerald-600 dark:text-emerald-400">特惠</span>}
                          </span>
                          <span className="flex-shrink-0 font-medium text-content">
                            {fmtCny(m.inputCny)} / {fmtCny(m.outputCny)}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-content-tertiary">
            价格来自 Inferway 模型页（2026-12-24），标「特惠」为上线特惠价，最终以官网实时结算为准。
            在对话下方点模型名，可看到全部 27 个模型的能力、适用场景和完整价格。
          </p>
        </section>

        {/* Pain points */}
        <section className="rounded-xl border border-default bg-surface p-5">
          <h2 className="text-lg font-bold text-content mb-1">国内用国外大模型，不再卡在充值和网络</h2>
          <p className="text-xs text-content-tertiary mb-4">
            Newbeebot 通过 Inferway 统一接入：一个内置 Key，直接调用全球主流模型。
          </p>
          <div className="space-y-3">
            {PAINS.map((p) => (
              <div key={p.pain} className="rounded-lg border border-default bg-inset-2 p-3.5">
                <div className="text-sm font-semibold text-content flex items-start gap-2">
                  <span className="text-rose-500 flex-shrink-0">痛点</span>
                  <span>{p.pain}</span>
                </div>
                <div className="mt-1.5 text-xs leading-relaxed text-content-secondary flex items-start gap-2">
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex-shrink-0 inline-flex items-center gap-1">
                    <CheckCircle2 size={13} /> 解决
                  </span>
                  <span>{p.fix}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-amber-500/30 bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-emerald-500/10 p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div>
              <div className="text-xs font-semibold text-content">专属注册 / 充值链接（支持支付宝）</div>
              <div className="mt-1 text-sm font-bold text-content break-all">{INFERWAY_RECHARGE_URL}</div>
              <div className="mt-1 text-[11px] text-content-tertiary">
                本机实测 api.inferway.ai 直连可通（约 1 秒）。体验 Key 为共享体验额度，长期使用建议注册自己的账号充值。
              </div>
            </div>
            <button
              onClick={() => openExternal(INFERWAY_RECHARGE_URL)}
              className="flex-shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-btn bg-accent text-accent-contrast text-sm font-semibold hover:bg-accent-hover cursor-pointer transition-colors"
            >
              <CreditCard size={15} /> 去充值 <ArrowRight size={13} />
            </button>
          </div>
        </section>

        {/* FAQ */}
        <section className="rounded-xl border border-default bg-surface p-5">
          <h2 className="text-lg font-bold text-content mb-3">常见问题</h2>
          <div className="space-y-2.5">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-lg border border-default bg-inset-2 px-3.5 py-2.5">
                <summary className="cursor-pointer text-sm font-medium text-content list-none flex items-center justify-between gap-2">
                  {f.q}
                  <span className="text-content-tertiary group-open:rotate-45 transition-transform text-base leading-none">+</span>
                </summary>
                <p className="mt-2 text-xs leading-relaxed text-content-secondary">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="flex items-center justify-center gap-2 text-[11px] text-content-tertiary pb-4">
          <ShieldCheck size={13} /> 基于 CowAgent（MIT）定制，保留原版权与许可声明 · 圣诞新年版
        </div>
      </div>

      {preview && (
        <div
          className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-6 cursor-zoom-out"
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            onClick={() => setPreview(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
          <img
            src={preview}
            alt="使用指南"
            className="max-h-[90vh] max-w-full rounded-xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}

export default GuidePage

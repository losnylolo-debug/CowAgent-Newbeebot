import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Check, Cpu, CreditCard, TriangleAlert } from 'lucide-react'
import { product } from '@product'
import { t, localizedLabel } from '../i18n'
import ComposerChip from './ComposerChip'
import { useSessionSettingsStore } from '../store/sessionSettingsStore'
import {
  DEFAULT_MODEL_ID,
  INFERWAY_MODEL_ORDER,
  INFERWAY_RECHARGE_URL,
  INFERWAY_TIER_META,
  fmtCny,
  getInferwayModel,
  modelListPriceText,
  modelUsdText,
  priceMultipleVsDefault,
  type InferwayModelMeta,
  type InferwayTier,
} from '../lib/inferwayCatalog'

interface ModelSelectorProps {
  sessionId: string
}

// A build may replace the per-session model chip entirely (e.g. models sourced
// from a different catalog). Absent -> the built-in provider-grouped menu below.
const CustomSessionModelPicker = product.models?.SessionModelPicker

const ORDER_INDEX: Record<string, number> = Object.fromEntries(INFERWAY_MODEL_ORDER.map((id, i) => [id, i]))
const TIER_RANK: Record<InferwayTier, number> = { value: 0, economy: 1, standard: 2, flagship: 3 }

const modelOrder = (id: string): number => {
  const idx = ORDER_INDEX[id]
  if (idx != null) return idx
  const meta = getInferwayModel(id)
  if (!meta) return 9000
  return 100 + TIER_RANK[meta.tier] * 100
}

const CatalogModelSelector: React.FC<ModelSelectorProps> = ({ sessionId }) => {
  const cfg = useSessionSettingsStore((s) => (s.sessionId === sessionId ? s.cfg : null))
  const openMenu = useSessionSettingsStore((s) => s.openMenu)
  const setOpenMenu = useSessionSettingsStore((s) => s.setOpenMenu)
  const apply = useSessionSettingsStore((s) => s.apply)
  const refresh = useSessionSettingsStore((s) => s.refresh)
  const error = useSessionSettingsStore((s) => s.error)
  const open = openMenu === 'model'

  const state = cfg?.model
  const model = state?.model || ''
  const pinned = state?.source === 'session'
  const activeModel = state?.model || state?.global.model || ''
  const activeProvider = state?.provider || state?.global.provider || ''
  const providers = state?.providers || []
  // Display name only; the chip tip and every request keep the real model name.
  const modelAlias = model
    ? providers.find((p) => p.id === (state?.provider || activeProvider))?.labels?.[model] || ''
    : ''
  const activeMeta = getInferwayModel(activeModel)

  // Switching to an expensive (旗舰) model asks for confirmation first, so a
  // stray click cannot silently burn a newbie's balance.
  const [pendingExpensive, setPendingExpensive] = useState<{
    provider: string
    model: string
    meta: InferwayModelMeta
  } | null>(null)

  const close = useCallback(() => {
    setPendingExpensive(null)
    setOpenMenu(null)
  }, [setOpenMenu])

  // Once per opening, scroll the menu so the active model sits in the middle;
  // a model typed by hand has no row, so fall back to its provider's heading.
  const titleRef = useRef<HTMLDivElement>(null)
  const scrolledRef = useRef(false)
  useLayoutEffect(() => {
    if (!open) {
      scrolledRef.current = false
      setPendingExpensive(null)
      return
    }
    const menu = titleRef.current?.parentElement
    if (!menu || scrolledRef.current || providers.length === 0) return
    const target =
      menu.querySelector<HTMLElement>('[data-active-model]') ||
      menu.querySelector<HTMLElement>('[data-current-provider]')
    scrolledRef.current = true
    if (!target) return
    const offset = target.getBoundingClientRect().top - menu.getBoundingClientRect().top + menu.scrollTop
    menu.scrollTop = Math.max(0, offset - (menu.clientHeight - target.offsetHeight) / 2)
  }, [open, providers])

  const toggle = () => {
    if (open) {
      close()
      return
    }
    setOpenMenu('model')
    // Catalog depends on which providers have keys — always refresh, like web.
    refresh(sessionId)
  }

  const select = async (provider: string | null, nextModel: string | null) => {
    // Keep the menu open if the change fails, so the inline error is visible.
    const ok = await apply(sessionId, { provider, model: nextModel })
    if (ok) close()
  }

  const choose = (providerId: string, nextModel: string, isActive: boolean) => {
    if (isActive && pinned) {
      setPendingExpensive(null)
      void select(null, null)
      return
    }
    const meta = getInferwayModel(nextModel)
    if (meta?.tier === 'flagship') {
      setPendingExpensive({ provider: providerId, model: nextModel, meta })
      return
    }
    setPendingExpensive(null)
    void select(providerId, nextModel)
  }

  const confirmExpensive = () => {
    if (!pendingExpensive) return
    const { provider, model: nextModel } = pendingExpensive
    setPendingExpensive(null)
    void select(provider, nextModel)
  }

  const tip =
    t('model_tip').replace('{name}', model || t('model_unset')) +
    (state?.source === 'global' ? ` · ${t('model_follow_global')}` : '') +
    (state?.source === 'agent' ? ` · ${t('model_follow_agent')}` : '') +
    (activeMeta ? ` · ${activeMeta.tierLabel}（输出 ${fmtCny(activeMeta.outputCny)}/百万 tokens）` : '')

  const sortedProviders = useMemo(
    () =>
      providers.map((p) => ({
        ...p,
        models: [...(p.models || [])].sort((a, b) => modelOrder(a) - modelOrder(b)),
      })),
    [providers],
  )

  return (
    <ComposerChip
      icon={<Cpu size={13} />}
      label={modelAlias || model || t('model_unset')}
      tip={tip}
      open={open}
      onToggle={toggle}
      onClose={close}
      align="end"
      menuClassName="w-[430px] max-w-[calc(100vw-24px)] max-h-[min(560px,70vh)]"
    >
      <div ref={titleRef} className="px-2.5 pt-1 pb-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-content-tertiary">{t('model_menu_title')}</span>
          <span className="text-[10px] text-content-tertiary">已标注能力 · 场景 · 价格</span>
        </div>
        <p className="mt-1 text-[10px] leading-relaxed text-content-tertiary">
          价格单位：人民币 / 每百万 tokens（括号内为美元）。日常使用选“超低价”就够，旗舰模型价格很高，新手慎选。
        </p>
      </div>
      {error && <div className="px-2.5 pb-1.5 text-[11px] text-red-500">{error}</div>}
      {pendingExpensive && (
        <div className="mx-1.5 mb-1.5 rounded-lg border border-red-500/35 bg-red-500/10 p-2.5">
          <div className="flex items-start gap-2">
            <TriangleAlert size={15} className="mt-0.5 flex-shrink-0 text-red-600 dark:text-red-300" />
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-semibold text-content">
                确认切换到 {pendingExpensive.meta.name}？
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-content-secondary">
                它是“{pendingExpensive.meta.tierLabel}”模型，输出价格约为默认模型的{' '}
                <b className="text-red-600 dark:text-red-300">
                  {priceMultipleVsDefault(pendingExpensive.model)} 倍
                </b>
                ：输入 {fmtCny(pendingExpensive.meta.inputCny)} / 输出{' '}
                {fmtCny(pendingExpensive.meta.outputCny)} 每百万 tokens。日常聊天建议用 DeepSeek V4.1 Flash（输出仅 ¥1.05）。
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPendingExpensive(null)}
                  className="px-2.5 py-1 rounded-btn text-[11px] font-medium bg-surface text-content-secondary border border-default hover:bg-surface-2 cursor-pointer"
                >
                  算了，用便宜的
                </button>
                <button
                  type="button"
                  onClick={confirmExpensive}
                  className="px-2.5 py-1 rounded-btn text-[11px] font-medium bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                >
                  仍要切换（价格较高）
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {providers.length === 0 && (
        <div className="px-2.5 py-2 text-[13px] text-content-tertiary">{t('model_unset')}</div>
      )}
      {sortedProviders.map((p, idx) => {
        let lastTier: string | null = null
        return (
          <React.Fragment key={p.id}>
            {idx > 0 && <div className="my-1 h-px bg-default" />}
            <div
              data-current-provider={p.id === activeProvider ? '' : undefined}
              className="px-2.5 pt-1 pb-1 text-[11px] font-semibold text-content-tertiary"
            >
              {localizedLabel(p.label)}
            </div>
            {(p.models || []).map((m) => {
              const active = m === activeModel && p.id === activeProvider
              const alias = p.labels?.[m]
              const meta = getInferwayModel(m)
              const tier = meta?.tier
              const tierInfo = tier ? INFERWAY_TIER_META[tier] : null
              const showTierHead = !!tier && tier !== lastTier
              if (tier) lastTier = tier
              const isPending = pendingExpensive?.model === m
              return (
                <React.Fragment key={`${p.id}:${m}`}>
                  {showTierHead && tierInfo && (
                    <div className="px-2.5 pt-2 pb-1 flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${tierInfo.dotClass}`} />
                      <span className="text-[11px] font-semibold text-content-secondary">{tierInfo.label}</span>
                      <span className="text-[10px] text-content-tertiary">· {tierInfo.hint}</span>
                    </div>
                  )}
                  <button
                    type="button"
                    data-active-model={active ? '' : undefined}
                    onClick={() => choose(p.id, m, active)}
                    className={`w-full flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-left cursor-pointer transition-colors ${
                      active
                        ? 'bg-accent-soft text-accent'
                        : isPending
                          ? 'bg-red-500/10 text-content'
                          : 'hover:bg-surface-2 text-content'
                    }`}
                  >
                    <Cpu size={13} className="mt-0.5 shrink-0" />
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[13px] font-medium">{meta?.name || alias || m}</span>
                        {tierInfo && (
                          <span
                            className={`px-1.5 py-px rounded-full text-[10px] font-medium border leading-4 ${tierInfo.badgeClass}`}
                          >
                            {tierInfo.label}
                          </span>
                        )}
                        {meta?.category === 'uncensored' && (
                          <span className="px-1.5 py-px rounded-full text-[10px] font-medium border leading-4 bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/25">
                            不拒答
                          </span>
                        )}
                        {meta?.badges
                          .filter((b) => b !== '上线特惠' && b !== '零留存')
                          .slice(0, 2)
                          .map((b) => (
                            <span
                              key={b}
                              className="px-1.5 py-px rounded-full text-[10px] font-medium leading-4 bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25"
                            >
                              {b}
                            </span>
                          ))}
                        {meta?.discount && (
                          <span className="px-1.5 py-px rounded-full text-[10px] font-medium leading-4 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
                            上线特惠
                          </span>
                        )}
                        {meta?.zeroRetention && (
                          <span className="px-1.5 py-px rounded-full text-[10px] font-medium leading-4 bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/25">
                            零留存
                          </span>
                        )}
                      </span>
                      {meta && (
                        <>
                          <span className="mt-0.5 block text-[11px] text-content-secondary">
                            适合：{meta.useCases.join(' / ')}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-content-tertiary">
                            输入{' '}
                            <b className="font-semibold text-content-secondary">{fmtCny(meta.inputCny)}</b> · 输出{' '}
                            <b className="font-semibold text-content-secondary">{fmtCny(meta.outputCny)}</b> / 百万
                            tokens
                            <span className="ml-1 opacity-75">（{modelUsdText(meta)}）</span>
                          </span>
                          {meta.discount && modelListPriceText(meta) && (
                            <span className="mt-0.5 block text-[10px] text-emerald-700 dark:text-emerald-300">
                              {modelListPriceText(meta)}
                            </span>
                          )}
                          <span className="mt-0.5 block text-[10px] leading-relaxed text-content-tertiary">
                            {meta.vision ? '支持图片' : '纯文本'} · 工具调用
                            {meta.structured ? ' · 结构化输出' : ''} · 上下文 {meta.context} · 最大输出{' '}
                            {meta.maxOutput}
                          </span>
                          {meta.note && (
                            <span className="mt-0.5 block text-[10px] leading-relaxed text-content-tertiary">
                              {meta.note}
                            </span>
                          )}
                        </>
                      )}
                      {!meta && alias && (
                        <span className="mt-0.5 block text-[11px] text-content-tertiary font-mono truncate">{m}</span>
                      )}
                      {!meta && !alias && <span className="block text-[10px] text-content-tertiary font-mono truncate">{m}</span>}
                    </span>
                    {active && <Check size={14} className="mt-0.5 shrink-0" />}
                  </button>
                </React.Fragment>
              )
            })}
          </React.Fragment>
        )
      })}
      <div className="my-1 h-px bg-default" />
      <div className="px-2.5 py-1.5 space-y-1.5">
        <p className="text-[10px] leading-relaxed text-content-tertiary">
          价格来自 Inferway 模型页（2026-12-24），上线特惠价与挂牌价以官网实时结算为准。默认推荐{' '}
          {getInferwayModel(DEFAULT_MODEL_ID)?.name || DEFAULT_MODEL_ID}。
        </p>
        <button
          type="button"
          onClick={() => window.open(INFERWAY_RECHARGE_URL, '_blank', 'noopener,noreferrer')}
          className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-btn text-[11px] font-medium border border-amber-500/30 bg-gradient-to-r from-rose-500/10 via-amber-500/10 to-emerald-500/10 text-content hover:border-amber-500/60 cursor-pointer transition-colors"
        >
          <CreditCard size={12} className="text-rose-600 dark:text-rose-300" />
          额度不足？Inferway 充值直达
        </button>
      </div>
    </ComposerChip>
  )
}

const ModelSelector: React.FC<ModelSelectorProps> = (props) =>
  CustomSessionModelPicker ? <CustomSessionModelPicker {...props} /> : <CatalogModelSelector {...props} />

export default ModelSelector

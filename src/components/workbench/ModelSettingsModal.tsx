import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Cloud,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  Minus,
  PencilLine,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { SITE_META, withBase } from '../../data/site'
import { CopyButton } from '../CopyButton'
import type {
  ProfileProposalItem,
  ProfileRevisionItem,
  ProfileState,
  SettingsSection,
  SettingsSubview,
} from './data'
import { AttentionDot, DiffBox, ToggleSwitch } from './primitives'
import { type SiteStyle, type SiteTheme, useSiteAppearance } from './theme'

export type EffortLevel = '关' | '低' | '中' | '高'
export type PermissionLevel = '逐项确认' | '低风险自动' | '全部放行'

export interface ModelConfigItem {
  id: string
  context: string
  inputPrice: string
  outputPrice: string
}

export const INITIAL_MODELS: readonly ModelConfigItem[] = [
  { id: 'claude-sonnet-4-5', context: '200k', inputPrice: '¥21', outputPrice: '¥105' },
  { id: 'gpt-5.2', context: '256k', inputPrice: '¥18', outputPrice: '¥72' },
  { id: 'gemini-2.5-pro', context: '1M', inputPrice: '¥9', outputPrice: '¥36' },
]

const FOCUS_PRESETS = ['架构设计', '技术评审', '产品规划', '调研整理', '思路碰撞', '创意发散']
const DEFAULT_RULES = '结论先行、短句克制，重点概念用加粗标出。'

const THEME_OPTIONS: { value: SiteTheme; label: string }[] = [
  { value: 'light', label: '浅色' },
  { value: 'dark', label: '深色' },
  { value: 'auto', label: '跟随系统' },
]

const UI_STYLES: { value: SiteStyle; name: string; tag: string; desc: string }[] = [
  {
    value: 'satin',
    name: '净灰 Satin',
    tag: '默认',
    desc: '冷净灰壳 · 纯白工作板 · 黑白中性提示',
  },
  {
    value: 'warm',
    name: '暖纸 Warm',
    tag: '经典',
    desc: '暖米侧栏 · 柔纸白底 · 暖赭提示与加载态',
  },
]

type EditorMode = 'preview' | 'edit' | 'history'
export type WebSearchPresetId = 'tavily' | 'exa' | 'firecrawl' | 'jina' | 'bocha' | 'searxng'
export type WebExtractMode = 'off' | 'reuse_search' | 'custom'

export const INITIAL_ALLOWED_SITES = ['docs.electronjs.org', 'alexgarcia.xyz'] as const

const WEB_SEARCH_PRESETS: readonly {
  id: WebSearchPresetId
  label: string
  endpoint: string
  supportsExtract: boolean
}[] = [
  { id: 'tavily', label: 'Tavily', endpoint: 'https://api.tavily.com', supportsExtract: true },
  { id: 'exa', label: 'Exa', endpoint: 'https://api.exa.ai', supportsExtract: true },
  {
    id: 'firecrawl',
    label: 'Firecrawl',
    endpoint: 'https://api.firecrawl.dev',
    supportsExtract: true,
  },
  { id: 'jina', label: 'Jina', endpoint: 'https://s.jina.ai', supportsExtract: true },
  { id: 'bocha', label: '博查', endpoint: 'https://api.bochaai.com', supportsExtract: false },
  { id: 'searxng', label: 'SearXNG', endpoint: 'http://127.0.0.1:8080', supportsExtract: false },
]

interface ModelSettingsModalProps {
  section: SettingsSection
  subview: SettingsSubview
  onChangeSection: (section: SettingsSection, subview?: SettingsSubview) => void
  profile: ProfileState
  profileRevisions: ProfileRevisionItem[]
  profileProposal: ProfileProposalItem
  onSaveProfile: (next: Pick<ProfileState, 'name' | 'role' | 'background' | 'rules'>) => void
  onRollbackProfile: (revisionId: string) => void
  onDecideProfileProposal: (action: 'accept' | 'reject') => void
  defaultModel: string
  onChangeModel: (model: string) => void
  defaultEffort: EffortLevel
  onChangeEffort: (effort: EffortLevel) => void
  defaultPermission: PermissionLevel
  onChangePermission: (perm: PermissionLevel) => void
  subtaskConcurrency: number
  onChangeConcurrency: (n: number) => void
  embeddingPreset: 'ollama' | 'lmstudio'
  onChangeEmbeddingPreset: (preset: 'ollama' | 'lmstudio') => void
  webSearchPreset: WebSearchPresetId
  onChangeWebSearchPreset: (preset: WebSearchPresetId) => void
  webSearchEnabled: boolean
  onToggleWebSearch: () => void
  webExtractMode: WebExtractMode
  onChangeWebExtractMode: (mode: WebExtractMode) => void
  allowedSites: string[]
  onRemoveAllowedSite: (site: string) => void
  onRestoreAllowedSites: () => void
  cookiesCleared: boolean
  onClearCookies: () => void
  onClose: () => void
}

// 860×620 双层同色设置弹窗（纯 shadow-pop 无 border-line2）：
// 左 204px bg-side 导航轨 + 白底选中胶囊，右 bg-bg 内容区；双风格预览卡实时切换 html[data-style] 并持久化
export function ModelSettingsModal({
  section,
  subview,
  onChangeSection,
  profile,
  profileRevisions,
  profileProposal,
  onSaveProfile,
  onRollbackProfile,
  onDecideProfileProposal,
  defaultModel,
  onChangeModel,
  defaultEffort,
  onChangeEffort,
  defaultPermission,
  onChangePermission,
  subtaskConcurrency,
  onChangeConcurrency,
  embeddingPreset,
  onChangeEmbeddingPreset,
  webSearchPreset,
  onChangeWebSearchPreset,
  webSearchEnabled,
  onToggleWebSearch,
  webExtractMode,
  onChangeWebExtractMode,
  allowedSites,
  onRemoveAllowedSite,
  onRestoreAllowedSites,
  cookiesCleared,
  onClearCookies,
  onClose,
}: ModelSettingsModalProps) {
  const { theme, style, setTheme, setStyle } = useSiteAppearance()
  const [pulling, setPulling] = useState(false)
  const [pulledAt, setPulledAt] = useState<string | null>(null)
  const [devMode, setDevMode] = useState(true)
  const [syncDemoState, setSyncDemoState] = useState<'synced' | 'pending' | 'syncing'>('synced')
  const [syncDemoBackend, setSyncDemoBackend] = useState<'s3' | 'server'>('s3')
  const [runsDisclosureOpen, setRunsDisclosureOpen] = useState(false)
  const [reviewAuto, setReviewAuto] = useState(true)

  const [draftName, setDraftName] = useState(profile.name)
  const [draftRole, setDraftRole] = useState(profile.role)
  const [editorMode, setEditorMode] = useState<EditorMode>('preview')
  const [draftBackground, setDraftBackground] = useState(profile.background)
  const [draftRules, setDraftRules] = useState(profile.rules)

  useEffect(() => {
    setDraftName(profile.name)
    setDraftRole(profile.role)
    setDraftBackground(profile.background)
    setDraftRules(profile.rules)
  }, [profile.version, profile.name, profile.role, profile.background, profile.rules])

  const generalDirty = draftName.trim() !== profile.name || draftRole.trim() !== profile.role
  const styleDirty =
    draftBackground.trim() !== profile.background.trim() ||
    draftRules.trim() !== profile.rules.trim()
  const totalChars = draftBackground.trim().length + draftRules.trim().length
  const rulesChars = draftRules.trim().length
  const overRecommendedRules = rulesChars > 600
  const overRecommendedTotal = totalChars > 2000

  function toggleFocusPreset(preset: string) {
    const parts = draftRole
      .split(/[、,，]/)
      .map((s) => s.trim())
      .filter(Boolean)
    const exists = parts.includes(preset)
    const next = exists ? parts.filter((p) => p !== preset) : [...parts, preset]
    setDraftRole(next.join('、'))
  }

  function hasFocusPreset(preset: string) {
    return draftRole
      .split(/[、,，]/)
      .map((s) => s.trim())
      .includes(preset)
  }

  function handleSaveGeneral() {
    if (!generalDirty || !draftName.trim()) return
    onSaveProfile({
      name: draftName.trim(),
      role: draftRole.trim(),
      background: profile.background,
      rules: profile.rules,
    })
  }

  function handleSaveStyle() {
    if (!styleDirty || totalChars > 8000) return
    onSaveProfile({
      name: profile.name,
      role: profile.role,
      background: draftBackground.trim(),
      rules: draftRules.trim(),
    })
    setEditorMode('preview')
  }

  function handlePull() {
    if (pulling) return
    setPulling(true)
    window.setTimeout(() => {
      setPulling(false)
      setPulledAt('刚刚已同步 3 个模型')
    }, 550)
  }

  const activeSearchPreset =
    WEB_SEARCH_PRESETS.find((p) => p.id === webSearchPreset) ?? WEB_SEARCH_PRESETS[0]!

  const headerTitle =
    section === 'general'
      ? '通用'
      : section === 'model'
        ? '模型与网关'
        : section === 'web'
          ? '联网与网页'
          : section === 'memory'
            ? '偏好与记忆'
            : '同步'

  const styleSummaryLine =
    profile.rules
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find(Boolean) ?? '未设置'
  const styleDesc = `v${profile.version} · 已自定义 · ${
    styleSummaryLine.length > 26 ? `${styleSummaryLine.slice(0, 26)}…` : styleSummaryLine
  }`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`设置 · ${headerTitle}`}
      onClick={() => {
        if (subview) onChangeSection(section, null)
        else onClose()
      }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-scrim p-4 backdrop-blur-[2px]"
    >
      {/* 860×620 双层同色弹窗：纯 shadow-pop 无外层 border-line2 */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="panel-fade-in flex h-[620px] max-h-full w-[860px] max-w-full overflow-hidden rounded-[14px] bg-bg shadow-pop"
      >
        {/* 左 204px 外壳色导航轨（bg-side）+ 白底漂浮选中胶囊 */}
        <nav
          aria-label="设置分类"
          className="hidden w-[204px] shrink-0 flex-col gap-[3px] border-r border-line bg-side px-3 py-[18px] sm:flex"
        >
          <div className="px-2.5 pt-1 pb-3 text-ui font-semibold text-ink3">设置</div>
          {(
            [
              { id: 'general' as const, label: '通用', icon: Settings },
              { id: 'model' as const, label: '模型与网关', icon: Cpu },
              { id: 'web' as const, label: '联网与网页', icon: Globe },
              { id: 'memory' as const, label: '偏好与记忆', icon: Layers },
              { id: 'sync' as const, label: '同步', icon: Cloud },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onChangeSection(item.id, null)}
                className={`flex h-[34px] w-full cursor-pointer items-center gap-[9px] rounded-[8px] px-2.5 text-left text-ui transition-colors duration-120 ${
                  active
                    ? 'bg-side-active font-medium text-ink shadow-side-active'
                    : 'text-ink2 hover:bg-hover'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-ink' : 'text-ink3'}`}
                  strokeWidth={1.65}
                />
                <span>{item.label}</span>
              </button>
            )
          })}
          <div className="tnum mt-auto px-2.5 pt-2.5 pb-0.5 text-micro text-ink4">
            Ledge {SITE_META.version}
          </div>
        </nav>

        {/* 右内容区（bg-bg 与主工作板同色） */}
        <div className="flex min-w-0 flex-1 flex-col bg-bg">
          <div className="flex h-[54px] shrink-0 items-center justify-between pr-[18px] pl-7">
            <h4 className="m-0 flex-1 text-section font-semibold tracking-[-0.01em] text-ink">
              {headerTitle}
            </h4>
            <div className="flex items-center gap-1.5">
              {/* 窄屏兜底标签切换 */}
              <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro sm:hidden">
                {(
                  [
                    { id: 'general' as const, label: '通用' },
                    { id: 'model' as const, label: '模型' },
                    { id: 'web' as const, label: '联网' },
                    { id: 'memory' as const, label: '偏好' },
                    { id: 'sync' as const, label: '同步' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeSection(tab.id, null)}
                    className={`h-6 cursor-pointer rounded px-2 ${
                      section === tab.id
                        ? 'bg-surface font-medium text-ink shadow-seg'
                        : 'text-ink3'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭设置"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
              >
                <X className="h-4 w-4" strokeWidth={1.65} />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-7 pt-1 pb-7 text-ui">
            {/* 1. 通用页：个人资料 → 外观与界面风格 → 数据与调试 → 命令行与外部接入 → 关于 */}
            {section === 'general' && (
              <>
                <section className="flex flex-col">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-ui font-semibold text-ink">个人资料</span>
                    {generalDirty && (
                      <button
                        type="button"
                        onClick={handleSaveGeneral}
                        className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                      >
                        保存
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">称呼</span>
                      <input
                        aria-label="称呼"
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="h-8 w-[240px] max-w-full rounded-[8px] border border-line2 bg-soft px-2.5 text-ui text-ink"
                      />
                    </div>
                    <div className="flex flex-col gap-2.5 py-3">
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="font-medium text-ink">偏好方向</div>
                          <div className="text-meta text-ink3">随系统提示带入对话</div>
                        </div>
                        <input
                          aria-label="偏好方向"
                          type="text"
                          value={draftRole}
                          onChange={(e) => setDraftRole(e.target.value)}
                          className="h-8 w-[240px] max-w-full rounded-[8px] border border-line2 bg-soft px-2.5 text-ui text-ink"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {FOCUS_PRESETS.map((preset) => {
                          const active = hasFocusPreset(preset)
                          return (
                            <button
                              key={preset}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleFocusPreset(preset)}
                              className={`h-6 cursor-pointer rounded-[6px] px-2.5 text-meta transition-colors duration-120 ${
                                active
                                  ? 'bg-sel font-medium text-ink ring-1 ring-inset ring-line2'
                                  : 'bg-soft text-ink3 hover:bg-sel'
                              }`}
                            >
                              {preset}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </section>

                {/* 外观与界面风格（明暗三态 + 净灰 Satin / 暖纸 Warm 双微缩窗口预览卡） */}
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">外观与界面风格</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">明暗模式</span>
                      <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {THEME_OPTIONS.map((t) => (
                          <button
                            key={t.value}
                            type="button"
                            aria-pressed={theme === t.value}
                            onClick={() => setTheme(t.value)}
                            className={`h-6 cursor-pointer rounded px-2.5 transition-colors duration-120 ${
                              theme === t.value
                                ? 'bg-surface font-medium text-ink shadow-seg'
                                : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2.5 py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium text-ink">界面风格</span>
                        <span className="text-meta text-ink3">
                          切换侧栏、工作区底色、表头与提示色；主按钮固定黑白，删除提示固定红色
                        </span>
                      </div>

                      {/* 双微缩窗口预览卡：局部 .style-preview[data-style] 零硬编码色值 */}
                      <fieldset
                        aria-label="界面风格"
                        className="m-0 grid grid-cols-1 gap-2.5 border-0 p-0 sm:grid-cols-2"
                      >
                        {UI_STYLES.map((option) => {
                          const active = style === option.value
                          return (
                            <button
                              key={option.value}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setStyle(option.value)}
                              className={`flex cursor-pointer flex-col gap-2 rounded-[10px] border bg-bg p-2.5 text-left transition-colors duration-120 ${
                                active ? 'border-ink ring-1 ring-ink' : 'border-line2 hover:bg-hover'
                              }`}
                            >
                              <div
                                className="style-preview flex h-[62px] w-full gap-[5px] overflow-hidden rounded-[7px] border border-line bg-side p-1.5"
                                data-style={option.value}
                                aria-hidden="true"
                              >
                                <div className="flex w-[34px] shrink-0 flex-col gap-[3px] rounded-[4px] bg-side p-1">
                                  <div className="h-[5px] w-full rounded-[2px] bg-side-active" />
                                  <div className="h-[5px] w-[72%] rounded-[2px] bg-line2" />
                                  <div className="h-[5px] w-[62%] rounded-[2px] bg-attn-soft" />
                                  <div className="mt-auto flex items-center justify-between">
                                    <span className="h-[4px] w-[14px] rounded-[2px] bg-line2" />
                                    <span className="size-[4px] rounded-full bg-ok" />
                                  </div>
                                </div>
                                <div className="flex flex-1 flex-col gap-1 rounded-[5px] border border-line bg-bg px-[7px] py-1.5">
                                  <div className="flex items-center gap-1">
                                    <span className="size-[5px] shrink-0 rounded-full bg-attn" />
                                    <span className="h-[4px] w-[48%] rounded-[2px] bg-attn" />
                                  </div>
                                  <div className="h-[4px] w-[82%] rounded-[2px] bg-soft" />
                                  <div className="mt-auto flex items-center justify-between">
                                    <span className="h-[7px] w-[22px] rounded-[3px] bg-btn-primary-bg" />
                                    <span className="size-[5px] rounded-full bg-danger" />
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-ui font-medium text-ink">
                                    <span>{option.name}</span>
                                    <span className="text-micro font-normal text-ink3">
                                      · {option.tag}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 truncate text-micro text-ink3">
                                    {option.desc}
                                  </div>
                                </div>
                                {active && (
                                  <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-btn-primary-bg text-btn-primary-fg">
                                    <Check className="h-2.5 w-2.5" strokeWidth={2.4} />
                                  </span>
                                )}
                              </div>
                            </button>
                          )
                        })}
                      </fieldset>
                    </div>
                  </div>
                </section>

                {/* 数据与调试 */}
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">数据与调试</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">数据目录</div>
                        <div className="truncate font-mono text-meta text-ink3">
                          ~/Library/Application Support/dev.ledge.workbench
                        </div>
                      </div>
                      <span className="shrink-0 text-micro text-ink3">本机 SQLite</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">开发者模式</div>
                        <div className="text-meta text-ink3">消息下显示「查看这一轮」</div>
                      </div>
                      <ToggleSwitch
                        checked={devMode}
                        size="md"
                        label="开发者模式"
                        onChange={() => setDevMode((v) => !v)}
                      />
                    </div>
                    <div className="py-2">
                      <button
                        type="button"
                        aria-expanded={runsDisclosureOpen}
                        onClick={() => setRunsDisclosureOpen((v) => !v)}
                        className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[7px] px-1 text-left transition-colors duration-120 hover:bg-hover"
                      >
                        <span className="font-medium text-ink">运行记录管理</span>
                        <span className="inline-flex items-center gap-1.5 text-meta text-ink3">
                          <span className="tnum">保留 30 天</span>
                          {runsDisclosureOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.65} />
                          )}
                        </span>
                      </button>
                      {runsDisclosureOpen && (
                        <div className="mt-1 ml-2 flex flex-col divide-y divide-line border-l border-line pl-4">
                          <div className="flex items-center justify-between py-2.5 text-meta">
                            <span className="text-ink2">清空运行记录（不影响对话、记忆与知识库）</span>
                            <button
                              type="button"
                              className="h-7 cursor-pointer rounded-[7px] bg-danger-soft px-2.5 text-micro font-medium text-danger-ink transition-colors duration-120 hover:opacity-85"
                            >
                              清空…
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                {/* 命令行与外部接入 */}
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">命令行与外部接入</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">ledge 命令行与 Skill</div>
                        <div className="font-mono text-meta text-ink3">
                          ~/.local/bin/ledge · 已连接本机 Socket
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-micro text-ok">
                        <AttentionDot tone="ok" />
                        <span>已就绪</span>
                      </span>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* 2. 模型与网关页 */}
            {section === 'model' && (
              <>
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">接入点</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">模型供应商</div>
                        <div className="truncate font-mono text-micro text-ink3">
                          https://api.example.com/v1 · OpenAI 兼容 · 密钥存系统钥匙串
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-micro text-ok">
                          <AttentionDot tone="ok" />
                          <span>已连接 · {INITIAL_MODELS.length} 个模型</span>
                        </span>
                        <PencilLine className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">本地向量服务</div>
                        <div className="truncate font-mono text-micro text-ink3">
                          {embeddingPreset === 'ollama'
                            ? 'http://127.0.0.1:11434/v1 · nomic-embed-text'
                            : 'http://127.0.0.1:1234/v1 · text-embedding-bge-m3'}
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {(
                          [
                            { id: 'ollama', label: 'Ollama' },
                            { id: 'lmstudio', label: 'LM Studio' },
                          ] as const
                        ).map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onChangeEmbeddingPreset(preset.id)}
                            className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                              embeddingPreset === preset.id
                                ? 'bg-surface font-medium text-ink shadow-seg'
                                : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">默认配置</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <div className="font-medium text-ink">默认模型</div>
                        <div className="text-micro text-ink3">新对话默认使用，单对话内可随时切换</div>
                      </div>
                      <select
                        aria-label="默认模型"
                        value={defaultModel}
                        onChange={(e) => onChangeModel(e.target.value)}
                        className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 font-mono text-micro text-ink"
                      >
                        {INITIAL_MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.id}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <div className="font-medium text-ink">默认思考强度</div>
                        <div className="text-micro text-ink3">实时联动对话底栏思考档位</div>
                      </div>
                      <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {(['关', '低', '中', '高'] as const).map((lvl) => (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => onChangeEffort(lvl)}
                            className={`h-6 cursor-pointer rounded px-2.5 transition-colors duration-120 ${
                              defaultEffort === lvl
                                ? 'bg-surface font-medium text-ink shadow-seg'
                                : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {lvl}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <div className="font-medium text-ink">默认工具权限</div>
                        <div className="text-micro text-ink3">删除与付费操作在任何档位均需确认</div>
                      </div>
                      <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {(['逐项确认', '低风险自动', '全部放行'] as const).map((perm) => (
                          <button
                            key={perm}
                            type="button"
                            onClick={() => onChangePermission(perm)}
                            className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                              defaultPermission === perm
                                ? 'bg-surface font-medium text-ink shadow-seg'
                                : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {perm}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <div className="font-medium text-ink">只读子任务并发上限</div>
                        <div className="text-micro text-ink3">
                          复杂调研时并行拆分的子任务数量 · 主对话上限 100 步 / 子任务默认 15 步（连续报错或停滞自动熔断）
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-[7px] border border-line2 px-1 py-0.5">
                        <button
                          type="button"
                          aria-label="减少并发数"
                          onClick={() => onChangeConcurrency(Math.max(1, subtaskConcurrency - 1))}
                          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-ink3 hover:bg-hover"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tnum w-5 text-center text-micro font-medium text-ink">
                          {subtaskConcurrency}
                        </span>
                        <button
                          type="button"
                          aria-label="增加并发数"
                          onClick={() => onChangeConcurrency(Math.min(6, subtaskConcurrency + 1))}
                          className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-ink3 hover:bg-hover"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="flex items-center justify-between gap-2 pb-2">
                    <span className="text-ui font-semibold text-ink">模型与单价（每百万 token）</span>
                    <div className="flex items-center gap-2">
                      {pulledAt && (
                        <span className="inline-flex items-center gap-1 text-micro text-ink2">
                          <Check className="h-3 w-3" />
                          {pulledAt}
                        </span>
                      )}
                      <button
                        type="button"
                        disabled={pulling}
                        onClick={handlePull}
                        className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] border border-line2 px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-hover disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`h-3 w-3 ${pulling ? 'animate-spin' : ''}`}
                          strokeWidth={1.65}
                        />
                        <span>{pulling ? '拉取中…' : '从供应商拉取'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-line border-t border-line text-micro">
                    {INITIAL_MODELS.map((m) => {
                      const isDef = m.id === defaultModel
                      return (
                        <div
                          key={m.id}
                          onClick={() => onChangeModel(m.id)}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-[7px] px-2 py-2.5 transition-colors duration-120 hover:bg-hover"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="truncate font-mono font-medium text-ink">{m.id}</span>
                            {isDef && (
                              <span className="rounded bg-soft px-1.5 py-0.5 text-ink2">默认</span>
                            )}
                          </div>
                          <div className="tnum flex shrink-0 items-center gap-3 text-ink3">
                            <span>窗口 {m.context}</span>
                            <span>
                              输入 {m.inputPrice} · 输出 {m.outputPrice}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </section>
              </>
            )}

            {/* 2.5 联网与网页页（M31、M32） */}
            {section === 'web' && (
              <>
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">联网服务</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex flex-col gap-2.5 py-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-medium text-ink">搜索服务</div>
                          <div className="truncate font-mono text-micro text-ink3">
                            {activeSearchPreset.label} · {activeSearchPreset.endpoint} · 密钥存系统钥匙串
                          </div>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`inline-flex items-center gap-1.5 text-micro ${
                              webSearchEnabled ? 'text-ok' : 'text-ink3'
                            }`}
                          >
                            {webSearchEnabled && <AttentionDot tone="ok" />}
                            <span>{webSearchEnabled ? '已就绪' : '已停用'}</span>
                          </span>
                          <ToggleSwitch
                            checked={webSearchEnabled}
                            size="md"
                            label="启用搜索服务"
                            onChange={onToggleWebSearch}
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {WEB_SEARCH_PRESETS.map((preset) => {
                          const active = preset.id === webSearchPreset
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => onChangeWebSearchPreset(preset.id)}
                              className={`h-6 cursor-pointer rounded-[6px] px-2.5 text-micro transition-colors duration-120 ${
                                active
                                  ? 'bg-sel font-medium text-ink ring-1 ring-inset ring-line2'
                                  : 'bg-soft text-ink3 hover:bg-sel'
                              }`}
                            >
                              {preset.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">网页提取服务</div>
                        <div className="text-micro text-ink3">
                          {webExtractMode === 'off'
                            ? '默认优先走本机直连与隐藏侧边浏览器，不外发第三方提取'
                            : webExtractMode === 'reuse_search'
                              ? activeSearchPreset.supportsExtract && webSearchEnabled
                                ? `复用搜索服务（${activeSearchPreset.label}）· 仅在本机受阻且经你授权后调用`
                                : '当前搜索服务不支持网页提取或尚未启用'
                              : 'Firecrawl / Jina Reader · 仅在本机受阻且经你授权后调用，后台复查绝不自动扣费'}
                        </div>
                      </div>
                      <div className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {(
                          [
                            { id: 'off' as const, label: '关闭' },
                            { id: 'reuse_search' as const, label: '复用搜索' },
                            { id: 'custom' as const, label: '独立服务' },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => onChangeWebExtractMode(mode.id)}
                            className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                              webExtractMode === mode.id
                                ? 'bg-surface font-medium text-ink shadow-seg'
                                : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-ui font-semibold text-ink">永久允许站点</span>
                    <span className="tnum text-micro text-ink3">{allowedSites.length} 个站点</span>
                  </div>
                  <div className="divide-y divide-line border-t border-line">
                    <p className="m-0 py-2.5 text-meta text-ink3">
                      对话读取下列站点时免弹窗确认，仅存于本机；本机和内网地址按主机名加端口区分。
                    </p>
                    {allowedSites.length === 0 ? (
                      <div className="flex items-center justify-between py-2.5 text-meta text-ink3">
                        <span>暂无永久允许站点</span>
                        <button
                          type="button"
                          onClick={onRestoreAllowedSites}
                          className="h-6 cursor-pointer rounded-[6px] border border-line2 px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                        >
                          恢复示例
                        </button>
                      </div>
                    ) : (
                      allowedSites.map((site) => (
                        <div
                          key={site}
                          className="flex items-center justify-between gap-3 py-2.5 font-mono text-meta text-ink"
                        >
                          <span className="truncate">{site}</span>
                          <button
                            type="button"
                            aria-label={`移除 ${site}`}
                            onClick={() => onRemoveAllowedSite(site)}
                            className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-danger-soft"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.65} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">侧边浏览器</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">独立登录态与 Cookie</div>
                        <div className="text-micro text-ink3">
                          侧边浏览器使用独立本地容器（persist:side-browser）保存站点登录态，不参与多设备同步
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        {cookiesCleared && <span className="text-micro text-ink2">已清除</span>}
                        <button
                          type="button"
                          onClick={onClearCookies}
                          className="h-7 cursor-pointer rounded-[7px] bg-danger-soft px-2.5 text-micro font-medium text-danger-ink transition-colors duration-120 hover:bg-sel"
                        >
                          清除登录态
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* 3a. 偏好与记忆主页 */}
            {section === 'memory' && subview === null && (
              <>
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">全局偏好</div>
                  <div className="border-t border-line">
                    <div
                      onClick={() => onChangeSection('memory', 'style')}
                      className="flex cursor-pointer items-center justify-between gap-4 rounded-[8px] px-1 py-3 transition-colors duration-120 hover:bg-hover"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-ink">个人档案与表达规范</div>
                        <div className="truncate text-meta text-ink3">{styleDesc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onChangeSection('memory', 'style')
                        }}
                        className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                      >
                        查看
                      </button>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">温故</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">空闲自动温故</div>
                        <div className="text-meta text-ink3">
                          双游标兜底遗漏对话、整理记忆、检查 14 天待审衰减
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={reviewAuto}
                        size="md"
                        label="空闲自动温故"
                        onChange={() => setReviewAuto((v) => !v)}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3 text-meta">
                      <span className="font-medium text-ink">温故四步</span>
                      <span className="text-ink3">回看对话 · 记忆整理 · 想法孵化 · 联想</span>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">检索与分块</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">记忆检索</span>
                      <span className="tnum inline-flex items-center gap-1.5 text-meta text-ink3">
                        <span>最多 6 条 · 1600 tokens</span>
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">知识分块</span>
                      <span className="tnum inline-flex items-center gap-1.5 text-meta text-ink3">
                        <span>600 字 / 块 · 重叠 80 字</span>
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                      </span>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* 3b. 个人档案与表达规范子视图 */}
            {section === 'memory' && subview === 'style' && (
              <div className="flex flex-col gap-5">
                <div className="-mt-1 -ml-2 flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="返回"
                    onClick={() => onChangeSection('memory', null)}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-ink2 transition-colors duration-120 hover:bg-hover"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.65} />
                  </button>
                  <span className="text-ui text-ink2">偏好与记忆</span>
                  <span className="tnum ml-auto font-mono text-meta text-ink3">
                    v{profile.version}
                  </span>
                </div>

                {profileProposal.status === 'pending' && (
                  <section className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-ui font-semibold text-ink">
                        <AttentionDot tone="attn" />
                        <span>档案修改建议</span>
                      </span>
                      <span className="text-meta text-ink3">确认后写入全局档案并留存修订</span>
                    </div>
                    <div className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-surface p-3.5 text-meta">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-medium text-ink">{profileProposal.fieldLabel}</span>
                        <span className="tnum font-mono text-ink3">
                          基于 v{profileProposal.baseVersion}
                        </span>
                        <span className="text-ink3">{profileProposal.reason}</span>
                      </div>
                      <DiffBox
                        before={profileProposal.before}
                        after={profileProposal.after}
                        beforeLabel="原来"
                        afterLabel="改为"
                      />
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => onDecideProfileProposal('accept')}
                          className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                        >
                          采纳更新
                        </button>
                        <button
                          type="button"
                          onClick={() => onDecideProfileProposal('reject')}
                          className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                        >
                          忽略
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                <section className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-ui font-semibold text-ink">全局档案与偏好</span>
                      <span className="text-meta text-ink3">唯一事实源，系统提示直接生效</span>
                    </div>
                    <div
                      role="tablist"
                      aria-label="视图模式"
                      className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro"
                    >
                      {(
                        [
                          { value: 'preview' as const, label: '预览' },
                          { value: 'edit' as const, label: '编辑' },
                          { value: 'history' as const, label: '历史' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          role="tab"
                          aria-selected={editorMode === opt.value}
                          onClick={() => setEditorMode(opt.value)}
                          className={`h-6 cursor-pointer rounded px-2.5 transition-colors duration-120 ${
                            editorMode === opt.value
                              ? 'bg-surface font-medium text-ink shadow-seg'
                              : 'text-ink3 hover:bg-sel'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-[10px] border border-line bg-bg">
                    {editorMode === 'history' ? (
                      <div className="max-h-[280px] divide-y divide-line overflow-y-auto">
                        {profileRevisions.map((rev) => {
                          const isLatest = rev.version === profile.version
                          const preview = (rev.snapshot.rules || rev.snapshot.background)
                            .trim()
                            .replace(/\s+/g, ' ')
                          return (
                            <div
                              key={rev.id}
                              className="flex items-start justify-between gap-3 px-4 py-3 transition-colors duration-120 hover:bg-hover"
                            >
                              <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <div className="flex items-center gap-2 text-ui">
                                  <span className="tnum font-mono font-medium text-ink">
                                    v{rev.version}
                                  </span>
                                  <span className="text-meta text-ink2">{rev.action}</span>
                                  <span className="tnum text-meta text-ink3">{rev.time}</span>
                                </div>
                                <p className="m-0 text-meta text-ink2">{rev.reason}</p>
                                {preview && (
                                  <p className="m-0 truncate text-meta text-ink3">{preview}</p>
                                )}
                              </div>
                              {!isLatest && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onRollbackProfile(rev.id)
                                    setEditorMode('preview')
                                  }}
                                  className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                                >
                                  恢复此版
                                </button>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <>
                        <div className="divide-y divide-line">
                          <div className="flex flex-col">
                            <div className="flex items-center justify-between px-4 pt-3 pb-1">
                              <span className="text-ui font-medium text-ink">关于我</span>
                              <span className="text-meta text-ink3">
                                身份、团队与长期方向 · 仅开头注入
                              </span>
                            </div>
                            {editorMode === 'preview' ? (
                              <div className="max-h-[110px] overflow-y-auto px-4 py-2.5 text-ui leading-[1.65] text-ink">
                                {draftBackground.trim() || (
                                  <span className="text-ink3">
                                    未填写，切换「编辑」补充背景信息
                                  </span>
                                )}
                              </div>
                            ) : (
                              <textarea
                                aria-label="关于我"
                                rows={3}
                                value={draftBackground}
                                onChange={(e) => setDraftBackground(e.target.value)}
                                className="block w-full resize-none border-0 bg-transparent px-4 py-2.5 text-ui leading-[1.65] text-ink outline-none placeholder:text-ink3"
                              />
                            )}
                          </div>

                          <div className="flex flex-col">
                            <div className="flex items-center justify-between px-4 pt-3 pb-1">
                              <span className="text-ui font-medium text-ink">表达与协作规范</span>
                              <span
                                className={`tnum text-meta ${
                                  overRecommendedRules ? 'text-attn' : 'text-ink3'
                                }`}
                              >
                                {overRecommendedRules
                                  ? `当前 ${rulesChars} 字，建议精简到 600 字内`
                                  : '头尾双生效 · 建议 600 字内'}
                              </span>
                            </div>
                            {editorMode === 'preview' ? (
                              <div className="max-h-[140px] overflow-y-auto px-4 py-2.5 text-ui leading-[1.65] whitespace-pre-line text-ink">
                                {draftRules.trim() || (
                                  <span className="text-ink3">
                                    未设置，留空表示关闭全局表达规范
                                  </span>
                                )}
                              </div>
                            ) : (
                              <textarea
                                aria-label="表达与协作规范"
                                rows={4}
                                value={draftRules}
                                onChange={(e) => setDraftRules(e.target.value)}
                                className="block w-full resize-none border-0 bg-transparent px-4 py-2.5 text-ui leading-[1.65] text-ink outline-none placeholder:text-ink3"
                              />
                            )}
                          </div>
                        </div>

                        <div className="flex min-h-[34px] items-center justify-between gap-3 border-t border-line px-4 py-1.5 text-meta text-ink3">
                          <span className={overRecommendedTotal ? 'text-attn' : 'text-ink3'}>
                            {overRecommendedTotal
                              ? '总量超过建议 2000 字，仍可保存'
                              : editorMode === 'preview'
                                ? '只读预览'
                                : '支持 Markdown · 建议总量 2000 字内'}
                          </span>
                          <span className="tnum shrink-0">{totalChars} / 8000</span>
                        </div>
                      </>
                    )}
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="flex items-baseline justify-between gap-2 pb-1.5">
                    <span className="text-ui font-semibold text-ink">本机只读镜像</span>
                    <span className="text-meta text-ink3">外部工具可直接读取、复制或软链接</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-2.5">
                    <span className="min-w-0 truncate font-mono text-meta text-ink2">
                      {profile.mirrorPath}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <CopyButton
                        text="~/.ledge/profile.md"
                        label="复制位置"
                        copiedLabel="已复制"
                        size="sm"
                      />
                      <CopyButton
                        text='ln -s "~/.ledge/profile.md" ./LEDGE_PROFILE.md'
                        label="复制软链接命令"
                        copiedLabel="已复制命令"
                        size="sm"
                      />
                    </div>
                  </div>
                </section>

                {editorMode !== 'history' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={draftRules.trim() === DEFAULT_RULES}
                      onClick={() => {
                        setDraftRules(DEFAULT_RULES)
                        setEditorMode('edit')
                      }}
                      className="h-8 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-meta text-ink2 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-45"
                    >
                      恢复默认规范
                    </button>
                    <span className="flex-1" />
                    <button
                      type="button"
                      onClick={() => onChangeSection('memory', null)}
                      className="h-8 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-meta text-ink2 transition-colors duration-120 hover:bg-hover"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      disabled={!styleDirty || totalChars > 8000}
                      onClick={handleSaveStyle}
                      className="btn-primary h-8 cursor-pointer rounded-[7px] px-3.5 text-meta font-medium disabled:cursor-default disabled:opacity-45"
                    >
                      保存
                    </button>
                  </div>
                )}
              </div>
            )}

            {section === 'sync' && (
              <div className="flex flex-col gap-6">
                <section className="flex flex-col">
                  <div className="flex items-center justify-between gap-2 pb-1.5">
                    <span className="text-ui font-semibold text-ink">同步状态</span>
                    <button
                      type="button"
                      disabled={syncDemoState !== 'synced'}
                      onClick={() => {
                        setSyncDemoState('pending')
                        window.setTimeout(() => setSyncDemoState('syncing'), 750)
                        window.setTimeout(() => setSyncDemoState('synced'), 1900)
                      }}
                      className="btn-primary inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-meta font-medium disabled:cursor-default disabled:opacity-45"
                    >
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${syncDemoState === 'syncing' ? 'desk-spin' : ''}`}
                        strokeWidth={1.65}
                      />
                      {syncDemoState === 'syncing'
                        ? '同步中…'
                        : syncDemoState === 'pending'
                          ? '待同步…'
                          : '立即同步'}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-line py-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-ui font-medium text-ink">当前状态</span>
                      <span className="text-meta text-ink3">
                        上次同步：刚刚 · 同步完成后底栏呼吸灯自动隐藏
                      </span>
                    </div>
                    {syncDemoState === 'pending' ? (
                      <span className="tnum inline-flex shrink-0 items-center gap-1.5 text-meta text-warn">
                        <AttentionDot tone="pending" pulse />
                        待同步
                      </span>
                    ) : syncDemoState === 'syncing' ? (
                      <span className="tnum inline-flex shrink-0 items-center gap-1.5 text-meta text-ink2">
                        <AttentionDot tone="info" pulse speed="active" />
                        同步中
                      </span>
                    ) : (
                      <span className="tnum inline-flex shrink-0 items-center gap-1.5 text-meta text-ink2">
                        <AttentionDot tone="ok" />
                        已同步
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-line py-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-ui font-medium text-ink">设备与版本</span>
                      <span className="font-mono text-meta text-ink3">MacBook Pro · 版本 v1</span>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="flex items-center justify-between gap-2 pb-1.5">
                    <span className="text-ui font-semibold text-ink">连接与加密</span>
                    <a
                      href={withBase('docs/#sync')}
                      className="inline-flex h-7 items-center gap-1 rounded-[7px] px-2 text-meta text-ink2 transition-colors duration-120 hover:bg-hover"
                    >
                      同步教程
                      <ExternalLink className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                    </a>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-ui font-medium text-ink">
                        {syncDemoBackend === 's3' ? '对象存储 S3' : '自建 Sync Server'}
                      </span>
                      <span className="font-mono text-meta text-ink3">
                        {syncDemoBackend === 's3'
                          ? 'https://r2.example.com · ledge-personal/sync/'
                          : 'https://sync.example.com（SSE 秒级实时推送）'}
                      </span>
                    </div>
                    <div className="flex gap-0.5 rounded-[7px] bg-soft p-0.5 text-meta">
                      <button
                        type="button"
                        onClick={() => setSyncDemoBackend('s3')}
                        className={`h-[22px] cursor-pointer rounded-[5px] px-2 transition-colors duration-120 ${
                          syncDemoBackend === 's3'
                            ? 'bg-surface font-medium text-ink shadow-seg'
                            : 'text-ink3 hover:bg-hover'
                        }`}
                      >
                        S3 直连
                      </button>
                      <button
                        type="button"
                        onClick={() => setSyncDemoBackend('server')}
                        className={`h-[22px] cursor-pointer rounded-[5px] px-2 transition-colors duration-120 ${
                          syncDemoBackend === 'server'
                            ? 'bg-surface font-medium text-ink shadow-seg'
                            : 'text-ink3 hover:bg-hover'
                        }`}
                      >
                        Sync Server
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-line py-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-ui font-medium text-ink">加密模式</span>
                      <span className="text-meta text-ink3">
                        端到端加密 · 离开本机前以 LGRK1 恢复密钥经 AES-256-GCM 加密
                      </span>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-meta text-ink2">
                      <AttentionDot tone="ok" />
                      端到端加密
                    </span>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-1.5 text-ui font-semibold text-ink">新设备接入</div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-3">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-ui font-medium text-ink">单串配置码与密码管理器</span>
                      <span className="text-meta text-ink3">
                        支持导出 LGSYNC1 配置码一键粘贴，或通过 /vault 存入苹果密码与 1Password
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

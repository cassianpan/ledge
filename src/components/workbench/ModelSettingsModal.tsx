import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Cloud,
  Cpu,
  Database,
  ExternalLink,
  Globe,
  Layers,
  PencilLine,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Trash2,
  X,
} from 'lucide-react'
import { type SubmitEvent, useEffect, useState } from 'react'
import { SITE_META, withBase } from '../../data/site'
import { CopyButton } from '../CopyButton'
import {
  clampEffortLevel,
  type DemoModelItem,
  type DemoProviderItem,
  EFFORT_LEVELS,
  type EffortLevel,
  effortDisabledTip,
  IMAGE_ASPECT_RATIO_OPTIONS,
  type ImageAspectRatio,
  NATIVE_SEARCH_PRIORITY_OPTIONS,
  type NativeSearchPriority,
  type PermissionLevel,
  PROVIDER_PRESETS,
  PROVIDER_PROTOCOL_DESCS,
  PROVIDER_PROTOCOL_LABELS,
  type ProfileProposalItem,
  type ProfileRevisionItem,
  type ProfileState,
  type ProviderProtocol,
  SUGGESTED_IMAGE_MODELS,
  type SettingsSection,
  type SettingsSubview,
} from './data'
import { AttentionDot, DiffBox, ToggleSwitch } from './primitives'
import { type SiteStyle, type SiteTheme, useSiteAppearance } from './theme'

export type { EffortLevel, NativeSearchPriority, PermissionLevel }

const PROTOCOL_OPTIONS: readonly { value: ProviderProtocol; label: string }[] = [
  { value: 'openai-chat', label: PROVIDER_PROTOCOL_LABELS['openai-chat'] },
  { value: 'openai-responses', label: PROVIDER_PROTOCOL_LABELS['openai-responses'] },
  { value: 'anthropic', label: PROVIDER_PROTOCOL_LABELS.anthropic },
  { value: 'gemini', label: PROVIDER_PROTOCOL_LABELS.gemini },
]

function normalizeAllowedSite(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      return parsed.host.toLowerCase() || null
    } catch {
      return null
    }
  }
  const host = trimmed.split('/')[0]?.trim().toLowerCase() ?? ''
  return host || null
}

function encodeTarget(providerId: string, modelId: string): string {
  return `${providerId}::${modelId}`
}

function decodeTarget(raw: string): { providerId: string; modelId: string } | null {
  const idx = raw.indexOf('::')
  if (idx <= 0 || idx === raw.length - 2) return null
  return { providerId: raw.slice(0, idx), modelId: raw.slice(idx + 2) }
}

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
export const INITIAL_ALLOWED_DIRS = ['~/projects/ledge-app', '~/Documents/specs'] as const

function normalizeAllowedDir(raw: string): string | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const collapsed = trimmed.replace(/\/{2,}/g, '/')
  return collapsed.length > 1 ? collapsed.replace(/\/+$/, '') : collapsed
}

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
  providers: DemoProviderItem[]
  defaultProviderId: string
  defaultModel: string
  onChangeDefaultTarget: (providerId: string, modelId: string) => void
  onToggleProvider: (providerId: string) => void
  onSaveProvider: (
    providerId: string | 'new',
    input: { name: string; protocol: ProviderProtocol; baseUrl: string; model: string },
  ) => void
  onDeleteProvider: (providerId: string) => void
  onUpdateModel: (
    providerId: string,
    modelId: string,
    patch: Partial<DemoModelItem>,
  ) => void
  defaultEffort: EffortLevel
  onChangeEffort: (effort: EffortLevel) => void
  defaultPermission: PermissionLevel
  onChangePermission: (perm: PermissionLevel) => void
  imageGenEnabled: boolean
  onToggleImageGen: () => void
  imageGenProviderId: string | null
  imageGenModel: string
  onChangeImageGenTarget: (providerId: string | null, model: string) => void
  imageGenAspectRatio: ImageAspectRatio
  onChangeImageGenAspectRatio: (ratio: ImageAspectRatio) => void
  embeddingPreset: 'ollama' | 'lmstudio'
  onChangeEmbeddingPreset: (preset: 'ollama' | 'lmstudio') => void
  nativeSearchEnabled: boolean
  onToggleNativeSearch: () => void
  nativeSearchPriority: NativeSearchPriority
  onChangeNativeSearchPriority: (priority: NativeSearchPriority) => void
  nativeSearchTarget: string
  onChangeNativeSearchTarget: (target: string) => void
  webSearchPreset: WebSearchPresetId
  onChangeWebSearchPreset: (preset: WebSearchPresetId) => void
  webSearchEnabled: boolean
  onToggleWebSearch: () => void
  webExtractMode: WebExtractMode
  onChangeWebExtractMode: (mode: WebExtractMode) => void
  allowedSites: string[]
  onAddAllowedSite: (site: string) => void
  onRemoveAllowedSite: (site: string) => void
  onRestoreAllowedSites: () => void
  allowedDirs: string[]
  onAddAllowedDir: (dir: string) => void
  onRemoveAllowedDir: (dir: string) => void
  onRestoreAllowedDirs: () => void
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
  providers,
  defaultProviderId,
  defaultModel,
  onChangeDefaultTarget,
  onToggleProvider,
  onSaveProvider,
  onDeleteProvider,
  onUpdateModel,
  defaultEffort,
  onChangeEffort,
  defaultPermission,
  onChangePermission,
  imageGenEnabled,
  onToggleImageGen,
  imageGenProviderId,
  imageGenModel,
  onChangeImageGenTarget,
  imageGenAspectRatio,
  onChangeImageGenAspectRatio,
  embeddingPreset,
  onChangeEmbeddingPreset,
  nativeSearchEnabled,
  onToggleNativeSearch,
  nativeSearchPriority,
  onChangeNativeSearchPriority,
  nativeSearchTarget,
  onChangeNativeSearchTarget,
  webSearchPreset,
  onChangeWebSearchPreset,
  webSearchEnabled,
  onToggleWebSearch,
  webExtractMode,
  onChangeWebExtractMode,
  allowedSites,
  onAddAllowedSite,
  onRemoveAllowedSite,
  onRestoreAllowedSites,
  allowedDirs,
  onAddAllowedDir,
  onRemoveAllowedDir,
  onRestoreAllowedDirs,
  cookiesCleared,
  onClearCookies,
  onClose,
}: ModelSettingsModalProps) {
  const { theme, style, setTheme, setStyle } = useSiteAppearance()
  const [pulling, setPulling] = useState(false)
  const [pulledNotice, setPulledNotice] = useState<string | null>(null)
  const [selectedProviderId, setSelectedProviderId] = useState<string>(defaultProviderId)
  const [modelSearch, setModelSearch] = useState('')
  const [siteDraft, setSiteDraft] = useState('')
  const [siteSearch, setSiteSearch] = useState('')
  const [dirDraft, setDirDraft] = useState('')
  const [dirSearch, setDirSearch] = useState('')

  // 供应商编辑器状态（8 种厂商预设，接口格式折叠在高级项中）
  const [editingProviderId, setEditingProviderId] = useState<string | 'new' | null>(null)
  const [editorPresetId, setEditorPresetId] = useState<string>('openai')
  const [editorName, setEditorName] = useState('OpenAI')
  const [editorProtocol, setEditorProtocol] = useState<ProviderProtocol>('openai-chat')
  const [editorBaseUrl, setEditorBaseUrl] = useState('https://api.openai.com/v1')
  const [editorApiKey, setEditorApiKey] = useState('')
  const [editorModel, setEditorModel] = useState('gpt-5.2')
  const [editorPullNote, setEditorPullNote] = useState<string | null>(null)
  const [editorAdvancedOpen, setEditorAdvancedOpen] = useState(false)

  const [devMode, setDevMode] = useState(true)
  const [contentScrolled, setContentScrolled] = useState(false)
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

  useEffect(() => {
    if (section !== 'model') setEditingProviderId(null)
    setContentScrolled(false)
  }, [section, subview])

  useEffect(() => {
    if (!editingProviderId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setEditingProviderId(null)
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [editingProviderId])

  function openProviderEditor(id: string | 'new') {
    setEditorPullNote(null)
    setEditorApiKey('')
    setEditorAdvancedOpen(false)
    if (id === 'new') {
      const preset = PROVIDER_PRESETS[0]!
      setEditingProviderId('new')
      setEditorPresetId(preset.id)
      setEditorName(preset.defaultName ?? preset.label)
      setEditorProtocol(preset.protocol)
      setEditorBaseUrl(preset.baseUrl)
      setEditorModel(preset.sampleModels[0] ?? 'gpt-5.2')
      return
    }
    const found = providers.find((p) => p.id === id)
    if (!found) return
    setEditingProviderId(found.id)
    setEditorPresetId('custom')
    setEditorName(found.name)
    setEditorProtocol(found.protocol)
    setEditorBaseUrl(found.baseUrl)
    setEditorModel(found.models.find((m) => m.enabled)?.id ?? found.models[0]?.id ?? '')
  }

  function pickEditorPreset(presetId: string) {
    const preset = PROVIDER_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    setEditorPresetId(preset.id)
    setEditorName(preset.defaultName ?? preset.label)
    setEditorProtocol(preset.protocol)
    setEditorBaseUrl(preset.baseUrl)
    setEditorModel(preset.sampleModels[0] ?? '')
    setEditorPullNote(null)
    setEditorAdvancedOpen(preset.id === 'custom')
  }

  function handleSaveProviderForm(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingProviderId) return
    const trimmedName = editorName.trim()
    const trimmedUrl = editorBaseUrl.trim()
    const trimmedModel = editorModel.trim()
    if (!trimmedName || !trimmedUrl || !trimmedModel) return
    onSaveProvider(editingProviderId, {
      name: trimmedName,
      protocol: editorProtocol,
      baseUrl: trimmedUrl,
      model: trimmedModel,
    })
    setEditingProviderId(null)
  }

  const activeListProvider =
    providers.find((p) => p.id === selectedProviderId) ??
    providers.find((p) => p.id === defaultProviderId) ??
    providers[0]

  const providersWithVisibleModels = providers.filter(
    (p) => p.enabled && p.models.some((m) => m.enabled),
  )
  const selectableTargets = providersWithVisibleModels.flatMap((p) =>
    p.models
      .filter((m) => m.enabled)
      .map((m) => ({
        providerId: p.id,
        providerName: p.name,
        model: m,
        value: encodeTarget(p.id, m.id),
        label: providersWithVisibleModels.length > 1 ? `${p.name} · ${m.id}` : m.id,
      })),
  )

  const currentDefaultTarget =
    selectableTargets.find(
      (t) => t.providerId === defaultProviderId && t.model.id === defaultModel,
    ) ?? null
  const hasEnabledTargets = selectableTargets.length > 0
  const defaultSupportedEfforts = currentDefaultTarget
    ? currentDefaultTarget.model.supportedEfforts
    : []
  const displayedDefaultEffort = hasEnabledTargets
    ? clampEffortLevel(defaultEffort, defaultSupportedEfforts)
    : '关'

  const searchQuery = modelSearch.trim().toLowerCase()
  const filteredProviderModels = activeListProvider
    ? searchQuery
      ? activeListProvider.models.filter((m) => m.id.toLowerCase().includes(searchQuery))
      : activeListProvider.models
    : []

  const siteQuery = siteSearch.trim().toLowerCase()
  const filteredAllowedSites =
    allowedSites.length > 5 && siteQuery
      ? allowedSites.filter((site) => site.toLowerCase().includes(siteQuery))
      : allowedSites

  function handleAddAllowedSiteSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = normalizeAllowedSite(siteDraft)
    if (!normalized) return
    if (!allowedSites.some((s) => s.toLowerCase() === normalized)) {
      onAddAllowedSite(normalized)
    }
    setSiteDraft('')
  }

  const dirQuery = dirSearch.trim().toLowerCase()
  const filteredAllowedDirs =
    allowedDirs.length > 5 && dirQuery
      ? allowedDirs.filter((dir) => dir.toLowerCase().includes(dirQuery))
      : allowedDirs

  function handleAddAllowedDirSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalized = normalizeAllowedDir(dirDraft)
    if (!normalized) return
    if (!allowedDirs.some((d) => (normalizeAllowedDir(d) ?? d) === normalized)) {
      onAddAllowedDir(normalized)
    }
    setDirDraft('')
  }

  function handlePull() {
    if (pulling || !activeListProvider) return
    setPulling(true)
    const count = activeListProvider.models.length
    window.setTimeout(() => {
      setPulling(false)
      setPulledNotice(`已刷新 ${count} 个对话模型（已过滤 4 个非对话模型）`)
    }, 450)
  }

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

  const activeSearchPreset =
    WEB_SEARCH_PRESETS.find((p) => p.id === webSearchPreset) ?? WEB_SEARCH_PRESETS[0]!

  const headerTitle =
    section === 'general'
      ? '通用'
      : section === 'storage'
        ? '存储与数据'
        : section === 'model'
          ? '模型与网关'
          : section === 'web'
            ? '联网与接入'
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
        if (editingProviderId) setEditingProviderId(null)
        else if (subview) onChangeSection(section, null)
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
              { id: 'storage' as const, label: '存储与数据', icon: Database },
              { id: 'model' as const, label: '模型与网关', icon: Cpu },
              { id: 'web' as const, label: '联网与接入', icon: Globe },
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
          <div
            className={`flex h-[54px] shrink-0 items-center justify-between border-b pr-[18px] pl-7 transition-colors duration-[140ms] ${
              contentScrolled ? 'border-line' : 'border-transparent'
            }`}
          >
            <h4 className="m-0 flex-1 text-section font-semibold tracking-[-0.01em] text-ink">
              {headerTitle}
            </h4>
            <div className="flex items-center gap-1.5">
              {/* 窄屏兜底标签切换 */}
              <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro sm:hidden">
                {(
                  [
                    { id: 'general' as const, label: '通用' },
                    { id: 'storage' as const, label: '存储' },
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

          <div
            onScroll={(e) => {
              const next = e.currentTarget.scrollTop > 4
              if (next !== contentScrolled) setContentScrolled(next)
            }}
            className="scroll-fade-y flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-7 pt-1 pb-7 text-ui"
          >
            {/* 1. 通用页：仅保留高频个人资料与外观与界面风格 */}
            {section === 'general' && subview === null && (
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

              </>
            )}

            {/* 1.2 存储与数据页：本机存储占用分段长条 → 浏览数据 → 运行记录 → 开发者 */}
            {section === 'storage' && subview === null && (
              <>
                <section className="flex flex-col">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-ui font-semibold text-ink">本机存储占用</span>
                    <span className="tnum text-meta font-medium text-ink2">总计 128.4 MB</span>
                  </div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex flex-col gap-3 py-3.5">
                      <div
                        role="img"
                        aria-label="本机存储占用 128.4 MB：数据库 18.2 MB，知识库附件 19.0 MB，聊天附件 12.3 MB，备份 36.0 MB，浏览缓存 40.1 MB，其他 2.8 MB"
                        className="flex h-[7px] w-full gap-[1.5px] overflow-hidden rounded-full bg-line"
                      >
                        {[
                          { key: 'db', label: '数据库', mb: 18.2, cls: 'bg-storage-database' },
                          { key: 'kb', label: '知识库附件', mb: 19.0, cls: 'bg-storage-knowledge' },
                          { key: 'att', label: '聊天附件', mb: 12.3, cls: 'bg-storage-attachments' },
                          { key: 'bak', label: '备份', mb: 36.0, cls: 'bg-storage-backups' },
                          { key: 'cache', label: '浏览缓存', mb: 40.1, cls: 'bg-storage-browser' },
                          { key: 'other', label: '其他', mb: 2.8, cls: 'bg-storage-other' },
                        ].map((seg) => (
                          <span
                            key={seg.key}
                            title={`${seg.label} · ${seg.mb} MB`}
                            className={`h-full first:rounded-l-full last:rounded-r-full ${seg.cls}`}
                            style={{ flexGrow: seg.mb, flexBasis: 0, minWidth: 2 }}
                          />
                        ))}
                      </div>
                      <div className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                        {[
                          { key: 'db', label: '数据库', val: '18.2 MB', pct: '14%', cls: 'bg-storage-database' },
                          { key: 'kb', label: '知识库附件', val: '19.0 MB', pct: '15%', cls: 'bg-storage-knowledge' },
                          { key: 'att', label: '聊天附件', val: '12.3 MB', pct: '10%', cls: 'bg-storage-attachments' },
                          { key: 'bak', label: '备份', val: '36.0 MB', pct: '28%', cls: 'bg-storage-backups' },
                          { key: 'cache', label: '浏览缓存', val: '40.1 MB', pct: '31%', cls: 'bg-storage-browser' },
                          { key: 'other', label: '其他', val: '2.8 MB', pct: '2%', cls: 'bg-storage-other' },
                        ].map((item) => (
                          <div key={item.key} className="flex items-center justify-between gap-3 text-meta">
                            <span className="inline-flex min-w-0 items-center gap-2">
                              <span className={`size-2 shrink-0 rounded-[2px] ${item.cls}`} />
                              <span className="truncate text-ink2">{item.label}</span>
                            </span>
                            <span className="tnum inline-flex shrink-0 items-center gap-2">
                              <span className="font-medium text-ink">{item.val}</span>
                              <span className="w-8 text-right text-ink3">{item.pct}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                      <p className="m-0 text-micro text-ink3">
                        数据库含对话、记忆、知识与运行记录；其他包含登录态、扩展与日志等文件。
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">数据目录</div>
                        <div className="truncate font-mono text-meta text-ink3">
                          ~/Library/Application Support/Ledge
                        </div>
                      </div>
                      <span className="shrink-0 text-micro text-ink3">本机 SQLite</span>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">浏览数据（侧边浏览器）</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">清理浏览缓存</div>
                        <div className="text-meta text-ink3">仅清缓存，保留侧边浏览器登录态</div>
                      </div>
                      <button
                        type="button"
                        className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                      >
                        清理浏览缓存
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">登录态与站点数据</div>
                        <div className="text-micro text-ink3">
                          同时清除侧边浏览器登录态与站点本地数据，不影响系统浏览器与已存知识
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        {cookiesCleared && <span className="text-micro text-ink3">已清除</span>}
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

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">运行记录</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between py-3 text-meta">
                      <span className="text-ink2">保留天数</span>
                      <span className="tnum text-ink3">30 天</span>
                    </div>
                    <div className="flex items-center justify-between py-3 text-meta">
                      <span className="text-ink2">清空运行记录（不影响对话、记忆与知识库）</span>
                      <button
                        type="button"
                        className="h-7 cursor-pointer rounded-[7px] bg-danger-soft px-2.5 text-micro font-medium text-danger-ink transition-colors duration-120 hover:bg-sel"
                      >
                        清空…
                      </button>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="border-t border-line py-2">
                    <button
                      type="button"
                      aria-expanded={runsDisclosureOpen}
                      onClick={() => setRunsDisclosureOpen((v) => !v)}
                      className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[7px] px-1 text-left transition-colors duration-120 hover:bg-hover"
                    >
                      <span className="font-medium text-ink">开发者</span>
                      <span className="inline-flex items-center gap-1.5 text-meta text-ink3">
                        <span>{devMode ? '已开启' : '已关闭'}</span>
                        {runsDisclosureOpen ? (
                          <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.65} />
                        )}
                      </span>
                    </button>
                    {runsDisclosureOpen && (
                      <div className="mt-1 ml-2 flex flex-col divide-y divide-line border-l border-line pl-4">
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
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}

            {/* 1b. 长期可信目录二级子视图 */}
            {section === 'web' && subview === 'allowed-dirs' && (
              <div className="flex flex-col gap-5">
                <div className="-mt-1 -ml-2 flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="返回联网与接入"
                    onClick={() => {
                      setDirDraft('')
                      setDirSearch('')
                      onChangeSection('web', null)
                    }}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] pr-2 pl-1 text-ui text-ink2 transition-colors duration-120 hover:bg-hover"
                  >
                    <ChevronLeft className="h-4 w-4 text-ink3" strokeWidth={1.75} />
                    <span>联网与接入</span>
                  </button>
                  <span className="tnum ml-auto text-meta text-ink3">
                    {allowedDirs.length} 个目录
                  </span>
                </div>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">长期可信目录</div>
                  <div className="border-t border-line">
                    <p className="m-0 py-2.5 text-meta text-ink3">
                      对话读取下列目录及其子目录内文件时免弹窗确认，仅存于本机；系统根目录、家目录与敏感目录不可添加。
                    </p>

                    <form
                      onSubmit={handleAddAllowedDirSubmit}
                      className="flex items-center gap-2 pb-3"
                    >
                      <input
                        type="text"
                        aria-label="添加目录"
                        value={dirDraft}
                        onChange={(e) => setDirDraft(e.target.value)}
                        placeholder="输入本机目录路径，例如 ~/projects/app"
                        className="h-8 min-w-0 flex-1 rounded-[8px] border border-line2 bg-soft px-2.5 font-mono text-meta text-ink placeholder:font-sans placeholder:text-ink4"
                      />
                      <button
                        type="submit"
                        disabled={!dirDraft.trim()}
                        className="btn-primary h-8 shrink-0 cursor-pointer rounded-[8px] px-3 text-meta font-medium disabled:cursor-default disabled:opacity-45"
                      >
                        添加
                      </button>
                    </form>

                    {allowedDirs.length > 5 && (
                      <div className="border-t border-line py-2.5">
                        <div className="relative flex items-center">
                          <Search
                            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink4"
                            strokeWidth={1.65}
                          />
                          <input
                            type="text"
                            aria-label="搜索目录"
                            value={dirSearch}
                            onChange={(e) => setDirSearch(e.target.value)}
                            placeholder="搜索目录…"
                            className="h-8 w-full rounded-[8px] border border-line bg-soft pr-3 pl-8 text-meta text-ink placeholder:text-ink4"
                          />
                        </div>
                      </div>
                    )}

                    <div className="divide-y divide-line border-t border-line">
                      {allowedDirs.length === 0 ? (
                        <div className="flex items-center justify-between py-3 text-meta text-ink3">
                          <span>暂无长期可信目录</span>
                          <button
                            type="button"
                            onClick={onRestoreAllowedDirs}
                            className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                          >
                            恢复示例
                          </button>
                        </div>
                      ) : filteredAllowedDirs.length === 0 ? (
                        <div className="py-4 text-center text-meta text-ink3">没有匹配的目录</div>
                      ) : (
                        filteredAllowedDirs.map((dir) => (
                          <div
                            key={dir}
                            className="flex items-center justify-between gap-3 py-2.5 font-mono text-meta text-ink"
                          >
                            <span className="truncate">{dir}</span>
                            <button
                              type="button"
                              aria-label={`移除 ${dir}`}
                              onClick={() => onRemoveAllowedDir(dir)}
                              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-danger-soft"
                            >
                              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.65} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* 2. 模型与网关页 */}
            {section === 'model' && editingProviderId !== null && (
              <form onSubmit={handleSaveProviderForm} className="flex flex-col gap-5">
                <div className="-mt-1 -ml-2 flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="返回接入点"
                    onClick={() => setEditingProviderId(null)}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-ink2 transition-colors duration-120 hover:bg-hover"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.65} />
                  </button>
                  <span className="text-ui text-ink2">接入点</span>
                </div>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">
                    {editingProviderId === 'new'
                      ? '添加模型供应商'
                      : `编辑供应商 · ${editorName || '未命名'}`}
                  </div>
                  <div className="divide-y divide-line border-t border-line">
                    {editingProviderId === 'new' && (
                      <div className="flex flex-col gap-2 py-3">
                        <span className="font-medium text-ink">厂商预设</span>
                        <div className="flex flex-wrap gap-1.5">
                          {PROVIDER_PRESETS.map((preset) => {
                            const active = editorPresetId === preset.id
                            return (
                              <button
                                key={preset.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => pickEditorPreset(preset.id)}
                                className={`inline-flex h-7 cursor-pointer items-center rounded-[7px] px-2.5 text-meta transition-colors duration-120 ${
                                  active
                                    ? 'bg-sel font-medium text-ink ring-1 ring-inset ring-line2'
                                    : 'bg-soft text-ink2 hover:bg-sel'
                                }`}
                              >
                                {preset.label}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">名称</div>
                        <div className="text-micro text-ink3">显示在聊天模型菜单分组中</div>
                      </div>
                      <input
                        aria-label="供应商名称"
                        type="text"
                        required
                        value={editorName}
                        onChange={(e) => setEditorName(e.target.value)}
                        placeholder="例如 OpenAI、DeepSeek、本地代理"
                        className="h-8 w-[290px] max-w-full rounded-[8px] border border-line2 bg-soft px-2.5 text-ui text-ink"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">地址</div>
                        <div className="text-micro text-ink3">
                          接口地址，例如 https://api.openai.com/v1 或 http://127.0.0.1:3425
                        </div>
                      </div>
                      <input
                        aria-label="接口地址"
                        type="text"
                        required
                        value={editorBaseUrl}
                        onChange={(e) => setEditorBaseUrl(e.target.value)}
                        placeholder="https://api.openai.com/v1 或 http://127.0.0.1:3425"
                        className="h-8 w-[290px] max-w-full rounded-[8px] border border-line2 bg-soft px-2.5 font-mono text-meta text-ink placeholder:font-sans"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">API key</div>
                        <div className="text-micro text-ink3">
                          仅存 macOS 系统钥匙串，本地代理可留空
                        </div>
                      </div>
                      <input
                        aria-label="API key"
                        type="password"
                        value={editorApiKey}
                        onChange={(e) => setEditorApiKey(e.target.value)}
                        placeholder={
                          editingProviderId === 'new' ? 'sk-…' : '已保存，留空表示保持原密钥'
                        }
                        className="h-8 w-[290px] max-w-full rounded-[8px] border border-line2 bg-soft px-2.5 font-mono text-meta text-ink placeholder:font-sans"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">对话模型</div>
                        <div className="text-micro text-ink3">
                          {editorPullNote ?? '可拉取列表自动过滤非对话模型，或手动填写'}
                        </div>
                      </div>
                      <div className="flex w-[290px] max-w-full items-center gap-1.5">
                        <input
                          aria-label="对话模型"
                          type="text"
                          required
                          value={editorModel}
                          onChange={(e) => setEditorModel(e.target.value)}
                          placeholder="gpt-5.2"
                          className="h-8 min-w-0 flex-1 rounded-[8px] border border-line2 bg-soft px-2.5 font-mono text-meta text-ink placeholder:font-sans"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const preset =
                              PROVIDER_PRESETS.find((p) => p.id === editorPresetId) ??
                              PROVIDER_PRESETS[0]!
                            const firstModel = preset.sampleModels[0] ?? 'gpt-5.2'
                            if (!editorModel.trim()) setEditorModel(firstModel)
                            setEditorPullNote(
                              `已获取 ${preset.sampleModels.length} 个对话模型（已过滤 4 个非对话模型）`,
                            )
                          }}
                          className="h-8 shrink-0 cursor-pointer rounded-[8px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                        >
                          拉取列表
                        </button>
                      </div>
                    </div>

                    <div className="py-2">
                      <button
                        type="button"
                        aria-expanded={editorAdvancedOpen}
                        onClick={() => setEditorAdvancedOpen((v) => !v)}
                        className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[7px] px-1 text-left transition-colors duration-120 hover:bg-hover"
                      >
                        <span className="font-medium text-ink">高级</span>
                        <span className="inline-flex items-center gap-1.5 text-meta text-ink3">
                          <span>{PROVIDER_PROTOCOL_LABELS[editorProtocol]}</span>
                          {editorAdvancedOpen ? (
                            <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.65} />
                          )}
                        </span>
                      </button>
                      {editorAdvancedOpen && (
                        <div className="mt-1 ml-2 border-l border-line pl-4">
                          <div className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                            <div className="min-w-0 flex-1">
                              <div className="font-medium text-ink">接口格式</div>
                              <div className="text-micro text-ink3">
                                {PROVIDER_PROTOCOL_DESCS[editorProtocol]}
                              </div>
                            </div>
                            <div className="relative w-[274px] max-w-full">
                              <select
                                aria-label="接口格式"
                                value={editorProtocol}
                                onChange={(e) =>
                                  setEditorProtocol(e.target.value as ProviderProtocol)
                                }
                                className="h-8 w-full cursor-pointer appearance-none rounded-[8px] border border-line2 bg-bg pr-7 pl-2.5 text-ui text-ink"
                              >
                                {PROTOCOL_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <ChevronsUpDown
                                className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-ink3"
                                strokeWidth={1.65}
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </section>

                <div className="flex items-center gap-2">
                  {editingProviderId !== 'new' && providers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProvider(editingProviderId)
                        setEditingProviderId(null)
                      }}
                      className="h-8 cursor-pointer rounded-[7px] bg-danger-soft px-3 text-meta font-medium text-danger-ink transition-colors duration-120 hover:bg-sel"
                    >
                      删除
                    </button>
                  )}
                  <span className="flex-1" />
                  <button
                    type="button"
                    onClick={() => setEditingProviderId(null)}
                    className="h-8 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-meta text-ink2 transition-colors duration-120 hover:bg-hover"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="btn-primary h-8 cursor-pointer rounded-[7px] px-3.5 text-meta font-medium"
                  >
                    保存
                  </button>
                </div>
              </form>
            )}

            {section === 'model' && editingProviderId === null && (
              <>
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">接入点</div>
                  <div className="divide-y divide-line border-t border-line">
                    {providers.map((provider) => {
                      const visibleCount = provider.models.filter((m) => m.enabled).length
                      return (
                        <div
                          key={provider.id}
                          className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="font-medium text-ink">{provider.name}</div>
                            <div className="truncate font-mono text-micro text-ink3">
                              {provider.baseUrl}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {!provider.enabled ? (
                              <span className="text-micro text-ink3">已停用</span>
                            ) : (
                              <span className="tnum inline-flex items-center gap-1.5 text-micro text-ok">
                                <AttentionDot tone="ok" />
                                <span>已连接 · {visibleCount} 个模型</span>
                              </span>
                            )}
                            <ToggleSwitch
                              checked={provider.enabled}
                              size="sm"
                              label={`启用 ${provider.name}`}
                              onChange={() => onToggleProvider(provider.id)}
                            />
                            <button
                              type="button"
                              aria-label={`编辑 ${provider.name}`}
                              onClick={() => openProviderEditor(provider.id)}
                              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
                            >
                              <PencilLine className="h-3.5 w-3.5" strokeWidth={1.65} />
                            </button>
                          </div>
                        </div>
                      )
                    })}

                    <button
                      type="button"
                      onClick={() => openProviderEditor('new')}
                      className="flex h-10 w-full cursor-pointer items-center gap-2 px-1 text-left text-meta text-ink2 transition-colors duration-120 hover:bg-hover"
                    >
                      <Plus className="h-3.5 w-3.5 text-ink3" strokeWidth={1.7} />
                      <span>添加供应商</span>
                    </button>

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
                  <div className="pb-2 text-ui font-semibold text-ink">默认对话配置</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <div className="font-medium text-ink">默认模型</div>
                        <div className="text-micro text-ink3">新对话默认使用的模型</div>
                      </div>
                      <div className="relative max-w-[260px]">
                        <select
                          aria-label="默认模型"
                          disabled={!hasEnabledTargets}
                          value={currentDefaultTarget ? currentDefaultTarget.value : ''}
                          onChange={(e) => {
                            const decoded = decodeTarget(e.target.value)
                            if (decoded) onChangeDefaultTarget(decoded.providerId, decoded.modelId)
                          }}
                          className="h-7 w-full cursor-pointer appearance-none rounded-[7px] border border-line2 bg-bg pr-7 pl-2.5 font-mono text-micro text-ink disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {!hasEnabledTargets ? (
                            <option value="">暂无可用模型</option>
                          ) : (
                            selectableTargets.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))
                          )}
                        </select>
                        <ChevronsUpDown
                          className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-ink3"
                          strokeWidth={1.65}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <div className="font-medium text-ink">默认思考强度</div>
                        <div className="text-micro text-ink3">
                          按模型各自记住上次选用的档位，互不覆盖
                        </div>
                      </div>
                      <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {EFFORT_LEVELS.map((lvl) => {
                          const supported =
                            hasEnabledTargets && defaultSupportedEfforts.includes(lvl)
                          const tip = hasEnabledTargets
                            ? effortDisabledTip(lvl, defaultSupportedEfforts)
                            : '请先启用至少一个供应商并勾选模型'
                          return (
                            <button
                              key={lvl}
                              type="button"
                              disabled={!supported}
                              title={tip}
                              onClick={() => onChangeEffort(lvl)}
                              className={`h-6 rounded px-2.5 transition-colors duration-120 ${
                                !supported
                                  ? 'cursor-not-allowed text-ink4 opacity-40'
                                  : displayedDefaultEffort === lvl
                                    ? 'cursor-pointer bg-surface font-medium text-ink shadow-seg'
                                    : 'cursor-pointer text-ink3 hover:bg-sel'
                              }`}
                            >
                              {lvl}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <div className="font-medium text-ink">工具执行权限</div>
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
                  </div>
                </section>

                {/* M55 图片生成配置区块（默认生图供应商、模型与画幅比例） */}
                {(() => {
                  const eligibleImageProviders = providers.filter(
                    (p) => p.enabled && p.protocol !== 'anthropic',
                  )
                  const selectedImgProvider = imageGenProviderId
                    ? eligibleImageProviders.find((p) => p.id === imageGenProviderId)
                    : undefined
                  const imageModelCandidates = selectedImgProvider
                    ? Array.from(
                        new Set([
                          ...(SUGGESTED_IMAGE_MODELS[selectedImgProvider.protocol] ?? []),
                          ...selectedImgProvider.models.map((m) => m.id),
                        ]),
                      )
                    : []
                  const activeImageModel =
                    selectedImgProvider && imageModelCandidates.includes(imageGenModel)
                      ? imageGenModel
                      : (imageModelCandidates[0] ?? '')

                  return (
                    <section className="flex flex-col">
                      <div className="pb-2">
                        <div className="text-ui font-semibold text-ink">图片生成</div>
                        <div className="text-micro text-ink3">
                          为纯文本对话模型提供生图与改图能力，每次生成前都会先经你确认
                        </div>
                      </div>
                      <div className="divide-y divide-line border-t border-line">
                        <div className="flex items-center justify-between gap-4 py-3">
                          <div className="min-w-0">
                            <div className="font-medium text-ink">启用图片生成工具</div>
                            <div className="text-micro text-ink3">
                              关闭后不提供生图工具；原生支持出图的模型仍可在对话中直接出图
                            </div>
                          </div>
                          <ToggleSwitch
                            checked={imageGenEnabled}
                            size="md"
                            label="启用图片生成工具"
                            onChange={onToggleImageGen}
                          />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                          <div className="min-w-0">
                            <div className="font-medium text-ink">默认生图供应商</div>
                            <div className="text-micro text-ink3">
                              支持 OpenAI（Responses / Images）与 Google Gemini 协议供应商
                            </div>
                          </div>
                          <div className="relative max-w-[220px]">
                            <select
                              aria-label="默认生图供应商"
                              disabled={!imageGenEnabled || eligibleImageProviders.length === 0}
                              value={selectedImgProvider ? selectedImgProvider.id : '__unset__'}
                              onChange={(e) => {
                                const val = e.target.value
                                if (val === '__unset__') {
                                  onChangeImageGenTarget(null, '')
                                  return
                                }
                                const nextProv = eligibleImageProviders.find((p) => p.id === val)
                                const firstModel = nextProv
                                  ? (SUGGESTED_IMAGE_MODELS[nextProv.protocol]?.[0] ??
                                    nextProv.models[0]?.id ??
                                    '')
                                  : ''
                                onChangeImageGenTarget(val, firstModel)
                              }}
                              className="h-7 w-full cursor-pointer appearance-none rounded-[7px] border border-line2 bg-bg pr-7 pl-2.5 text-micro text-ink disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <option value="__unset__">未设置</option>
                              {eligibleImageProviders.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                            <ChevronsUpDown
                              className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-ink3"
                              strokeWidth={1.65}
                            />
                          </div>
                        </div>

                        {selectedImgProvider && (
                          <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                            <div className="min-w-0">
                              <div className="font-medium text-ink">默认生图模型</div>
                              <div className="text-micro text-ink3">
                                可从常用生图模型选取，或手填专用生图模型名
                              </div>
                            </div>
                            <div className="relative max-w-[260px]">
                              <select
                                aria-label="默认生图模型"
                                disabled={!imageGenEnabled}
                                value={activeImageModel}
                                onChange={(e) =>
                                  onChangeImageGenTarget(selectedImgProvider.id, e.target.value)
                                }
                                className="h-7 w-full cursor-pointer appearance-none rounded-[7px] border border-line2 bg-bg pr-7 pl-2.5 font-mono text-micro text-ink disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {imageModelCandidates.map((id) => (
                                  <option key={id} value={id}>
                                    {id}
                                  </option>
                                ))}
                              </select>
                              <ChevronsUpDown
                                className="pointer-events-none absolute top-1/2 right-2 h-3 w-3 -translate-y-1/2 text-ink3"
                                strokeWidth={1.65}
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                          <div className="min-w-0">
                            <div className="font-medium text-ink">默认画幅比例</div>
                            <div className="text-micro text-ink3">
                              生成过程会按目标画幅锁定卡片高度，零布局跳动
                            </div>
                          </div>
                          <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                            {IMAGE_ASPECT_RATIO_OPTIONS.map((opt) => (
                              <button
                                key={opt.value}
                                type="button"
                                disabled={!imageGenEnabled}
                                onClick={() => onChangeImageGenAspectRatio(opt.value)}
                                className={`tnum h-6 rounded px-2 transition-colors duration-120 ${
                                  !imageGenEnabled
                                    ? 'cursor-not-allowed text-ink4 opacity-45'
                                    : imageGenAspectRatio === opt.value
                                      ? 'cursor-pointer bg-surface font-medium text-ink shadow-seg'
                                      : 'cursor-pointer text-ink3 hover:bg-sel'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>
                  )
                })()}

                {activeListProvider && (
                  <section className="flex flex-col">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                      <div className="min-w-0">
                        <div className="text-ui font-semibold text-ink">可用模型</div>
                        <div className="text-micro text-ink3">
                          {pulledNotice ??
                            '勾选要显示在聊天菜单的模型 · 单价：元 / 百万 token'}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {providers.length > 1 && (
                          <div className="relative max-w-[140px]">
                            <select
                              aria-label="选择供应商查看模型"
                              value={activeListProvider.id}
                              onChange={(e) => {
                                setSelectedProviderId(e.target.value)
                                setModelSearch('')
                                setPulledNotice(null)
                              }}
                              className="h-7 w-full cursor-pointer appearance-none rounded-[6px] border border-line2 bg-bg pr-6 pl-2 text-micro text-ink"
                            >
                              {providers.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name}
                                </option>
                              ))}
                            </select>
                            <ChevronsUpDown
                              className="pointer-events-none absolute top-1/2 right-1.5 h-3 w-3 -translate-y-1/2 text-ink3"
                              strokeWidth={1.65}
                            />
                          </div>
                        )}
                        <button
                          type="button"
                          disabled={pulling}
                          onClick={handlePull}
                          className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[6px] border border-line2 px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-hover disabled:opacity-50"
                        >
                          <RefreshCw
                            className={`h-3 w-3 ${pulling ? 'animate-spin' : ''}`}
                            strokeWidth={1.65}
                          />
                          <span>{pulling ? '拉取中…' : '从供应商拉取'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-line py-2.5">
                      <div className="relative flex items-center">
                        <Search
                          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink4"
                          strokeWidth={1.65}
                        />
                        <input
                          type="text"
                          aria-label="筛选模型"
                          value={modelSearch}
                          onChange={(e) => setModelSearch(e.target.value)}
                          placeholder="搜索模型名…"
                          className="h-8 w-full rounded-[8px] border border-line bg-soft pr-3 pl-8 text-meta text-ink placeholder:text-ink4"
                        />
                      </div>
                    </div>

                    <div className="divide-y divide-line border-t border-line text-micro">
                      {filteredProviderModels.map((m) => {
                        const isDef =
                          activeListProvider.id === defaultProviderId && m.id === defaultModel

                        return (
                          <div
                            key={m.id}
                            className="flex items-start gap-2.5 py-2.5"
                          >
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={m.enabled}
                              aria-label={`在聊天菜单显示 ${m.id}`}
                              disabled={isDef}
                              onClick={() =>
                                onUpdateModel(activeListProvider.id, m.id, {
                                  enabled: !m.enabled,
                                })
                              }
                              className={`mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-120 ${
                                isDef ? 'cursor-default opacity-60' : 'cursor-pointer'
                              } ${
                                m.enabled
                                  ? 'border-btn-primary-bg bg-btn-primary-bg text-btn-primary-fg'
                                  : 'border-line2 bg-bg text-transparent hover:bg-hover'
                              }`}
                            >
                              <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                            </button>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="truncate font-mono text-meta font-medium text-ink">
                                  {m.id}
                                </span>
                                {isDef && (
                                  <span className="rounded bg-soft px-1.5 py-0.5 text-micro text-ink2">
                                    默认
                                  </span>
                                )}
                              </div>
                              <div className="tnum mt-0.5 truncate text-micro text-ink3">
                                {m.context} · 输入 {m.inputPrice} / 输出 {m.outputPrice}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                      {filteredProviderModels.length === 0 && (
                        <div className="py-4 text-center text-meta text-ink3">没有匹配的模型</div>
                      )}
                    </div>
                  </section>
                )}
              </>
            )}

            {/* 2.5a 联网与网页主页 */}
            {section === 'web' && subview === null && (
              <>
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">联网服务</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">模型原生联网</div>
                        <div className="text-micro text-ink3">
                          {nativeSearchEnabled
                            ? '开启后由当前对话模型或下方指定的搜索模型执行联网检索，不支持时自动回退外接搜索'
                            : '已关闭，仅使用下方配置的外接搜索服务'}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={nativeSearchEnabled}
                        size="md"
                        label="启用模型原生联网"
                        onChange={onToggleNativeSearch}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">搜索模型</div>
                        <div className="text-micro text-ink3">
                          {nativeSearchTarget === '__follow__'
                            ? '默认跟随当前对话模型；指定轻量模型可加快检索，也让不支持原生联网的对话模型能联网'
                            : '当前固定由所选模型执行原生联网检索'}
                        </div>
                      </div>
                      <select
                        aria-label="搜索模型"
                        value={nativeSearchTarget}
                        disabled={!nativeSearchEnabled || nativeSearchPriority === 'external_only'}
                        onChange={(e) => onChangeNativeSearchTarget(e.target.value)}
                        className="h-7 min-w-[160px] max-w-[220px] rounded-[7px] border border-line bg-surface px-2 text-micro text-ink outline-none disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <option value="__follow__">跟随当前对话</option>
                        {providers
                          .filter((p) => p.enabled && p.protocol !== 'openai-chat')
                          .flatMap((p) =>
                            p.models.map((m) => (
                              <option key={`${p.id}::${m.id}`} value={`${p.id}::${m.id}`}>
                                {p.name} · {m.id}
                              </option>
                            )),
                          )}
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">搜索优先级</div>
                        <div className="text-micro text-ink3">
                          优先走所选通道，不可用或失败时自动回退另一通道
                        </div>
                      </div>
                      <div className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {NATIVE_SEARCH_PRIORITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            type="button"
                            disabled={!nativeSearchEnabled}
                            onClick={() => onChangeNativeSearchPriority(opt.value)}
                            className={`h-6 rounded px-2 transition-colors duration-120 ${
                              !nativeSearchEnabled
                                ? 'cursor-not-allowed text-ink4 opacity-45'
                                : nativeSearchPriority === opt.value
                                  ? 'cursor-pointer bg-surface font-medium text-ink shadow-seg'
                                  : 'cursor-pointer text-ink3 hover:bg-sel'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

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
                  <div className="pb-2 text-ui font-semibold text-ink">侧边浏览器与站点</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div
                      onClick={() => {
                        setSiteDraft('')
                        setSiteSearch('')
                        onChangeSection('web', 'allowed-sites')
                      }}
                      className="flex cursor-pointer items-center justify-between gap-4 rounded-[8px] px-1 py-3 transition-colors duration-120 hover:bg-hover"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">永久允许站点</div>
                        <div className="text-micro text-ink3">
                          对话读取已允许的站点时免弹窗确认，仅存于本机
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="tnum text-meta text-ink3">
                          {allowedSites.length} 个站点
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSiteDraft('')
                            setSiteSearch('')
                            onChangeSection('web', 'allowed-sites')
                          }}
                          className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                        >
                          管理
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 本机文件访问 */}
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">本机文件访问</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div
                      onClick={() => {
                        setDirDraft('')
                        setDirSearch('')
                        onChangeSection('web', 'allowed-dirs')
                      }}
                      className="flex cursor-pointer items-center justify-between gap-4 rounded-[8px] px-1 py-3 transition-colors duration-120 hover:bg-hover"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-ink">长期可信目录</div>
                        <div className="text-micro text-ink3">
                          对话读取已允许目录及其子目录内文件时免弹窗确认，仅存于本机
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="tnum text-meta text-ink3">
                          {allowedDirs.length} 个目录
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setDirDraft('')
                            setDirSearch('')
                            onChangeSection('web', 'allowed-dirs')
                          }}
                          className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                        >
                          管理
                        </button>
                      </div>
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
                      <span className="text-micro text-ink3">已就绪</span>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* 2.5b 永久允许站点二级子视图 */}
            {section === 'web' && subview === 'allowed-sites' && (
              <div className="flex flex-col gap-5">
                <div className="-mt-1 -ml-2 flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="返回联网与接入"
                    onClick={() => {
                      setSiteDraft('')
                      setSiteSearch('')
                      onChangeSection('web', null)
                    }}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] pr-2 pl-1 text-ui text-ink2 transition-colors duration-120 hover:bg-hover"
                  >
                    <ChevronLeft className="h-4 w-4 text-ink3" strokeWidth={1.75} />
                    <span>联网与接入</span>
                  </button>
                  <span className="tnum ml-auto text-meta text-ink3">
                    {allowedSites.length} 个站点
                  </span>
                </div>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">永久允许站点</div>
                  <div className="border-t border-line">
                    <p className="m-0 py-2.5 text-meta text-ink3">
                      对话读取下列站点时免弹窗确认，仅存于本机；本机和内网地址按主机名加端口区分。
                    </p>

                    <form
                      onSubmit={handleAddAllowedSiteSubmit}
                      className="flex items-center gap-2 pb-3"
                    >
                      <input
                        type="text"
                        aria-label="添加站点"
                        value={siteDraft}
                        onChange={(e) => setSiteDraft(e.target.value)}
                        placeholder="输入网址或主机名，例如 docs.example.com、localhost:5173"
                        className="h-8 min-w-0 flex-1 rounded-[8px] border border-line2 bg-soft px-2.5 font-mono text-meta text-ink placeholder:font-sans placeholder:text-ink4"
                      />
                      <button
                        type="submit"
                        disabled={!siteDraft.trim()}
                        className="btn-primary h-8 shrink-0 cursor-pointer rounded-[8px] px-3 text-meta font-medium disabled:cursor-default disabled:opacity-45"
                      >
                        添加
                      </button>
                    </form>

                    {allowedSites.length > 5 && (
                      <div className="border-t border-line py-2.5">
                        <div className="relative flex items-center">
                          <Search
                            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-ink4"
                            strokeWidth={1.65}
                          />
                          <input
                            type="text"
                            aria-label="搜索站点"
                            value={siteSearch}
                            onChange={(e) => setSiteSearch(e.target.value)}
                            placeholder="搜索站点…"
                            className="h-8 w-full rounded-[8px] border border-line bg-soft pr-3 pl-8 text-meta text-ink placeholder:text-ink4"
                          />
                        </div>
                      </div>
                    )}

                    <div className="divide-y divide-line border-t border-line">
                      {allowedSites.length === 0 ? (
                        <div className="flex items-center justify-between py-3 text-meta text-ink3">
                          <span>暂无永久允许的站点</span>
                          <button
                            type="button"
                            onClick={onRestoreAllowedSites}
                            className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                          >
                            恢复示例
                          </button>
                        </div>
                      ) : filteredAllowedSites.length === 0 ? (
                        <div className="py-4 text-center text-meta text-ink3">没有匹配的站点</div>
                      ) : (
                        filteredAllowedSites.map((site) => (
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
                  </div>
                </section>
              </div>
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
                        className={`h-3.5 w-3.5 ${syncDemoState === 'syncing' ? 'ledge-spin' : ''}`}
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

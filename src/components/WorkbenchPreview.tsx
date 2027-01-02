import {
  ArrowDownWideNarrow,
  Blocks,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleEllipsis,
  Cpu,
  EyeOff,
  Folder,
  FolderOpen,
  FolderPlus,
  Globe,
  HelpCircle,
  Layers,
  LayoutDashboard,
  Monitor,
  Moon,
  Pin,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Sprout,
  SquarePen,
  Sun,
  Terminal,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ChatContextPanel, type ContextDrillView } from './workbench/ChatContextPanel'
import { ChatCradleComposer } from './workbench/ChatCradleCards'
import { ConsoleView } from './workbench/ConsoleView'
import { DetailTopbar, type TopbarStepper } from './workbench/DetailTopbar'
import {
  type BuiltinPermission,
  type ChatViewMode,
  clampEffortLevel,
  DEMO_EXTERNAL_IMAGE_ITEM,
  DEMO_LOCAL_FILES,
  DEMO_STREAM_IMAGES,
  DEMO_WEB_SEARCH,
  type DemoLocalFileItem,
  type DemoModelItem,
  type DemoProviderItem,
  EFFORT_LEVELS,
  type EffortLevel,
  type ExtSubTab,
  type ImageAspectRatio,
  INITIAL_ACTIVITIES,
  INITIAL_BUILTIN_GROUPS,
  INITIAL_COMMANDS,
  INITIAL_HANDOFF_TARGETS,
  INITIAL_KNOWLEDGE,
  INITIAL_MCP_SERVERS,
  INITIAL_MEMORIES,
  INITIAL_PLUGINS,
  INITIAL_PROFILE,
  INITIAL_PROFILE_PROPOSAL,
  INITIAL_PROFILE_REVISIONS,
  INITIAL_PROVIDERS,
  INITIAL_SKILLS,
  INITIAL_TODOS,
  type InjectionMode,
  type McpServerPermission,
  type MemoryItem,
  type NativeSearchPriority,
  type PermissionLevel,
  PREVIEW_SHORTCUTS,
  type PreviewShortcut,
  type ProfileState,
  type ProviderProtocol,
  type SettingsSection,
  type SettingsSubview,
  SIDEBAR_GROUPS,
  SIDEBAR_PINNED,
  SIDEBAR_UNGROUPED,
  type WorkbenchTab,
} from './workbench/data'
import { ExtensionsView } from './workbench/ExtensionsView'
import {
  type KnowledgeKindFilter,
  type KnowledgeStatusFilter,
  KnowledgeWorkspaceView,
  type MemoryFilter,
  MemoryWorkspaceView,
} from './workbench/MemoryAndKnowledgeViews'
import {
  INITIAL_ALLOWED_DIRS,
  INITIAL_ALLOWED_SITES,
  ModelSettingsModal,
  type WebExtractMode,
  type WebSearchPresetId,
} from './workbench/ModelSettingsModal'
import { AttentionDot, DiffBox } from './workbench/primitives'
import {
  type BarChartRowSpec,
  type CodeLineToken,
  type DiffLineItem,
  InlineCitationCapsule,
  InlineLedgeEntityCapsule,
  InlineLocalFileCapsule,
  InlineMathPreview,
  RichBarChartPreview,
  RichCalloutPreview,
  RichCodePreview,
  RichDetailsChecklistPreview,
  RichDiffPreview,
  RichFlowchartPreview,
  RichImageGalleryPreview,
  RichMathBlockPreview,
  RichTablePreview,
  RichTerminalPreview,
} from './workbench/RichPreviewBlocks'
import { LocalFileDockPreview } from './workbench/LocalFileDockPreview'
import { GenViewDockPreview } from './workbench/GenViewDockPreview'
import {
  type DemoGenViewId,
  GenDeclarativeCardPreview,
  GenExcalidrawCardPreview,
  GenHtmlSandboxCardPreview,
} from './workbench/GenViewPreviewBlocks'
import {
  ALL_BROWSER_TABS,
  type BrowserDemoTab,
  INITIAL_BROWSER_TABS,
  SideBrowserPreview,
} from './workbench/SideBrowserPreview'
import { TerminalDockPreview } from './workbench/TerminalDockPreview'
import { type SiteStyle, type SiteTheme, useSiteAppearance } from './workbench/theme'

const DEMO_CODE_LINES: readonly (readonly CodeLineToken[])[] = [
  [
    { text: 'export function ', kind: 'kw' },
    { text: 'fuseRrf', kind: 'fn' },
    { text: '(fts: Hit[], vec: Hit[], k = ' },
    { text: '60', kind: 'num' },
    { text: ') {' },
  ],
  [{ text: '  // 关键词与本地向量按倒数排名融合，保持离线可用', kind: 'com' }],
  [
    { text: '  const ', kind: 'kw' },
    { text: 'scores = new Map<string, number>()' },
  ],
  [
    { text: '  for ', kind: 'kw' },
    { text: '(const list of [fts, vec]) list.forEach((h, i) => ' },
    { text: 'addScore', kind: 'fn' },
    { text: '(scores, h.id, ' },
    { text: '1', kind: 'num' },
    { text: ' / (k + i + ' },
    { text: '1', kind: 'num' },
    { text: ')))' },
  ],
  [
    { text: '  return ', kind: 'kw' },
    { text: 'rankTop', kind: 'fn' },
    { text: '(scores, ' },
    { text: "'hybrid'", kind: 'str' },
    { text: ', ' },
    { text: '5', kind: 'num' },
    { text: ')' },
  ],
  [{ text: '}' }],
]

const DEMO_DIFF_LINES: readonly DiffLineItem[] = [
  { kind: 'hunk', text: '@@ -12,4 +12,6 @@ CREATE TABLE knowledge_chunks (' },
  { kind: 'ctx', text: '  tokens INTEGER NOT NULL,' },
  { kind: 'del', text: '  updated_at INTEGER NOT NULL' },
  { kind: 'add', text: '  updated_at INTEGER NOT NULL,' },
  { kind: 'add', text: '  deleted_at INTEGER' },
  { kind: 'add', text: ') STRICT;' },
]

const DEMO_CHART_ROWS: readonly BarChartRowSpec[] = [
  { label: '混合检索', values: [48, 44], displayValue: '92%' },
  { label: '仅本地向量', values: [0, 81], displayValue: '81%' },
  { label: '仅 FTS5', values: [68, 0], displayValue: '68%' },
]

const DEMO_TABLE_HEADERS = ['方案', '中文 Top-5', '常驻内存', '离线可用'] as const
const DEMO_TABLE_ROWS = [
  ['SQLite + sqlite-vec', '92%', '18 MB', '原生内置'],
  ['独立 Qdrant 容器', '91%', '420 MB', '需额外部署'],
  ['纯 FTS5 关键词', '68%', '6 MB', '原生内置'],
] as const

const DEMO_TERMINAL_OUTPUT = `✓ sqlite-vec 扩展加载正常 (vec0.dylib · arm64)
✓ 写入 128 条中文知识片段并建立 FTS5 + 向量索引
✓ 混合检索 Top-5 命中率 92.0% · P95 耗时 14ms`

function cloneInitialProviders(): DemoProviderItem[] {
  return INITIAL_PROVIDERS.map((p) => ({
    ...p,
    models: p.models.map((m) => ({
      ...m,
      supportedEfforts: [...m.supportedEfforts],
    })),
  }))
}

interface ModelDemoState {
  providers: DemoProviderItem[]
  defaultProviderId: string
  defaultModel: string
  defaultEffort: EffortLevel
  modelEfforts: Record<string, EffortLevel>
}

function demoModelEffortKey(providerId: string, modelId: string): string {
  return `${providerId}::${modelId}`
}

function createInitialModelDemoState(): ModelDemoState {
  return {
    providers: cloneInitialProviders(),
    defaultProviderId: 'p-anthropic',
    defaultModel: 'claude-sonnet-4-5',
    defaultEffort: '中',
    modelEfforts: {
      [demoModelEffortKey('p-anthropic', 'claude-sonnet-4-5')]: '中',
    },
  }
}

// 纯函数收敛默认 (供应商, 模型, 思考强度) 目标，按 (供应商, 模型) 各自记忆思考强度互不覆盖
function reconcileModelState(
  providers: DemoProviderItem[],
  curProviderId: string,
  curModelId: string,
  curEffort: EffortLevel,
  modelEfforts: Record<string, EffortLevel>,
  options: { explicitEffort?: boolean; previousKey?: string; previousEffort?: EffortLevel } = {},
): ModelDemoState {
  const nextEfforts: Record<string, EffortLevel> = {}
  const activeProviderIds = new Set(providers.map((p) => p.id))
  for (const [key, stored] of Object.entries(modelEfforts)) {
    const sep = key.indexOf('::')
    if (sep <= 0) continue
    const pid = key.slice(0, sep)
    const mid = key.slice(sep + 2)
    if (!activeProviderIds.has(pid)) continue
    const provider = providers.find((p) => p.id === pid)
    const model = provider?.models.find((m) => m.id === mid)
    nextEfforts[key] = model ? clampEffortLevel(stored, model.supportedEfforts) : stored
  }

  if (options.previousKey && options.previousEffort && nextEfforts[options.previousKey] === undefined) {
    nextEfforts[options.previousKey] = options.previousEffort
  }

  const activeProvider = providers.find((p) => p.enabled && p.id === curProviderId)
  const activeModel = activeProvider?.models.find((m) => m.enabled && m.id === curModelId)
  if (activeProvider && activeModel) {
    const key = demoModelEffortKey(activeProvider.id, activeModel.id)
    const baseEffort = options.explicitEffort ? curEffort : (nextEfforts[key] ?? curEffort)
    const clamped = clampEffortLevel(baseEffort, activeModel.supportedEfforts)
    nextEfforts[key] = clamped
    return {
      providers,
      defaultProviderId: activeProvider.id,
      defaultModel: activeModel.id,
      defaultEffort: clamped,
      modelEfforts: nextEfforts,
    }
  }
  const fallbackProvider = providers.find((p) => p.enabled && p.models.some((m) => m.enabled))
  const fallbackModel = fallbackProvider?.models.find((m) => m.enabled)
  if (fallbackProvider && fallbackModel) {
    const key = demoModelEffortKey(fallbackProvider.id, fallbackModel.id)
    const baseEffort = nextEfforts[key] ?? curEffort
    const clamped = clampEffortLevel(baseEffort, fallbackModel.supportedEfforts)
    nextEfforts[key] = clamped
    return {
      providers,
      defaultProviderId: fallbackProvider.id,
      defaultModel: fallbackModel.id,
      defaultEffort: clamped,
      modelEfforts: nextEfforts,
    }
  }
  return {
    providers,
    defaultProviderId: '',
    defaultModel: '',
    defaultEffort: '关',
    modelEfforts: nextEfforts,
  }
}

export function WorkbenchPreview() {
  const { theme, style, setTheme, setStyle } = useSiteAppearance()

  const [activeTab, setActiveTab] = useState<WorkbenchTab>('chat')
  const [chatMode, setChatMode] = useState<ChatViewMode>('review')
  const [activeConvId, setActiveConvId] = useState<string>('conv-review')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)

  // 整页下钻状态（记忆 / 知识库 / 扩展）与列表搜索词（与顶栏步进器共享有序列表）
  const [memoryDetailId, setMemoryDetailId] = useState<string | null>(null)
  const [knowledgeDetailId, setKnowledgeDetailId] = useState<string | null>(null)
  const [memoryQuery, setMemoryQuery] = useState('')
  const [knowledgeQuery, setKnowledgeQuery] = useState('')
  const [extSubTab, setExtSubTab] = useState<ExtSubTab>('mcp')
  const [extDetailId, setExtDetailId] = useState<string | null>(null)

  // 对话右侧工作区：上下文面板、侧边浏览器多标签、终端、只读本机文件预览与生成式视图 640px 宽画布（D56、D76、D78.1）
  const [showContext, setShowContext] = useState(true)
  const [contextDrill, setContextDrill] = useState<ContextDrillView | null>(null)
  const [browserOpen, setBrowserOpen] = useState(false)
  const [terminalOpen, setTerminalOpen] = useState(false)
  const [activeFilePreview, setActiveFilePreview] = useState<DemoLocalFileItem | null>(null)
  const [activeGenView, setActiveGenView] = useState<DemoGenViewId | null>(null)
  const [boardRevision, setBoardRevision] = useState(1)
  const [boardExtraNode, setBoardExtraNode] = useState(false)
  const [browserExpanded, setBrowserExpanded] = useState(false)
  const reviewChatScrollRef = useRef<HTMLDivElement | null>(null)
  const genViewCardsRef = useRef<HTMLDivElement | null>(null)
  const [browserTabId, setBrowserTabId] = useState<string>('bt-electron')
  const [openBrowserTabs, setOpenBrowserTabs] = useState<BrowserDemoTab[]>(() => [
    ...INITIAL_BROWSER_TABS,
  ])
  const [browserQuotesByChat, setBrowserQuotesByChat] = useState<
    Record<string, { id: string; title: string; host: string; excerpt: string }[]>
  >({})

  // 联网与网页设置状态（统一纳入持久化与重置演示）
  const [nativeSearchEnabled, setNativeSearchEnabled] = useState(true)
  const [nativeSearchPriority, setNativeSearchPriority] =
    useState<NativeSearchPriority>('native_first')
  const [nativeSearchTarget, setNativeSearchTarget] = useState<string>('__follow__')
  const [webSearchPreset, setWebSearchPreset] = useState<WebSearchPresetId>('tavily')
  const [webSearchEnabled, setWebSearchEnabled] = useState(true)
  const [webExtractMode, setWebExtractMode] = useState<WebExtractMode>('reuse_search')
  const [allowedSites, setAllowedSites] = useState<string[]>([...INITIAL_ALLOWED_SITES])
  const [allowedDirs, setAllowedDirs] = useState<string[]>([...INITIAL_ALLOWED_DIRS])
  const [cookiesCleared, setCookiesCleared] = useState(false)

  // 设置弹窗
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('general')
  const [settingsSubview, setSettingsSubview] = useState<SettingsSubview>(null)

  const [dirty, setDirty] = useState(false)
  const [demoVersion, setDemoVersion] = useState(0)
  const [profile, setProfile] = useState(INITIAL_PROFILE)
  const [profileRevisions, setProfileRevisions] = useState(INITIAL_PROFILE_REVISIONS)
  const [profileProposal, setProfileProposal] = useState(INITIAL_PROFILE_PROPOSAL)
  const [savedMemoryUndone, setSavedMemoryUndone] = useState(false)
  const [manualKnowledgeSaved, setManualKnowledgeSaved] = useState(false)
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [proposalCardOpen, setProposalCardOpen] = useState(false)
  const [pendingMemoryExpanded, setPendingMemoryExpanded] = useState(false)
  const [recallOpen, setRecallOpen] = useState(false)
  const [processTraceOpen, setProcessTraceOpen] = useState(true)
  const [ungroupedExpanded, setUngroupedExpanded] = useState(false)

  const [modelState, setModelState] = useState<ModelDemoState>(createInitialModelDemoState)
  const { providers, defaultProviderId, defaultModel, defaultEffort } = modelState
  const [defaultPermission, setDefaultPermission] = useState<PermissionLevel>('低风险自动')
  const [imageGenEnabled, setImageGenEnabled] = useState(true)
  const [imageGenProviderId, setImageGenProviderId] = useState<string | null>('p-openai')
  const [imageGenModel, setImageGenModel] = useState('gpt-image-1')
  const [imageGenAspectRatio, setImageGenAspectRatio] = useState<ImageAspectRatio>('4:3')
  const [embeddingPreset, setEmbeddingPreset] = useState<'ollama' | 'lmstudio'>('ollama')

  const [handoffTargetId, setHandoffTargetId] = useState('claude')
  const [handoffOpenedTarget, setHandoffOpenedTarget] = useState<string | null>(null)

  const [todos, setTodos] = useState(INITIAL_TODOS)
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES)
  const [reviewRunning, setReviewRunning] = useState(false)
  const [reviewRunCount, setReviewRunCount] = useState(0)

  const [memories, setMemories] = useState(INITIAL_MEMORIES)
  const [memoryFilter, setMemoryFilter] = useState<MemoryFilter>('all')
  const [tidyState, setTidyState] = useState<'pending' | 'accepted' | 'ignored'>('pending')

  const [knowledge, setKnowledge] = useState(INITIAL_KNOWLEDGE)
  const [knowledgeStatus, setKnowledgeStatus] = useState<KnowledgeStatusFilter>('all')
  const [knowledgeKind, setKnowledgeKind] = useState<KnowledgeKindFilter>(null)

  const [mcpServers, setMcpServers] = useState(INITIAL_MCP_SERVERS)
  const [handoffTargets, setHandoffTargets] = useState(INITIAL_HANDOFF_TARGETS)
  const [commands, setCommands] = useState(INITIAL_COMMANDS)
  const [builtinGroups, setBuiltinGroups] = useState(INITIAL_BUILTIN_GROUPS)
  const [plugins, setPlugins] = useState(INITIAL_PLUGINS)
  const [skills, setSkills] = useState(INITIAL_SKILLS)

  // 派生计数
  const pendingMemories = memories.filter((m) => m.status === 'pending')
  const activeMemories = memories.filter((m) => m.status === 'active')
  const pendingKnowledge = knowledge.filter((k) => k.status === 'pending')
  const offlineMcpCount = mcpServers.filter((s) => s.enabled && s.status === 'offline').length
  const inboxCount =
    offlineMcpCount +
    1 +
    (profileProposal.status === 'pending' ? 1 : 0) +
    (pendingMemories.length > 0 ? 1 : 0) +
    (pendingKnowledge.length > 0 ? 1 : 0)

  const enabledHandoffTargets = handoffTargets.filter((t) => t.enabled)
  const activeHandoffTarget =
    enabledHandoffTargets.find((t) => t.id === handoffTargetId) ??
    enabledHandoffTargets[0] ??
    handoffTargets[0]

  const handoffPrompt = `基于 PR #148（feat/handoff-targets）审查结论完成以下 2 项改动：\n1. 在 0040_handoff_target.sql 补充 (conversation_id, created_at) 复合索引与回滚注释；\n2. 删除自定义交接目标时将原名称写入 retiredNames，避免历史交接记录退化为原始 ID；\n完成后运行 bun run check 确认所有单测与边界检查通过。`
  const handoffCommandPreview = activeHandoffTarget
    ? activeHandoffTarget.command.replace('{{prompt}}', `'${handoffPrompt.replace(/\n/g, ' ')}'`)
    : ''

  // 当前对话信息（供顶栏面包屑展示「分组 / 标题 ▾」）
  const allConvs = [
    ...SIDEBAR_PINNED,
    ...SIDEBAR_GROUPS.flatMap((g) => g.items),
    ...SIDEBAR_UNGROUPED,
  ]
  const currentConv = allConvs.find((c) => c.id === activeConvId) ?? SIDEBAR_PINNED[0]

  // 有序 ID 列表供整页详情顶栏「1 / N ‹ ›」步进器使用（与各列表页可见筛选及搜索词严格一致）
  const memQ = memoryQuery.trim().toLowerCase()
  const visibleMemories = memories.filter((m) => {
    const tabOk =
      memoryFilter === 'pending'
        ? m.status === 'pending'
        : memoryFilter === 'archived'
          ? m.status === 'archived'
          : memoryFilter === 'always'
            ? m.status === 'active' && m.inject === '每轮常驻'
            : memoryFilter === '偏好' ||
                memoryFilter === '决策' ||
                memoryFilter === '想法' ||
                memoryFilter === '背景'
              ? m.status !== 'archived' && m.type === memoryFilter
              : m.status !== 'archived'
    const queryOk = !memQ || m.content.toLowerCase().includes(memQ) || m.source.toLowerCase().includes(memQ)
    return tabOk && queryOk
  })
  const orderedMemoryIds = [
    ...visibleMemories.filter((m) => m.status === 'pending'),
    ...visibleMemories.filter((m) => m.status !== 'pending'),
  ].map((m) => m.id)

  const knowQ = knowledgeQuery.trim().toLowerCase()
  const visibleKnowledge = knowledge.filter((k) => {
    const statusOk =
      knowledgeStatus === 'all'
        ? k.status !== 'archived'
        : knowledgeStatus === 'pending'
          ? k.status === 'pending'
          : knowledgeStatus === 'stale'
            ? Boolean(k.stale)
            : k.status === 'archived'
    const kindOk = knowledgeKind === null || k.kind === knowledgeKind
    const queryOk = !knowQ || k.title.toLowerCase().includes(knowQ) || k.summary.toLowerCase().includes(knowQ)
    return statusOk && kindOk && queryOk
  })
  const orderedKnowledgeIds = [
    ...visibleKnowledge.filter((k) => k.status === 'pending'),
    ...visibleKnowledge.filter((k) => k.status !== 'pending'),
  ].map((k) => k.id)

  const orderedExtIds =
    extSubTab === 'mcp'
      ? mcpServers.map((s) => s.id)
      : extSubTab === 'skills'
        ? [
            ...skills.filter((s) => s.source === 'ledge'),
            ...skills.filter((s) => s.source !== 'ledge'),
          ].map((s) => s.id)
        : extSubTab === 'commands'
          ? commands.map((c) => c.id)
          : extSubTab === 'builtin'
            ? builtinGroups.map((g) => g.id)
            : plugins.map((p) => p.id)

  // 计算全局 42px 顶栏的声明式槽位
  let detailBreadcrumb: {
    backLabel: string
    title: string
    mono?: boolean
    onBack: () => void
  } | null = null
  let topbarStepper: TopbarStepper | null = null

  if (activeTab === 'memory' && memoryDetailId) {
    const item = memories.find((m) => m.id === memoryDetailId)
    const idx = orderedMemoryIds.indexOf(memoryDetailId)
    detailBreadcrumb = {
      backLabel: '记忆',
      title: item?.reviewNote ?? item?.type ?? '记忆详情',
      onBack: () => setMemoryDetailId(null),
    }
    if (idx >= 0) {
      topbarStepper = {
        index: idx,
        total: orderedMemoryIds.length,
        onPrev: () => {
          const prev = orderedMemoryIds[idx - 1]
          if (prev) setMemoryDetailId(prev)
        },
        onNext: () => {
          const next = orderedMemoryIds[idx + 1]
          if (next) setMemoryDetailId(next)
        },
      }
    }
  } else if (activeTab === 'knowledge' && knowledgeDetailId) {
    const item = knowledge.find((k) => k.id === knowledgeDetailId)
    const idx = orderedKnowledgeIds.indexOf(knowledgeDetailId)
    detailBreadcrumb = {
      backLabel: '知识库',
      title: item?.title ?? '知识详情',
      onBack: () => setKnowledgeDetailId(null),
    }
    if (idx >= 0) {
      topbarStepper = {
        index: idx,
        total: orderedKnowledgeIds.length,
        onPrev: () => {
          const prev = orderedKnowledgeIds[idx - 1]
          if (prev) setKnowledgeDetailId(prev)
        },
        onNext: () => {
          const next = orderedKnowledgeIds[idx + 1]
          if (next) setKnowledgeDetailId(next)
        },
      }
    }
  } else if (activeTab === 'extensions' && extDetailId) {
    const idx = orderedExtIds.indexOf(extDetailId)
    const title =
      extSubTab === 'mcp'
        ? mcpServers.find((s) => s.id === extDetailId)?.name
        : extSubTab === 'skills'
          ? skills.find((s) => s.id === extDetailId)?.name
          : extSubTab === 'commands'
            ? commands.find((c) => c.id === extDetailId)?.name
            : extSubTab === 'builtin'
              ? builtinGroups.find((g) => g.id === extDetailId)?.name
              : plugins.find((p) => p.id === extDetailId)?.name
    detailBreadcrumb = {
      backLabel: '扩展',
      title: title ?? '扩展详情',
      mono: extSubTab === 'mcp' || extSubTab === 'skills' || extSubTab === 'commands',
      onBack: () => setExtDetailId(null),
    }
    if (idx >= 0) {
      topbarStepper = {
        index: idx,
        total: orderedExtIds.length,
        onPrev: () => {
          const prev = orderedExtIds[idx - 1]
          if (prev) setExtDetailId(prev)
        },
        onNext: () => {
          const next = orderedExtIds[idx + 1]
          if (next) setExtDetailId(next)
        },
      }
    }
  }

  const chatBreadcrumb =
    activeTab === 'chat' && chatMode !== 'new'
      ? {
          group: chatMode === 'handoff' ? '架构与评审' : currentConv?.groupName,
          title:
            chatMode === 'handoff'
              ? 'PR #148 外部交接架构审查'
              : (currentConv?.title ?? 'Q2 本地检索方案与发布节奏评审'),
          onNewChat: () => {
            setChatMode('new')
            setContextDrill(null)
            setBrowserQuotesByChat((prev) => {
              if (!prev.new) return prev
              const next = { ...prev }
              delete next.new
              return next
            })
          },
        }
      : null

  // 窗口外快捷标签激活态
  const activeShortcutId = settingsOpen
    ? settingsSection === 'general'
      ? 'appearance'
      : settingsSection === 'model'
        ? 'models'
        : settingsSection === 'web'
          ? 'web-research'
          : settingsSection === 'sync'
            ? 'sync'
            : 'profile'
    : activeTab === 'chat'
      ? activeGenView !== null
        ? 'gen-view'
        : browserOpen
          ? 'side-browser'
          : chatMode === 'handoff'
            ? 'chat-handoff'
            : 'chat-review'
      : activeTab

  function openSettings(section: SettingsSection, subview: SettingsSubview = null) {
    setAccountMenuOpen(false)
    setSettingsSection(section)
    setSettingsSubview(subview)
    setSettingsOpen(true)
  }

  function switchTab(tab: WorkbenchTab) {
    setActiveTab(tab)
    setMemoryDetailId(null)
    setKnowledgeDetailId(null)
    setExtDetailId(null)
    setContextDrill(null)
    if (tab !== 'chat') {
      setBrowserExpanded(false)
      setActiveFilePreview(null)
      setActiveGenView(null)
    }
  }

  function openChatByMode(mode: ChatViewMode) {
    switchTab('chat')
    setChatMode(mode)
    if (mode === 'new') {
      setBrowserQuotesByChat((prev) => {
        if (!prev.new) return prev
        const next = { ...prev }
        delete next.new
        return next
      })
    } else {
      setActiveConvId(mode === 'handoff' ? 'conv-handoff' : 'conv-review')
    }
  }

  function applyShortcut(shortcut: PreviewShortcut) {
    if (shortcut.settingsSection) {
      openSettings(shortcut.settingsSection, shortcut.settingsSubview ?? null)
      return
    }
    setSettingsOpen(false)
    switchTab(shortcut.tab)
    if (shortcut.chatMode) {
      setChatMode(shortcut.chatMode)
      setActiveConvId(shortcut.chatMode === 'handoff' ? 'conv-handoff' : 'conv-review')
    }
    if (shortcut.openGenView) {
      setActiveGenView('gen-board-arch')
      setBrowserOpen(false)
      setTerminalOpen(false)
      setActiveFilePreview(null)
      setBrowserExpanded(false)
      setShowContext(false)
      window.requestAnimationFrame(() => {
        const scrollEl = reviewChatScrollRef.current
        const cardsEl = genViewCardsRef.current
        if (!scrollEl || !cardsEl) return
        const delta =
          cardsEl.getBoundingClientRect().top - scrollEl.getBoundingClientRect().top
        scrollEl.scrollTop = Math.max(0, scrollEl.scrollTop + delta - 12)
      })
    } else if (shortcut.openBrowser) {
      setBrowserOpen(true)
      setTerminalOpen(false)
      setActiveFilePreview(null)
      setActiveGenView(null)
      setBrowserExpanded(false)
      setShowContext(false)
    } else if (shortcut.tab === 'chat') {
      setBrowserOpen(false)
      setTerminalOpen(false)
      setActiveFilePreview(null)
      setActiveGenView(null)
      setBrowserExpanded(false)
      setShowContext(true)
    }
    if (shortcut.extTab) setExtSubTab(shortcut.extTab)
    if (shortcut.extPluginId) setExtDetailId(shortcut.extPluginId)
  }

  // 响应下方功能模块卡片跳转、⌘, 设置开关、Esc 与详情页 ←/→ 步进
  useEffect(() => {
    const onJump = (event: Event) => {
      const id = (event as CustomEvent<string>).detail
      const target = PREVIEW_SHORTCUTS.find((s) => s.id === id)
      if (!target) return
      applyShortcut(target)
      document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const inEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if (event.metaKey && !event.ctrlKey && !event.altKey && event.key === ',') {
        event.preventDefault()
        setAccountMenuOpen(false)
        setSettingsOpen((prev) => !prev)
        return
      }

      if (event.key === 'Escape') {
        if (event.defaultPrevented) return
        if (accountMenuOpen) {
          setAccountMenuOpen(false)
        } else if (settingsOpen && settingsSubview) {
          setSettingsSubview(null)
        } else if (settingsOpen) {
          setSettingsOpen(false)
        } else if (
          activeTab === 'chat' &&
          (browserOpen || terminalOpen || activeFilePreview !== null || activeGenView !== null) &&
          browserExpanded
        ) {
          setBrowserExpanded(false)
        } else if (activeTab === 'chat' && activeGenView !== null) {
          setActiveGenView(null)
          setShowContext(true)
        } else if (activeTab === 'chat' && activeFilePreview !== null) {
          setActiveFilePreview(null)
          setShowContext(true)
        } else if (activeTab === 'chat' && contextDrill) {
          setContextDrill(null)
        } else if (activeTab === 'memory' && memoryDetailId) {
          setMemoryDetailId(null)
        } else if (activeTab === 'knowledge' && knowledgeDetailId) {
          setKnowledgeDetailId(null)
        } else if (activeTab === 'extensions' && extDetailId) {
          setExtDetailId(null)
        }
        return
      }

      if (!inEditable && !settingsOpen && topbarStepper) {
        if (event.key === 'ArrowLeft') {
          topbarStepper.onPrev()
        } else if (event.key === 'ArrowRight') {
          topbarStepper.onNext()
        }
      }
    }

    window.addEventListener('ledge:workbench-jump', onJump)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ledge:workbench-jump', onJump)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [
    accountMenuOpen,
    settingsOpen,
    settingsSubview,
    activeTab,
    browserOpen,
    terminalOpen,
    activeFilePreview,
    activeGenView,
    browserExpanded,
    contextDrill,
    memoryDetailId,
    knowledgeDetailId,
    extDetailId,
    topbarStepper,
  ])

  function resetDemo() {
    setTodos(INITIAL_TODOS)
    setActivities(INITIAL_ACTIVITIES)
    setMemories(INITIAL_MEMORIES)
    setTidyState('pending')
    setKnowledge(INITIAL_KNOWLEDGE)
    setProfile(INITIAL_PROFILE)
    setProfileRevisions(INITIAL_PROFILE_REVISIONS)
    setProfileProposal(INITIAL_PROFILE_PROPOSAL)
    setSavedMemoryUndone(false)
    setManualKnowledgeSaved(false)
    setSourcesOpen(false)
    setProposalCardOpen(false)
    setPendingMemoryExpanded(false)
    setRecallOpen(false)
    setMcpServers(INITIAL_MCP_SERVERS)
    setHandoffTargets(INITIAL_HANDOFF_TARGETS)
    setCommands(INITIAL_COMMANDS)
    setBuiltinGroups(INITIAL_BUILTIN_GROUPS)
    setPlugins(INITIAL_PLUGINS)
    setSkills(INITIAL_SKILLS)
    setModelState(createInitialModelDemoState())
    setDefaultPermission('低风险自动')
    setImageGenEnabled(true)
    setImageGenProviderId('p-openai')
    setImageGenModel('gpt-image-1')
    setImageGenAspectRatio('4:3')
    setEmbeddingPreset('ollama')
    setProcessTraceOpen(true)
    setHandoffTargetId('claude')
    setHandoffOpenedTarget(null)
    setReviewRunCount(0)
    setContextDrill(null)
    setBrowserOpen(false)
    setTerminalOpen(false)
    setActiveFilePreview(null)
    setActiveGenView(null)
    setBoardRevision(1)
    setBoardExtraNode(false)
    setBrowserExpanded(false)
    setBrowserTabId('bt-electron')
    setOpenBrowserTabs([...INITIAL_BROWSER_TABS])
    setBrowserQuotesByChat({})
    setNativeSearchEnabled(true)
    setNativeSearchPriority('native_first')
    setNativeSearchTarget('__follow__')
    setWebSearchPreset('tavily')
    setWebSearchEnabled(true)
    setWebExtractMode('reuse_search')
    setAllowedSites([...INITIAL_ALLOWED_SITES])
    setAllowedDirs([...INITIAL_ALLOWED_DIRS])
    setCookiesCleared(false)
    setShowContext(true)
    setMemoryDetailId(null)
    setKnowledgeDetailId(null)
    setExtDetailId(null)
    setDemoVersion((v) => v + 1)
    setMemoryQuery('')
    setKnowledgeQuery('')
    setDirty(false)
  }

  // 多供应商与默认模型状态联动逻辑
  function changeModelTarget(providerId: string, modelId: string) {
    setDirty(true)
    setModelState((prev) =>
      reconcileModelState(
        prev.providers,
        providerId,
        modelId,
        prev.defaultEffort,
        prev.modelEfforts,
        {
          previousKey:
            prev.defaultProviderId && prev.defaultModel
              ? demoModelEffortKey(prev.defaultProviderId, prev.defaultModel)
              : undefined,
          previousEffort: prev.defaultEffort,
        },
      ),
    )
  }

  function changeDefaultEffort(effort: EffortLevel) {
    setDirty(true)
    setModelState((prev) =>
      reconcileModelState(
        prev.providers,
        prev.defaultProviderId,
        prev.defaultModel,
        effort,
        prev.modelEfforts,
        { explicitEffort: true },
      ),
    )
  }

  function toggleProviderEnabled(providerId: string) {
    setDirty(true)
    setModelState((prev) => {
      const nextList = prev.providers.map((p) =>
        p.id === providerId ? { ...p, enabled: !p.enabled } : p,
      )
      return reconcileModelState(
        nextList,
        prev.defaultProviderId,
        prev.defaultModel,
        prev.defaultEffort,
        prev.modelEfforts,
      )
    })
  }

  function saveProviderConfig(
    providerId: string | 'new',
    input: { name: string; protocol: ProviderProtocol; baseUrl: string; model: string },
  ) {
    setDirty(true)
    setModelState((prev) => {
      if (providerId === 'new') {
        const newId = `p-custom-${Date.now()}`
        const newProvider: DemoProviderItem = {
          id: newId,
          name: input.name,
          protocol: input.protocol,
          baseUrl: input.baseUrl,
          enabled: true,
          connected: true,
          models: [
            {
              id: input.model,
              context: '200k',
              source: 'remote',
              enabled: true,
              inputPrice: '¥12',
              outputPrice: '¥48',
              supportedEfforts: [...EFFORT_LEVELS],
            },
          ],
        }
        return reconcileModelState(
          [...prev.providers, newProvider],
          prev.defaultProviderId,
          prev.defaultModel,
          prev.defaultEffort,
          prev.modelEfforts,
        )
      }
      const nextList = prev.providers.map((p) => {
        if (p.id !== providerId) return p
        const hasModel = p.models.some((m) => m.id === input.model)
        const nextModels: DemoModelItem[] = hasModel
          ? p.models
          : [
              {
                id: input.model,
                context: '200k',
                source: 'manual',
                enabled: true,
                inputPrice: '¥12',
                outputPrice: '¥48',
                supportedEfforts: [...EFFORT_LEVELS],
              },
              ...p.models,
            ]
        return {
          ...p,
          name: input.name,
          protocol: input.protocol,
          baseUrl: input.baseUrl,
          models: nextModels,
        }
      })
      return reconcileModelState(
        nextList,
        prev.defaultProviderId,
        prev.defaultModel,
        prev.defaultEffort,
        prev.modelEfforts,
      )
    })
  }

  function deleteProviderConfig(providerId: string) {
    setDirty(true)
    setModelState((prev) => {
      const remaining = prev.providers.filter((p) => p.id !== providerId)
      if (remaining.length === 0) return prev
      return reconcileModelState(
        remaining,
        prev.defaultProviderId,
        prev.defaultModel,
        prev.defaultEffort,
        prev.modelEfforts,
      )
    })
  }

  function updateProviderModel(
    providerId: string,
    modelId: string,
    patch: Partial<DemoModelItem>,
  ) {
    setDirty(true)
    setModelState((prev) => {
      const nextList = prev.providers.map((p) => {
        if (p.id !== providerId) return p
        return {
          ...p,
          models: p.models.map((m) => (m.id === modelId ? { ...m, ...patch } : m)),
        }
      })
      return reconcileModelState(
        nextList,
        prev.defaultProviderId,
        prev.defaultModel,
        prev.defaultEffort,
        prev.modelEfforts,
      )
    })
  }

  // 业务状态更新函数
  function toggleTodo(id: string) {
    setDirty(true)
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === id
          ? { ...todo, done: !todo.done, savedToMemory: !todo.done ? todo.savedToMemory : false }
          : todo,
      ),
    )
  }

  function saveTodoToMemory(id: string) {
    setDirty(true)
    setTodos((prev) => prev.map((todo) => (todo.id === id ? { ...todo, savedToMemory: true } : todo)))
  }

  function triggerReviewNow() {
    if (reviewRunning) return
    setDirty(true)
    setReviewRunning(true)
    window.setTimeout(() => {
      setReviewRunning(false)
      setReviewRunCount((c) => c + 1)
      setActivities((prev) => [
        {
          id: `act-manual-${Date.now()}`,
          label: '温故',
          title: '手动温故完成：回看 2 段对话，保持 1 条整理建议',
          status: 'done',
          detail: '刚刚',
        },
        ...prev,
      ])
    }, 650)
  }

  function saveProfileEdits(next: Pick<ProfileState, 'name' | 'role' | 'background' | 'rules'>) {
    setDirty(true)
    const nextVersion = profile.version + 1
    setProfile((prev) => ({ ...prev, ...next, version: nextVersion, updatedAt: '刚刚' }))
    setProfileRevisions((prev) => [
      {
        id: `pr-v${nextVersion}`,
        version: nextVersion,
        action: '手动编辑',
        time: '刚刚',
        reason: '在设置中手动更新全局档案',
        snapshot: { ...next },
      },
      ...prev,
    ])
  }

  function rollbackProfileTo(revisionId: string) {
    const target = profileRevisions.find((r) => r.id === revisionId)
    if (!target) return
    setDirty(true)
    const nextVersion = profile.version + 1
    setProfile((prev) => ({ ...prev, ...target.snapshot, version: nextVersion, updatedAt: '刚刚' }))
    setProfileRevisions((prev) => [
      {
        id: `pr-v${nextVersion}`,
        version: nextVersion,
        action: '版本回滚',
        time: '刚刚',
        reason: `回滚到 v${target.version}`,
        snapshot: { ...target.snapshot },
      },
      ...prev,
    ])
  }

  function decideProfileProposal(action: 'accept' | 'reject') {
    if (profileProposal.status !== 'pending') return
    setDirty(true)
    if (action === 'accept') {
      const nextVersion = profile.version + 1
      const nextSnap = {
        name: profile.name,
        role: profile.role,
        background: profile.background,
        rules: profileProposal.after,
      }
      setProfile((prev) => ({
        ...prev,
        rules: profileProposal.after,
        version: nextVersion,
        updatedAt: '刚刚',
      }))
      setProfileRevisions((prev) => [
        {
          id: `pr-v${nextVersion}`,
          version: nextVersion,
          action: '采纳提案',
          time: '刚刚',
          reason: profileProposal.reason,
          snapshot: nextSnap,
        },
        ...prev,
      ])
      setProfileProposal((prev) => ({ ...prev, status: 'accepted' }))
    } else {
      setProfileProposal((prev) => ({ ...prev, status: 'rejected' }))
    }
  }

  const activeChatKey = chatMode === 'new' ? 'new' : activeConvId
  const activeBrowserQuotes = browserQuotesByChat[activeChatKey] ?? []

  // 由当前知识库派生各网页标签的保存状态，避免拒绝待入库后状态卡死
  const savedBrowserStatuses: Record<string, 'pending' | 'active'> = {}
  for (const tab of ALL_BROWSER_TABS) {
    const existing = knowledge.find(
      (k) => k.id === `k-browser-${tab.id}` && k.status !== 'archived',
    )
    if (existing) {
      savedBrowserStatuses[tab.id] = existing.status === 'active' ? 'active' : 'pending'
    }
  }

  function openSourceInSideBrowser(tabId: string) {
    const targetTab = ALL_BROWSER_TABS.find((t) => t.id === tabId) ?? INITIAL_BROWSER_TABS[0]
    if (!targetTab) return
    setOpenBrowserTabs((prev) =>
      prev.some((t) => t.id === targetTab.id) ? prev : [...prev, targetTab],
    )
    setBrowserTabId(targetTab.id)
    setActiveFilePreview(null)
    setActiveGenView(null)
    setTerminalOpen(false)
    setBrowserOpen(true)
    setBrowserExpanded(false)
    setShowContext(false)
  }

  function openLocalFileInDock(file: DemoLocalFileItem) {
    setDirty(true)
    setBrowserOpen(false)
    setTerminalOpen(false)
    setActiveGenView(null)
    setShowContext(false)
    setBrowserExpanded(false)
    setActiveFilePreview(file)
  }

  function openGenViewInDock(id: DemoGenViewId) {
    setDirty(true)
    setBrowserOpen(false)
    setTerminalOpen(false)
    setActiveFilePreview(null)
    setShowContext(false)
    setBrowserExpanded(false)
    setActiveGenView(id)
  }

  function saveGenViewToKnowledge(id: DemoGenViewId) {
    const itemId = `k-${id}`
    if (knowledge.some((k) => k.id === itemId && k.status !== 'archived')) return
    setDirty(true)
    const isBoard = id === 'gen-board-arch'
    const isHtml = id === 'gen-html-calc'
    setKnowledge((prev) => {
      if (prev.some((k) => k.id === itemId && k.status !== 'archived')) return prev
      return [
        {
          id: itemId,
          title: isBoard
            ? '生成式视图存储与编辑架构'
            : isHtml
              ? '提示词缓存收益与响应延迟测算器'
              : '缓存收益与不可变存储方案视图',
          kind: '对话沉淀',
          status: 'pending',
          version: isBoard ? boardRevision : 1,
          summary: isBoard
            ? `离线白板（第 ${boardRevision} 版）：对话流静默卡 → 右侧 640px 画布 → 不可变 COW 文件${boardExtraNode ? '（含跨设备摘要批注）' : ''}。`
            : isHtml
              ? '离线交互测算画布：按日均轮数与前缀缓存模式实时测算月度缓存净省、估算成本与首字响应延迟。'
              : '声明式视图：Q1–Q4 提示词缓存净省趋势与不可变 COW vs 原地覆盖对比矩阵。',
          body: isBoard
            ? `## 节点结构\n- 对话流静默卡（白名单净化 SVG）\n- 右侧 640px 宽画布（离线 Excalidraw 编辑）\n- 不可变 COW 文件（新 viewId、版次递增）${boardExtraNode ? '\n- 批注：跨设备仅同步摘要' : ''}`
            : isHtml
              ? '## 测算结论\n- 开启固定前缀缓存后命中率约 72%，显著降低长对话 Token 成本与首字等待时间。\n- 入库正文已剥离全部交互脚本与样式，仅保留结构化结论。'
              : '## 关键结论\n- 提示词缓存净省从 Q1 的 22% 提升至 Q4 的 54%，冷启动损耗收窄至 -3%。\n- 推荐采用不可变 COW 方案以保证崩溃零裂脑与分支隔离。',
          meta: isBoard
            ? `生成式白板 · 第 ${boardRevision} 版`
            : isHtml
              ? '生成式视图 · 离线交互画布'
              : '生成式视图 · 声明式图表',
          time: '刚刚',
          sourceType: 'chat',
          sourceLabel: '生成式视图存入知识库',
        },
        ...prev,
      ]
    })
  }

  function quoteGenViewToChat(id: DemoGenViewId) {
    setDirty(true)
    setBrowserExpanded(false)
    const isBoard = id === 'gen-board-arch'
    const isHtml = id === 'gen-html-calc'
    const chatKey = chatMode === 'new' ? 'new' : activeConvId
    setBrowserQuotesByChat((prev) => {
      const current = prev[chatKey] ?? []
      return {
        ...prev,
        [chatKey]: [
          {
            id: `${id}-${Date.now()}`,
            title: isBoard
              ? '生成式视图存储与编辑架构'
              : isHtml
                ? '提示词缓存收益与响应延迟测算器'
                : '缓存收益与不可变存储方案视图',
            host: isBoard ? `白板 · 第 ${boardRevision} 版` : isHtml ? '离线画布' : '生成式视图',
            excerpt: isBoard
              ? '继续调整离线白板节点关系与跨设备摘要降级说明'
              : isHtml
                ? '基于日均 40 轮前缀缓存测算结果补充多模型档位对比'
                : '基于 Q1–Q4 缓存净省趋势补充下一步优化指标',
          },
          ...current.slice(0, 1),
        ],
      }
    })
  }

  function saveBrowserTabToKnowledge(tab: BrowserDemoTab) {
    const itemId = `k-browser-${tab.id}`
    if (knowledge.some((k) => k.id === itemId && k.status !== 'archived')) return
    setDirty(true)
    setKnowledge((prev) => {
      if (prev.some((k) => k.id === itemId && k.status !== 'archived')) return prev
      return [
        {
          id: itemId,
          title: tab.heading,
          kind: '网页',
          status: 'pending',
          version: 1,
          summary: tab.blocks[0]?.text ?? tab.subtitle,
          body: tab.markdown,
          meta: `侧边浏览器抓取 · ${tab.host}`,
          time: '刚刚',
          sourceType: 'url',
          sourceLabel: `https://${tab.host}${tab.path}`,
          sources: [
            { title: tab.title, url: `https://${tab.host}${tab.path}`, status: '刚刚抓取' },
          ],
        },
        ...prev,
      ]
    })
  }

  function quoteBrowserToChat(tab: BrowserDemoTab, excerpt: string) {
    setDirty(true)
    setBrowserExpanded(false)
    const chatKey = chatMode === 'new' ? 'new' : activeConvId
    setBrowserQuotesByChat((prev) => {
      const current = prev[chatKey] ?? []
      return {
        ...prev,
        [chatKey]: [
          { id: `${tab.id}-${Date.now()}`, title: tab.title, host: tab.host, excerpt },
          ...current.slice(0, 1),
        ],
      }
    })
  }

  function quoteTerminalToChat(quote: { command: string; output: string }) {
    setDirty(true)
    setBrowserExpanded(false)
    const chatKey = chatMode === 'new' ? 'new' : activeConvId
    const firstLine = quote.output.split('\n').find((line) => line.trim()) ?? quote.command
    setBrowserQuotesByChat((prev) => {
      const current = prev[chatKey] ?? []
      return {
        ...prev,
        [chatKey]: [
          {
            id: `term-${Date.now()}`,
            title: quote.command,
            host: '终端 · ~/project/ledge-app',
            excerpt: firstLine,
          },
          ...current.slice(0, 1),
        ],
      }
    })
  }

  function saveTurnAsKnowledge() {
    if (manualKnowledgeSaved) return
    setDirty(true)
    setManualKnowledgeSaved(true)
    setKnowledge((prev) => {
      if (prev.some((k) => k.id === 'k-manual-turn')) return prev
      return [
        {
          id: 'k-manual-turn',
          title: '固定头部 + 尾部上下文缓存命中实践',
          kind: '对话沉淀',
          status: 'pending',
          version: 1,
          summary:
            '系统提示、全局档案与常驻记忆留在固定第 0 条头部，按需记忆与长对话规范提醒挂到本轮尾部且不入历史库，缓存命中率稳定在 89%。',
          body: '### 实践结论\n固定头部保持字节级稳定以命中模型前缀缓存，动态召回上下文统一附于尾部且不污染对话历史。',
          meta: '手动存为知识 · 来自「Q2 本地检索方案与发布节奏评审」',
          time: '刚刚',
          sourceType: 'chat',
          sourceLabel: '手动存为知识 · Q2 本地检索方案与发布节奏评审',
        },
        ...prev,
      ]
    })
  }

  function decideMemory(id: string, action: 'approve' | 'reject', editedContent?: string) {
    setDirty(true)
    if (action === 'approve') {
      setMemories((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, status: 'active', content: editedContent ?? m.content, reviewNote: undefined }
            : m,
        ),
      )
    } else {
      setMemories((prev) => prev.filter((m) => m.id !== id))
      if (memoryDetailId === id) setMemoryDetailId(null)
    }
  }

  function restoreArchivedMemory(id: string) {
    setDirty(true)
    setMemories((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        if (m.archivedFromPending) {
          return {
            ...m,
            status: 'pending',
            inject: '按需检索',
            reviewNote: '从衰减归档恢复',
            pendingDaysLeft: 14,
          }
        }
        return { ...m, status: 'active', inject: '按需检索' }
      }),
    )
  }

  function updateMemoryInject(id: string, inject: InjectionMode) {
    setDirty(true)
    setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, inject } : m)))
  }

  function updateMemoryType(id: string, type: MemoryItem['type']) {
    setDirty(true)
    setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, type } : m)))
  }

  function acceptTidySuggestion() {
    setDirty(true)
    setTidyState('accepted')
    setMemories((prev) => [
      {
        id: 'm-tidy-synth',
        content:
          '桌面工作台架构原则：数据留在本地 SQLite 单库，外部动作均走参数化模板并由用户二次确认。',
        type: '决策',
        status: 'active',
        inject: '每轮常驻',
        scope: '全局可用',
        source: '温故整理采纳',
        time: '刚刚',
        usedTimes: 0,
      },
      ...prev,
    ])
  }

  function undoTidySuggestion() {
    setTidyState('pending')
    setMemories((prev) => prev.filter((m) => m.id !== 'm-tidy-synth'))
  }

  function decideKnowledge(id: string, action: 'accept' | 'reject') {
    setDirty(true)
    if (action === 'accept') {
      setKnowledge((prev) =>
        prev.map((k) =>
          k.id === id ? { ...k, status: 'active', meta: '第 1 版 · 2 块 · 已入库' } : k,
        ),
      )
    } else {
      setKnowledge((prev) => prev.filter((k) => k.id !== id))
      if (knowledgeDetailId === id) setKnowledgeDetailId(null)
    }
  }

  function markKnowledgeFresh(id: string) {
    setDirty(true)
    setKnowledge((prev) =>
      prev.map((k) =>
        k.id === id
          ? { ...k, stale: false, staleReason: undefined, meta: '已复查仍有效 · 第 1 版 · 1 块' }
          : k,
      ),
    )
  }

  function decideKnowledgeProposal(id: string, action: 'accept' | 'reject') {
    setDirty(true)
    setKnowledge((prev) =>
      prev.map((k) => {
        if (k.id !== id || !k.proposal) return k
        if (action === 'reject') {
          return {
            ...k,
            proposal: { ...k.proposal, status: 'rejected' },
          }
        }
        const nextVersion = k.version + 1
        const beforeClean = k.proposal.before.trim()
        const afterClean = k.proposal.after.trim()
        // 兼容正文含反引号等行内 Markdown 标记的句子替换
        const escapedPattern = beforeClean
          .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          .replace(/([A-Za-z0-9_-]+)/g, '`?$1`?')
        const beforeRe = new RegExp(escapedPattern)
        const nextBody = beforeRe.test(k.body)
          ? k.body.replace(beforeRe, afterClean)
          : `${k.body}\n\n${afterClean}`
        const nextChunks = k.chunks?.map((c, idx) => {
          if (idx !== (k.chunks?.length ?? 1) - 1) return c
          if (beforeRe.test(c.text)) return { ...c, text: c.text.replace(beforeRe, afterClean) }
          // 保留同一分块中未受影响的句子（如分号前的 RRF 说明）
          const semiIdx = c.text.indexOf('；')
          if (semiIdx >= 0) {
            return { ...c, text: `${c.text.slice(0, semiIdx + 1)}${afterClean}` }
          }
          return { ...c, text: afterClean }
        })
        const nextVersions = [
          {
            version: nextVersion,
            action: '采纳更新提案',
            time: '刚刚',
            note: k.proposal.reason,
            current: true,
          },
          ...(k.versions ?? []).map((v) => ({ ...v, current: false })),
        ]
        return {
          ...k,
          version: nextVersion,
          body: nextBody,
          chunks: nextChunks,
          versions: nextVersions,
          meta: k.meta.replace(/第 \d+ 版/, `第 ${nextVersion} 版`),
          proposal: { ...k.proposal, status: 'accepted' },
        }
      }),
    )
  }

  function toggleMcp(id: string) {
    setDirty(true)
    setMcpServers((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, enabled: !s.enabled, status: !s.enabled ? 'connected' : 'disabled' }
          : s,
      ),
    )
  }

  function reconnectMcp(id: string) {
    setDirty(true)
    setMcpServers((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, enabled: true, status: 'connected', checkedAt: '刚刚重连成功', error: undefined }
          : s,
      ),
    )
  }

  function setMcpPermission(id: string, permission: McpServerPermission) {
    setDirty(true)
    setMcpServers((prev) => prev.map((s) => (s.id === id ? { ...s, permission } : s)))
  }

  function toggleHandoffTarget(id: string) {
    setDirty(true)
    setHandoffTargets((prev) => prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)))
  }

  function setDefaultHandoffTarget(id: string) {
    setDirty(true)
    setHandoffTargets((prev) => prev.map((t) => ({ ...t, isDefault: t.id === id })))
    setHandoffTargetId(id)
  }

  function toggleCommand(id: string) {
    setDirty(true)
    setCommands((prev) => prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)))
  }

  function setBuiltinPermission(groupId: string, toolId: string, permission: BuiltinPermission) {
    setDirty(true)
    setBuiltinGroups((prev) =>
      prev.map((g) =>
        g.id === groupId
          ? {
              ...g,
              tools: g.tools.map((tool) => (tool.id === toolId ? { ...tool, permission } : tool)),
            }
          : g,
      ),
    )
  }

  function togglePlugin(id: string) {
    setDirty(true)
    setPlugins((prev) => prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p)))
  }

  function toggleSkill(id: string) {
    setDirty(true)
    setSkills((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              enabled: !s.enabled,
              loadMode: !s.enabled ? 'auto' : 'off',
            }
          : s,
      ),
    )
  }

  function setSkillLoadMode(id: string, loadMode: 'auto' | 'manual' | 'always' | 'off') {
    setDirty(true)
    setSkills((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              loadMode,
              enabled: loadMode !== 'off',
            }
          : s,
      ),
    )
  }

  const chatPendingMemory = memories.find((m) => m.id === 'm-pending-1')

  return (
    <div id="workbench" className="scroll-mt-20">
      {/* 窗口外快捷场景跳转 */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Ledge 真实界面快速导览"
          className="inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-soft p-1"
        >
          {PREVIEW_SHORTCUTS.map((shortcut) => {
            const selected = activeShortcutId === shortcut.id
            return (
              <button
                key={shortcut.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => applyShortcut(shortcut)}
                className={`h-7 cursor-pointer rounded-md px-2.5 text-meta font-medium transition-colors duration-120 ${
                  selected ? 'bg-surface text-ink shadow-seg' : 'text-ink2 hover:bg-sel'
                }`}
              >
                {shortcut.label}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-2.5 text-meta text-ink3">
          <span>{PREVIEW_SHORTCUTS.find((s) => s.id === activeShortcutId)?.hint}</span>
          {dirty && (
            <button
              type="button"
              onClick={resetDemo}
              className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-soft px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-sel"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.65} />
              <span>重置演示</span>
            </button>
          )}
        </div>
      </div>

      {/* Layer 0：Satin 统一外层壳（bg-side）+ 42px 顶栏 + 左侧栏 + 单一圆角工作板（bg-bg） */}
      <div className="relative flex min-h-[700px] flex-col overflow-hidden rounded-[14px] border border-line bg-side shadow-pop md:h-[760px]">
        {/* 全局 42px 顶栏 */}
        <DetailTopbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          chatBreadcrumb={chatBreadcrumb}
          detailBreadcrumb={detailBreadcrumb}
          stepper={topbarStepper}
          rightPanel={
            activeTab === 'chat'
              ? {
                  open:
                    showContext &&
                    !browserOpen &&
                    !terminalOpen &&
                    activeFilePreview === null &&
                    activeGenView === null,
                  onToggle: () => {
                    if (
                      showContext &&
                      !browserOpen &&
                      !terminalOpen &&
                      activeFilePreview === null &&
                      activeGenView === null
                    ) {
                      setShowContext(false)
                    } else {
                      setBrowserOpen(false)
                      setTerminalOpen(false)
                      setActiveFilePreview(null)
                      setActiveGenView(null)
                      setBrowserExpanded(false)
                      setShowContext(true)
                    }
                  },
                }
              : null
          }
          browserDock={
            activeTab === 'chat'
              ? {
                  open:
                    browserOpen ||
                    terminalOpen ||
                    activeFilePreview !== null ||
                    activeGenView !== null,
                  terminalOpen,
                  filePreview: activeFilePreview
                    ? {
                        name: activeFilePreview.name,
                        ext: activeFilePreview.ext,
                        iconTone: activeFilePreview.iconTone,
                        lineSuffix: `:${activeFilePreview.lineStart}–${activeFilePreview.lineEnd}`,
                      }
                    : null,
                  genViewPreview: activeGenView
                    ? {
                        title:
                          activeGenView === 'gen-board-arch'
                            ? '生成式视图存储与编辑架构'
                            : activeGenView === 'gen-html-calc'
                              ? '提示词缓存收益与响应延迟测算器'
                              : '缓存收益与不可变存储方案视图',
                        revision: activeGenView === 'gen-board-arch' ? boardRevision : 1,
                      }
                    : null,
                  expanded: browserExpanded,
                  activeTabId: browserTabId,
                  tabs: openBrowserTabs,
                  onToggleOpen: () => {
                    setTerminalOpen(false)
                    setActiveFilePreview(null)
                    setActiveGenView(null)
                    setShowContext(false)
                    setBrowserOpen(true)
                  },
                  onOpenTerminal: () => {
                    setBrowserOpen(false)
                    setActiveFilePreview(null)
                    setActiveGenView(null)
                    setShowContext(false)
                    setTerminalOpen(true)
                  },
                  onSelectTab: (id) => {
                    setBrowserTabId(id)
                    setTerminalOpen(false)
                    setActiveFilePreview(null)
                    setActiveGenView(null)
                    setBrowserOpen(true)
                    setShowContext(false)
                  },
                  onToggleExpand: () => setBrowserExpanded((v) => !v),
                  onClose: () => {
                    setBrowserOpen(false)
                    setTerminalOpen(false)
                    setActiveFilePreview(null)
                    setActiveGenView(null)
                    setBrowserExpanded(false)
                  },
                }
              : null
          }
        />

        {/* 顶栏下方：左侧栏 + 单一圆角工作板 */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* 左侧导航栏（Layer 0 bg-side，220px） */}
          {sidebarOpen && (
            <aside className="flex w-full shrink-0 flex-col bg-side select-none md:w-[220px]">
              {/* 顶部半透明白卡「新对话 ⌘N」 */}
              <div className="px-2.5 pt-0.5 pb-2">
                <button
                  type="button"
                  aria-current={activeTab === 'chat' && chatMode === 'new' ? 'page' : undefined}
                  onClick={() => {
                    switchTab('chat')
                    setChatMode('new')
                    setBrowserQuotesByChat((prev) => {
                      if (!prev.new) return prev
                      const next = { ...prev }
                      delete next.new
                      return next
                    })
                  }}
                  className={`flex h-8 w-full cursor-pointer items-center gap-2 rounded-[8px] px-2.5 text-ui font-medium text-ink shadow-side-active transition-colors duration-120 ${
                    activeTab === 'chat' && chatMode === 'new'
                      ? 'bg-side-active'
                      : 'bg-new-chat-bg hover:bg-side-active'
                  }`}
                >
                  <SquarePen className="h-[15px] w-[15px] text-ink2" strokeWidth={1.7} />
                  <span className="flex-1 truncate text-left">新对话</span>
                  <kbd className="font-sans text-micro font-normal text-ink4">⌘N</kbd>
                </button>
              </div>

              {/* 4 项主导航（白底漂浮选中胶囊 + 6px bg-attn 待关注点与等宽数字） */}
              <nav className="flex flex-row gap-px overflow-x-auto px-2.5 pb-2.5 md:flex-col">
                {(
                  [
                    { id: 'console' as const, label: '控制台', icon: LayoutDashboard, badge: inboxCount },
                    { id: 'memory' as const, label: '记忆', icon: Layers, badge: 0 },
                    {
                      id: 'knowledge' as const,
                      label: '知识库',
                      icon: BookOpen,
                      badge: pendingKnowledge.length,
                    },
                    { id: 'extensions' as const, label: '扩展', icon: Blocks, badge: 0 },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon
                  const current = activeTab === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={current ? 'page' : undefined}
                      onClick={() => switchTab(item.id)}
                      className={`flex h-8 shrink-0 cursor-pointer items-center gap-[9px] rounded-[8px] px-[9px] text-ui transition-colors duration-120 md:w-full ${
                        current
                          ? 'bg-side-active font-medium text-ink shadow-side-active'
                          : 'text-ink2 hover:bg-hover'
                      }`}
                    >
                      <Icon
                        className={`h-[15px] w-[15px] ${current ? 'text-ink' : 'text-ink3'}`}
                        strokeWidth={1.65}
                      />
                      <span className="flex-1 truncate text-left">{item.label}</span>
                      {item.badge > 0 && (
                        <span className="tnum inline-flex items-center gap-[5px] text-meta font-medium text-attn">
                          <AttentionDot tone="attn" />
                          <span>{item.badge}</span>
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>

              {/* 「对话」栏头（含新建分组与排序图标） */}
              <div className="hidden shrink-0 items-center justify-between border-t border-line pt-2 pr-2.5 pb-1.5 pl-[18px] md:flex">
                <span className="text-micro font-medium tracking-[0.02em] text-ink4">对话</span>
                <div className="flex items-center gap-0.5 text-ink3">
                  <span
                    title="新建分组"
                    className="inline-flex size-[22px] items-center justify-center rounded-[6px]"
                  >
                    <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </span>
                  <span
                    title="排序方式"
                    className="inline-flex size-[22px] items-center justify-center rounded-[6px]"
                  >
                    <ArrowDownWideNarrow className="h-3.5 w-3.5" strokeWidth={1.7} />
                  </span>
                </div>
              </div>

              {/* 置顶 + 开闭文件夹分组 + 细线分隔无标题平铺区（无「最近」标题） */}
              <div className="hidden min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-2.5 pt-0.5 pb-2.5 md:flex">
                {/* 置顶 */}
                <section aria-label="置顶" className="flex flex-col gap-px">
                  <div className="flex h-6 items-center gap-[7px] px-2 text-micro font-medium text-ink4">
                    <Pin className="h-3 w-3" strokeWidth={1.75} />
                    <span className="flex-1 truncate">置顶</span>
                    <span className="tnum font-normal">{SIDEBAR_PINNED.length}</span>
                  </div>
                  {SIDEBAR_PINNED.map((conv) => {
                    const selected =
                      activeTab === 'chat' && chatMode !== 'new' && activeConvId === conv.id
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => {
                          switchTab('chat')
                          setChatMode(conv.mode)
                          setActiveConvId(conv.id)
                        }}
                        className={`flex h-[31px] w-full cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-left text-ui transition-colors duration-120 ${
                          selected
                            ? 'bg-side-active font-medium text-ink shadow-side-active'
                            : 'text-ink2 hover:bg-hover'
                        }`}
                      >
                        <span className="min-w-0 flex-1 truncate">{conv.title}</span>
                        {conv.indicator === 'confirm' && (
                          <span className="relative inline-flex size-4 shrink-0 items-center justify-center text-ink2">
                            <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <AttentionDot
                              tone="attn"
                              className="absolute -top-0.5 -right-0.5 ring-[1.5px] ring-side"
                            />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </section>

                {/* 自定义分组：文件夹开闭图标替代箭头 */}
                {SIDEBAR_GROUPS.map((group) => {
                  const collapsed = Boolean(collapsedGroups[group.id])
                  return (
                    <section key={group.id} aria-label={group.name} className="flex flex-col gap-px">
                      <button
                        type="button"
                        aria-expanded={!collapsed}
                        onClick={() =>
                          setCollapsedGroups((prev) => ({ ...prev, [group.id]: !collapsed }))
                        }
                        className="flex h-7 w-full cursor-pointer items-center gap-[7px] rounded-[7px] px-2 text-left text-meta font-medium text-ink2 transition-colors duration-120 hover:bg-hover"
                      >
                        {collapsed ? (
                          <Folder className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.7} />
                        ) : (
                          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.7} />
                        )}
                        <span className="min-w-0 flex-1 truncate">{group.name}</span>
                        {group.manualSaveOnly && (
                          <span
                            title="仅手动保存（不自动沉淀与温故）"
                            className="inline-flex shrink-0 items-center text-ink4"
                          >
                            <EyeOff className="h-3 w-3" strokeWidth={1.7} aria-label="仅手动保存" />
                          </span>
                        )}
                        <span className="tnum text-micro font-normal text-ink4">
                          {group.items.length}
                        </span>
                      </button>
                      {!collapsed && (
                        <div className="flex flex-col gap-px pt-px">
                          {group.items.map((conv) => {
                            const selected =
                              activeTab === 'chat' &&
                              chatMode !== 'new' &&
                              activeConvId === conv.id
                            return (
                              <button
                                key={conv.id}
                                type="button"
                                onClick={() => {
                                  switchTab('chat')
                                  setChatMode(conv.mode)
                                  setActiveConvId(conv.id)
                                }}
                                className={`flex h-[31px] w-full cursor-pointer items-center gap-1.5 rounded-[8px] pr-2 pl-7 text-left text-ui transition-colors duration-120 ${
                                  selected
                                    ? 'bg-side-active font-medium text-ink shadow-side-active'
                                    : 'text-ink2 hover:bg-hover'
                                }`}
                              >
                                <span className="min-w-0 flex-1 truncate">{conv.title}</span>
                                {conv.indicator === 'running' && (
                                  <AttentionDot tone="neutral" pulse speed="active" />
                                )}
                                {conv.indicator === 'unread' && !selected && (
                                  <AttentionDot tone="attn" />
                                )}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </section>
                  )
                })}

                {/* 未分组对话：去掉「最近」标题，直接以极淡细线分隔平铺；超过 15 条折叠旧项并自动透出当前选中会话 */}
                {(() => {
                  const limit = 15
                  const isOverLimit = SIDEBAR_UNGROUPED.length > limit
                  const head = isOverLimit ? SIDEBAR_UNGROUPED.slice(0, limit) : SIDEBAR_UNGROUPED
                  const tail = isOverLimit ? SIDEBAR_UNGROUPED.slice(limit) : []
                  const activeInTail =
                    !ungroupedExpanded && activeTab === 'chat' && chatMode !== 'new'
                      ? tail.find((c) => c.id === activeConvId)
                      : undefined
                  const visibleUngrouped =
                    !isOverLimit || ungroupedExpanded
                      ? SIDEBAR_UNGROUPED
                      : activeInTail
                        ? [...head, activeInTail]
                        : head
                  const hiddenCount = ungroupedExpanded
                    ? 0
                    : tail.length - (activeInTail ? 1 : 0)
                  const showToggle = isOverLimit && (ungroupedExpanded || hiddenCount > 0)
                  return (
                    <div className="mt-0.5 flex flex-col gap-px border-t border-line pt-2">
                      {visibleUngrouped.map((conv) => {
                        const selected =
                          activeTab === 'chat' && chatMode !== 'new' && activeConvId === conv.id
                        return (
                          <button
                            key={conv.id}
                            type="button"
                            onClick={() => {
                              switchTab('chat')
                              setChatMode(conv.mode)
                              setActiveConvId(conv.id)
                            }}
                            className={`flex h-[31px] w-full cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-left text-ui transition-colors duration-120 ${
                              selected
                                ? 'bg-side-active font-medium text-ink shadow-side-active'
                                : 'text-ink2 hover:bg-hover'
                            }`}
                          >
                            <span className="min-w-0 flex-1 truncate">{conv.title}</span>
                            {conv.indicator === 'running' && (
                              <AttentionDot tone="neutral" pulse speed="active" />
                            )}
                            {conv.indicator === 'unread' && !selected && (
                              <AttentionDot tone="attn" />
                            )}
                          </button>
                        )
                      })}
                      {showToggle && (
                        <button
                          type="button"
                          aria-expanded={ungroupedExpanded}
                          onClick={() => setUngroupedExpanded((prev) => !prev)}
                          className="tnum mt-0.5 flex h-[28px] w-full cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-left text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                        >
                          <ChevronDown
                            className={`h-3 w-3 shrink-0 text-ink4 transition-transform duration-150 ${
                              ungroupedExpanded ? 'rotate-180' : ''
                            }`}
                            strokeWidth={1.75}
                          />
                          <span>
                            {ungroupedExpanded ? '收起' : `展开其余 ${hiddenCount} 条`}
                          </span>
                        </button>
                      )}
                    </div>
                  )
                })()}
              </div>

              {/* 底栏：左账户下拉菜单 + 底边与工作板齐平（完全同步态不显示常驻绿点） */}
              <div className="relative hidden shrink-0 items-center justify-between gap-1 border-t border-line px-2.5 pt-2 pb-0 md:flex">
                <button
                  type="button"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className={`flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[8px] pr-2 pl-1 text-left transition-colors duration-120 ${
                    accountMenuOpen ? 'bg-sel' : 'hover:bg-hover'
                  }`}
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-avatar text-micro font-semibold text-ink">
                    {profile.name.slice(0, 1)}
                  </span>
                  <span className="truncate text-ui font-medium text-ink">{profile.name}</span>
                  <ChevronDown
                    className={`h-3 w-3 shrink-0 text-ink3 transition-transform duration-150 ${
                      accountMenuOpen ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.65}
                  />
                </button>

                {/* 账户下拉浮层（纯 shadow-pop bg-bg，支持原地快捷切换明暗与双风格） */}
                {accountMenuOpen && (
                  <>
                    <div
                      aria-hidden="true"
                      onClick={() => setAccountMenuOpen(false)}
                      className="fixed inset-0 z-10"
                    />
                    <div
                      role="menu"
                      aria-label="账户菜单"
                      className="panel-fade-in absolute bottom-full left-2.5 z-20 mb-2 flex w-[232px] flex-col gap-0.5 rounded-[10px] bg-bg p-1.5 text-ui shadow-pop"
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => openSettings('general', null)}
                        className="flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Settings className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                          <span>设置</span>
                        </span>
                        <span className="text-micro text-ink4">⌘,</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => openSettings('memory', 'style')}
                        className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                        <span>全局档案与偏好</span>
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => openSettings('model', null)}
                        className="flex h-8 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                      >
                        <Cpu className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                        <span>模型与网关</span>
                      </button>
                      <div className="my-1 h-px bg-line" />
                      <div className="flex h-8 items-center justify-between gap-2 px-2">
                        <span className="text-meta text-ink2">外观</span>
                        <div className="flex gap-0.5 rounded-[6px] bg-soft p-0.5">
                          {(
                            [
                              { id: 'light' as SiteTheme, label: '浅色', icon: Sun },
                              { id: 'dark' as SiteTheme, label: '深色', icon: Moon },
                              { id: 'auto' as SiteTheme, label: '跟随系统', icon: Monitor },
                            ] as const
                          ).map((opt) => {
                            const Icon = opt.icon
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                aria-label={opt.label}
                                title={opt.label}
                                onClick={() => setTheme(opt.id)}
                                className={`inline-flex h-[22px] w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors duration-120 ${
                                  theme === opt.id
                                    ? 'bg-surface text-ink shadow-seg'
                                    : 'text-ink3 hover:bg-hover'
                                }`}
                              >
                                <Icon className="h-3 w-3" strokeWidth={1.7} />
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      <div className="flex h-8 items-center justify-between gap-2 px-2">
                        <span className="text-meta text-ink2">界面风格</span>
                        <div className="flex gap-0.5 rounded-[6px] bg-soft p-0.5 text-micro">
                          {(
                            [
                              { id: 'satin' as SiteStyle, label: '净灰' },
                              { id: 'warm' as SiteStyle, label: '暖纸' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setStyle(opt.id)}
                              className={`h-[22px] cursor-pointer rounded-[5px] px-2 transition-colors duration-120 ${
                                style === opt.id
                                  ? 'bg-surface font-medium text-ink shadow-seg'
                                  : 'text-ink3 hover:bg-hover'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </aside>
          )}

          {/* Layer 1：单个 rounded-[10px] border-line bg-bg 主工作板 */}
          <div
            className={`mb-2 mr-2 flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-[10px] border border-line bg-bg shadow-workspace ${
              sidebarOpen ? 'ml-2 md:ml-0' : 'ml-2'
            }`}
          >
            {/* 1. 对话页 */}
            {activeTab === 'chat' && (
              <div key="chat" className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-hidden">
                <main
                  className={`min-h-0 min-w-0 flex-1 flex-col bg-bg ${
                    (browserOpen ||
                      terminalOpen ||
                      activeFilePreview !== null ||
                      activeGenView !== null) &&
                    browserExpanded
                      ? 'hidden'
                      : browserOpen ||
                          terminalOpen ||
                          activeFilePreview !== null ||
                          activeGenView !== null
                        ? 'hidden lg:flex'
                        : 'flex'
                  }`}
                >
                  {/* 新对话欢迎态 */}
                  {chatMode === 'new' && (
                    <div className="flex flex-1 flex-col items-center justify-center px-6 pb-6">
                      <h3 className="m-0 text-hero font-medium tracking-[-0.015em] text-ink">
                        下午好，{profile.name}
                      </h3>
                      <div className="mt-7 w-full max-w-[540px]">
                        <div className="mb-2 text-micro text-ink3">接着推进</div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => {
                              setChatMode('review')
                              setActiveConvId('conv-review')
                            }}
                            className="flex cursor-pointer flex-col gap-1.5 rounded-[12px] bg-soft p-3.5 text-left transition-colors duration-120 hover:bg-sel"
                          >
                            <Sprout className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                            <div className="text-ui font-medium text-ink">
                              给网页快照补语义变动摘要
                            </div>
                            <p className="m-0 text-micro leading-[1.55] text-ink2">
                              刚有 1 条 Electron 侧边浏览器文档因正文变化被标「可能过时」，正好可以拿它做最小验证。
                            </p>
                            <span className="mt-auto pt-1 text-micro text-ink3">
                              本地向量检索中文召回对比 · 12 月 2 日
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setChatMode('handoff')
                              setActiveConvId('conv-handoff')
                            }}
                            className="flex cursor-pointer flex-col gap-1.5 rounded-[12px] bg-soft p-3.5 text-left transition-colors duration-120 hover:bg-sel"
                          >
                            <span className="w-fit rounded bg-bg px-1.5 py-0.5 text-micro text-ink3">
                              联想
                            </span>
                            <div className="text-ui font-medium text-ink">
                              PR #148 合并前可对照 ADR-004 验收
                            </div>
                            <p className="m-0 text-micro leading-[1.55] text-ink2">
                              这条待办涉及外部交接表结构与目标快照，和知识库里的 ADR-004 安全约束直接对应。
                            </p>
                            <span className="mt-auto pt-1 text-micro text-ink3">
                              确认 PR #148 复合索引与回滚脚本…
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 对话 1：完整 M29 富内容凹槽 + 行内确认卡 */}
                  {chatMode === 'review' && (
                    <div
                      ref={reviewChatScrollRef}
                      className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-3"
                    >
                      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-3">
                        <div className="ml-auto max-w-[84%] rounded-[14px] bg-user px-3.5 py-2 text-ui leading-[1.6] text-ink">
                          把 sqlite-vec 冒烟结果、方案对比表、RRF 融合链路和表结构 Diff 整理出来；另外记住本地联调优先走代理，技术对比末尾都要给一句推荐方案。
                        </div>

                        {/* 对话过程条：1px 步进轨道 + 思考与统一「联网搜索」步骤（完成态中性无色） */}
                        <div className="flex flex-col">
                          <button
                            type="button"
                            aria-expanded={processTraceOpen}
                            onClick={() => setProcessTraceOpen((v) => !v)}
                            className="-ml-2 inline-flex h-[30px] cursor-pointer items-center gap-2 self-start rounded-[8px] px-2 text-ui text-ink3 transition-colors duration-120 hover:bg-hover"
                          >
                            <span className="flex h-4 w-5 shrink-0 items-center justify-center text-ink3">
                              <CircleEllipsis className="h-[14px] w-[14px]" strokeWidth={1.65} />
                            </span>
                            <span className="tnum min-w-0 truncate">
                              联网搜索了 1 次，用时 {DEMO_WEB_SEARCH.totalDurationText}
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 shrink-0 text-ink4 transition-transform duration-200 ${
                                processTraceOpen ? 'rotate-180' : ''
                              }`}
                              strokeWidth={1.85}
                            />
                          </button>
                          {processTraceOpen && (
                            <div className="mt-1 mb-0.5 flex flex-col">
                              <div className="ledge-step-in flex items-stretch">
                                <div className="relative flex w-5 shrink-0 flex-col items-center">
                                  <span aria-hidden="true" className="h-[9px] w-px bg-transparent" />
                                  <span className="z-10 flex size-4 shrink-0 items-center justify-center text-ink3">
                                    <CircleEllipsis className="h-3.5 w-3.5" strokeWidth={1.65} />
                                  </span>
                                  <span
                                    aria-hidden="true"
                                    className="ledge-rail-grow min-h-[8px] w-px flex-1 bg-line2"
                                  />
                                </div>
                                <div className="flex min-h-[32px] min-w-0 flex-1 items-center gap-2 rounded-[7px] px-2 text-ui">
                                  <span className="shrink-0 text-ink2">思考</span>
                                  <span className="min-w-0 flex-1 truncate text-ink3">
                                    {DEMO_WEB_SEARCH.thinkingPreview}
                                  </span>
                                  <span className="tnum shrink-0 text-meta text-ink3">
                                    {DEMO_WEB_SEARCH.thinkingDurationText}
                                  </span>
                                </div>
                              </div>
                              <div className="ledge-step-in flex items-stretch">
                                <div className="relative flex w-5 shrink-0 flex-col items-center">
                                  <span aria-hidden="true" className="h-[9px] w-px bg-line2" />
                                  <span className="z-10 flex size-4 shrink-0 items-center justify-center text-ink3">
                                    <Globe className="h-3.5 w-3.5" strokeWidth={1.65} />
                                  </span>
                                </div>
                                <div className="flex min-h-[32px] min-w-0 flex-1 items-center gap-2 rounded-[7px] px-2 text-ui">
                                  <span className="shrink-0 text-ink2">联网搜索</span>
                                  <span className="min-w-0 flex-1 truncate text-ink3">
                                    {DEMO_WEB_SEARCH.query}
                                  </span>
                                  <span className="tnum shrink-0 text-meta text-ink3">
                                    命中 {DEMO_WEB_SEARCH.sources.length} 条
                                  </span>
                                  <span className="tnum shrink-0 text-meta text-ink3">
                                    {DEMO_WEB_SEARCH.durationText}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 可折叠只读终端块（展开以 1px border-rc-line 分隔，无复制按钮） */}
                        <RichTerminalPreview
                          command="bun run smoke --sqlite-vec --profile=arm64"
                          output={DEMO_TERMINAL_OUTPUT}
                          summary="已完成"
                          duration="1.4s"
                        />

                        <p className="m-0 text-ui leading-[1.65] text-ink">
                          已完成离线冒烟与中文 Top-5 召回对比。结论上建议采用{' '}
                          <strong className="font-semibold">SQLite + FTS5 + sqlite-vec</strong>{' '}
                          单库混合检索，核心融合逻辑位于
                          <InlineLocalFileCapsule
                            file={DEMO_LOCAL_FILES[0]!}
                            active={activeFilePreview?.id === DEMO_LOCAL_FILES[0]!.id}
                            onOpen={openLocalFileInDock}
                          />
                          ，表结构变更见
                          <InlineLocalFileCapsule
                            file={DEMO_LOCAL_FILES[1]!}
                            active={activeFilePreview?.id === DEMO_LOCAL_FILES[1]!.id}
                            onOpen={openLocalFileInDock}
                          />
                          ，相关基准结论已对照工作台已有条目
                          <InlineLedgeEntityCapsule
                            kind="knowledge"
                            meta="知识库 · 第 2 版"
                            title="本地向量检索中文召回对比"
                            summary="以 128 条真实中文知识片段为基准，SQLite FTS5 + sqlite-vec RRF（k=60）混合检索 Top-5 命中率达 92%，常驻内存 18 MB 且完全离线可用。"
                            onOpen={() => {
                              switchTab('knowledge')
                              setKnowledgeDetailId('k-vector')
                            }}
                          />
                          与联网基准（平滑常数
                          <InlineMathPreview />
                          ）确认无误
                          <InlineCitationCapsule
                            sources={DEMO_WEB_SEARCH.sources}
                            onOpenSource={(src) =>
                              openSourceInSideBrowser(src.browserTabId ?? 'bt-sqlite')
                            }
                          />
                          ：
                        </p>

                        {/* 离线排版块级数学公式（零外链 CDN，悬停右上角复制 LaTeX） */}
                        <RichMathBlockPreview />

                        {/* 冷暖联动表头表格 */}
                        <RichTablePreview headers={DEMO_TABLE_HEADERS} rows={DEMO_TABLE_ROWS} />

                        {/* 纯 DOM 横向柱图 */}
                        <RichBarChartPreview
                          title="中文 Top-5 召回率构成"
                          series={['FTS5 关键词', 'sqlite-vec 向量增益']}
                          rows={DEMO_CHART_ROWS}
                        />

                        {/* M56 生成式视图与 Excalidraw 白板软凹槽预览卡组（点击「图表与白板」快捷入口自动滚定位至此） */}
                        <div ref={genViewCardsRef} className="flex flex-col gap-3">
                          <GenDeclarativeCardPreview
                            savedToKnowledge={knowledge.some(
                              (k) => k.id === 'k-gen-chart-bench' && k.status !== 'archived',
                            )}
                            onSaveToKnowledge={() => saveGenViewToKnowledge('gen-chart-bench')}
                            onOpenInDock={() => openGenViewInDock('gen-chart-bench')}
                            onBringToChat={() => quoteGenViewToChat('gen-chart-bench')}
                          />

                          <GenExcalidrawCardPreview
                            revision={boardRevision}
                            extraNode={boardExtraNode}
                            savedToKnowledge={knowledge.some(
                              (k) => k.id === 'k-gen-board-arch' && k.status !== 'archived',
                            )}
                            onSaveToKnowledge={() => saveGenViewToKnowledge('gen-board-arch')}
                            onOpenInDock={() => openGenViewInDock('gen-board-arch')}
                            onBringToChat={() => quoteGenViewToChat('gen-board-arch')}
                          />

                          <GenHtmlSandboxCardPreview
                            savedToKnowledge={knowledge.some(
                              (k) => k.id === 'k-gen-html-calc' && k.status !== 'archived',
                            )}
                            onSaveToKnowledge={() => saveGenViewToKnowledge('gen-html-calc')}
                            onOpenInDock={() => openGenViewInDock('gen-html-calc')}
                            onBringToChat={() => quoteGenViewToChat('gen-html-calc')}
                          />
                        </div>

                        {/* 简约流程图（支持复制源码与放大弹窗） */}
                        <RichFlowchartPreview title="混合检索 RRF 召回链路" />

                        {/* 轻标题代码凹槽 */}
                        <RichCodePreview title="search-hybrid.ts" lang="TS" lines={DEMO_CODE_LINES} />

                        {/* 轻标题 Diff 凹槽 */}
                        <RichDiffPreview title="0041_vec_index.sql" lines={DEMO_DIFF_LINES} />

                        {/* 无左粗边提示卡 */}
                        <RichCalloutPreview
                          variant="note"
                          title="发布前门禁提示"
                          body="打包 Apple Silicon 正式版前须验证 vec0.dylib 动态库加载与混合检索冒烟，避免离线环境回退为纯关键词。"
                        />

                        {/* 安全 <details> 折叠卡 + Satin 任务清单 + 跨段脚注悬停预览 */}
                        <RichDetailsChecklistPreview key={`details-${demoVersion}`} />

                        {/* 四源图片卡片、流式模糊显影、外链放行胶囊与桌面级缩放灯箱 */}
                        <RichImageGalleryPreview
                          key={`img-gallery-${demoVersion}`}
                          images={DEMO_STREAM_IMAGES}
                          externalImage={DEMO_EXTERNAL_IMAGE_ITEM}
                        />

                        {/* 回答底部可折叠参考来源行（默认收起为一行无框小字，点击展开列表并在侧边浏览器打开） */}
                        <section aria-label="参考来源" className="flex flex-col">
                          <button
                            type="button"
                            aria-expanded={sourcesOpen}
                            onClick={() => setSourcesOpen((prev) => !prev)}
                            className="-ml-1.5 flex cursor-pointer items-center gap-1.5 self-start rounded-[6px] px-1.5 py-0.5 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                          >
                            <Globe className="h-[13px] w-[13px] shrink-0 text-ink3" strokeWidth={1.65} />
                            <span>参考来源</span>
                            <span className="tnum text-ink4">· {DEMO_WEB_SEARCH.sources.length}</span>
                            <ChevronRight
                              className={`h-3 w-3 shrink-0 transition-transform duration-150 ${sourcesOpen ? 'rotate-90' : ''}`}
                              strokeWidth={2}
                            />
                          </button>
                          {sourcesOpen && (
                            <div className="mt-1 ml-[7px] flex flex-col gap-0.5 border-l border-line pl-3.5">
                              {DEMO_WEB_SEARCH.sources.map((source) => (
                                <button
                                  key={source.url}
                                  type="button"
                                  title={`${source.title}\n${source.snippet}`}
                                  onClick={() => {
                                    openSourceInSideBrowser(source.browserTabId ?? 'bt-sqlite')
                                  }}
                                  className="-ml-1.5 flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-[6px] px-1.5 py-1 text-left text-meta transition-colors duration-120 hover:bg-hover"
                                >
                                  <span className="min-w-0 truncate text-ink2">{source.title}</span>
                                  <span className="shrink-0 text-micro text-ink4">
                                    {source.host}
                                  </span>
                                </button>
                              ))}
                            </div>
                          )}
                        </section>

                        {/* 助手底部轻量操作行：存为知识 + 显式记忆撤销行 */}
                        <div className="flex flex-wrap items-center gap-2 pt-0.5 text-micro text-ink3">
                          <button
                            type="button"
                            onClick={saveTurnAsKnowledge}
                            className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 transition-colors duration-120 ${
                              manualKnowledgeSaved
                                ? 'bg-sel text-ink2'
                                : 'bg-soft text-ink2 hover:bg-sel'
                            }`}
                          >
                            <BookOpen className="h-3 w-3" strokeWidth={1.65} />
                            <span>
                              {manualKnowledgeSaved ? '已存为知识草稿（待入库）' : '存为知识'}
                            </span>
                          </button>
                          {manualKnowledgeSaved && (
                            <button
                              type="button"
                              onClick={() => {
                                switchTab('knowledge')
                                setKnowledgeStatus('pending')
                                setKnowledgeDetailId('k-manual-turn')
                              }}
                              className="cursor-pointer rounded px-1.5 py-0.5 text-ink2 transition-colors duration-120 hover:bg-hover"
                            >
                              去知识库查看 →
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 text-meta text-ink3">
                          <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={1.65} />
                          {savedMemoryUndone ? (
                            <span>已撤销本轮主动记下的记忆</span>
                          ) : (
                            <>
                              <span className="truncate">
                                已记住 · Ledge 本地联调优先使用本机 OpenAI 兼容代理
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setDirty(true)
                                  setSavedMemoryUndone(true)
                                }}
                                className="cursor-pointer rounded px-1.5 py-0.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                              >
                                撤销
                              </button>
                            </>
                          )}
                        </div>

                        {/* 行内确认卡 1：全局档案修改建议（AttentionDot 折叠行 + 10px 白底细边卡片 + DiffBox） */}
                        {profileProposal.status === 'pending' ? (
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              aria-expanded={proposalCardOpen}
                              onClick={() => setProposalCardOpen((v) => !v)}
                              className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover"
                            >
                              <AttentionDot tone="attn" />
                              <span>1 条全局档案修改建议</span>
                              <span className="tnum font-mono text-micro font-normal text-ink3">
                                基于 v{profileProposal.baseVersion}
                              </span>
                              {proposalCardOpen ? (
                                <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                              ) : (
                                <ChevronRight className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                              )}
                            </button>
                            {proposalCardOpen && (
                              <div className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-bg p-3.5">
                                <div className="flex items-center justify-between gap-2 text-micro text-ink3">
                                  <span className="font-medium text-ink">
                                    {profileProposal.fieldLabel}
                                  </span>
                                  <span>确认后同步 ~/.ledge/profile.md</span>
                                </div>
                                <DiffBox
                                  before={profileProposal.before}
                                  after={profileProposal.after}
                                  beforeLabel="原来"
                                  afterLabel="改为"
                                />
                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => decideProfileProposal('accept')}
                                    className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                                  >
                                    采纳更新
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openSettings('memory', 'style')}
                                    className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                                  >
                                    查看档案
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => decideProfileProposal('reject')}
                                    className="h-7 cursor-pointer rounded-[7px] px-2 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                                  >
                                    忽略
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-meta text-ink3">
                            {profileProposal.status === 'accepted'
                              ? `✓ 已采纳全局档案更新（v${profile.version}）`
                              : '已忽略全局档案修改建议'}
                          </div>
                        )}

                        {/* 行内确认卡 2：待审核记忆对比卡 */}
                        {chatPendingMemory && chatPendingMemory.status === 'pending' && (
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              aria-expanded={pendingMemoryExpanded}
                              onClick={() => setPendingMemoryExpanded((v) => !v)}
                              className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover"
                            >
                              <AttentionDot tone="attn" />
                              <span>1 条记忆待审核</span>
                              <span className="text-micro font-normal text-ink3">
                                变更已有记忆 · 14 天未确认自动归档
                              </span>
                              {pendingMemoryExpanded ? (
                                <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                              ) : (
                                <ChevronRight className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                              )}
                            </button>
                            {pendingMemoryExpanded && (
                              <div className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-bg p-3.5">
                                <DiffBox
                                  before={chatPendingMemory.replacesOld}
                                  after={chatPendingMemory.content}
                                  beforeLabel="原来"
                                  afterLabel="改为"
                                />
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => decideMemory(chatPendingMemory.id, 'approve')}
                                    className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                                  >
                                    确认更新
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      switchTab('memory')
                                      setMemoryDetailId(chatPendingMemory.id)
                                    }}
                                    className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                                  >
                                    打开详情
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => decideMemory(chatPendingMemory.id, 'reject')}
                                    className="h-7 cursor-pointer rounded-[7px] px-2 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                                  >
                                    保留原记忆
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 旧想法重现折叠行 */}
                        <div>
                          <button
                            type="button"
                            onClick={() => setRecallOpen((v) => !v)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                          >
                            <Sprout className="h-3.5 w-3.5" strokeWidth={1.65} />
                            <span>1 个相关的旧想法</span>
                            {recallOpen ? (
                              <ChevronDown className="h-3 w-3" strokeWidth={1.65} />
                            ) : (
                              <ChevronRight className="h-3 w-3" strokeWidth={1.65} />
                            )}
                          </button>
                          {recallOpen && (
                            <div className="mt-1.5 rounded-[10px] border border-line bg-bg p-3 text-meta">
                              <p className="m-0 leading-[1.6] text-ink">
                                知识库网页复查命中变化时，先生成一句语义变动摘要再标「可能过时」，减少页脚或时间戳变化带来的误报。
                              </p>
                              <div className="mt-1.5 text-micro text-ink3">12 月 2 日提过</div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 对话 2：外部交接架构审查 */}
                  {chatMode === 'handoff' && (
                    <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-3">
                      <div className="mx-auto flex w-full max-w-[620px] flex-col gap-3">
                        <div className="flex flex-col gap-1 text-meta text-ink3">
                          <button
                            type="button"
                            onClick={() => {
                              switchTab('knowledge')
                              setKnowledgeDetailId('k-pr148')
                            }}
                            className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 transition-colors duration-120 hover:bg-hover"
                          >
                            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
                            <span>已写审查记录 · 待合并</span>
                            <ChevronRight className="h-3 w-3" strokeWidth={1.65} />
                          </button>
                          <div className="flex items-center gap-1.5 px-1">
                            <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>已添加待办 · 确认 PR #148 复合索引与回滚脚本落地 · 明天</span>
                          </div>
                        </div>

                        <div className="ml-auto max-w-[82%] rounded-[14px] bg-user px-3.5 py-2.5 text-ui leading-[1.6] text-ink">
                          结论很准。把这两项改动整理成完整的外部交接指令，方便我直接在 Claude Code、Codex 或 Antigravity 里选一个拉起落地。
                        </div>

                        <div className="inline-flex w-fit items-center gap-1.5 text-meta text-ink3">
                          <CircleEllipsis className="h-3.5 w-3.5" strokeWidth={1.65} />
                          <span>发起了外部交接，用时 1 秒</span>
                        </div>

                        <p className="m-0 text-ui leading-[1.65] text-ink">
                          已把上下文、约束和验收条件打包进下方外托架中的交接指令卡片。你可以在右上角切换{' '}
                          <strong className="font-semibold">Claude Code</strong>、
                          <strong className="font-semibold">Codex</strong> 或{' '}
                          <strong className="font-semibold">Antigravity</strong>，选择权限档位后点击「托管执行」在后台自动跑完回传结果，或点击「在 Terminal 打开」亲自交互。
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 来自侧边浏览器的待发送网页引用胶囊（按会话隔离） */}
                  {activeBrowserQuotes.length > 0 && (
                    <div className="mx-auto flex w-full max-w-[660px] flex-wrap items-center gap-1.5 px-5 pb-1.5">
                      {activeBrowserQuotes.map((quote) => (
                        <div
                          key={quote.id}
                          className="inline-flex max-w-full items-center gap-1.5 rounded-[8px] border border-line bg-soft py-1 pr-1.5 pl-2 text-micro text-ink2"
                        >
                          {quote.id.startsWith('term-') ? (
                            <Terminal className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                          ) : (
                            <Globe className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                          )}
                          <span className="shrink-0 font-medium text-ink">{quote.host}</span>
                          <span className="min-w-0 truncate text-ink3">{quote.excerpt}</span>
                          <button
                            type="button"
                            aria-label="移除网页引用"
                            onClick={() =>
                              setBrowserQuotesByChat((prev) => ({
                                ...prev,
                                [activeChatKey]: (prev[activeChatKey] ?? []).filter(
                                  (q) => q.id !== quote.id,
                                ),
                              }))
                            }
                            className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-ink4 hover:bg-hover"
                          >
                            <X className="h-2.5 w-2.5" strokeWidth={1.8} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 附着顶盖外托架（bg-cradle）+ 常驻白底主输入框 */}
                  <ChatCradleComposer
                    key={demoVersion}
                    chatMode={chatMode}
                    providers={providers}
                    activeProviderId={defaultProviderId}
                    defaultModel={defaultModel}
                    defaultEffort={defaultEffort}
                    defaultPermission={defaultPermission}
                    onChangeModelTarget={changeModelTarget}
                    onChangeEffort={changeDefaultEffort}
                    onChangePermission={(p) => {
                      setDirty(true)
                      setDefaultPermission(p)
                    }}
                    onOpenModelSettings={() => openSettings('model', null)}
                    enabledHandoffTargets={enabledHandoffTargets}
                    activeHandoffTarget={activeHandoffTarget}
                    handoffPrompt={handoffPrompt}
                    handoffCommandPreview={handoffCommandPreview}
                    handoffOpenedTarget={handoffOpenedTarget}
                    onChangeHandoffTarget={(id) => {
                      setHandoffTargetId(id)
                      setHandoffOpenedTarget(null)
                    }}
                    onOpenHandoff={(name) => {
                      setDirty(true)
                      setHandoffOpenedTarget(name)
                    }}
                    onMarkDirty={() => setDirty(true)}
                  />
                </main>

                {/* 生成式视图 640px 宽画布、只读文件预览、侧边浏览器、内嵌终端或同底色右侧上下文栏（统一右侧工作区） */}
                {activeGenView ? (
                  <GenViewDockPreview
                    key={activeGenView}
                    viewId={activeGenView}
                    expanded={browserExpanded}
                    boardRevision={boardRevision}
                    boardExtraNode={boardExtraNode}
                    savedToKnowledge={knowledge.some(
                      (k) => k.id === `k-${activeGenView}` && k.status !== 'archived',
                    )}
                    onSaveBoardCow={(nextExtraNode) => {
                      setDirty(true)
                      setBoardExtraNode(nextExtraNode)
                      setBoardRevision((r) => r + 1)
                    }}
                    onSaveToKnowledge={() => saveGenViewToKnowledge(activeGenView)}
                    onBringToChat={() => quoteGenViewToChat(activeGenView)}
                    onClose={() => {
                      setActiveGenView(null)
                      setBrowserExpanded(false)
                      setShowContext(true)
                    }}
                  />
                ) : activeFilePreview ? (
                  <LocalFileDockPreview
                    file={activeFilePreview}
                    expanded={browserExpanded}
                    onClose={() => {
                      setActiveFilePreview(null)
                      setBrowserExpanded(false)
                      setShowContext(true)
                    }}
                  />
                ) : terminalOpen ? (
                  <TerminalDockPreview
                    expanded={browserExpanded}
                    onQuoteToChat={quoteTerminalToChat}
                    onClose={() => {
                      setTerminalOpen(false)
                      setBrowserExpanded(false)
                    }}
                  />
                ) : browserOpen ? (
                  <SideBrowserPreview
                    key={demoVersion}
                    activeTabId={browserTabId}
                    tabs={openBrowserTabs}
                    expanded={browserExpanded}
                    escDisabled={settingsOpen || accountMenuOpen}
                    savedTabStatuses={savedBrowserStatuses}
                    onSaveToKnowledge={saveBrowserTabToKnowledge}
                    onQuoteToChat={quoteBrowserToChat}
                  />
                ) : (
                  showContext && (
                    <ChatContextPanel
                      chatMode={chatMode}
                      drillView={contextDrill}
                      onOpenDrill={setContextDrill}
                      onPopDrill={() => setContextDrill(null)}
                      profile={profile}
                      profileProposal={profileProposal}
                      manualKnowledgeSaved={manualKnowledgeSaved}
                      memories={memories}
                      knowledge={knowledge}
                      mcpServers={mcpServers}
                      skills={skills}
                      commands={commands}
                      handoffTargets={handoffTargets}
                      onToggleMemoryInject={(id) => {
                        const target = memories.find((m) => m.id === id)
                        if (!target) return
                        updateMemoryInject(
                          id,
                          target.inject === '不参与对话' ? '按需检索' : '不参与对话',
                        )
                      }}
                      onOpenMemoryPage={(id) => {
                        switchTab('memory')
                        setMemoryDetailId(id)
                      }}
                      onOpenKnowledgePage={(id) => {
                        switchTab('knowledge')
                        setKnowledgeDetailId(id)
                      }}
                      onOpenExtensionsPage={() => switchTab('extensions')}
                      onOpenProfileSettings={() => openSettings('memory', 'style')}
                    />
                  )
                )}
              </div>
            )}

            {/* 2. 控制台单列纵向节奏流 */}
            {activeTab === 'console' && (
              <ConsoleView
                userName={profile.name}
                mcpServers={mcpServers}
                profileProposal={profileProposal}
                pendingMemories={pendingMemories}
                activeMemories={activeMemories}
                pendingKnowledge={pendingKnowledge}
                todos={todos}
                activities={activities}
                tidyPending={tidyState === 'pending'}
                reviewRunning={reviewRunning}
                reviewRunCount={reviewRunCount}
                onTriggerReview={triggerReviewNow}
                onToggleTodo={toggleTodo}
                onSaveTodoToMemory={saveTodoToMemory}
                onOpenChat={openChatByMode}
                onOpenMemory={(filter = 'all', detailId) => {
                  switchTab('memory')
                  setMemoryFilter(filter)
                  if (detailId) setMemoryDetailId(detailId)
                }}
                onOpenKnowledge={(filter = 'all') => {
                  switchTab('knowledge')
                  setKnowledgeStatus(filter)
                }}
                onOpenExtensionsMcp={() => {
                  switchTab('extensions')
                  setExtSubTab('mcp')
                }}
                onOpenSettings={(sec, sub = null) => openSettings(sec, sub)}
              />
            )}

            {/* 3. 记忆全宽列表 + 整页四段式下钻 */}
            {activeTab === 'memory' && (
              <MemoryWorkspaceView
                memories={memories}
                filter={memoryFilter}
                onFilterChange={setMemoryFilter}
                detailId={memoryDetailId}
                onOpenDetail={setMemoryDetailId}
                tidyState={tidyState}
                onAcceptTidy={acceptTidySuggestion}
                onIgnoreTidy={() => {
                  setDirty(true)
                  setTidyState('ignored')
                }}
                onUndoTidy={undoTidySuggestion}
                onDecideMemory={decideMemory}
                onRestoreArchived={restoreArchivedMemory}
                onUpdateInject={updateMemoryInject}
                onUpdateType={updateMemoryType}
                onOpenChat={openChatByMode}
                onOpenEmbeddingSettings={() => openSettings('model', null)}
                query={memoryQuery}
                onQueryChange={setMemoryQuery}
              />
            )}

            {/* 4. 知识库全宽列表 + 整页五标签下钻 */}
            {activeTab === 'knowledge' && (
              <KnowledgeWorkspaceView
                knowledge={knowledge}
                statusFilter={knowledgeStatus}
                kindFilter={knowledgeKind}
                onStatusChange={setKnowledgeStatus}
                onKindChange={setKnowledgeKind}
                detailId={knowledgeDetailId}
                onOpenDetail={setKnowledgeDetailId}
                onDecideKnowledge={decideKnowledge}
                onMarkFresh={markKnowledgeFresh}
                onDecideProposal={decideKnowledgeProposal}
                onOpenChat={openChatByMode}
                onOpenEmbeddingSettings={() => openSettings('model', null)}
                query={knowledgeQuery}
                onQueryChange={setKnowledgeQuery}
              />
            )}

            {/* 5. 扩展 5 分类全宽直控开关列表 + 整页下钻 */}
            {activeTab === 'extensions' && (
              <ExtensionsView
                subTab={extSubTab}
                onSubTabChange={(tab) => {
                  setExtSubTab(tab)
                  setExtDetailId(null)
                }}
                detailId={extDetailId}
                onOpenDetail={(tab, id) => {
                  setExtSubTab(tab)
                  setExtDetailId(id)
                }}
                mcpServers={mcpServers}
                onToggleMcp={toggleMcp}
                onReconnectMcp={reconnectMcp}
                onSetMcpPermission={setMcpPermission}
                handoffTargets={handoffTargets}
                onToggleHandoffTarget={toggleHandoffTarget}
                onSetDefaultHandoffTarget={setDefaultHandoffTarget}
                commands={commands}
                onToggleCommand={toggleCommand}
                builtinGroups={builtinGroups}
                onSetBuiltinPermission={setBuiltinPermission}
                plugins={plugins}
                onTogglePlugin={togglePlugin}
                skills={skills}
                onToggleSkill={toggleSkill}
                onSetSkillLoadMode={setSkillLoadMode}
              />
            )}
          </div>
        </div>

        {/* 860×620 双层同色设置弹窗 */}
        {settingsOpen && (
          <ModelSettingsModal
            section={settingsSection}
            subview={settingsSubview}
            onChangeSection={(sec, sub = null) => {
              setSettingsSection(sec)
              setSettingsSubview(sub)
            }}
            profile={profile}
            profileRevisions={profileRevisions}
            profileProposal={profileProposal}
            onSaveProfile={saveProfileEdits}
            onRollbackProfile={rollbackProfileTo}
            onDecideProfileProposal={decideProfileProposal}
            providers={providers}
            defaultProviderId={defaultProviderId}
            defaultModel={defaultModel}
            onChangeDefaultTarget={changeModelTarget}
            onToggleProvider={toggleProviderEnabled}
            onSaveProvider={saveProviderConfig}
            onDeleteProvider={deleteProviderConfig}
            onUpdateModel={updateProviderModel}
            defaultEffort={defaultEffort}
            onChangeEffort={changeDefaultEffort}
            defaultPermission={defaultPermission}
            onChangePermission={(p) => {
              setDirty(true)
              setDefaultPermission(p)
            }}
            imageGenEnabled={imageGenEnabled}
            onToggleImageGen={() => {
              setDirty(true)
              setImageGenEnabled((v) => !v)
            }}
            imageGenProviderId={imageGenProviderId}
            imageGenModel={imageGenModel}
            onChangeImageGenTarget={(providerId, model) => {
              setDirty(true)
              setImageGenProviderId(providerId)
              setImageGenModel(model)
            }}
            imageGenAspectRatio={imageGenAspectRatio}
            onChangeImageGenAspectRatio={(ratio) => {
              setDirty(true)
              setImageGenAspectRatio(ratio)
            }}
            embeddingPreset={embeddingPreset}
            onChangeEmbeddingPreset={(p) => {
              setDirty(true)
              setEmbeddingPreset(p)
            }}
            nativeSearchEnabled={nativeSearchEnabled}
            onToggleNativeSearch={() => {
              setDirty(true)
              setNativeSearchEnabled((v) => !v)
            }}
            nativeSearchPriority={nativeSearchPriority}
            onChangeNativeSearchPriority={(priority) => {
              setDirty(true)
              setNativeSearchPriority(priority)
            }}
            nativeSearchTarget={nativeSearchTarget}
            onChangeNativeSearchTarget={(target) => {
              setDirty(true)
              setNativeSearchTarget(target)
            }}
            webSearchPreset={webSearchPreset}
            onChangeWebSearchPreset={(preset) => {
              setDirty(true)
              setWebSearchPreset(preset)
            }}
            webSearchEnabled={webSearchEnabled}
            onToggleWebSearch={() => {
              setDirty(true)
              setWebSearchEnabled((v) => !v)
            }}
            webExtractMode={webExtractMode}
            onChangeWebExtractMode={(mode) => {
              setDirty(true)
              setWebExtractMode(mode)
            }}
            allowedSites={allowedSites}
            onAddAllowedSite={(site) => {
              setDirty(true)
              setAllowedSites((prev) =>
                prev.some((item) => item.toLowerCase() === site.toLowerCase())
                  ? prev
                  : [...prev, site],
              )
            }}
            onRemoveAllowedSite={(site) => {
              setDirty(true)
              setAllowedSites((prev) => prev.filter((item) => item !== site))
            }}
            onRestoreAllowedSites={() => {
              setDirty(true)
              setAllowedSites([...INITIAL_ALLOWED_SITES])
            }}
            allowedDirs={allowedDirs}
            onAddAllowedDir={(dir) => {
              setDirty(true)
              setAllowedDirs((prev) => (prev.includes(dir) ? prev : [...prev, dir]))
            }}
            onRemoveAllowedDir={(dir) => {
              setDirty(true)
              setAllowedDirs((prev) => prev.filter((item) => item !== dir))
            }}
            onRestoreAllowedDirs={() => {
              setDirty(true)
              setAllowedDirs([...INITIAL_ALLOWED_DIRS])
            }}
            cookiesCleared={cookiesCleared}
            onClearCookies={() => {
              setDirty(true)
              setCookiesCleared(true)
            }}
            onClose={() => setSettingsOpen(false)}
          />
        )}
      </div>
    </div>
  )
}

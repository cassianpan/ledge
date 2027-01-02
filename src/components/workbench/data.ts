export type WorkbenchTab = 'chat' | 'console' | 'memory' | 'knowledge' | 'extensions'
export type ChatViewMode = 'new' | 'review' | 'handoff'
export type ExtSubTab = 'mcp' | 'skills' | 'commands' | 'builtin' | 'plugins'
export type SettingsSection = 'general' | 'storage' | 'model' | 'web' | 'memory' | 'sync'
export type SettingsSubview = 'style' | 'allowed-sites' | 'allowed-dirs' | null
export type InjectionMode = '每轮常驻' | '按需检索' | '不参与对话'
export type BuiltinPermission = '自动执行' | '需确认' | '禁用'
export type McpServerPermission = '按风险' | '自动执行' | '需确认'

export type ProviderProtocol = 'openai-chat' | 'openai-responses' | 'anthropic' | 'gemini'
export type EffortLevel = '关' | '低' | '中' | '高' | '极高'
export type PermissionLevel = '逐项确认' | '低风险自动' | '全部放行'
export type NativeSearchPriority = 'native_first' | 'external_first' | 'external_only'
export type ImageAspectRatio = 'auto' | '1:1' | '16:9' | '9:16' | '4:3' | '3:4'

export const EFFORT_LEVELS: readonly EffortLevel[] = ['关', '低', '中', '高', '极高']

export const IMAGE_ASPECT_RATIO_OPTIONS: readonly { value: ImageAspectRatio; label: string }[] = [
  { value: 'auto', label: '自动' },
  { value: '1:1', label: '1:1' },
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
  { value: '4:3', label: '4:3' },
  { value: '3:4', label: '3:4' },
]

export const SUGGESTED_IMAGE_MODELS: Record<ProviderProtocol, readonly string[]> = {
  'openai-chat': ['gpt-image-1', 'dall-e-3'],
  'openai-responses': ['gpt-image-1', 'gpt-4.1', 'dall-e-3'],
  gemini: ['gemini-2.5-flash-image-preview', 'gemini-3-pro-image-preview'],
  anthropic: [],
}

export const PROVIDER_PROTOCOL_LABELS: Record<ProviderProtocol, string> = {
  'openai-chat': 'OpenAI Chat',
  'openai-responses': 'OpenAI Responses',
  anthropic: 'Anthropic Messages',
  gemini: 'Google Gemini',
}

export const PROVIDER_PROTOCOL_DESCS: Record<ProviderProtocol, string> = {
  'openai-chat': '兼容 OpenAI、DeepSeek、Ollama 与本地代理',
  'openai-responses': '支持 OpenAI 思考模式与联网搜索',
  anthropic: '支持 Claude 思考模式与联网搜索',
  gemini: '支持 Gemini 思考模式与联网搜索',
}

export interface ProviderPresetItem {
  id: 'openai' | 'anthropic' | 'gemini' | 'deepseek' | 'openrouter' | 'magpie' | 'ollama' | 'custom'
  label: string
  defaultName?: string
  protocol: ProviderProtocol
  baseUrl: string
  sampleModels: readonly string[]
}

export const PROVIDER_PRESETS: readonly ProviderPresetItem[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    protocol: 'openai-chat',
    baseUrl: 'https://api.openai.com/v1',
    sampleModels: ['gpt-5.2', 'gpt-4.1', 'o4-mini'],
  },
  {
    id: 'anthropic',
    label: 'Anthropic',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    sampleModels: ['claude-opus-4-6', 'claude-sonnet-4-5', 'claude-haiku-4-5'],
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    sampleModels: ['gemini-2.5-pro', 'gemini-2.5-flash'],
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    protocol: 'openai-chat',
    baseUrl: 'https://api.deepseek.com/v1',
    sampleModels: ['deepseek-reasoner', 'deepseek-chat'],
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    protocol: 'openai-chat',
    baseUrl: 'https://openrouter.ai/api/v1',
    sampleModels: ['anthropic/claude-sonnet-4-5', 'openai/gpt-5.2'],
  },
  {
    id: 'magpie',
    label: 'Magpie / 本地代理',
    defaultName: 'Magpie',
    protocol: 'openai-chat',
    baseUrl: 'http://127.0.0.1:3425',
    sampleModels: ['gpt-5.2', 'deepseek-v4.1'],
  },
  {
    id: 'ollama',
    label: 'Ollama',
    protocol: 'openai-chat',
    baseUrl: 'http://127.0.0.1:11434/v1',
    sampleModels: ['qwen3:32b', 'deepseek-r1:14b'],
  },
  {
    id: 'custom',
    label: '自定义',
    defaultName: '',
    protocol: 'openai-chat',
    baseUrl: '',
    sampleModels: ['gpt-5.2', 'claude-sonnet-4-5'],
  },
]

export const NATIVE_SEARCH_PRIORITY_OPTIONS: readonly {
  value: NativeSearchPriority
  label: string
}[] = [
  { value: 'native_first', label: '优先模型原生' },
  { value: 'external_first', label: '优先外接搜索' },
  { value: 'external_only', label: '仅外接搜索' },
]

export interface DemoModelItem {
  id: string
  context: string
  source: 'remote' | 'manual'
  enabled: boolean
  inputPrice: string
  outputPrice: string
  supportedEfforts: readonly EffortLevel[]
}

export interface DemoProviderItem {
  id: string
  name: string
  protocol: ProviderProtocol
  baseUrl: string
  enabled: boolean
  connected: boolean
  models: DemoModelItem[]
}

export interface DemoSearchSourceItem {
  title: string
  url: string
  host: string
  snippet: string
  browserTabId?: string
}

export interface DemoWebSearchTrace {
  query: string
  durationText: string
  thinkingDurationText: string
  totalDurationText: string
  thinkingPreview: string
  sources: readonly DemoSearchSourceItem[]
}

export function clampEffortLevel(
  requested: EffortLevel,
  supported: readonly EffortLevel[],
): EffortLevel {
  if (supported.length === 0) return '关'
  if (supported.includes(requested)) return requested
  const targetIdx = EFFORT_LEVELS.indexOf(requested)
  let best = supported[0] ?? '关'
  let bestDist = Math.abs(EFFORT_LEVELS.indexOf(best) - targetIdx)
  for (const candidate of supported) {
    const idx = EFFORT_LEVELS.indexOf(candidate)
    const dist = Math.abs(idx - targetIdx)
    if (dist < bestDist || (dist === bestDist && idx < EFFORT_LEVELS.indexOf(best))) {
      best = candidate
      bestDist = dist
    }
  }
  return best
}

export function effortDisabledTip(
  effort: EffortLevel,
  supported: readonly EffortLevel[],
): string | undefined {
  if (supported.includes(effort)) return undefined
  const nonReasoningOnly = supported.length === 1 && supported[0] === '关'
  if (nonReasoningOnly) return '该模型不支持思考模式'
  if (effort === '关') return '该模型不支持关闭思考'
  return '该模型不支持此思考档位'
}

export const INITIAL_PROVIDERS: readonly DemoProviderItem[] = [
  {
    id: 'p-anthropic',
    name: 'Anthropic',
    protocol: 'anthropic',
    baseUrl: 'https://api.anthropic.com',
    enabled: true,
    connected: true,
    models: [
      {
        id: 'claude-opus-4-6',
        context: '200k',
        source: 'remote',
        enabled: true,
        inputPrice: '¥36',
        outputPrice: '¥180',
        supportedEfforts: ['关', '低', '中', '高', '极高'],
      },
      {
        id: 'claude-sonnet-4-5',
        context: '200k',
        source: 'remote',
        enabled: true,
        inputPrice: '¥21',
        outputPrice: '¥105',
        supportedEfforts: ['关', '低', '中', '高'],
      },
      {
        id: 'claude-haiku-4-5',
        context: '200k',
        source: 'remote',
        enabled: false,
        inputPrice: '¥7',
        outputPrice: '¥35',
        supportedEfforts: ['关', '低', '中'],
      },
    ],
  },
  {
    id: 'p-openai',
    name: 'OpenAI',
    protocol: 'openai-responses',
    baseUrl: 'https://api.openai.com/v1',
    enabled: true,
    connected: true,
    models: [
      {
        id: 'gpt-5.2',
        context: '256k',
        source: 'remote',
        enabled: true,
        inputPrice: '¥18',
        outputPrice: '¥72',
        supportedEfforts: ['关', '低', '中', '高', '极高'],
      },
      {
        id: 'gpt-4.1',
        context: '1M',
        source: 'remote',
        enabled: true,
        inputPrice: '¥14',
        outputPrice: '¥56',
        supportedEfforts: ['关'],
      },
    ],
  },
  {
    id: 'p-gemini',
    name: 'Google Gemini',
    protocol: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com',
    enabled: true,
    connected: true,
    models: [
      {
        id: 'gemini-2.5-pro',
        context: '1M',
        source: 'remote',
        enabled: true,
        inputPrice: '¥9',
        outputPrice: '¥36',
        supportedEfforts: ['低', '中', '高', '极高'],
      },
      {
        id: 'gemini-2.5-flash',
        context: '1M',
        source: 'remote',
        enabled: false,
        inputPrice: '¥2',
        outputPrice: '¥8',
        supportedEfforts: ['关', '低', '中', '高'],
      },
    ],
  },
  {
    id: 'p-local',
    name: '本地代理',
    protocol: 'openai-chat',
    baseUrl: 'http://127.0.0.1:3425/v1',
    enabled: true,
    connected: true,
    models: [
      {
        id: 'deepseek-reasoner',
        context: '128k',
        source: 'remote',
        enabled: true,
        inputPrice: '¥4',
        outputPrice: '¥16',
        supportedEfforts: ['低', '中', '高'],
      },
      {
        id: 'deepseek-chat',
        context: '128k',
        source: 'remote',
        enabled: false,
        inputPrice: '¥2',
        outputPrice: '¥8',
        supportedEfforts: ['关'],
      },
    ],
  },
]

export const DEMO_WEB_SEARCH: DemoWebSearchTrace = {
  query: 'sqlite-vec arm64 混合检索性能',
  durationText: '0.9 秒',
  thinkingDurationText: '0.9 秒',
  totalDurationText: '1.8 秒',
  thinkingPreview: '先核对 sqlite-vec 与 FTS5 的离线混合检索基准，再整理方案对比表与迁移差异。',
  sources: [
    {
      title: 'sqlite-vec KNN 与混合检索参考',
      url: 'https://alexgarcia.xyz/sqlite-vec/features/knn',
      host: 'alexgarcia.xyz',
      snippet: '单库 SQLite 向量索引与 FTS5 倒数排名融合实践',
      browserTabId: 'bt-sqlite',
    },
    {
      title: 'Electron WebContentsView API',
      url: 'https://www.electronjs.org/docs/latest/api/web-contents-view',
      host: 'electronjs.org',
      snippet: '独立持久化分区与后台标签降频说明',
      browserTabId: 'bt-electron',
    },
    {
      title: 'SQLite FTS5 Extension 文档',
      url: 'https://sqlite.org/fts5.html',
      host: 'sqlite.org',
      snippet: 'Trigram 分词与 BM25 相关性排序参数',
      browserTabId: 'bt-fts5',
    },
    {
      title: 'Reciprocal Rank Fusion 检索评估',
      url: 'https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf',
      host: 'plg.uwaterloo.ca',
      snippet: 'RRF 常数 k=60 在多路召回中的鲁棒性基准',
      browserTabId: 'bt-rrf',
    },
  ],
}

export interface ProfileState {
  name: string
  role: string
  background: string
  rules: string
  version: number
  updatedAt: string
  mirrorPath: string
}

export interface ProfileRevisionItem {
  id: string
  version: number
  action: '初始迁移' | '手动编辑' | '采纳提案' | '版本回滚'
  time: string
  reason: string
  snapshot: Pick<ProfileState, 'name' | 'role' | 'background' | 'rules'>
}

export interface ProfileProposalItem {
  id: string
  baseVersion: number
  fieldLabel: string
  before: string
  after: string
  reason: string
  source: '对话提案' | '温故整理' | '外部 MCP'
  status: 'pending' | 'accepted' | 'rejected'
}

export interface HandoffTargetItem {
  id: string
  name: string
  command: string
  installed: boolean
  enabled: boolean
  isDefault: boolean
  builtin: boolean
}

export interface ContextSegment {
  key: string
  label: string
  tokens: string
  pct: string
  barPct: number
  colorClass: string
}

export interface TodoItem {
  id: string
  title: string
  source: string
  due: string
  done: boolean
  savedToMemory: boolean
}

export interface ActivityItem {
  id: string
  label: string
  title: string
  status: 'done' | 'failed'
  statusText?: string
  detail: string
}

export interface MemoryRevisionEntry {
  version: number
  action: string
  time: string
  origin: string
  content: string
}

export interface MemoryItem {
  id: string
  content: string
  type: '偏好' | '决策' | '想法' | '背景'
  status: 'pending' | 'active' | 'archived'
  inject: InjectionMode
  scope: string
  source: string
  sourceChatMode?: ChatViewMode
  time: string
  usedTimes: number
  reviewNote?: string
  replacesOld?: string
  sourceSnippet?: string
  sourceExchange?: { role: 'user' | 'assistant'; text: string; highlight?: boolean }[]
  pendingDaysLeft?: number
  archivedFromPending?: boolean
  usedIn?: { title: string; via: string; time: string; chatMode?: ChatViewMode }[]
  revisions?: MemoryRevisionEntry[]
}

export interface KnowledgeChunkItem {
  seq: number
  heading: string
  tokens: number
  text: string
}

export interface KnowledgeVersionItem {
  version: number
  action: string
  time: string
  note: string
}

export interface KnowledgeItem {
  id: string
  title: string
  kind: '调研笔记' | '对话沉淀' | '工作记录' | '导入' | '网页'
  workSubKind?: 'pr' | 'deploy'
  status: 'pending' | 'active' | 'archived'
  version: number
  stale?: boolean
  staleReason?: string
  summary: string
  body: string
  meta: string
  time: string
  sourceType: 'external-mcp' | 'chat' | 'url' | 'file' | 'paste'
  sourceLabel: string
  sources?: { title: string; url?: string; status: string }[]
  chunks?: KnowledgeChunkItem[]
  usedIn?: { title: string; via: string; time: string; chatMode?: ChatViewMode }[]
  versions?: KnowledgeVersionItem[]
  proposal?: {
    reason: string
    before: string
    after: string
    status: 'pending' | 'accepted' | 'rejected'
  }
}

export interface DemoTokenEstimate {
  resident: number
  onLoad: number
}

export interface McpToolItem {
  id: string
  name: string
  desc: string
  risk: '读' | '写' | '删除'
}

export interface McpServerItem {
  id: string
  name: string
  transport: 'local' | 'remote'
  status: 'connected' | 'offline' | 'disabled'
  processState?: 'running' | 'sleeping'
  enabled: boolean
  description: string
  command?: string
  args?: string[]
  url?: string
  cwd?: string
  envNames?: string[]
  checkedAt: string
  error?: string
  permission: McpServerPermission
  tokenEstimate?: DemoTokenEstimate
  tools: McpToolItem[]
}

export interface LocalCommandItem {
  id: string
  name: string
  path: string
  version: string
  cwd: string
  enabled: boolean
  subcommands: { sub: string; risk: '读' | '写' | '删除' }[]
}

export interface BuiltinToolGroup {
  id: string
  name: string
  desc: string
  icon:
    | 'memory'
    | 'profile'
    | 'knowledge'
    | 'web'
    | 'files'
    | 'terminal'
    | 'clock'
    | 'ask'
    | 'subtask'
    | 'tasks'
  tools: { id: string; name: string; risk: '读' | '写'; permission: BuiltinPermission }[]
}

export interface DemoConversationTask {
  seq: number
  subject: string
  activeForm?: string
  description: string
  status: 'completed' | 'in_progress' | 'pending'
  blockedBy: number[]
  blocks: number[]
}

export const DEMO_CONVERSATION_TASKS: readonly DemoConversationTask[] = [
  {
    seq: 1,
    subject: '对齐 sqlite-vec 与 FTS5 RRF 混合检索参数',
    description: '核对中文 2 字短词 trigram 分段策略与 RRF k=60 融合权重。',
    status: 'completed',
    blockedBy: [],
    blocks: [3],
  },
  {
    seq: 2,
    subject: '校验固定头部与尾部上下文的前缀缓存字节稳定性',
    description: '确认动态时间、检索记忆与当前执行步骤均放入本轮尾部上下文。',
    status: 'completed',
    blockedBy: [],
    blocks: [3],
  },
  {
    seq: 3,
    subject: '整理飞书评审文档结论与全局规范修订草案',
    activeForm: '正在整理评审结论与规范修订草案',
    description: '汇总混合检索延迟对比数据，生成飞书结论小节与档案提案。',
    status: 'in_progress',
    blockedBy: [1, 2],
    blocks: [4],
  },
  {
    seq: 4,
    subject: '同步回写评审纪要并归档检索基准知识条目',
    description: '待权限确认通过后写入飞书结论小节，并将基准测试存为待入库知识。',
    status: 'pending',
    blockedBy: [3],
    blocks: [],
  },
]

export interface PluginItem {
  id: string
  name: string
  core?: boolean
  shortDesc: string
  desc: string
  enabled: boolean
  tokenEstimate?: DemoTokenEstimate
  provides: { area: string; detail: string }[]
}

export type DemoSkillLoadMode = 'auto' | 'manual' | 'always' | 'off'

export interface SkillItem {
  id: string
  name: string
  desc: string
  source: 'ledge' | 'claude' | 'codex' | 'antigravity'
  dir: string
  path: string
  body: string
  enabled: boolean
  loadMode: DemoSkillLoadMode
  scopeLabel?: string
  tokenEstimate?: DemoTokenEstimate
}

export interface SidebarConversationItem {
  id: string
  title: string
  groupName?: string
  mode: ChatViewMode
  indicator?: 'confirm' | 'running' | 'unread' | 'idle'
}

export interface SidebarGroupItem {
  id: string
  name: string
  manualSaveOnly?: boolean
  items: SidebarConversationItem[]
}

export interface PreviewShortcut {
  id: string
  label: string
  hint: string
  tab: WorkbenchTab
  chatMode?: ChatViewMode
  openBrowser?: boolean
  openGenView?: boolean
  extTab?: ExtSubTab
  extPluginId?: string
  settingsSection?: SettingsSection
  settingsSubview?: SettingsSubview
}

export interface DemoStreamImageItem {
  id: string
  filename: string
  caption: string
  width: number
  height: number
  sizeText: string
  source: 'asset' | 'external'
  hostname?: string
  variant: 'architecture' | 'dashboard' | 'external'
  generation?: {
    model: string
    aspectRatio: string
    prompt: string
  }
}

export const DEMO_STREAM_IMAGES: readonly DemoStreamImageItem[] = [
  {
    id: 'img-satin-card',
    filename: 'hybrid-search-card.png',
    caption: '混合检索架构示意',
    width: 1280,
    height: 960,
    sizeText: '412 KB',
    source: 'asset',
    variant: 'architecture',
    generation: {
      model: 'gemini-image-preview',
      aspectRatio: '4:3',
      prompt: '极简净灰桌面工作台信息架构卡片，双通道检索流与圆角微阴影，无杂色背景',
    },
  },
  {
    id: 'img-bench-plot',
    filename: 'recall-benchmark.png',
    caption: '离线检索延迟分布',
    width: 1280,
    height: 960,
    sizeText: '368 KB',
    source: 'asset',
    variant: 'dashboard',
    generation: {
      model: 'mcp:plot-renderer',
      aspectRatio: '4:3',
      prompt: '单库 SQLite FTS5 与 sqlite-vec P50/P95 延迟分布微缩图，冷暖主题自适应',
    },
  },
]

export const DEMO_EXTERNAL_IMAGE_ITEM: DemoStreamImageItem = {
  id: 'img-ext-diagram',
  filename: 'vec0-memory-layout.png',
  caption: 'sqlite-vec 页布局示意',
  width: 1200,
  height: 750,
  sizeText: '286 KB',
  source: 'external',
  hostname: 'assets.example.com',
  variant: 'external',
}

export interface DemoLocalFileToken {
  text: string
  kind?: 'kw' | 'str' | 'fn' | 'num' | 'com'
}

export interface DemoLocalFileItem {
  id: string
  name: string
  displayPath: string
  ext: 'ts' | 'sql'
  iconTone: 'fn' | 'kw'
  sizeText: string
  lineStart: number
  lineEnd: number
  lines: readonly (readonly DemoLocalFileToken[])[]
}

export const DEMO_LOCAL_FILES: readonly DemoLocalFileItem[] = [
  {
    id: 'file-search-hybrid',
    name: 'search-hybrid.ts',
    displayPath: '~/projects/ledge-app/packages/core/src/search/search-hybrid.ts',
    ext: 'ts',
    iconTone: 'fn',
    sizeText: '2.4 KB',
    lineStart: 18,
    lineEnd: 42,
    lines: [
      [{ text: '// 本地混合检索：FTS5 全文与 sqlite-vec 向量倒数排名融合（D24）', kind: 'com' }],
      [{ text: 'export interface SearchHit {' }],
      [{ text: '  id: string' }],
      [{ text: '  score: number' }],
      [{ text: '  snippet: string' }],
      [{ text: '}' }],
      [{ text: '' }],
      [
        { text: 'const ', kind: 'kw' },
        { text: 'DEFAULT_RRF_K = ' },
        { text: '60', kind: 'num' },
      ],
      [
        { text: 'const ', kind: 'kw' },
        { text: 'DEFAULT_TOP_K = ' },
        { text: '5', kind: 'num' },
      ],
      [{ text: '' }],
      [
        { text: 'function ', kind: 'kw' },
        { text: 'addScore', kind: 'fn' },
        { text: '(scores: Map<string, number>, id: string, delta: number) {' },
      ],
      [
        { text: '  scores.set(id, (scores.get(id) ?? ' },
        { text: '0', kind: 'num' },
        { text: ') + delta)' },
      ],
      [{ text: '}' }],
      [{ text: '' }],
      [{ text: '// 未配置本地向量服务时自动回退为纯 FTS5 结果，零额外依赖', kind: 'com' }],
      [{ text: 'export interface HybridFuseOptions {' }],
      [{ text: '  k?: number' }],
      [{ text: '  topK?: number' }],
      [{ text: '}' }],
      [{ text: '' }],
      [
        { text: 'export function ', kind: 'kw' },
        { text: 'fuseRrf', kind: 'fn' },
        { text: '(' },
      ],
      [{ text: '  fts: readonly SearchHit[],' }],
      [{ text: '  vec: readonly SearchHit[],' }],
      [{ text: '  options: HybridFuseOptions = {},' }],
      [{ text: '): Array<{ id: string; score: number }> {' }],
      [
        { text: '  const ', kind: 'kw' },
        { text: 'k = options.k ?? DEFAULT_RRF_K' },
      ],
      [
        { text: '  const ', kind: 'kw' },
        { text: 'topK = options.topK ?? DEFAULT_TOP_K' },
      ],
      [
        { text: '  const ', kind: 'kw' },
        { text: 'scores = new Map<string, number>()' },
      ],
      [{ text: '' }],
      [
        { text: '  for ', kind: 'kw' },
        { text: '(const list of [fts, vec]) {' },
      ],
      [
        { text: '    list.forEach((hit, idx) => {' },
      ],
      [
        { text: '      const ', kind: 'kw' },
        { text: 'rank = idx + ' },
        { text: '1', kind: 'num' },
      ],
      [
        { text: '      ' },
        { text: 'addScore', kind: 'fn' },
        { text: '(scores, hit.id, ' },
        { text: '1', kind: 'num' },
        { text: ' / (k + rank))' },
      ],
      [{ text: '    })' }],
      [{ text: '  }' }],
      [{ text: '' }],
      [
        { text: '  return ', kind: 'kw' },
        { text: '[...scores.entries()]' },
      ],
      [
        { text: '    .sort((a, b) => b[' },
        { text: '1', kind: 'num' },
        { text: '] - a[' },
        { text: '1', kind: 'num' },
        { text: '])' },
      ],
      [
        { text: '    .slice(' },
        { text: '0', kind: 'num' },
        { text: ', topK)' },
      ],
      [{ text: '    .map(([id, score]) => ({ id, score }))' }],
      [{ text: '}' }],
      [{ text: '' }],
      [{ text: '// 导出结果统一附带来源标注，避免离线降级时丢上下文', kind: 'com' }],
    ],
  },
  {
    id: 'file-vec-sql',
    name: '0041_vec_index.sql',
    displayPath: '~/projects/ledge-app/packages/core/drizzle/0041_vec_index.sql',
    ext: 'sql',
    iconTone: 'kw',
    sizeText: '1.1 KB',
    lineStart: 12,
    lineEnd: 17,
    lines: [
      [{ text: '-- 知识片段索引表与软删字段迁移（D21、D30）', kind: 'com' }],
      [{ text: 'PRAGMA foreign_keys = ON;' }],
      [{ text: '' }],
      [{ text: 'CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_chunks_fts USING fts5(' }],
      [{ text: "  chunk_id UNINDEXED, content, tokenize = 'trigram'" }],
      [{ text: ');' }],
      [{ text: '' }],
      [{ text: 'CREATE VIRTUAL TABLE IF NOT EXISTS knowledge_chunks_vec USING vec0(' }],
      [{ text: '  chunk_id TEXT PRIMARY KEY,' }],
      [{ text: '  embedding FLOAT[768]' }],
      [{ text: ');' }],
      [{ text: 'CREATE TABLE knowledge_chunks (' }],
      [{ text: '  id TEXT PRIMARY KEY,' }],
      [{ text: '  tokens INTEGER NOT NULL,' }],
      [{ text: '  updated_at INTEGER NOT NULL,' }],
      [{ text: '  deleted_at INTEGER' }],
      [{ text: ') STRICT;' }],
      [{ text: '' }],
      [{ text: 'CREATE INDEX idx_chunks_updated ON knowledge_chunks(updated_at);' }],
    ],
  },
]

export const PREVIEW_SHORTCUTS: readonly PreviewShortcut[] = [
  {
    id: 'chat-review',
    label: '对话与富内容',
    hint: '三层工作台外壳、生成式图表与离线白板卡、流式生图显影、本机文件与实体胶囊、来源 +N 浮卡与上下文下钻',
    tab: 'chat',
    chatMode: 'review',
  },
  {
    id: 'gen-view',
    label: '图表与白板',
    hint: '声明式图表、Excalidraw 离线白板与受控离线 HTML 交互画布（支持右侧 640px 宽画布展开与离线导出）',
    tab: 'chat',
    chatMode: 'review',
    openGenView: true,
  },
  {
    id: 'side-browser',
    label: '侧边浏览器',
    hint: '独立登录分区网页标签、⌘F 悬浮查找、每标签缩放、块级标注与一键存入知识库',
    tab: 'chat',
    chatMode: 'review',
    openBrowser: true,
  },
  {
    id: 'console',
    label: '控制台与温故',
    hint: '单列纵向节奏流、4 步温故弹层、4 列无框 KPI 与全宽执行记录',
    tab: 'console',
  },
  {
    id: 'memory',
    label: '记忆管理',
    hint: '全宽列表 + 点击条目整页四段式下钻（DiffBox、三列无框属性条与 1 / N 步进）',
    tab: 'memory',
  },
  {
    id: 'knowledge',
    label: '知识库',
    hint: '全宽列表 + 轻量向量提示胶囊，点击进入五标签整页阅读与 1 / N 步进',
    tab: 'knowledge',
  },
  {
    id: 'chat-handoff',
    label: '外部交接',
    hint: '附着外托架内的交接指令卡，切换 Claude Code / Codex / Antigravity 拉起执行',
    tab: 'chat',
    chatMode: 'handoff',
  },
  {
    id: 'extensions',
    label: '扩展 5 分类',
    hint: '本地 MCP 按需待命、两档 Token 预估、Skills 目录分组、本地命令、内置工具与插件直控详情',
    tab: 'extensions',
    extTab: 'mcp',
  },
  {
    id: 'web-research',
    label: '联网与接入',
    hint: '模型原生联网与外接搜索优先级、网页提取、永久允许站点与侧边浏览器登录态',
    tab: 'chat',
    chatMode: 'review',
    settingsSection: 'web',
    settingsSubview: null,
  },
  {
    id: 'appearance',
    label: '双风格设置',
    hint: '860×620 双层同色设置弹窗，实时切换净灰 Satin / 暖纸 Warm 与明暗模式',
    tab: 'chat',
    chatMode: 'review',
    settingsSection: 'general',
    settingsSubview: null,
  },
  {
    id: 'profile',
    label: '全局档案',
    hint: '双栏「关于我 / 表达与协作规范」、修订回滚与 ~/.ledge/profile.md 只读镜像',
    tab: 'chat',
    chatMode: 'review',
    settingsSection: 'memory',
    settingsSubview: 'style',
  },
  {
    id: 'models',
    label: '模型与网关',
    hint: '多供应商接入、默认对话与生图模型配置、五档思考强度与模型筛选勾选',
    tab: 'chat',
    chatMode: 'review',
    settingsSection: 'model',
    settingsSubview: null,
  },
  {
    id: 'sync',
    label: '多设备同步',
    hint: 'S3 对象存储直连或自建 Sync Server，默认端到端加密与单串配置码接入',
    tab: 'chat',
    chatMode: 'review',
    settingsSection: 'sync',
    settingsSubview: null,
  },
]

export const SIDEBAR_PINNED: readonly SidebarConversationItem[] = [
  {
    id: 'conv-review',
    title: 'Q2 本地检索方案与发布节奏评审',
    groupName: '产品规划',
    mode: 'review',
    indicator: 'confirm',
  },
  {
    id: 'conv-handoff',
    title: 'PR #148 外部交接架构审查',
    groupName: '架构与评审',
    mode: 'handoff',
    indicator: 'idle',
  },
]

export const SIDEBAR_GROUPS: readonly SidebarGroupItem[] = [
  {
    id: 'grp-arch',
    name: '架构与评审',
    items: [
      {
        id: 'conv-sync',
        title: 'SQLite 同步触发器与软删除边界',
        groupName: '架构与评审',
        mode: 'handoff',
        indicator: 'unread',
      },
    ],
  },
  {
    id: 'grp-plan',
    name: '产品规划',
    items: [
      {
        id: 'conv-budget',
        title: 'v0.2 温故节奏与 Token 预算评估',
        groupName: '产品规划',
        mode: 'review',
        indicator: 'idle',
      },
      {
        id: 'conv-recall',
        title: '本地向量检索中文召回对比',
        groupName: '产品规划',
        mode: 'review',
        indicator: 'idle',
      },
    ],
  },
  {
    id: 'grp-scratch',
    name: '杂事与草稿',
    manualSaveOnly: true,
    items: [
      {
        id: 'conv-scratch-1',
        title: '临时测试提示词与格式验证',
        groupName: '杂事与草稿',
        mode: 'review',
        indicator: 'idle',
      },
    ],
  },
]

export const SIDEBAR_UNGROUPED: readonly SidebarConversationItem[] = [
  {
    id: 'conv-weekly',
    title: '本周架构变更与发布说明整理',
    mode: 'review',
    indicator: 'running',
  },
  {
    id: 'conv-feishu',
    title: '飞书 MCP 离线重连排查记录',
    mode: 'review',
    indicator: 'idle',
  },
]

export const INITIAL_PROFILE: ProfileState = {
  name: '测试用户',
  role: '架构设计、技术评审、产品规划、调研整理',
  background: '带领 5 人以内全栈团队，统筹 AI 工程体系、方案评审与本地桌面工作台架构演进。',
  rules:
    '结论先行、短句克制，重点概念用加粗标出。\n评审问题写清触发条件、影响和建议，不堆砌方法论黑话。',
  version: 2,
  updatedAt: '今天 10:15',
  mirrorPath: '~/.ledge/profile.md',
}

export const INITIAL_PROFILE_REVISIONS: ProfileRevisionItem[] = [
  {
    id: 'pr-v2',
    version: 2,
    action: '手动编辑',
    time: '今天 10:15',
    reason: '补充团队规模与架构评审方向',
    snapshot: {
      name: INITIAL_PROFILE.name,
      role: INITIAL_PROFILE.role,
      background: INITIAL_PROFILE.background,
      rules: INITIAL_PROFILE.rules,
    },
  },
  {
    id: 'pr-v1',
    version: 1,
    action: '初始迁移',
    time: '12 月 1 日',
    reason: '初始化个人档案与默认表达规范',
    snapshot: {
      name: '测试用户',
      role: '架构设计、技术评审',
      background: '',
      rules: '结论先行、短句克制，重点概念用加粗标出。',
    },
  },
]

export const INITIAL_PROFILE_PROPOSAL: ProfileProposalItem = {
  id: 'pp-1',
  baseVersion: 2,
  fieldLabel: '表达与协作规范',
  before: INITIAL_PROFILE.rules,
  after:
    '结论先行、短句克制，重点概念用加粗标出。\n评审问题写清触发条件、影响和建议，不堆砌方法论黑话。\n做技术选型对比时，最后给出一句明确推荐方案。',
  reason: '对话中明确提出：以后技术对比结论末尾都附一句明确推荐。',
  source: '对话提案',
  status: 'pending',
}

export const CONTEXT_SEGMENTS: readonly ContextSegment[] = [
  { key: 'messages', label: '对话消息', tokens: '6.8k', pct: '3.4%', barPct: 35, colorClass: 'bg-ctx-messages' },
  { key: 'builtin', label: '内置工具', tokens: '3.0k', pct: '1.5%', barPct: 16, colorClass: 'bg-ctx-builtin' },
  { key: 'system', label: '固定头（含全局档案）', tokens: '2.1k', pct: '1.1%', barPct: 14, colorClass: 'bg-ctx-system' },
  { key: 'mcp', label: 'MCP 工具', tokens: '1.6k', pct: '0.8%', barPct: 11, colorClass: 'bg-ctx-mcp' },
  { key: 'memory', label: '本轮尾部上下文', tokens: '1.1k', pct: '0.6%', barPct: 10, colorClass: 'bg-ctx-memory' },
  { key: 'notes', label: 'MCP 服务说明', tokens: '720', pct: '0.4%', barPct: 7, colorClass: 'bg-ctx-notes' },
  { key: 'skills', label: 'Skills', tokens: '660', pct: '0.3%', barPct: 7, colorClass: 'bg-ctx-skills' },
]

export const INITIAL_HANDOFF_TARGETS: HandoffTargetItem[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    command: 'claude {{prompt}}',
    installed: true,
    enabled: true,
    isDefault: true,
    builtin: true,
  },
  {
    id: 'codex',
    name: 'Codex',
    command: 'codex {{prompt}}',
    installed: true,
    enabled: true,
    isDefault: false,
    builtin: true,
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    command: 'agy -i {{prompt}}',
    installed: true,
    enabled: true,
    isDefault: false,
    builtin: true,
  },
  {
    id: 'aider',
    name: 'Aider',
    command: 'aider --message {{prompt}}',
    installed: false,
    enabled: false,
    isDefault: false,
    builtin: false,
  },
]

export const INITIAL_TODOS: TodoItem[] = [
  {
    id: 't1',
    title: '核对 v0.1.1 官网更新日志与安装包校验值',
    source: '来自「Q2 本地检索方案与发布节奏评审」',
    due: '今天',
    done: false,
    savedToMemory: false,
  },
  {
    id: 't2',
    title: '确认 PR #148 复合索引与回滚脚本落地',
    source: '来自「PR #148 外部交接架构审查」',
    due: '明天',
    done: false,
    savedToMemory: false,
  },
  {
    id: 't3',
    title: '敲定 Q2 网页复查语义差异摘要方案',
    source: '来自「Q2 本地检索方案与发布节奏评审」',
    due: '周五前',
    done: false,
    savedToMemory: false,
  },
]

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    label: '边界沉淀',
    title: '整段扫描 6 轮对话：产出 1 条待审记忆、1 篇知识草稿',
    status: 'done',
    detail: '13:42',
  },
  {
    id: 'act-2',
    label: 'MCP 连接',
    title: 'feishu-docs 进程握手超时（已标记离线）',
    status: 'failed',
    statusText: '失败',
    detail: '13:18',
  },
  {
    id: 'act-3',
    label: '温故',
    title: '空闲温故完成：回看 2 段对话、1 条整理建议、归档 1 条过期记忆',
    status: 'done',
    detail: '12:50',
  },
  {
    id: 'act-4',
    label: '知识复查',
    title: '复查 2 条到期网页来源，发现 1 条正文变化（已标可能过时）',
    status: 'done',
    detail: '12:10',
  },
]

export const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: 'm-pending-1',
    content:
      'Ledge 发布打 tag 前必须通过 Apple Silicon 离线 sqlite-vec 冒烟验证与全量检查，未通过不得发布。',
    type: '决策',
    status: 'pending',
    inject: '按需检索',
    scope: '全局可用',
    source: '边界沉淀 · Q2 本地检索方案与发布节奏评审',
    sourceChatMode: 'review',
    time: '13:42',
    usedTimes: 0,
    reviewNote: '变更已有记忆',
    pendingDaysLeft: 14,
    replacesOld: '发布前跑完单元测试与 lint 检查即可打 tag 构建安装包。',
    sourceSnippet:
      '切走对话后静默整段扫描 6 轮结论：发布门禁变更与既有决策冲突，已提交为待审核记忆，14 天未确认自动归档。',
    sourceExchange: [
      {
        role: 'user',
        text: '以后打 tag 前别光看单测了，必须把离线 sqlite-vec 冒烟和全量检查都跑通再发包。',
        highlight: true,
      },
      {
        role: 'assistant',
        text: '明白，已将「离线 sqlite-vec 冒烟 + 全量检查」纳入发布前置门禁。',
      },
    ],
    revisions: [
      {
        version: 2,
        action: '待审核变更',
        time: '今天 13:42',
        origin: '边界沉淀 · Q2 本地检索方案与发布节奏评审',
        content:
          'Ledge 发布打 tag 前必须通过 Apple Silicon 离线 sqlite-vec 冒烟验证与全量检查，未通过不得发布。',
      },
      {
        version: 1,
        action: '初始记录',
        time: '11 月 29 日',
        origin: '手动添加',
        content: '发布前跑完单元测试与 lint 检查即可打 tag 构建安装包。',
      },
    ],
  },
  {
    id: 'm-pending-2',
    content: '每周五下午自动汇总当周 PR 审查记录，生成团队架构周报草稿留在控制台待审。',
    type: '想法',
    status: 'pending',
    inject: '按需检索',
    scope: '产品规划',
    source: '边界沉淀 · v0.2 温故节奏与 Token 预算评估',
    sourceChatMode: 'review',
    time: '10:49',
    usedTimes: 0,
    reviewNote: '新识别想法',
    pendingDaysLeft: 11,
    sourceSnippet: '把每周 PR 审查结论集中沉淀到控制台草稿，减少重复整理周报的时间。',
    revisions: [
      {
        version: 1,
        action: '待审核草稿',
        time: '今天 10:49',
        origin: '边界沉淀 · v0.2 温故节奏与 Token 预算评估',
        content: '每周五下午自动汇总当周 PR 审查记录，生成团队架构周报草稿留在控制台待审。',
      },
    ],
  },
  {
    id: 'm-active-0',
    content: 'Ledge 本地联调优先使用本机 OpenAI 兼容代理，自动化测试与冒烟验证只用内置假模型。',
    type: '偏好',
    status: 'active',
    inject: '每轮常驻',
    scope: '全局可用',
    source: '主动记录 · Q2 本地检索方案与发布节奏评审',
    sourceChatMode: 'review',
    time: '13:41',
    usedTimes: 3,
    sourceSnippet: '日常联调走本地代理验证真实模型流式输出，CI 与冒烟走本地假模型避免波动。',
    usedIn: [
      { title: 'Q2 本地检索方案与发布节奏评审', via: '每轮常驻 · 4 轮', time: '今天 13:41', chatMode: 'review' },
      { title: 'PR #148 外部交接架构审查', via: '每轮常驻 · 2 轮', time: '今天 10:49', chatMode: 'handoff' },
    ],
    revisions: [
      {
        version: 1,
        action: '主动记录',
        time: '今天 13:41',
        origin: '对话 · Q2 本地检索方案与发布节奏评审',
        content: 'Ledge 本地联调优先使用本机 OpenAI 兼容代理，自动化测试与冒烟验证只用内置假模型。',
      },
    ],
  },
  {
    id: 'm-active-2',
    content:
      '数据持久层坚持 SQLite 单库真源 + sqlite-vec 混合检索，免额外常驻进程；同步表统一使用 UUIDv7 与软删除。',
    type: '决策',
    status: 'active',
    inject: '按需检索',
    scope: '全局可用',
    source: '来自待办「评估 Ollama + sqlite-vec 中文召回方案」',
    sourceChatMode: 'review',
    time: '12 月 5 日',
    usedTimes: 5,
    usedIn: [
      { title: 'Q2 本地检索方案与发布节奏评审', via: '检索命中 · 0.91 · 2 轮', time: '今天 13:40', chatMode: 'review' },
      { title: '本地向量检索中文召回对比', via: '检索命中 · 0.88 · 3 轮', time: '12 月 5 日', chatMode: 'review' },
    ],
    revisions: [
      {
        version: 1,
        action: '待办转入',
        time: '12 月 5 日',
        origin: '控制台待办完成收进',
        content:
          '数据持久层坚持 SQLite 单库真源 + sqlite-vec 混合检索，免额外常驻进程；同步表统一使用 UUIDv7 与软删除。',
      },
    ],
  },
  {
    id: 'm-active-3',
    content:
      '外部交接一律通过命令模板参数化渲染，由用户在卡片确认目录与指令后再在 Terminal 拉起，不静默后台执行。',
    type: '决策',
    status: 'active',
    inject: '按需检索',
    scope: '架构与评审',
    source: 'PR #148 外部交接架构审查',
    sourceChatMode: 'handoff',
    time: '12 月 3 日',
    usedTimes: 2,
    usedIn: [
      { title: 'PR #148 外部交接架构审查', via: '检索命中 · 0.94 · 2 轮', time: '今天 10:48', chatMode: 'handoff' },
    ],
  },
  {
    id: 'm-active-4',
    content:
      '知识库网页复查命中变化时，先生成一句语义变动摘要再标「可能过时」，减少页脚或时间戳变化带来的误报。',
    type: '想法',
    status: 'active',
    inject: '按需检索',
    scope: '产品规划',
    source: '本地向量检索中文召回对比',
    sourceChatMode: 'review',
    time: '12 月 2 日',
    usedTimes: 1,
  },
  {
    id: 'm-active-bg',
    content:
      'Ledge 采用极薄 Electron 桌面外壳 + Bun/Hono TypeScript sidecar 架构，Agent 逻辑与持久化全部留在内核层。',
    type: '背景',
    status: 'active',
    inject: '按需检索',
    scope: '全局可用',
    source: '记忆页 · 手动添加',
    time: '11 月 23 日',
    usedTimes: 9,
  },
  {
    id: 'm-archived-decay',
    content: '探索把旧对话里的零散调研链接批量转成每周摘要卡片。',
    type: '想法',
    status: 'archived',
    inject: '不参与对话',
    scope: '全局可用',
    source: '边界沉淀 · 14 天未确认自动归档',
    time: '11 月 22 日',
    usedTimes: 0,
    archivedFromPending: true,
    sourceSnippet: '超过 14 天未审核已自动归档；点「恢复到待审核」后会重新进入待审并重置 14 天计时。',
  },
]

export const INITIAL_KNOWLEDGE: KnowledgeItem[] = [
  {
    id: 'k-mcp-pending',
    title: 'SQLite WAL 并发锁与 CLI 离线直连排查笔记',
    kind: '调研笔记',
    status: 'pending',
    version: 1,
    summary:
      '在 Claude Code 中通过 ledge CLI 并发读取本地 SQLite 时，偶发 SQLITE_BUSY 的根因是只读连接未设置 busy_timeout，与主内核 WAL checkpoint 撞车。',
    body: '### 现象复现\n当桌面端后台正在执行温故写入且外部 CLI 并发执行 `ledge search` 时，约 3% 的读请求在 0ms 内立即抛出 `SQLITE_BUSY`。\n\n### 根因与解决\n1. 只读连接初始化后显式执行 `PRAGMA busy_timeout = 3000`；\n2. 仅主内核持有写锁，外部 CLI 全部走 `mode=ro` 或 Unix Socket RPC；\n3. 压测 200 次并发读写零报错。',
    meta: '来自外部 MCP（Claude Code）',
    time: '13:46',
    sourceType: 'external-mcp',
    sourceLabel: '来自外部 MCP（Claude Code） · 287 字',
    chunks: [
      {
        seq: 0,
        heading: '现象复现与根因',
        tokens: 148,
        text: '当桌面端后台正在执行温故写入且外部 CLI 并发执行 ledge search 时，偶发 SQLITE_BUSY；根因是只读连接未设置 busy_timeout。',
      },
      {
        seq: 1,
        heading: '修复方案与压测',
        tokens: 139,
        text: '初始化后显式设置 PRAGMA busy_timeout = 3000，外部 CLI 统一走只读连接或本机 Socket，200 次并发读写零报错。',
      },
    ],
    versions: [{ version: 1, action: '外部写入', time: '今天 13:46', note: '来自外部 MCP（Claude Code）草稿' }],
  },
  {
    id: 'k-chat-pending',
    title: 'Q2 检索调优与上下文缓存命中率复盘',
    kind: '对话沉淀',
    status: 'pending',
    version: 1,
    summary:
      '系统提示词与常驻记忆保持稳定前缀后，本轮缓存命中率提升至 89.4%；合并前强制跑通全量检查与离线安装包向量冒烟。',
    body: '### 上下文分层结论\n- **固定前缀头部**：系统提示词、全局档案与常驻记忆严格稳定，不混入每轮变动时间戳；\n- **尾部动态挂接**：按需召回记忆、知识摘录与长对话协作规范重申统一挂在本轮用户消息尾部且不落历史库。\n\n### 收益\n相同长对话 12 轮连续交互下，前缀缓存命中率稳定在 86%–91%，单轮成本下降约 64%。',
    meta: '来自「Q2 本地检索方案与发布节奏评审」',
    time: '13:43',
    sourceType: 'chat',
    sourceLabel: 'Q2 本地检索方案与发布节奏评审',
    chunks: [
      {
        seq: 0,
        heading: '上下文分层结论',
        tokens: 186,
        text: '系统提示词、全局档案与常驻记忆留在稳定头部，按需召回记忆与知识摘录挂在本轮尾部，缓存命中率稳定在 86%–91%。',
      },
    ],
    versions: [{ version: 1, action: '对话沉淀', time: '今天 13:43', note: '从对话边界静默沉淀生成' }],
  },
  {
    id: 'k-vector',
    title: '本地向量检索方案对比（sqlite-vec vs Qdrant）',
    kind: '调研笔记',
    status: 'active',
    version: 2,
    summary:
      '单人桌面工作台场景下，SQLite + sqlite-vec + FTS5 混合检索在部署复杂度、中文召回和离线可用性上全面优于独立向量库。',
    body: '### 核心结论\n单人桌面端（< 50 万片段）不需要引入独立向量数据库常驻进程。采用 **SQLite + FTS5 + sqlite-vec** 同库事务写入，兼顾零运维与离线可用。\n\n### 混合排序参数\n使用 RRF（k = 60）融合 FTS5 BM25 与余弦相似度得分；中文查询在引入 `bge-m3` 或 `nomic-embed-text` 后 Top-5 召回率从 68% 提升至 91%。',
    meta: '第 2 版 · 2 块 · 被引用 2 次',
    time: '11 月 28 日',
    sourceType: 'chat',
    sourceLabel: '本地向量检索中文召回对比',
    proposal: {
      reason: '最新冒烟测试补充了 nomic-embed-text 与 bge-m3 在 Apple Silicon 下的量化延迟数据',
      before: '中文查询在引入 bge-m3 或 nomic-embed-text 后 Top-5 召回率从 68% 提升至 91%。',
      after:
        '中文查询在引入 bge-m3（Q8 量化，单次编码 19ms）后 Top-5 召回率由 68% 提升至 92%，完整满足本地交互预算。',
      status: 'pending',
    },
    sources: [
      { title: 'sqlite-vec: A vector search SQLite extension', url: 'https://alexgarcia.xyz/sqlite-vec/', status: '无变化' },
      { title: 'SQLite FTS5 Extension Documentation', url: 'https://sqlite.org/fts5.html', status: '无变化' },
    ],
    chunks: [
      {
        seq: 0,
        heading: '核心结论与部署取舍',
        tokens: 174,
        text: '单人桌面端（< 50 万片段）不需要引入独立向量数据库常驻进程。SQLite + FTS5 + sqlite-vec 同库事务写入，兼顾零运维与离线可用。',
      },
      {
        seq: 1,
        heading: 'RRF 混合排序与中文召回',
        tokens: 162,
        text: '使用 RRF (k=60) 融合 FTS5 BM25 与余弦相似度；中文查询引入本地向量模型后 Top-5 召回率由 68% 提升至 91%。',
      },
    ],
    usedIn: [
      { title: 'Q2 本地检索方案与发布节奏评审', via: '检索命中 2 段 · 0.92', time: '今天 13:40', chatMode: 'review' },
      { title: '本地向量检索中文召回对比', via: '读取全文', time: '12 月 5 日', chatMode: 'review' },
    ],
    versions: [
      { version: 2, action: '编辑', time: '12 月 5 日', note: '补充 RRF 融合权重与中文实测召回率' },
      { version: 1, action: '入库', time: '11 月 28 日', note: '初始调研对比入库' },
    ],
  },
  {
    id: 'k-pr148',
    title: 'PR #148：外部交接多目标支持与命令模板校验',
    kind: '工作记录',
    workSubKind: 'pr',
    status: 'active',
    version: 2,
    summary:
      '整体架构清晰，交接目标管理与插件隔离边界合理；补齐迁移回滚说明、复合索引与 retiredNames 快照后即可合入。',
    body: '### 审查结论（待合并）\n1. 交接目标表 `handoff_targets` 补充 `(conversation_id, created_at)` 复合索引；\n2. 自定义目标删除时记录 `retiredNames` 防止历史记录退化为原始 ID；\n3. 命令渲染统一使用参数化替换，杜绝 shell 拼接注入。',
    meta: '审查记录 · 待合并 · 第 2 版',
    time: '10:49',
    sourceType: 'chat',
    sourceLabel: 'PR #148 外部交接架构审查',
    chunks: [
      {
        seq: 0,
        heading: '审查结论',
        tokens: 155,
        text: '补充复合索引、retiredNames 快照与参数化命令模板校验后即可合入主分支。',
      },
    ],
    usedIn: [{ title: 'PR #148 外部交接架构审查', via: '读取全文', time: '今天 10:49', chatMode: 'handoff' }],
    versions: [
      { version: 2, action: '更新状态', time: '今天 10:49', note: '补充 2 项待改项，待合并' },
      { version: 1, action: '自动记录', time: '12 月 6 日', note: '初轮 PR 架构审查记录' },
    ],
  },
  {
    id: 'k-adr',
    title: 'ADR-004 外部交接与命令模板安全边界',
    kind: '导入',
    status: 'active',
    version: 1,
    summary:
      '在 Ledge 中沉淀个人记忆与决策结论，需要改代码时再交给本机外部 Agent（如 Claude Code、Codex、Antigravity）继续执行。',
    body: '### 决策背景\nLedge 定位为非编程个人工作台与记忆中枢，不内置重量级代码编辑器。\n\n### 安全边界\n所有外部拉起均需在对话顶盖卡片中明文展示目标目录与交接指令，由用户点击确认后才调用 Terminal。',
    meta: '第 1 版 · 1 块 · 被引用 1 次',
    time: '11 月 26 日',
    sourceType: 'file',
    sourceLabel: 'ADR-004-外部交接安全边界.md',
    chunks: [
      {
        seq: 0,
        heading: '外部交接安全边界',
        tokens: 142,
        text: '所有外部 Agent 拉起均须经卡片明文核对目录与交接指令，由用户点击确认后才启动终端。',
      },
    ],
    usedIn: [{ title: 'PR #148 外部交接架构审查', via: '检索命中 1 段 · 0.95', time: '今天 10:48', chatMode: 'handoff' }],
    versions: [{ version: 1, action: '导入', time: '11 月 26 日', note: '从 Markdown 文档导入' }],
  },
  {
    id: 'k-electron-stale',
    title: 'Electron WebContentsView 侧边浏览器与打包签名实践',
    kind: '网页',
    status: 'active',
    version: 1,
    stale: true,
    staleReason: '来源网页正文较上次抓取发生变化（新增独立分区权限隔离与缩放章节）',
    summary:
      '使用 WebContentsView 挂载独立持久化分区 persist:side-browser，配合 electron-builder 附带 Bun 内核二进制与原生动态库。',
    body: '### 核心要点\n1. 使用 `WebContentsView` 与 `persist:side-browser` 独立分区隔离登录态与设备权限；\n2. 通过 `bun build --compile` 输出 `ledge-core` 单文件内核并随 `extraResources` 打包；\n3. 打包后执行 `codesign --verify --deep --strict` 校验签名完整性。',
    meta: '可能过时 · 第 1 版 · 1 块',
    time: '12 月 15 日',
    sourceType: 'url',
    sourceLabel: 'https://www.electronjs.org/docs/latest/api/web-contents-view',
    sources: [
      {
        title: 'Electron WebContentsView API',
        url: 'https://www.electronjs.org/docs/latest/api/web-contents-view',
        status: '正文有变化',
      },
    ],
    chunks: [
      {
        seq: 0,
        heading: 'WebContentsView 分区隔离',
        tokens: 128,
        text: '为侧边浏览器分配 persist:side-browser 独立分区并挂载网络层导航门禁与设备权限拒绝策略。',
      },
    ],
    versions: [{ version: 1, action: '网页导入', time: '12 月 15 日', note: '抓取自 electronjs.org' }],
  },
]

export const INITIAL_MCP_SERVERS: McpServerItem[] = [
  {
    id: 'github-mcp',
    name: 'github-mcp',
    transport: 'local',
    status: 'connected',
    processState: 'sleeping',
    enabled: true,
    description: '读取仓库 Issue、PR 差异与提交历史，并在确认后发表评审评论。',
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-github', '--read-only=false'],
    cwd: '~/project/workspace/private/ledge',
    envNames: ['GITHUB_PERSONAL_ACCESS_TOKEN（钥匙串）'],
    checkedAt: '2 分钟前检查',
    permission: '按风险',
    tokenEstimate: { resident: 185, onLoad: 920 },
    tools: [
      { id: 'get_pr', name: 'get_pull_request', desc: '读取 PR 描述与变更文件列表', risk: '读' },
      { id: 'list_issues', name: 'list_issues', desc: '按标签与里程碑列出 Issue', risk: '读' },
      { id: 'create_comment', name: 'create_issue_comment', desc: '在指定 PR 或 Issue 下发表评论', risk: '写' },
      { id: 'delete_release', name: 'delete_release_tag', desc: '删除远端草稿发布标签', risk: '删除' },
    ],
  },
  {
    id: 'feishu-docs',
    name: 'feishu-docs',
    transport: 'remote',
    status: 'offline',
    enabled: true,
    description: '读取飞书云文档与研发排期多维表格，将需求结论同步回工作台知识库。',
    url: 'https://mcp.internal.example/feishu/sse',
    checkedAt: '刚刚检查',
    error: '连接超时：未在 5 秒内收到远端 SSE 握手响应',
    permission: '按风险',
    tokenEstimate: { resident: 95, onLoad: 460 },
    tools: [
      { id: 'read_doc', name: 'read_feishu_doc', desc: '读取飞书云文档正文与评论', risk: '读' },
      { id: 'update_doc', name: 'update_feishu_doc', desc: '向指定文档追加评审结论', risk: '写' },
    ],
  },
]

export const INITIAL_COMMANDS: LocalCommandItem[] = [
  {
    id: 'gh',
    name: 'gh',
    path: '/opt/homebrew/bin/gh',
    version: '2.68.1',
    cwd: '~/project/workspace/private/ledge',
    enabled: true,
    subcommands: [
      { sub: 'gh pr view', risk: '读' },
      { sub: 'gh pr diff', risk: '读' },
      { sub: 'gh issue list', risk: '读' },
      { sub: 'gh pr comment', risk: '写' },
      { sub: 'gh release delete', risk: '删除' },
    ],
  },
  {
    id: 'git',
    name: 'git',
    path: '/opt/homebrew/bin/git',
    version: '2.48.0',
    cwd: '~/project/workspace/private/ledge',
    enabled: true,
    subcommands: [
      { sub: 'git status', risk: '读' },
      { sub: 'git log', risk: '读' },
      { sub: 'git diff', risk: '读' },
    ],
  },
]

export const INITIAL_BUILTIN_GROUPS: BuiltinToolGroup[] = [
  {
    id: 'memory',
    name: '记忆',
    desc: '搜索、读取与记录记忆',
    icon: 'memory',
    tools: [
      { id: 'search_memory', name: '搜索记忆', risk: '读', permission: '自动执行' },
      { id: 'read_memory', name: '读取记忆', risk: '读', permission: '自动执行' },
      { id: 'save_memory', name: '记录记忆', risk: '写', permission: '自动执行' },
    ],
  },
  {
    id: 'profile',
    name: '个人档案',
    desc: '提议更新个人背景与协作习惯',
    icon: 'profile',
    tools: [{ id: 'propose_profile_update', name: '提议更新档案', risk: '写', permission: '自动执行' }],
  },
  {
    id: 'knowledge',
    name: '知识库',
    desc: '搜索、读取、保存知识与标记过时',
    icon: 'knowledge',
    tools: [
      { id: 'search_knowledge', name: '搜索知识库', risk: '读', permission: '自动执行' },
      { id: 'draft_knowledge', name: '整理知识草稿', risk: '写', permission: '自动执行' },
      { id: 'mark_stale', name: '标记可能过时', risk: '写', permission: '需确认' },
    ],
  },
  {
    id: 'web',
    name: '联网与接入',
    desc: '联网搜索、常驻读网页与侧边浏览器协同',
    icon: 'web',
    tools: [
      { id: 'read_webpage', name: '读取网页', risk: '读', permission: '自动执行' },
      { id: 'web_search', name: '联网搜索', risk: '读', permission: '需确认' },
      { id: 'read_browser_tab', name: '读取侧边浏览器标签', risk: '读', permission: '自动执行' },
      { id: 'browser_navigate', name: '控制侧边浏览器导航', risk: '写', permission: '需确认' },
      { id: 'run_browser_agent', name: '浏览器子代理', risk: '读', permission: '自动执行' },
    ],
  },
  {
    id: 'local-files',
    name: '本机文件',
    desc: '只读查阅本机代码、文档、图片与目录',
    icon: 'files',
    tools: [
      { id: 'read_file', name: '读取本机文件', risk: '读', permission: '需确认' },
      { id: 'list_dir', name: '查看本机目录', risk: '读', permission: '需确认' },
    ],
  },
  {
    id: 'terminal',
    name: '终端命令',
    desc: '在受控沙箱内运行终端命令、测试与脚本',
    icon: 'terminal',
    tools: [{ id: 'run_command', name: '终端命令', risk: '写', permission: '需确认' }],
  },
  {
    id: 'ask',
    name: '提问',
    desc: '有分歧时暂停并提问',
    icon: 'ask',
    tools: [{ id: 'ask_user', name: '向用户提问', risk: '读', permission: '自动执行' }],
  },
  {
    id: 'subtask',
    name: '子任务',
    desc: '并行执行独立子任务，或继承当前对话上下文做只读核查',
    icon: 'subtask',
    tools: [{ id: 'run_subtasks', name: '运行子任务', risk: '读', permission: '自动执行' }],
  },
  {
    id: 'tasks',
    name: '步骤清单',
    desc: '拆解复杂任务并实时跟踪执行进度',
    icon: 'tasks',
    tools: [
      { id: 'task_create', name: '新增执行步骤', risk: '写', permission: '自动执行' },
      { id: 'task_update', name: '更新执行步骤', risk: '写', permission: '自动执行' },
      { id: 'task_list', name: '查看执行步骤', risk: '读', permission: '自动执行' },
    ],
  },
]

export const INITIAL_PLUGINS: PluginItem[] = [
  {
    id: 'review',
    name: '温故',
    core: true,
    shortDesc: '空闲时回看对话、整理记忆、孵化想法与联想',
    desc: '空闲时按顺序执行回看对话、记忆整理、想法孵化与联想四步。所有记忆改动、知识草稿、整理建议和推进提示都保留来源，由你确认后才生效。',
    enabled: true,
    provides: [
      { area: '控制台', detail: '顶行温故 4 步状态弹层、可以推进与整理建议计数' },
      { area: '记忆页', detail: '单行整理建议条，采纳才改记忆且支持撤销' },
      { area: '对话与新对话', detail: '旧想法重现与「接着推进」卡片' },
      { area: '设置', detail: '偏好与记忆页的温故总开关、步骤与预算配置' },
    ],
  },
  {
    id: 'work-records',
    name: '工作记录',
    shortDesc: 'PR 审查和部署计划的事实记录',
    desc: 'PR 审查和部署计划在对话完成时自动记入知识库，按同一 PR 或版本持续追加状态变化。',
    enabled: true,
    provides: [
      { area: '知识库', detail: '「工作记录」分类与审查 / 部署状态标签' },
      { area: '控制台', detail: '待合并 PR 自动出现在去处理列表' },
    ],
  },
  {
    id: 'handoff',
    name: '外部交接',
    shortDesc: '生成交接指令卡片并在终端启动外部 Agent',
    desc: '将任务整理成带上下文的交接指令，确认后在 Terminal 启动 Claude Code、Codex、Antigravity 或自定义外部 Agent。',
    enabled: true,
    tokenEstimate: { resident: 120, onLoad: 0 },
    provides: [
      { area: '工具', detail: 'handoff_task' },
      { area: '对话', detail: '外托架交接指令卡片' },
    ],
  },
  {
    id: 'todos',
    name: '待办',
    shortDesc: '控制台的待办清单和对话里记待办',
    desc: '控制台待办列表与对话中提取待办，完成时可写清结果并一键收进记忆或知识库。',
    enabled: true,
    tokenEstimate: { resident: 145, onLoad: 0 },
    provides: [
      { area: '控制台', detail: '当前事项右栏待办清单' },
      { area: '对话', detail: '静默记录待办与撤销行' },
    ],
  },
]

export const INITIAL_SKILLS: SkillItem[] = [
  {
    id: 'pr-review-checklist',
    name: 'pr-review-checklist',
    desc: '审查 PR 时按数据迁移、权限边界与回归风险逐项核对，输出结论先行清单。',
    source: 'ledge',
    dir: '~/.ledge/skills',
    path: '~/.ledge/skills/pr-review-checklist/SKILL.md',
    body: '# PR 审查清单\n1. 数据库迁移是否具备回滚路径与复合索引。\n2. 外部命令与写操作是否经过参数化渲染与二次确认。\n3. 核心路径是否具备最小回归测试。',
    enabled: true,
    loadMode: 'auto',
    scopeLabel: '全部对话',
    tokenEstimate: { resident: 46, onLoad: 320 },
  },
  {
    id: 'release-notes-draft',
    name: 'release-notes-draft',
    desc: '按里程碑提交与决策记录生成面向用户的版本更新说明。',
    source: 'ledge',
    dir: '~/.ledge/skills',
    path: '~/.ledge/skills/release-notes-draft/SKILL.md',
    body: '# 发布说明起草\n将改动分为「新能力」「体验改进」「问题修复」，避免暴露内部表名或字段名。',
    enabled: true,
    loadMode: 'manual',
    scopeLabel: '全部对话',
    tokenEstimate: { resident: 0, onLoad: 240 },
  },
  {
    id: 'feishu-prd-sync',
    name: 'feishu-prd-sync',
    desc: '从外部工具目录引用：解析飞书需求文档并按团队术语规范提炼关键决策。',
    source: 'claude',
    dir: '~/.claude/skills',
    path: '~/.claude/skills/feishu-prd-sync/SKILL.md',
    body: '# 飞书需求同步\n提取背景、非目标与关键约束，写入本地知识库待入库草稿供复核。',
    enabled: true,
    loadMode: 'auto',
    scopeLabel: '产品规划',
    tokenEstimate: { resident: 44, onLoad: 290 },
  },
  {
    id: 'agent-engineering',
    name: 'agent-engineering',
    desc: '从 Antigravity 目录引用：评估与编排多步骤工具调用、权限门控与上下文状态边界。',
    source: 'antigravity',
    dir: '~/.gemini/config/skills',
    path: '~/.gemini/config/skills/agent-engineering/SKILL.md',
    body: '# Agent 工程审查\n核对工具风险分级、上下文增量注入与失败恢复，不在系统头部混入单轮临时载荷。',
    enabled: true,
    loadMode: 'manual',
    scopeLabel: '研发架构',
    tokenEstimate: { resident: 0, onLoad: 360 },
  },
]

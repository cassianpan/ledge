export type WorkbenchTab = 'chat' | 'console' | 'memory' | 'knowledge' | 'extensions'
export type ChatViewMode = 'new' | 'review' | 'handoff'
export type ExtSubTab = 'mcp' | 'skills' | 'commands' | 'builtin' | 'plugins'
export type SettingsSection = 'general' | 'model' | 'memory'
export type SettingsSubview = 'style' | null
export type InjectionMode = '每轮常驻' | '按需检索' | '不参与对话'
export type BuiltinPermission = '自动执行' | '需确认' | '禁用'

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

export interface MemoryItem {
  id: string
  content: string
  type: '偏好' | '决策' | '想法' | '背景'
  status: 'pending' | 'active' | 'archived'
  inject: InjectionMode
  source: string
  time: string
  usedTimes: number
  reviewNote?: string
  replacesOld?: string
  sourceSnippet?: string
  pendingDaysLeft?: number
  archivedFromPending?: boolean
}

export interface KnowledgeItem {
  id: string
  title: string
  kind: '调研笔记' | '对话沉淀' | '工作记录' | '导入' | '网页'
  workSubKind?: 'pr' | 'deploy'
  status: 'pending' | 'active' | 'archived'
  stale?: boolean
  staleReason?: string
  summary: string
  meta: string
  time: string
  sourceType: 'external-mcp' | 'chat' | 'url' | 'file' | 'paste'
  sourceLabel: string
  sources?: { title: string; status: string }[]
  usedIn?: string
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
  icon: 'memory' | 'knowledge' | 'web' | 'clock' | 'ask' | 'subtask'
  tools: { id: string; name: string; risk: '读' | '写'; permission: BuiltinPermission }[]
}

export interface PluginItem {
  id: string
  name: string
  core?: boolean
  shortDesc: string
  desc: string
  enabled: boolean
  provides: { area: string; detail: string }[]
}

export interface SkillItem {
  id: string
  name: string
  desc: string
  path: string
  body: string
  enabled: boolean
}

export interface PreviewShortcut {
  id: string
  label: string
  hint: string
  tab: WorkbenchTab
  chatMode?: ChatViewMode
  extTab?: ExtSubTab
  extPluginId?: string
}

export const PREVIEW_SHORTCUTS: readonly PreviewShortcut[] = [
  {
    id: 'chat-review',
    label: '对话与上下文',
    hint: '档案修改 diff 提案、显式记记忆、手动「存为知识」与高缓存命中布局',
    tab: 'chat',
    chatMode: 'review',
  },
  {
    id: 'console',
    label: '控制台与温故',
    hint: '档案提案、待办、对话边界静默沉淀记录与右侧温故四步',
    tab: 'console',
  },
  {
    id: 'memory',
    label: '记忆管理',
    hint: '项目决策与偏好记忆、温故整理建议、14 天自然归档与安全恢复',
    tab: 'memory',
  },
  {
    id: 'knowledge',
    label: '知识库',
    hint: '手动存为知识与外部 MCP 待入库审核、调研来源快照与可能过时',
    tab: 'knowledge',
  },
  {
    id: 'chat-handoff',
    label: '外部交接',
    hint: '在对话内切换 Claude Code / Codex / Antigravity 并确认打开',
    tab: 'chat',
    chatMode: 'handoff',
  },
  {
    id: 'extensions',
    label: '扩展与权限',
    hint: 'MCP、Skills、本地命令读/写/删白名单、内置工具与插件',
    tab: 'extensions',
    extTab: 'plugins',
    extPluginId: 'handoff',
  },
  {
    id: 'profile',
    label: '全局档案',
    hint: '双栏「关于我 / 表达与协作规范」、版本历史回滚与 ~/.ledge/profile.md 只读镜像',
    tab: 'chat',
    chatMode: 'review',
  },
  {
    id: 'models',
    label: '模型与网关',
    hint: 'OpenAI 兼容接入点、Ollama / LM Studio 本地向量、默认模型与定价',
    tab: 'chat',
    chatMode: 'review',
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

export const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: 'm-pending-1',
    content: 'Ledge 发布打 tag 前必须通过 Apple Silicon 离线 sqlite-vec 冒烟验证与全量检查，未通过不得发布。',
    type: '决策',
    status: 'pending',
    inject: '按需检索',
    source: '边界沉淀 · Q2 本地检索方案与发布节奏评审',
    time: '13:42',
    usedTimes: 0,
    reviewNote: '边界沉淀 · 变更已有记忆',
    pendingDaysLeft: 14,
    replacesOld: '发布前跑完单元测试与 lint 检查即可打 tag 构建安装包。',
    sourceSnippet:
      '切走对话后静默整段扫描 6 轮结论：发布门禁变更与既有决策冲突，已提交为待审核记忆，14 天未确认自动归档。',
  },
  {
    id: 'm-pending-2',
    content: '每周五下午自动汇总当周 PR 审查记录，生成团队架构周报草稿留在控制台待审。',
    type: '想法',
    status: 'pending',
    inject: '按需检索',
    source: '边界沉淀 · v0.2 温故节奏与 Token 预算评估',
    time: '10:49',
    usedTimes: 0,
    reviewNote: '边界沉淀 · 想法',
    pendingDaysLeft: 11,
    sourceSnippet: '把每周 PR 审查结论集中沉淀到控制台草稿，减少重复整理周报的时间。',
  },
  {
    id: 'm-active-0',
    content: 'Ledge 本地联调优先使用本机 OpenAI 兼容代理，自动化测试与冒烟验证只用内置假模型。',
    type: '偏好',
    status: 'active',
    inject: '每轮常驻',
    source: '主动记录 · Q2 本地检索方案与发布节奏评审',
    time: '13:41',
    usedTimes: 3,
  },
  {
    id: 'm-active-2',
    content: '数据持久层坚持 SQLite 单库真源 + sqlite-vec 混合检索，免额外常驻进程；同步表统一使用 UUIDv7 与软删除。',
    type: '决策',
    status: 'active',
    inject: '按需检索',
    source: '来自待办「评估 Ollama + sqlite-vec 中文召回方案」',
    time: '12 月 5 日',
    usedTimes: 5,
  },
  {
    id: 'm-active-3',
    content: '外部交接一律通过命令模板参数化渲染，由用户在卡片确认目录与指令后再在 Terminal 拉起，不静默后台执行。',
    type: '决策',
    status: 'active',
    inject: '按需检索',
    source: 'PR #148 外部交接架构审查',
    time: '12 月 3 日',
    usedTimes: 2,
  },
  {
    id: 'm-active-4',
    content: '知识库网页复查命中变化时，先生成一句语义变动摘要再标「可能过时」，减少页脚或时间戳变化带来的误报。',
    type: '想法',
    status: 'active',
    inject: '按需检索',
    source: '本地向量检索中文召回对比',
    time: '12 月 2 日',
    usedTimes: 1,
  },
  {
    id: 'm-active-bg',
    content: 'Ledge 仓库采用 Tauri 2 外壳 + Bun/Hono TypeScript sidecar 架构，Agent 逻辑与持久化全部留在内核层。',
    type: '背景',
    status: 'active',
    inject: '按需检索',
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
    source: '边界沉淀 · 14 天未确认自动归档',
    time: '11 月 22 日',
    usedTimes: 0,
    archivedFromPending: true,
    sourceSnippet: '超过 14 天未审核已自动归档；点「恢复到待审核」后会重新进入待审并重置 14 天计时。',
  },
  {
    id: 'm-archived-1',
    content: '早期验证阶段曾考虑将向量索引拆到独立本地 Qdrant 容器进程。',
    type: '决策',
    status: 'archived',
    inject: '不参与对话',
    source: '记忆页 · 手动添加',
    time: '11 月 19 日',
    usedTimes: 0,
  },
]

export const INITIAL_KNOWLEDGE: KnowledgeItem[] = [
  {
    id: 'k-mcp-pending',
    title: 'SQLite WAL 并发锁与 CLI 离线直连排查笔记',
    kind: '调研笔记',
    status: 'pending',
    summary:
      '在 Claude Code 中通过 ledge CLI 并发读取本地 SQLite 时，偶发 SQLITE_BUSY 的根因是只读连接未设置 busy_timeout，与主内核 WAL checkpoint 撞车。',
    meta: '来自外部 MCP（Claude Code）',
    time: '13:46',
    sourceType: 'external-mcp',
    sourceLabel: '来自外部 MCP（Claude Code） · 287 字',
  },
  {
    id: 'k-chat-pending',
    title: 'Q2 检索调优与上下文缓存命中率复盘',
    kind: '对话沉淀',
    status: 'pending',
    summary:
      '系统提示词与常驻记忆保持稳定前缀后，本轮缓存命中率提升至 82%；合并前强制跑通全量检查与离线安装包向量冒烟。',
    meta: '来自「Q2 本地检索方案与发布节奏评审」',
    time: '13:43',
    sourceType: 'chat',
    sourceLabel: 'Q2 本地检索方案与发布节奏评审',
  },
  {
    id: 'k-pr148',
    title: 'PR #148：外部交接多目标支持与命令模板校验',
    kind: '工作记录',
    workSubKind: 'pr',
    status: 'active',
    summary:
      '整体架构清晰，交接目标管理与插件隔离边界合理；补齐迁移回滚说明、复合索引与 retiredNames 快照后即可合入。',
    meta: '审查记录 · 待合并 · 第 2 版',
    time: '10:49',
    sourceType: 'chat',
    sourceLabel: 'PR #148 外部交接架构审查',
    usedIn: 'PR #148 外部交接架构审查',
  },
  {
    id: 'k-release',
    title: 'v0.1.1 macOS 正式版发布与校验记录',
    kind: '工作记录',
    workSubKind: 'deploy',
    status: 'active',
    summary:
      '构建目标 aarch64-apple-darwin（Apple Silicon macOS），安装包内置 libsqlite3.dylib 与 vec0.dylib 离线冒烟通过。',
    meta: '部署计划 · 已完成 · 第 1 版',
    time: '12 月 3 日',
    sourceType: 'chat',
    sourceLabel: '本周架构变更与发布说明整理',
  },
  {
    id: 'k-vector',
    title: '本地向量检索方案对比（sqlite-vec vs Qdrant）',
    kind: '调研笔记',
    status: 'active',
    summary:
      '单人桌面工作台场景下，SQLite + sqlite-vec + FTS5 混合检索在部署复杂度、中文召回和离线可用性上全面优于独立向量库。',
    meta: '第 2 版 · 1 块 · 被引用 1 次',
    time: '11 月 28 日',
    sourceType: 'chat',
    sourceLabel: '本地向量检索中文召回对比',
    sources: [
      { title: 'sqlite-vec: A vector search SQLite extension', status: '无变化' },
      { title: 'SQLite FTS5 Extension Documentation', status: '无变化' },
    ],
    usedIn: 'Q2 本地检索方案与发布节奏评审',
  },
  {
    id: 'k-adr',
    title: 'ADR-004 外部交接与命令模板安全边界',
    kind: '导入',
    status: 'active',
    summary:
      '在 Ledge 中沉淀个人记忆与决策结论，需要改代码时再交给本机外部 Agent（如 Claude Code、Codex、Antigravity）继续执行。',
    meta: '第 1 版 · 1 块 · 被引用 1 次',
    time: '11 月 26 日',
    sourceType: 'file',
    sourceLabel: 'ADR-004-外部交接安全边界.md',
    usedIn: 'PR #148 外部交接架构审查',
  },
  {
    id: 'k-tauri-stale',
    title: 'Tauri 2 Sidecar 打包与签名实践指南',
    kind: '网页',
    status: 'active',
    stale: true,
    staleReason: '来源网页正文较上次抓取发生变化（新增 macOS 公证章节）',
    summary:
      '将编译后的 desk-core-aarch64-apple-darwin 放置于 src-tauri/binaries/ 并在 tauri.conf.json 注册 externalBin。',
    meta: '可能过时 · 第 1 版 · 1 块',
    time: '11 月 21 日',
    sourceType: 'url',
    sourceLabel: 'https://v2.tauri.app/develop/sidecar/',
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
    name: '记忆读取',
    desc: '搜索和读取记忆',
    icon: 'memory',
    tools: [
      { id: 'search_memory', name: '搜索记忆', risk: '读', permission: '自动执行' },
      { id: 'read_memory', name: '读取记忆', risk: '读', permission: '自动执行' },
    ],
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
    name: '读取网页',
    desc: '把网页转成文字',
    icon: 'web',
    tools: [{ id: 'read_webpage', name: '读取网页', risk: '读', permission: '自动执行' }],
  },
  {
    id: 'clock',
    name: '当前时间',
    desc: '查现在的日期和时间',
    icon: 'clock',
    tools: [{ id: 'current_time', name: '当前时间', risk: '读', permission: '自动执行' }],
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
    desc: '拆成几个子任务并行做',
    icon: 'subtask',
    tools: [{ id: 'run_subtasks', name: '运行子任务', risk: '读', permission: '自动执行' }],
  },
]

export const INITIAL_PLUGINS: PluginItem[] = [
  {
    id: 'review',
    name: '温故',
    core: true,
    shortDesc: '空闲时回看对话、整理记忆、孵…',
    desc: '空闲时按顺序执行回看对话、记忆整理、想法孵化与联想四步。所有记忆改动、知识草稿、整理建议和推进提示都保留来源，由你确认后才生效。',
    enabled: true,
    provides: [
      { area: '控制台', detail: '温故状态卡片、可以推进与整理建议计数' },
      { area: '记忆页', detail: '整理建议卡片，采纳才改记忆且支持撤销' },
      { area: '对话与新对话', detail: '旧想法重现与「接着推进」卡片' },
      { area: '设置', detail: '偏好与记忆页的温故总开关、步骤与预算配置' },
    ],
  },
  {
    id: 'work-records',
    name: '工作记录',
    shortDesc: 'PR 审查和部署计划的记录',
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
    shortDesc: '生成交接卡片并在终端启动外部…',
    desc: '将任务整理成带上下文的指令，确认后在 Terminal 启动 Claude Code、Codex、Antigravity 或自定义外部 Agent。',
    enabled: true,
    provides: [
      { area: '工具', detail: 'handoff_task' },
      { area: '对话', detail: '交接卡片' },
    ],
  },
  {
    id: 'todos',
    name: '待办',
    shortDesc: '控制台的待办和对话里记待办',
    desc: '控制台待办列表与对话中提取待办，完成时可写清结果并一键收进记忆或知识库。',
    enabled: true,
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
    path: '~/Library/Application Support/dev.ledge.workbench/skills/pr-review-checklist/SKILL.md',
    body: '# PR 审查清单\n1. 数据库迁移是否具备回滚路径与复合索引。\n2. 外部命令与写操作是否经过参数化渲染与二次确认。\n3. 核心路径是否具备最小回归测试。',
    enabled: true,
  },
  {
    id: 'release-notes-draft',
    name: 'release-notes-draft',
    desc: '按里程碑提交与决策记录生成面向用户的版本更新说明。',
    path: '~/Library/Application Support/dev.ledge.workbench/skills/release-notes-draft/SKILL.md',
    body: '# 发布说明起草\n将改动分为「新能力」「体验改进」「问题修复」，避免暴露内部表名或字段名。',
    enabled: true,
  },
]

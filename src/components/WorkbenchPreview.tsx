import {
  AlertCircle,
  Archive,
  Blocks,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  CircleEllipsis,
  CornerDownLeft,
  Cpu,
  Download,
  FileSearch,
  FileText,
  GitFork,
  GitPullRequest,
  Globe,
  Layers,
  LayoutDashboard,
  Link2,
  MessageSquare,
  PackageCheck,
  PanelLeft,
  PanelRight,
  Pin,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Signpost,
  SlidersHorizontal,
  Sprout,
  Terminal,
  Upload,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { CopyButton } from './CopyButton'
import {
  type BuiltinPermission,
  type ChatViewMode,
  CONTEXT_SEGMENTS,
  type ExtSubTab,
  INITIAL_BUILTIN_GROUPS,
  INITIAL_COMMANDS,
  INITIAL_HANDOFF_TARGETS,
  INITIAL_KNOWLEDGE,
  INITIAL_MEMORIES,
  INITIAL_PLUGINS,
  INITIAL_PROFILE,
  INITIAL_PROFILE_PROPOSAL,
  INITIAL_PROFILE_REVISIONS,
  INITIAL_SKILLS,
  INITIAL_TODOS,
  type InjectionMode,
  type KnowledgeItem,
  type MemoryItem,
  PREVIEW_SHORTCUTS,
  type PreviewShortcut,
  type ProfileState,
  type SettingsSection,
  type SettingsSubview,
  type WorkbenchTab,
} from './workbench/data'
import { ExtensionsView } from './workbench/ExtensionsView'
import {
  type EffortLevel,
  INITIAL_MODELS,
  ModelSettingsModal,
  type PermissionLevel,
} from './workbench/ModelSettingsModal'

type MemoryFilter = 'all' | 'pending' | 'always' | '偏好' | '决策' | '想法' | '背景' | 'archived'
type KnowledgeStatusFilter = 'all' | 'pending' | 'stale' | 'archived'
type KnowledgeKindFilter = KnowledgeItem['kind'] | null

function MemoryTypeIcon({ type }: { type: MemoryItem['type'] }) {
  switch (type) {
    case '偏好':
      return <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    case '决策':
      return <Signpost className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    case '想法':
      return <Sprout className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    case '背景':
      return <FileText className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
  }
}

function KnowledgeKindIcon({ item }: { item: KnowledgeItem }) {
  if (item.kind === '工作记录') {
    return item.workSubKind === 'deploy' ? (
      <PackageCheck className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    ) : (
      <GitPullRequest className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    )
  }
  switch (item.kind) {
    case '调研笔记':
      return <FileSearch className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    case '对话沉淀':
      return <MessageSquare className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    case '导入':
      return <FileText className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
    case '网页':
      return <Globe className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
  }
}

export function WorkbenchPreview() {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>('chat')
  const [chatMode, setChatMode] = useState<ChatViewMode>('review')
  const [extSubTab, setExtSubTab] = useState<ExtSubTab>('plugins')
  const [extPluginId, setExtPluginId] = useState<string>('handoff')
  const [modelModalOpen, setModelModalOpen] = useState(false)
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('model')
  const [settingsSubview, setSettingsSubview] = useState<SettingsSubview>(null)
  const [composerMenu, setComposerMenu] = useState<'model' | 'permission' | null>(null)
  const [dirty, setDirty] = useState(false)
  const [profile, setProfile] = useState(INITIAL_PROFILE)
  const [profileRevisions, setProfileRevisions] = useState(INITIAL_PROFILE_REVISIONS)
  const [profileProposal, setProfileProposal] = useState(INITIAL_PROFILE_PROPOSAL)
  const [savedMemoryUndone, setSavedMemoryUndone] = useState(false)
  const [manualKnowledgeSaved, setManualKnowledgeSaved] = useState(false)
  const [pendingMemoryExpanded, setPendingMemoryExpanded] = useState(false)
  const [defaultModel, setDefaultModel] = useState('claude-sonnet-4-5')
  const [defaultEffort, setDefaultEffort] = useState<EffortLevel>('中')
  const [defaultPermission, setDefaultPermission] = useState<PermissionLevel>('低风险自动')
  const [subtaskConcurrency, setSubtaskConcurrency] = useState(3)
  const [embeddingPreset, setEmbeddingPreset] = useState<'ollama' | 'lmstudio'>('ollama')

  const [showContext, setShowContext] = useState(true)
  const [usageOpen, setUsageOpen] = useState(false)
  const [recallOpen, setRecallOpen] = useState(true)
  const [showHandoffPrompt, setShowHandoffPrompt] = useState(true)
  const [handoffTargetId, setHandoffTargetId] = useState('claude')
  const [handoffOpenedTarget, setHandoffOpenedTarget] = useState<string | null>(null)

  const [todos, setTodos] = useState(INITIAL_TODOS)
  const [reviewRunning, setReviewRunning] = useState(false)
  const [reviewRunCount, setReviewRunCount] = useState(0)

  const [memories, setMemories] = useState(INITIAL_MEMORIES)
  const [memoryFilter, setMemoryFilter] = useState<MemoryFilter>('all')
  const [selectedMemoryId, setSelectedMemoryId] = useState<string>('m-pending-1')
  const [tidyState, setTidyState] = useState<'pending' | 'accepted' | 'ignored'>('pending')

  const [knowledge, setKnowledge] = useState(INITIAL_KNOWLEDGE)
  const [knowledgeStatus, setKnowledgeStatus] = useState<KnowledgeStatusFilter>('all')
  const [knowledgeKind, setKnowledgeKind] = useState<KnowledgeKindFilter>(null)
  const [selectedKnowledgeId, setSelectedKnowledgeId] = useState<string>('k-mcp-pending')

  const [handoffTargets, setHandoffTargets] = useState(INITIAL_HANDOFF_TARGETS)
  const [commands, setCommands] = useState(INITIAL_COMMANDS)
  const [builtinGroups, setBuiltinGroups] = useState(INITIAL_BUILTIN_GROUPS)
  const [plugins, setPlugins] = useState(INITIAL_PLUGINS)
  const [skills, setSkills] = useState(INITIAL_SKILLS)

  // 派生计数
  const pendingMemories = memories.filter((m) => m.status === 'pending')
  const activeMemories = memories.filter((m) => m.status === 'active')
  const archivedMemories = memories.filter((m) => m.status === 'archived')
  const pendingKnowledge = knowledge.filter((k) => k.status === 'pending')
  const staleKnowledge = knowledge.filter((k) => k.stale)
  const inboxCount =
    1 +
    (profileProposal.status === 'pending' ? 1 : 0) +
    (pendingMemories.length > 0 ? 1 : 0) +
    (pendingKnowledge.length > 0 ? 1 : 0)
  const openTodoCount = todos.filter((t) => !t.done).length

  const enabledHandoffTargets = handoffTargets.filter((t) => t.enabled)
  const activeHandoffTarget =
    enabledHandoffTargets.find((t) => t.id === handoffTargetId) ??
    enabledHandoffTargets[0] ??
    handoffTargets[0]

  const handoffPrompt = `基于 PR #148（feat/handoff-targets）审查结论完成以下 2 项收口改造：\n1. 在 0040_handoff_target.sql 补充 (conversation_id, created_at) 复合索引与回滚注释；\n2. 删除自定义交接目标时将原名称写入 retiredNames，避免历史交接记录退化为原始 ID；\n完成后运行 bun run check 确认所有单测与边界检查通过。`

  const handoffCommandPreview = activeHandoffTarget
    ? activeHandoffTarget.command.replace('{{prompt}}', `'${handoffPrompt.replace(/\n/g, ' ')}'`)
    : ''

  // 当前高亮的窗口外快捷标签
  const activeShortcutId = modelModalOpen
    ? settingsSection === 'model'
      ? 'models'
      : 'profile'
    : activeTab === 'chat'
      ? chatMode === 'handoff'
        ? 'chat-handoff'
        : 'chat-review'
      : activeTab

  function openSettings(section: SettingsSection, subview: SettingsSubview = null) {
    setSettingsSection(section)
    setSettingsSubview(subview)
    setModelModalOpen(true)
  }

  function applyShortcut(shortcut: PreviewShortcut) {
    if (shortcut.id === 'models') {
      openSettings('model', null)
      return
    }
    if (shortcut.id === 'profile') {
      openSettings('memory', 'style')
      return
    }
    setModelModalOpen(false)
    setActiveTab(shortcut.tab)
    if (shortcut.chatMode) setChatMode(shortcut.chatMode)
    if (shortcut.extTab) setExtSubTab(shortcut.extTab)
    if (shortcut.extPluginId) setExtPluginId(shortcut.extPluginId)
  }

  // 响应下方功能模块卡片跳转，同时支持 ⌘, 打开设置弹窗与 Esc 关闭弹层
  useEffect(() => {
    const onJump = (event: Event) => {
      const id = (event as CustomEvent<string>).detail
      const target = PREVIEW_SHORTCUTS.find((s) => s.id === id)
      if (!target) return
      applyShortcut(target)
      document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (composerMenu) setComposerMenu(null)
        else if (modelModalOpen && settingsSubview) setSettingsSubview(null)
        else if (modelModalOpen) setModelModalOpen(false)
      } else if (event.metaKey && !event.ctrlKey && !event.altKey && event.key === ',') {
        event.preventDefault()
        setComposerMenu(null)
        setModelModalOpen((prev) => !prev)
      }
    }
    window.addEventListener('ledge:workbench-jump', onJump)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('ledge:workbench-jump', onJump)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [composerMenu, modelModalOpen, settingsSubview])

  function resetDemo() {
    setTodos(INITIAL_TODOS)
    setMemories(INITIAL_MEMORIES)
    setTidyState('pending')
    setKnowledge(INITIAL_KNOWLEDGE)
    setProfile(INITIAL_PROFILE)
    setProfileRevisions(INITIAL_PROFILE_REVISIONS)
    setProfileProposal(INITIAL_PROFILE_PROPOSAL)
    setSavedMemoryUndone(false)
    setManualKnowledgeSaved(false)
    setPendingMemoryExpanded(false)
    setHandoffTargets(INITIAL_HANDOFF_TARGETS)
    setCommands(INITIAL_COMMANDS)
    setBuiltinGroups(INITIAL_BUILTIN_GROUPS)
    setPlugins(INITIAL_PLUGINS)
    setSkills(INITIAL_SKILLS)
    setDefaultModel('claude-sonnet-4-5')
    setDefaultEffort('中')
    setDefaultPermission('低风险自动')
    setSubtaskConcurrency(3)
    setEmbeddingPreset('ollama')
    setHandoffTargetId('claude')
    setHandoffOpenedTarget(null)
    setReviewRunCount(0)
    setComposerMenu(null)
    setDirty(false)
  }

  // 记忆筛选
  const filteredMemories = memories.filter((m) => {
    if (memoryFilter === 'pending') return m.status === 'pending'
    if (memoryFilter === 'archived') return m.status === 'archived'
    if (memoryFilter === 'always') return m.status === 'active' && m.inject === '每轮常驻'
    if (
      memoryFilter === '偏好' ||
      memoryFilter === '决策' ||
      memoryFilter === '想法' ||
      memoryFilter === '背景'
    ) {
      return m.status !== 'archived' && m.type === memoryFilter
    }
    return m.status !== 'archived'
  })
  const selectedMemory =
    filteredMemories.find((m) => m.id === selectedMemoryId) ?? filteredMemories[0] ?? memories[0]

  // 知识筛选
  const filteredKnowledge = knowledge.filter((k) => {
    const statusOk =
      knowledgeStatus === 'all'
        ? k.status !== 'archived'
        : knowledgeStatus === 'pending'
          ? k.status === 'pending'
          : knowledgeStatus === 'stale'
            ? Boolean(k.stale)
            : k.status === 'archived'
    const kindOk = knowledgeKind === null || k.kind === knowledgeKind
    return statusOk && kindOk
  })
  const selectedKnowledge =
    filteredKnowledge.find((k) => k.id === selectedKnowledgeId) ??
    filteredKnowledge[0] ??
    knowledge[0]

  // 交互动作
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
    }, 650)
  }

  function saveProfileEdits(next: Pick<ProfileState, 'name' | 'role' | 'background' | 'rules'>) {
    setDirty(true)
    const nextVersion = profile.version + 1
    setProfile((prev) => ({
      ...prev,
      ...next,
      version: nextVersion,
      updatedAt: '刚刚',
    }))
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
    setProfile((prev) => ({
      ...prev,
      ...target.snapshot,
      version: nextVersion,
      updatedAt: '刚刚',
    }))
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
          summary:
            '系统提示、全局档案与常驻记忆留在固定第 0 条头部，按需记忆与长对话规范提醒挂到本轮尾部且不入历史库，缓存命中率稳定在 89%。',
          meta: '手动存为知识 · 来自「Q2 本地检索方案与发布节奏评审」',
          time: '刚刚',
          sourceType: 'chat',
          sourceLabel: '手动存为知识 · Q2 本地检索方案与发布节奏评审',
        },
        ...prev,
      ]
    })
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
            reviewNote: '从衰减归档恢复 · 需审核',
            pendingDaysLeft: 14,
          }
        }
        return { ...m, status: 'active', inject: '按需检索' }
      }),
    )
  }

  function decideMemory(id: string, action: 'approve' | 'reject') {
    setDirty(true)
    if (action === 'approve') {
      setMemories((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: 'active', reviewNote: undefined } : m)),
      )
    } else {
      setMemories((prev) => prev.filter((m) => m.id !== id))
    }
  }

  function updateMemoryInject(id: string, inject: InjectionMode) {
    setDirty(true)
    setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, inject } : m)))
  }

  function acceptTidySuggestion() {
    setDirty(true)
    setTidyState('accepted')
    setMemories((prev) => [
      {
        id: 'm-tidy-synth',
        content: '桌面工作台架构原则：数据留在本地 SQLite 单库，外部动作均走参数化模板并由用户二次确认。',
        type: '决策',
        status: 'active',
        inject: '每轮常驻',
        source: '温故整理采纳',
        time: '刚刚',
        usedTimes: 0,
      },
      ...prev,
    ])
  }

  function decideKnowledge(id: string, action: 'accept' | 'reject') {
    setDirty(true)
    if (action === 'accept') {
      setKnowledge((prev) =>
        prev.map((k) =>
          k.id === id ? { ...k, status: 'active', meta: '第 1 版 · 1 块 · 已入库' } : k,
        ),
      )
    } else {
      setKnowledge((prev) => prev.filter((k) => k.id !== id))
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

  function toggleHandoffTarget(id: string) {
    setDirty(true)
    setHandoffTargets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t)),
    )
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
    setSkills((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)))
  }

  const chatPendingMemory = memories.find((m) => m.id === 'm-pending-1')
  const connectedCount =
    skills.filter((s) => s.enabled).length +
    commands.filter((c) => c.enabled).length +
    enabledHandoffTargets.length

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
                className={`h-7 cursor-pointer rounded-md px-3 text-meta font-medium transition-colors duration-120 ${
                  selected ? 'bg-surface text-ink shadow-seg' : 'text-ink2 hover:bg-sel'
                }`}
              >
                {shortcut.label}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-2.5 text-meta text-ink3">
          <span>
            {PREVIEW_SHORTCUTS.find((s) => s.id === activeShortcutId)?.hint}
          </span>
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

      {/* macOS 1:1 桌面应用外壳（对应 1440×900 比例，三栏完整展示） */}
      <div className="relative overflow-hidden rounded-[14px] border border-line bg-bg shadow-pop">
        <div className="flex min-h-[680px] flex-col md:h-[720px] md:flex-row">
          {/* 左侧导航栏（216px，1:1 复刻 apps/desktop/src/chat/Sidebar.tsx） */}
          <aside className="flex w-full shrink-0 flex-col border-b border-line bg-side md:w-[216px] md:border-r md:border-b-0">
            {/* 顶栏：红绿灯紧挨 PanelLeft，与截图 01 完全一致 */}
            <div className="flex h-[48px] shrink-0 items-center gap-3 px-4">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-dot-close" />
                <span className="h-2.5 w-2.5 rounded-full bg-dot-min" />
                <span className="h-2.5 w-2.5 rounded-full bg-dot-max" />
              </div>
              <PanelLeft className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
            </div>

            {/* 5 个主导航项（严格采用 Icon.tsx 图标：Plus / LayoutDashboard / Layers / BookOpen / Blocks） */}
            <nav className="flex flex-row gap-0.5 overflow-x-auto px-2.5 pb-2 md:flex-col md:pb-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('chat')
                  setChatMode('new')
                }}
                className={`flex h-8 shrink-0 cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-ui transition-colors duration-120 ${
                  activeTab === 'chat' && chatMode === 'new'
                    ? 'bg-sel font-medium text-ink'
                    : 'text-ink2 hover:bg-hover'
                }`}
              >
                <Plus className="h-4 w-4 text-ink3" strokeWidth={1.65} />
                <span>新对话</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('console')}
                className={`flex h-8 shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 text-ui transition-colors duration-120 ${
                  activeTab === 'console'
                    ? 'bg-sel font-medium text-ink'
                    : 'text-ink2 hover:bg-hover'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <LayoutDashboard className="h-4 w-4 text-ink3" strokeWidth={1.65} />
                  <span>控制台</span>
                </span>
                {inboxCount > 0 && (
                  <span className="tnum text-micro font-medium text-warn">{inboxCount}</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('memory')}
                className={`flex h-8 shrink-0 cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-ui transition-colors duration-120 ${
                  activeTab === 'memory'
                    ? 'bg-sel font-medium text-ink'
                    : 'text-ink2 hover:bg-hover'
                }`}
              >
                <Layers className="h-4 w-4 text-ink3" strokeWidth={1.65} />
                <span>记忆</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('knowledge')}
                className={`flex h-8 shrink-0 cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 text-ui transition-colors duration-120 ${
                  activeTab === 'knowledge'
                    ? 'bg-sel font-medium text-ink'
                    : 'text-ink2 hover:bg-hover'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="h-4 w-4 text-ink3" strokeWidth={1.65} />
                  <span>知识库</span>
                </span>
                {pendingKnowledge.length > 0 && (
                  <span className="tnum text-micro font-medium text-warn">
                    {pendingKnowledge.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('extensions')}
                className={`flex h-8 shrink-0 cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-ui transition-colors duration-120 ${
                  activeTab === 'extensions'
                    ? 'bg-sel font-medium text-ink'
                    : 'text-ink2 hover:bg-hover'
                }`}
              >
                <Blocks className="h-4 w-4 text-ink3" strokeWidth={1.65} />
                <span>扩展</span>
              </button>
            </nav>

            {/* 置顶 / 分组 / 最近对话列表 */}
            <div className="mt-2 hidden min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-2.5 pt-2 pb-2.5 text-ui md:flex">
              <div>
                <div className="flex items-center gap-1 px-1.5 pb-1 text-micro text-ink3">
                  <ChevronDown className="h-3 w-3" strokeWidth={1.65} />
                  <span>置顶</span>
                  <span className="tnum ml-0.5">2</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  {[
                    { id: 'review' as const, title: 'Q2 本地检索方案与发布节奏…' },
                    { id: 'handoff' as const, title: 'PR #148 外部交接架构审查' },
                  ].map((conv) => {
                    const selected = activeTab === 'chat' && chatMode === conv.id
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => {
                          setActiveTab('chat')
                          setChatMode(conv.id)
                        }}
                        className={`flex h-8 w-full cursor-pointer items-center rounded-[8px] px-2.5 text-left text-ui transition-colors duration-120 ${
                          selected ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                        }`}
                      >
                        <span className="truncate">{conv.title}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1 px-1.5 pb-1 text-micro text-ink3">
                  <ChevronDown className="h-3 w-3" strokeWidth={1.65} />
                  <span>架构与评审</span>
                  <span className="tnum ml-0.5">1</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('chat')
                    setChatMode('handoff')
                  }}
                  className="flex h-8 w-full cursor-pointer items-center rounded-[8px] px-2.5 text-left text-ui text-ink2 transition-colors duration-120 hover:bg-hover"
                >
                  <span className="truncate">SQLite 同步触发器与软删除…</span>
                </button>
              </div>

              <div>
                <div className="flex items-center gap-1 px-1.5 pb-1 text-micro text-ink3">
                  <ChevronDown className="h-3 w-3" strokeWidth={1.65} />
                  <span>产品规划</span>
                  <span className="tnum ml-0.5">2</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  {['v0.2 温故节奏与 Token 预算…', '本地向量检索中文召回对比'].map((title) => (
                    <button
                      key={title}
                      type="button"
                      onClick={() => {
                        setActiveTab('chat')
                        setChatMode('review')
                      }}
                      className="flex h-8 w-full cursor-pointer items-center rounded-[8px] px-2.5 text-left text-ui text-ink2 transition-colors duration-120 hover:bg-hover"
                    >
                      <span className="truncate">{title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1 px-1.5 pb-1 text-micro text-ink3">
                  <ChevronDown className="h-3 w-3" strokeWidth={1.65} />
                  <span>最近</span>
                  <span className="tnum ml-0.5">1</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('chat')
                    setChatMode('review')
                  }}
                  className="flex h-8 w-full cursor-pointer items-center rounded-[8px] px-2.5 text-left text-ui text-ink2 transition-colors duration-120 hover:bg-hover"
                >
                  <span className="truncate">本周架构变更与发布说明整理</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 px-2 pt-1 text-meta text-ink3">
                <Plus className="h-3.5 w-3.5" strokeWidth={1.65} />
                <span>新建分组</span>
              </div>
            </div>

            {/* 底部账户行（点击打开设置 · 通用，与桌面端 1:1 一致） */}
            <button
              type="button"
              onClick={() => openSettings('general', null)}
              title="打开设置 · 通用"
              className="hidden w-full cursor-pointer items-center gap-2 border-t border-line px-3 py-2.5 text-left transition-colors duration-120 hover:bg-hover md:flex"
            >
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-avatar text-micro font-medium text-ink">
                {profile.name.slice(0, 1)}
              </span>
              <span className="min-w-0 flex-1 truncate text-ui text-ink">{profile.name}</span>
              <span className="tnum rounded bg-soft px-1.5 py-0.5 font-mono text-[10px] text-ink3">
                v{profile.version}
              </span>
              <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
            </button>
          </aside>

          {/* 1. 对话页（支持新对话 / 内联审核对话 / 外部交接对话，1:1 复刻 ChatPage + ContextPanel） */}
          {activeTab === 'chat' && (
            <div key="chat" className="panel-fade-in flex min-w-0 flex-1 overflow-hidden">
              <main className="flex min-w-0 flex-1 flex-col bg-bg">
                {/* 顶栏（无 border-b，居中标题 + ChevronDown + 右侧 PanelRight） */}
                <header className="grid h-[48px] shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-3.5">
                  <div />
                  {chatMode !== 'new' ? (
                    <div className="inline-flex items-center gap-1 text-ui font-medium text-ink">
                      <span className="truncate">
                        {chatMode === 'review'
                          ? 'Q2 本地检索方案与发布节奏评审'
                          : 'PR #148 外部交接架构审查'}
                      </span>
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
                    </div>
                  ) : (
                    <div />
                  )}
                  <div className="flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => setShowContext((v) => !v)}
                      aria-label="切换右侧上下文面板"
                      className={`hidden h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors duration-120 lg:inline-flex ${
                        showContext ? 'bg-sel text-ink' : 'text-ink3 hover:bg-hover'
                      }`}
                    >
                      <PanelRight className="h-4 w-4" strokeWidth={1.65} />
                    </button>
                  </div>
                </header>

                {/* 新对话欢迎态（与初始截图完全一致） */}
                {chatMode === 'new' && (
                  <div className="flex flex-1 flex-col items-center justify-center px-6 pb-8">
                    <h3 className="text-[22px] font-medium tracking-[-0.015em] text-ink">
                      下午好，测试用户
                    </h3>
                    <div className="mt-7 w-full max-w-[520px]">
                      <div className="mb-2 text-micro text-ink3">接着推进</div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setChatMode('review')}
                          className="flex cursor-pointer flex-col gap-1.5 rounded-[12px] bg-soft p-3.5 text-left transition-colors duration-120 hover:bg-sel"
                        >
                          <Sprout className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                          <div className="text-ui font-medium text-ink">
                            给网页快照补语义变动摘要
                          </div>
                          <p className="text-micro leading-[1.55] text-ink2">
                            刚有 1 条 Tauri 文档因正文变化被标「可能过时」，正好可以拿它做最小验证。
                          </p>
                          <span className="mt-auto pt-1 text-micro text-ink3">
                            本地向量检索中文召回对比 · 12 月 2 日
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setChatMode('handoff')}
                          className="flex cursor-pointer flex-col gap-1.5 rounded-[12px] bg-soft p-3.5 text-left transition-colors duration-120 hover:bg-sel"
                        >
                          <span className="w-fit rounded bg-bg px-1.5 py-0.5 text-micro text-ink3">
                            联想
                          </span>
                          <div className="text-ui font-medium text-ink">
                            PR #148 收口可对照 ADR-004 验收
                          </div>
                          <p className="text-micro leading-[1.55] text-ink2">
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

                {/* 对话 1：Q2 本地检索方案与发布节奏评审（M28 主动提案 + 手动存知识 + 边界沉淀） */}
                {chatMode === 'review' && (
                  <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-3">
                    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
                      <p className="text-body leading-[1.65] text-ink">
                        已按你的要求记下本地代理联调约定，并把「技术选型对比末尾给一句明确推荐」起草为全局规范提案。另外，你之前提过一条关于网页快照语义摘要的想法，正好和本周 P0 对应。
                      </p>

                      {/* 助手消息底部轻量操作栏：常驻低调手动「存为知识」（完成态保持中性无色，遵循 Satin 语义色约束） */}
                      <div className="flex flex-wrap items-center gap-2 text-micro text-ink3">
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
                              setActiveTab('knowledge')
                              setKnowledgeStatus('pending')
                              setSelectedKnowledgeId('k-manual-turn')
                            }}
                            className="cursor-pointer rounded px-1.5 py-0.5 text-ink2 transition-colors duration-120 hover:bg-hover"
                          >
                            去知识库查看 →
                          </button>
                        )}
                      </div>

                      {/* 显式主动记记忆（save_memory）轻提示 + 可撤销 */}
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

                      {/* 全局档案修改提案 diff 确认卡（propose_profile_update） */}
                      {profileProposal.status === 'pending' ? (
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-1.5 text-meta text-warn">
                            <span className="h-1.5 w-1.5 rounded-full bg-warn" />
                            <span>1 条全局档案修改建议</span>
                            <span className="tnum font-mono text-micro text-ink3">
                              基于 v{profileProposal.baseVersion}
                            </span>
                          </div>
                          <div className="rounded-[12px] border border-line bg-side p-3.5">
                            <div className="flex items-center justify-between gap-2 text-micro">
                              <span className="font-medium text-warn">
                                {profileProposal.fieldLabel}
                              </span>
                              <span className="text-ink3">
                                确认后更新数据库并同步 ~/.ledge/profile.md
                              </span>
                            </div>
                            <p className="mt-1 text-micro text-ink3">{profileProposal.reason}</p>
                            <div className="mt-2 space-y-1 text-meta">
                              <div className="flex gap-2 text-ink3">
                                <span className="w-8 shrink-0">原来</span>
                                <span className="line-through whitespace-pre-line">
                                  {profileProposal.before}
                                </span>
                              </div>
                              <div className="flex gap-2 text-ink">
                                <span className="w-8 shrink-0 text-ink3">改为</span>
                                <span className="whitespace-pre-line">{profileProposal.after}</span>
                              </div>
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => decideProfileProposal('accept')}
                                className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                              >
                                采纳更新
                              </button>
                              <button
                                type="button"
                                onClick={() => openSettings('memory', 'style')}
                                className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                              >
                                查看档案
                              </button>
                              <button
                                type="button"
                                onClick={() => decideProfileProposal('reject')}
                                className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                              >
                                忽略
                              </button>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-meta text-ink3">
                          <span>
                            {profileProposal.status === 'accepted'
                              ? `✓ 已采纳全局档案更新（当前 v${profile.version}，已同步 ~/.ledge/profile.md）`
                              : '已忽略全局档案修改建议'}
                          </span>
                          {profileProposal.status === 'accepted' && (
                            <button
                              type="button"
                              onClick={() => openSettings('memory', 'style')}
                              className="cursor-pointer rounded px-1.5 py-0.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                            >
                              查看 v{profile.version} →
                            </button>
                          )}
                        </div>
                      )}

                      {/* 旧想法重现折叠卡 */}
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
                          <div className="mt-1.5 rounded-[12px] border border-line bg-side p-3.5 text-ui">
                            <p className="leading-[1.6] text-ink">
                              知识库网页复查命中变化时，先生成一句语义变动摘要再标「可能过时」，减少页脚或时间戳变化带来的误报。
                            </p>
                            <div className="mt-1.5 text-micro text-ink3">12 月 2 日提过</div>
                            <div className="mt-2.5 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setRecallOpen(false)}
                                className="h-7 cursor-pointer rounded-[7px] bg-soft px-2.5 text-micro text-ink transition-colors duration-120 hover:bg-sel"
                              >
                                接着聊
                              </button>
                              <button
                                type="button"
                                onClick={() => setRecallOpen(false)}
                                className="h-7 cursor-pointer rounded-[7px] px-2 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                              >
                                不再提醒
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 对话边界沉淀产出的待审核记忆对比卡（上方档案提案待处理时默认折叠，保持同屏最多一个主按钮） */}
                      <div className="flex flex-col gap-1.5">
                        {chatPendingMemory && chatPendingMemory.status === 'pending' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setPendingMemoryExpanded((v) => !v)}
                              className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 text-meta text-warn transition-colors duration-120 hover:bg-hover"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-warn" />
                              <span>1 条记忆待确认</span>
                              <span className="text-micro text-ink3">
                                边界沉淀 · 14 天未确认自动归档
                              </span>
                              {pendingMemoryExpanded || profileProposal.status !== 'pending' ? (
                                <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                              ) : (
                                <ChevronRight className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                              )}
                            </button>
                            {(pendingMemoryExpanded || profileProposal.status !== 'pending') && (
                              <div className="rounded-[12px] bg-side p-3.5 shadow-card-ring">
                                <div className="flex items-center gap-2 text-micro">
                                  <span className="text-warn">变更已有记忆</span>
                                  <span className="text-ink3">将替换已有记忆，确认后生效</span>
                                </div>
                                <div className="mt-2 space-y-1 text-meta">
                                  <div className="flex gap-2 text-ink3">
                                    <span className="w-8 shrink-0">原来</span>
                                    <span className="line-through">
                                      {chatPendingMemory.replacesOld}
                                    </span>
                                  </div>
                                  <div className="flex gap-2 text-ink">
                                    <span className="w-8 shrink-0 text-ink3">改为</span>
                                    <span>{chatPendingMemory.content}</span>
                                  </div>
                                </div>
                                <div className="mt-3 flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => decideMemory(chatPendingMemory.id, 'approve')}
                                    className={
                                      profileProposal.status === 'pending'
                                        ? 'h-7 cursor-pointer rounded-[7px] border border-line2 bg-surface px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover'
                                        : 'btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium'
                                    }
                                  >
                                    确认更新
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveTab('memory')
                                      setSelectedMemoryId(chatPendingMemory.id)
                                    }}
                                    className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                                  >
                                    修改
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => decideMemory(chatPendingMemory.id, 'reject')}
                                    className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                                  >
                                    保留原记忆
                                  </button>
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-meta text-ink3">✓ 发布门禁记忆变更已确认</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* 对话 2：PR #148 外部交接架构审查（与截图 02 1:1 一致） */}
                {chatMode === 'handoff' && (
                  <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-2">
                    <div className="mx-auto flex w-full max-w-[600px] flex-col gap-3">
                      <div className="flex flex-col gap-1.5 text-meta text-ink3">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('knowledge')
                            setSelectedKnowledgeId('k-pr148')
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
                        <div className="flex items-center gap-1.5 px-1">
                          <Layers className="h-3.5 w-3.5" strokeWidth={1.65} />
                          <span>记忆已更新</span>
                          <ChevronRight className="h-3 w-3" strokeWidth={1.65} />
                        </div>
                      </div>

                      <div className="ml-auto max-w-[82%] rounded-[14px] bg-user px-3.5 py-2.5 text-body leading-[1.6] text-ink">
                        结论很准。把这两项改动整理成完整的外部交接指令，方便我直接在 Claude Code、Codex 或 Antigravity 里选一个拉起落地。
                      </div>

                      <div className="inline-flex w-fit items-center gap-1.5 text-meta text-ink3">
                        <CircleEllipsis className="h-3.5 w-3.5" strokeWidth={1.65} />
                        <span>已完成，用时 1 秒</span>
                        <ChevronRight className="h-3 w-3" strokeWidth={1.65} />
                      </div>

                      <p className="text-body leading-[1.65] text-ink">
                        已把上下文、约束和验收条件打包进下方交接卡片。你可以在右上角自由切换{' '}
                        <strong className="font-semibold">Claude Code</strong>、
                        <strong className="font-semibold">Codex</strong> 或{' '}
                        <strong className="font-semibold">Antigravity</strong>，核对目录和指令后点击「打开」即可在 Terminal 中接续执行。
                      </p>

                      {/* 1:1 复刻 apps/desktop/src/plugins/handoff/cards.tsx 浮卡（shadow-pop 内置 1px 细环，不叠 border-line2） */}
                      {activeHandoffTarget && (
                        <div className="mt-1 flex flex-col gap-2.5 rounded-[16px] bg-surface px-[18px] pt-4 pb-3.5 shadow-pop">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="flex min-w-0 flex-col gap-0.5">
                              <span className="text-body font-medium text-ink">
                                在 {activeHandoffTarget.name} 中继续？
                              </span>
                              <span className="text-meta text-ink3">
                                将在 Terminal 中打开此目录，并传入以下指令。
                              </span>
                            </div>
                            {/* 客户端原生下拉 Select 风格 */}
                            <div className="relative">
                              <select
                                aria-label="交接目标"
                                value={activeHandoffTarget.id}
                                onChange={(e) => {
                                  setHandoffTargetId(e.target.value)
                                  setHandoffOpenedTarget(null)
                                }}
                                className="h-[30px] min-w-[136px] cursor-pointer appearance-none rounded-[8px] border border-line2 bg-bg pr-7 pl-2.5 text-ui text-ink outline-none transition-colors duration-120 hover:bg-hover"
                              >
                                {enabledHandoffTargets.map((target) => (
                                  <option key={target.id} value={target.id}>
                                    {target.name}
                                  </option>
                                ))}
                              </select>
                              <ChevronsUpDown
                                className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-ink3"
                                strokeWidth={1.65}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 text-ui">
                            <span className="shrink-0 text-meta text-ink3">目录</span>
                            <div className="flex h-[30px] min-w-0 flex-1 items-center truncate rounded-[8px] border border-line2 px-2.5 font-mono text-micro text-ink">
                              ~/project/workspace/private/ledge
                            </div>
                          </div>

                          {showHandoffPrompt && (
                            <pre className="rounded-[10px] bg-code px-3 py-2.5 font-mono text-micro leading-[1.6] whitespace-pre-wrap text-ink2">
                              {handoffPrompt}
                            </pre>
                          )}

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setShowHandoffPrompt((v) => !v)}
                              className="-ml-1.5 cursor-pointer rounded-[5px] px-1.5 py-0.5 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                            >
                              {showHandoffPrompt ? '收起指令' : '查看指令'}
                            </button>
                            {handoffOpenedTarget && (
                              <span className="text-micro text-ok">
                                ✓ 已在 Terminal 拉起 {handoffOpenedTarget}
                              </span>
                            )}
                            <span className="flex-1" />
                            <CopyButton
                              text={handoffCommandPreview}
                              label="复制"
                              copiedLabel="已复制"
                              className="h-7 rounded-[8px] px-3 text-meta"
                            />
                            <button
                              type="button"
                              onClick={() => setHandoffOpenedTarget(activeHandoffTarget.name)}
                              className="btn-primary h-7 cursor-pointer rounded-[8px] px-3.5 text-meta font-medium"
                            >
                              打开
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 1:1 复刻 apps/desktop/src/chat/Composer.tsx：浮起输入框 + 框外下方模型与权限栏 */}
                <div className="shrink-0 px-6 pt-1 pb-2.5">
                  <div className="mx-auto flex w-full max-w-[600px] flex-col">
                    <div className="flex items-center gap-2.5 rounded-[14px] border border-line2 bg-surface py-1.5 pr-2 pl-4 shadow-input">
                      <span className="flex-1 py-1 text-ui text-ink3">
                        {chatMode === 'new' ? '有什么要处理的？' : '回复…'}
                      </span>
                      <span className="inline-flex h-7 w-7 items-center justify-center text-line2">
                        <CornerDownLeft className="h-4 w-4" strokeWidth={1.65} />
                      </span>
                    </div>
                    <div className="relative mt-1.5 flex items-center justify-end gap-2 pr-1 text-micro text-ink2">
                      {/* 原地模型与思考强度 Popover */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setComposerMenu((cur) => (cur === 'model' ? null : 'model'))
                          }
                          className={`inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 transition-colors duration-120 ${
                            composerMenu === 'model' ? 'bg-sel text-ink' : 'hover:bg-hover'
                          }`}
                        >
                          <span className="font-medium">{defaultModel}</span>
                          <span className="text-ink3">· {defaultEffort}</span>
                          <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                        </button>
                        {composerMenu === 'model' && (
                          <div className="panel-fade-in absolute right-0 bottom-7 z-10 w-[230px] rounded-[12px] bg-surface p-2 shadow-pop">
                            <div className="px-2 pb-1 text-micro text-ink3">模型</div>
                            <div className="flex flex-col gap-0.5">
                              {INITIAL_MODELS.map((m) => (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    setDirty(true)
                                    setDefaultModel(m.id)
                                  }}
                                  className={`flex h-7 cursor-pointer items-center justify-between rounded-[7px] px-2 font-mono text-micro transition-colors duration-120 ${
                                    defaultModel === m.id
                                      ? 'bg-sel font-medium text-ink'
                                      : 'text-ink2 hover:bg-hover'
                                  }`}
                                >
                                  <span>{m.id}</span>
                                  <span className="text-ink3">{m.context}</span>
                                </button>
                              ))}
                            </div>
                            <div className="mt-2 border-t border-line pt-2">
                              <div className="mb-1.5 px-2 text-micro text-ink3">思考强度</div>
                              <div className="grid grid-cols-4 gap-0.5 rounded-md bg-soft p-0.5">
                                {(['关', '低', '中', '高'] as const).map((lvl) => (
                                  <button
                                    key={lvl}
                                    type="button"
                                    onClick={() => {
                                      setDirty(true)
                                      setDefaultEffort(lvl)
                                    }}
                                    className={`h-6 cursor-pointer rounded text-center transition-colors duration-120 ${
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
                          </div>
                        )}
                      </div>

                      {/* 原地权限档位 Popover */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() =>
                            setComposerMenu((cur) => (cur === 'permission' ? null : 'permission'))
                          }
                          className={`inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 transition-colors duration-120 ${
                            composerMenu === 'permission' ? 'bg-sel text-ink' : 'hover:bg-hover'
                          }`}
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                          <span>{defaultPermission}</span>
                          <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                        </button>
                        {composerMenu === 'permission' && (
                          <div className="panel-fade-in absolute right-0 bottom-7 z-10 w-[184px] rounded-[12px] bg-surface p-1.5 shadow-pop">
                            {(['逐项确认', '低风险自动', '全部放行'] as const).map((perm) => (
                              <button
                                key={perm}
                                type="button"
                                onClick={() => {
                                  setDirty(true)
                                  setDefaultPermission(perm)
                                  setComposerMenu(null)
                                }}
                                className={`flex h-7 w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 text-left text-micro transition-colors duration-120 ${
                                  defaultPermission === perm
                                    ? 'bg-sel font-medium text-ink'
                                    : 'text-ink2 hover:bg-hover'
                                }`}
                              >
                                <span>{perm}</span>
                                {defaultPermission === perm && (
                                  <Check className="h-3 w-3 text-ink" strokeWidth={2} />
                                )}
                              </button>
                            ))}
                            <div className="mt-1 border-t border-line px-2 pt-1.5 text-[10.5px] text-ink3">
                              删除与付费任何档位均需确认
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </main>

              {/* 右侧上下文面板（264px，1:1 复刻 ContextPanel.tsx 五分区与图标） */}
              {showContext && (
                <aside className="hidden w-[264px] shrink-0 flex-col gap-3 overflow-y-auto border-l border-line bg-side px-3.5 pt-3 pb-4 text-meta lg:flex">
                  {/* 1. 窗口占用 */}
                  <div>
                    <button
                      type="button"
                      disabled={chatMode === 'new'}
                      onClick={() => setUsageOpen((v) => !v)}
                      className="-mx-1.5 flex w-[calc(100%+12px)] cursor-pointer flex-col gap-1.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:hover:bg-transparent"
                    >
                      <div className="flex items-baseline justify-between gap-1.5">
                        <span className="text-meta font-medium text-ink2">窗口占用</span>
                        {chatMode === 'new' ? (
                          <span className="text-micro text-ink3">—</span>
                        ) : (
                          <span className="tnum inline-flex items-center gap-1 text-micro">
                            <strong className="font-semibold text-ink">
                              {chatMode === 'handoff' ? '7.1%' : '8.4%'}
                            </strong>
                            <span className="text-ink3">
                              {chatMode === 'handoff' ? '14.3k / 200k' : '16.8k / 200k'}
                            </span>
                            {usageOpen ? (
                              <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                            ) : (
                              <ChevronRight className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                            )}
                          </span>
                        )}
                      </div>
                      <div className="flex h-[5px] w-full overflow-hidden rounded-full bg-line">
                        {chatMode !== 'new' &&
                          CONTEXT_SEGMENTS.map((seg) => (
                            <span
                              key={seg.key}
                              className={`h-full ${seg.colorClass}`}
                              style={{ width: `${seg.barPct}%` }}
                            />
                          ))}
                      </div>
                      {chatMode !== 'new' && (
                        <div className="tnum flex items-center justify-between text-micro text-ink3">
                          <span>缓存命中 {chatMode === 'handoff' ? '86.2%' : '89.4%'}</span>
                          <span>本轮 {chatMode === 'handoff' ? '14.3k' : '16.0k'}</span>
                        </div>
                      )}
                    </button>
                    {usageOpen && chatMode !== 'new' && (
                      <div className="mt-2 flex flex-col gap-1 border-t border-line pt-2 text-micro">
                        {CONTEXT_SEGMENTS.map((seg) => (
                          <div key={seg.key} className="flex items-center gap-2">
                            <span className={`h-2 w-2 shrink-0 rounded-[2px] ${seg.colorClass}`} />
                            <span className="min-w-0 flex-1 truncate text-ink2">{seg.label}</span>
                            <span className="tnum text-ink3">{seg.tokens}</span>
                            <span className="tnum w-8 text-right text-ink2">{seg.pct}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="h-px shrink-0 bg-line" />

                  {/* 2. 记忆与知识 */}
                  <div>
                    <div className="flex items-center gap-2 py-0.5 text-meta">
                      <Layers className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                      <span className="flex-1 font-medium text-ink2">记忆与知识</span>
                      <span className="tnum text-micro text-ink3">
                        {chatMode === 'new' ? '无' : chatMode === 'handoff' ? '3' : '6'}
                      </span>
                      <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                    </div>
                    {chatMode !== 'new' && (
                      <div className="mt-1.5 flex flex-col gap-1.5 text-micro">
                        <div className="flex items-center gap-1.5">
                          <SlidersHorizontal className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                          <span className="min-w-0 flex-1 truncate text-ink2">
                            全局档案 v{profile.version} · 表达规范
                          </span>
                          <span className="shrink-0 rounded bg-soft px-1.5 py-0.5 text-ink3">
                            固定头 + 尾重申
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Signpost className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                          <span className="min-w-0 flex-1 truncate text-ink2">
                            {chatMode === 'handoff'
                              ? '外部交接一律通过命令模板…'
                              : '数据持久层坚持 SQLite 单库…'}
                          </span>
                          <span className="tnum shrink-0 text-ink3">
                            {chatMode === 'handoff' ? '0.94' : '0.91'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                          <span className="min-w-0 flex-1 truncate text-ink2">
                            {chatMode === 'handoff'
                              ? 'ADR-004 外部交接与命令模板…'
                              : '本地向量检索方案对比 (sqlite…'}
                          </span>
                          <span className="tnum shrink-0 text-ink3">
                            {chatMode === 'handoff' ? '0.95' : '0.92'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="h-px shrink-0 bg-line" />

                  {/* 3. 子任务 */}
                  <div className="flex items-center gap-2 py-0.5 text-meta opacity-65">
                    <GitFork className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                    <span className="flex-1 font-medium text-ink2">子任务</span>
                    <span className="text-micro text-ink3">无</span>
                    <ChevronRight className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                  </div>

                  <div className="h-px shrink-0 bg-line" />

                  {/* 4. 本轮生成 */}
                  <div>
                    <div className="flex items-center gap-2 py-0.5 text-meta">
                      <Archive className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                      <span className="flex-1 font-medium text-ink2">本轮生成</span>
                      <span className="tnum text-micro text-ink3">
                        {chatMode === 'new' ? '无' : chatMode === 'handoff' ? '1' : '3'}
                      </span>
                      <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                    </div>
                    {chatMode !== 'new' && (
                      <div className="mt-1.5 flex flex-col gap-1.5 text-micro">
                        {chatMode === 'handoff' ? (
                          <div className="flex items-center gap-1.5">
                            <Terminal className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                            <span className="min-w-0 flex-1 truncate text-ink2">
                              基于 PR #148 (feat/ha…
                            </span>
                            <span className="shrink-0 rounded bg-warn-soft px-1.5 py-0.5 text-warn">
                              待审核
                            </span>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-1.5">
                              <SlidersHorizontal
                                className="h-3 w-3 shrink-0 text-ink3"
                                strokeWidth={1.65}
                              />
                              <span className="min-w-0 flex-1 truncate text-ink2">
                                全局规范修改提案（v{profileProposal.baseVersion}）
                              </span>
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 ${
                                  profileProposal.status === 'pending'
                                    ? 'bg-warn-soft text-warn'
                                    : 'bg-soft text-ink3'
                                }`}
                              >
                                {profileProposal.status === 'pending'
                                  ? '待确认'
                                  : profileProposal.status === 'accepted'
                                    ? '已采纳'
                                    : '已忽略'}
                              </span>
                            </div>
                            {manualKnowledgeSaved && (
                              <div className="flex items-center gap-1.5">
                                <BookOpen className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                                <span className="min-w-0 flex-1 truncate text-ink2">
                                  固定头部 + 尾部上下文缓存…
                                </span>
                                <span className="shrink-0 rounded bg-warn-soft px-1.5 py-0.5 text-warn">
                                  待入库
                                </span>
                              </div>
                            )}
                            <div className="flex items-center gap-1.5">
                              <Layers className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                              <span className="min-w-0 flex-1 truncate text-ink2">
                                Ledge 发布打 tag 前必须…
                              </span>
                              <span className="shrink-0 rounded bg-warn-soft px-1.5 py-0.5 text-warn">
                                待审核
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="h-px shrink-0 bg-line" />

                  {/* 5. 已连接能力 */}
                  <div>
                    <div className="flex items-center gap-2 py-0.5 text-meta">
                      <Cpu className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                      <span className="flex-1 font-medium text-ink2">已连接能力</span>
                      <span className="tnum text-micro text-ink3">{connectedCount}</span>
                      <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                    </div>
                    <div className="mt-1.5 flex flex-col gap-1.5 text-micro">
                      {skills
                        .filter((s) => s.enabled)
                        .map((s) => (
                          <div key={s.id} className="flex items-center gap-1.5">
                            <BookMarked className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                            <span className="min-w-0 flex-1 truncate text-ink2">{s.name}</span>
                            <span className="shrink-0 text-ink3">Skill</span>
                          </div>
                        ))}
                      {commands
                        .filter((c) => c.enabled)
                        .map((c) => (
                          <div key={c.id} className="flex items-center gap-1.5">
                            <Terminal className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                            <span className="min-w-0 flex-1 truncate font-mono text-ink2">
                              {c.name}
                            </span>
                            <span className="tnum shrink-0 text-ink3">
                              {c.subcommands.length} 个子命令
                            </span>
                          </div>
                        ))}
                      {enabledHandoffTargets.map((t) => (
                        <div key={t.id} className="flex items-center gap-1.5">
                          <Terminal className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                          <span className="min-w-0 flex-1 truncate text-ink2">{t.name}</span>
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-[5px] bg-soft px-1.5 py-0.5 text-ok">
                            <Check className="h-2.5 w-2.5" strokeWidth={2} />
                            可交接
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>
              )}
            </div>
          )}

          {/* 2. 控制台与温故（1:1 复刻 ConsolePage.tsx） */}
          {activeTab === 'console' && (
            <div key="console" className="panel-fade-in flex min-w-0 flex-1 overflow-hidden">
              <div className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-bg px-6 pt-6 pb-6">
                <div className="flex items-baseline gap-2.5">
                  <h3 className="text-[20px] leading-[1.35] font-medium tracking-[-0.01em] text-ink">
                    下午好，测试用户
                  </h3>
                  <span className="text-meta text-ink3">12 月 7 日 周一</span>
                </div>

                {/* 当前事项 */}
                <section className="mt-5 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-ui font-medium text-ink2">
                    <span>当前事项</span>
                    <span className="tnum font-normal text-ink3">{inboxCount + openTodoCount}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* 去处理 */}
                    <div className="flex min-w-0 flex-col">
                      <div className="flex h-7 items-center gap-1.5 text-micro text-ink3">
                        <span>去处理</span>
                        <span className="tnum">{inboxCount}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('chat')
                          setChatMode('handoff')
                        }}
                        className="-mx-2 flex h-[50px] cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                      >
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-warn-soft text-warn">
                          <GitPullRequest className="h-3.5 w-3.5" strokeWidth={1.65} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-ui text-ink">合并 PR #148</span>
                          <span className="block truncate text-micro text-ink3">
                            审查记录 · PR #148：外部交接多目标支持与命令模板校验
                          </span>
                        </span>
                      </button>

                      {profileProposal.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('chat')
                            setChatMode('review')
                          }}
                          className="-mx-2 flex h-[50px] cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                        >
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-warn-soft text-warn">
                            <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.65} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-ui text-ink">
                              1 条全局档案修改建议
                            </span>
                            <span className="block truncate text-micro text-ink3">
                              {profileProposal.fieldLabel} · {profileProposal.reason}
                            </span>
                          </span>
                        </button>
                      )}

                      {pendingMemories.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('memory')
                            setMemoryFilter('pending')
                          }}
                          className="-mx-2 flex h-[50px] cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                        >
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-warn-soft text-warn">
                            <Layers className="h-3.5 w-3.5" strokeWidth={1.65} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-ui text-ink">
                              {pendingMemories.length} 条记忆待确认
                            </span>
                            <span className="block truncate text-micro text-ink3">
                              {pendingMemories[0]?.content}
                            </span>
                          </span>
                        </button>
                      )}

                      {pendingKnowledge.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveTab('knowledge')
                            setKnowledgeStatus('pending')
                          }}
                          className="-mx-2 flex h-[50px] cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                        >
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-warn-soft text-warn">
                            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-ui text-ink">
                              {pendingKnowledge.length} 条知识待入库
                            </span>
                            <span className="block truncate text-micro text-ink3">
                              {pendingKnowledge[0]?.title}
                            </span>
                          </span>
                        </button>
                      )}
                    </div>

                    {/* 待办 */}
                    <div className="flex min-w-0 flex-col">
                      <div className="flex h-7 items-center justify-between text-micro text-ink3">
                        <span className="flex items-center gap-1.5">
                          <span>待办</span>
                          <span className="tnum">{openTodoCount}</span>
                        </span>
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.65} />
                      </div>
                      {todos.map((todo) => (
                        <div
                          key={todo.id}
                          className="-mx-2 flex items-start gap-2.5 rounded-[10px] px-2 py-2 transition-colors duration-120 hover:bg-hover"
                        >
                          <button
                            type="button"
                            onClick={() => toggleTodo(todo.id)}
                            aria-label={`标记完成：${todo.title}`}
                            className={`mt-0.5 inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition-colors duration-120 ${
                              todo.done
                                ? 'border-ink bg-ink text-bg'
                                : 'border-line2 bg-bg text-transparent'
                            }`}
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <span
                                className={`truncate text-ui ${
                                  todo.done ? 'text-ink3 line-through' : 'text-ink'
                                }`}
                              >
                                {todo.title}
                              </span>
                              <span className="shrink-0 text-micro text-ink3">{todo.due}</span>
                            </div>
                            <div className="mt-0.5 flex items-center justify-between gap-2 text-micro text-ink3">
                              <span className="truncate">{todo.source}</span>
                              {todo.done &&
                                (todo.savedToMemory ? (
                                  <span className="shrink-0 text-ok">已收进记忆</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => saveTodoToMemory(todo.id)}
                                    className="shrink-0 cursor-pointer rounded bg-soft px-1.5 py-0.5 text-ink2 transition-colors duration-120 hover:bg-sel"
                                  >
                                    收进记忆
                                  </button>
                                ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>

                {/* 执行记录 */}
                <section className="mt-6 flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-ui font-medium text-ink2">
                    <span>执行记录</span>
                    <span className="rounded bg-soft px-2 py-0.5 text-micro font-normal text-ink3">
                      今天 {3 + reviewRunCount}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 text-meta text-ink2">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate">
                        ✓ 边界沉淀 · 切走防抖触发，整段扫描 6 轮对话：产出 1 条待审记忆、1 篇知识草稿
                      </span>
                      <span className="tnum shrink-0 text-micro text-ink3">13:42</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate">
                        ✓ 温故 · 空闲温故完成：兜底 2 段对话、1 条整理建议、14 天衰减归档 1 条待审记忆
                      </span>
                      <span className="tnum shrink-0 text-micro text-ink3">
                        {reviewRunCount > 0 ? '刚刚' : '12:50'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="truncate">
                        ✓ 知识复查 · 复查 2 条到期网页来源，发现 1 条正文变化（已标可能过时）
                      </span>
                      <span className="tnum shrink-0 text-micro text-ink3">12:10</span>
                    </div>
                  </div>
                </section>
              </div>

              {/* 右栏 276px（与截图 03 1:1 一致：今天 / 温故 / 可以推进 / 记忆点） */}
              <aside className="hidden w-[276px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-line bg-bg px-3.5 pt-6 pb-5 lg:flex">
                <div>
                  <div className="mb-2 px-1 text-meta text-ink3">今天</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[10px] bg-soft px-3 py-2.5">
                      <div className="text-micro text-ink3">对话</div>
                      <div className="tnum mt-0.5 text-[18px] font-semibold text-ink">3</div>
                      <div className="text-micro text-ink3">新建 2 · 继续 1</div>
                    </div>
                    <div className="rounded-[10px] bg-soft px-3 py-2.5">
                      <div className="text-micro text-ink3">token</div>
                      <div className="tnum mt-0.5 text-[18px] font-semibold text-ink">16.7 万</div>
                      <div className="text-micro text-ink3">缓存命中 80%</div>
                    </div>
                    <div className="rounded-[10px] bg-soft px-3 py-2.5">
                      <div className="text-micro text-ink3">花费</div>
                      <div className="tnum mt-0.5 text-[18px] font-semibold text-ink">¥1.84</div>
                      <div className="text-micro text-ink3">本月 ¥6.67</div>
                    </div>
                    <div className="rounded-[10px] bg-soft px-3 py-2.5">
                      <div className="text-micro text-ink3">连接</div>
                      <div className="tnum mt-0.5 text-[18px] font-semibold text-ink">0 / 0</div>
                      <div className="text-micro text-ink3">无扩展</div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between px-1">
                    <span className="text-meta text-ink3">温故</span>
                    <button
                      type="button"
                      disabled={reviewRunning}
                      onClick={triggerReviewNow}
                      className="h-6 cursor-pointer rounded-[6px] bg-soft px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-sel disabled:opacity-45"
                    >
                      {reviewRunning ? '温故中…' : '现在温故'}
                    </button>
                  </div>
                  <div className="flex flex-col gap-1.5 rounded-[10px] bg-soft px-3 py-2.5 text-micro">
                    <div className="tnum flex items-center justify-between text-ink3">
                      <span>{reviewRunCount > 0 ? '刚刚 · 手动' : '12:52'}</span>
                      <span>6.4k token</span>
                    </div>
                    {[
                      { label: '回看对话', result: '双游标兜底 2 段对话，无遗漏' },
                      { label: '记忆整理', result: '1 条归纳建议 · 14 天衰减检查' },
                      { label: '想法孵化', result: '挑出 1 条可推进想法' },
                      { label: '联想', result: '发现 1 组关联' },
                    ].map((step) => (
                      <div key={step.label} className="flex items-baseline justify-between gap-2">
                        <span className="shrink-0 text-ink2">{step.label}</span>
                        <span className="truncate text-right text-ink3">
                          {reviewRunning ? '执行中…' : step.result}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 px-1 text-meta text-ink3">可以推进 2</div>
                  <div className="flex flex-col gap-2 text-micro">
                    <div className="flex items-start gap-2 rounded-[8px] px-1.5 py-1 transition-colors duration-120 hover:bg-hover">
                      <Sprout className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-ink">给网页快照补语义变动…</div>
                        <div className="line-clamp-2 text-ink3">
                          刚有 1 条 Tauri 文档因正文变化被标「可能过时」…
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 rounded-[8px] px-1.5 py-1 transition-colors duration-120 hover:bg-hover">
                      <Sprout className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-soft px-1 py-0.5 text-ink3">联想</span>
                          <span className="truncate font-medium text-ink">PR #148 收口可…</span>
                        </div>
                        <div className="line-clamp-2 text-ink3">
                          这条待办涉及外部交接表结构与目标快照…
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-line pt-3">
                  <div className="mb-1.5 flex items-center justify-between px-1 text-micro text-ink3">
                    <span className="text-meta">记忆点</span>
                    <span className="tnum">今天 +1 · 共 {activeMemories.length}</span>
                  </div>
                  <div className="flex flex-col gap-1.5 px-1 text-micro text-ink2">
                    {tidyState === 'pending' && (
                      <div className="flex items-center gap-1.5 text-ink">
                        <span className="h-1.5 w-1.5 rounded-full bg-ink3" />
                        <span>1 条整理建议</span>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="truncate">本地联调优先使用本机 OpenAI 兼容代理…</span>
                      <span className="shrink-0 text-ink3">自动记录</span>
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* 3. 白盒记忆（1:1 复刻 MemoryPage.tsx） */}
          {activeTab === 'memory' && selectedMemory && (
            <div key="memory" className="panel-fade-in flex min-w-0 flex-1 overflow-hidden">
              <div className="flex min-w-0 flex-1 flex-col bg-bg">
                <header className="flex shrink-0 flex-col gap-3 px-6 pt-6 pb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[20px] leading-[1.35] font-medium tracking-[-0.01em] text-ink">
                      记忆
                    </h3>
                    <span className="tnum pt-0.5 text-meta text-ink3">
                      {memories.length - archivedMemories.length} 条 · 今天 +3
                    </span>
                    <span className="flex-1" />
                    <div className="hidden h-7 w-[144px] items-center gap-1.5 rounded-[8px] border border-line2 px-2.5 text-micro text-ink3 sm:flex">
                      <Search className="h-3.5 w-3.5" strokeWidth={1.65} />
                      <span>搜索记忆</span>
                    </div>
                    <span className="hidden h-7 w-7 items-center justify-center rounded-[7px] text-ink3 sm:inline-flex">
                      <Download className="h-3.5 w-3.5" strokeWidth={1.65} />
                    </span>
                    <span className="btn-primary inline-flex h-7 items-center gap-1 rounded-[8px] px-2.5 text-micro font-medium">
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                      新增记忆
                    </span>
                  </div>

                  <div className="-ml-2 flex flex-wrap items-center gap-0.5">
                    {(
                      [
                        { id: 'all', label: '全部', count: memories.length - archivedMemories.length },
                        {
                          id: 'pending',
                          label: '待审核',
                          count: pendingMemories.length,
                          warn: pendingMemories.length > 0,
                        },
                        {
                          id: 'always',
                          label: '常驻',
                          count: activeMemories.filter((m) => m.inject === '每轮常驻').length,
                        },
                        { id: '偏好', label: '偏好' },
                        { id: '决策', label: '决策' },
                        { id: '想法', label: '想法' },
                        { id: '背景', label: '背景' },
                        { id: 'archived', label: '已归档', count: archivedMemories.length },
                      ] as const
                    ).map((tab) => {
                      const active = memoryFilter === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setMemoryFilter(tab.id)}
                          className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-meta transition-colors duration-120 ${
                            active ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {'count' in tab && (
                            <span
                              className={`tnum text-micro ${
                                'warn' in tab && tab.warn ? 'text-warn' : 'text-ink3'
                              }`}
                            >
                              {tab.count}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </header>

                <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-5 pt-1 pb-6">
                  {memoryFilter === 'all' && tidyState === 'pending' && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between px-1 text-micro text-ink3">
                        <span>整理建议 1</span>
                        <span>今天 12:58 · 检查了 8 条改动</span>
                      </div>
                      <div className="rounded-[12px] bg-soft p-3.5 text-meta">
                        <div className="font-medium text-ink">
                          可归纳为一条更高层的记忆（原记忆保留）
                        </div>
                        <p className="mt-1 text-micro text-ink3">
                          这两条决策都指向「本地优先 + 边界可控」，适合归纳为一条高层架构原则方便常驻参考。
                        </p>
                        <div className="mt-2 rounded-[8px] border border-line bg-bg px-3 py-2 text-ui text-ink">
                          桌面工作台架构原则：数据留在本地 SQLite 单库，外部动作均走参数化模板并由用户二次确认。
                        </div>
                        <div className="mt-2.5 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setTidyState('ignored')}
                            className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                          >
                            忽略
                          </button>
                          <button
                            type="button"
                            onClick={acceptTidySuggestion}
                            className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-surface px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                          >
                            归纳
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-0.5">
                    {filteredMemories.map((m) => {
                      const active = m.id === selectedMemory.id
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setSelectedMemoryId(m.id)}
                          className={`flex cursor-pointer items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-left transition-colors duration-120 ${
                            active ? 'bg-sel' : 'hover:bg-hover'
                          }`}
                        >
                          <span className="mt-0.5">
                            <MemoryTypeIcon type={m.type} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-ui leading-[1.5] text-ink">{m.content}</span>
                              <span className="tnum inline-flex shrink-0 items-center gap-1 text-micro text-ink3">
                                {m.inject === '每轮常驻' && m.status === 'active' && (
                                  <Pin className="h-3 w-3" strokeWidth={1.65} />
                                )}
                                {m.time}
                              </span>
                            </div>
                            <div className="mt-0.5 text-micro">
                              {m.status === 'pending' ? (
                                <span className="text-warn">
                                  {m.reviewNote ?? '待审核'} · {m.source}
                                </span>
                              ) : (
                                <span className="text-ink3">
                                  {m.type} · {m.source}
                                  {m.usedTimes > 0 ? ` · 被引用 ${m.usedTimes} 次` : ''}
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* 右侧 308px 记忆详情栏 */}
              <aside className="hidden w-[308px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-line bg-bg p-5 lg:flex">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-micro text-ink3">
                    <MemoryTypeIcon type={selectedMemory.type} />
                    <span>
                      {selectedMemory.type} ·{' '}
                      {selectedMemory.status === 'pending'
                        ? `复杂 · ${selectedMemory.reviewNote ?? '待审核'}`
                        : '已生效'}
                    </span>
                  </div>
                  <div className="mt-2 text-ui leading-[1.55] font-medium text-ink">
                    {selectedMemory.content}
                  </div>
                </div>

                {selectedMemory.status === 'pending' ? (
                  <div className="rounded-[12px] bg-warn-soft p-3.5 text-meta">
                    <div className="font-medium text-warn">
                      {selectedMemory.replacesOld
                        ? '将替换已有记忆，确认后生效'
                        : '新识别复杂记忆，确认后生效'}
                    </div>
                    {selectedMemory.replacesOld && (
                      <div className="mt-2 space-y-1.5 text-micro">
                        <div className="flex gap-2 text-ink3">
                          <span className="shrink-0">原来</span>
                          <span className="line-through">{selectedMemory.replacesOld}</span>
                        </div>
                        <div className="flex gap-2 text-ink">
                          <span className="shrink-0 text-ink3">现在</span>
                          <span>{selectedMemory.content}</span>
                        </div>
                      </div>
                    )}
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => decideMemory(selectedMemory.id, 'approve')}
                        className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                      >
                        {selectedMemory.replacesOld ? '确认更新' : '采纳'}
                      </button>
                      <button
                        type="button"
                        onClick={() => decideMemory(selectedMemory.id, 'reject')}
                        className="h-7 cursor-pointer rounded-[7px] bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                      >
                        {selectedMemory.replacesOld ? '保留原记忆' : '忽略'}
                      </button>
                    </div>
                    {selectedMemory.pendingDaysLeft !== undefined && (
                      <div className="mt-2.5 text-micro text-ink3">
                        {selectedMemory.pendingDaysLeft} 天未确认自动归档；恢复后仍回待审核
                      </div>
                    )}
                  </div>
                ) : selectedMemory.status === 'archived' ? (
                  <div className="rounded-[12px] bg-soft p-3.5 text-meta">
                    <div className="font-medium text-ink">
                      {selectedMemory.archivedFromPending ? '14 天未确认自动归档' : '已归档'}
                    </div>
                    <p className="mt-1 text-micro text-ink3">
                      {selectedMemory.archivedFromPending
                        ? '恢复后会回到「待审核」并重新计算 14 天，须审核后才生效。'
                        : '恢复后重新参与按需检索。'}
                    </p>
                    <button
                      type="button"
                      onClick={() => restoreArchivedMemory(selectedMemory.id)}
                      className="mt-2.5 h-7 cursor-pointer rounded-[7px] border border-line2 bg-surface px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                    >
                      {selectedMemory.archivedFromPending ? '恢复到待审核' : '恢复记忆'}
                    </button>
                  </div>
                ) : (
                  <div className="border-t border-line pt-3.5">
                    <div className="mb-2 text-micro text-ink3">注入方式</div>
                    <div className="grid grid-cols-3 gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                      {(['每轮常驻', '按需检索', '不参与对话'] as const).map((mode) => {
                        const active = selectedMemory.inject === mode
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => updateMemoryInject(selectedMemory.id, mode)}
                            className={`h-6 cursor-pointer rounded text-center transition-colors duration-120 ${
                              active ? 'bg-surface font-medium text-ink shadow-seg' : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {mode}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="border-t border-line pt-3.5 text-micro">
                  <div className="flex items-center justify-between text-ink3">
                    <span>来源</span>
                    <span>对话</span>
                  </div>
                  <div className="mt-1.5 rounded-[10px] bg-side p-3 text-ink2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-medium text-ink">{selectedMemory.source}</span>
                      <span className="tnum shrink-0 text-ink3">{selectedMemory.time}</span>
                    </div>
                    {selectedMemory.sourceSnippet && (
                      <p className="mt-1.5 leading-relaxed text-ink3">
                        {selectedMemory.sourceSnippet}
                      </p>
                    )}
                  </div>
                </div>

                <dl className="grid grid-cols-[64px_1fr] gap-y-1.5 border-t border-line pt-3.5 text-micro">
                  <dt className="text-ink3">来源方式</dt>
                  <dd className="text-ink2">
                    {selectedMemory.status === 'pending' ? '识别后进入待审核，确认后生效' : '已确认写入'}
                  </dd>
                  <dt className="text-ink3">注入</dt>
                  <dd className="text-ink2">{selectedMemory.inject}</dd>
                  <dt className="text-ink3">被引用</dt>
                  <dd className="tnum text-ink2">
                    {selectedMemory.usedTimes > 0 ? `${selectedMemory.usedTimes} 次` : '未被引用'}
                  </dd>
                </dl>
              </aside>
            </div>
          )}

          {/* 4. 知识库（1:1 复刻 KnowledgePage.tsx：状态行 + 类型芯片双行筛选） */}
          {activeTab === 'knowledge' && selectedKnowledge && (
            <div key="knowledge" className="panel-fade-in flex min-w-0 flex-1 overflow-hidden">
              <div className="flex min-w-0 flex-1 flex-col bg-bg">
                <header className="flex shrink-0 flex-col gap-2.5 px-6 pt-6 pb-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-[20px] leading-[1.35] font-medium tracking-[-0.01em] text-ink">
                      知识库
                    </h3>
                    <span className="tnum pt-0.5 text-meta text-ink3">{knowledge.length} 条</span>
                    <span className="flex-1" />
                    <div className="hidden h-7 w-[144px] items-center gap-1.5 rounded-[8px] border border-line2 px-2.5 text-micro text-ink3 sm:flex">
                      <Search className="h-3.5 w-3.5" strokeWidth={1.65} />
                      <span>搜索知识</span>
                    </div>
                    <span className="btn-primary inline-flex h-7 items-center gap-1 rounded-[8px] px-2.5 text-micro font-medium">
                      <Upload className="h-3.5 w-3.5" strokeWidth={1.65} />
                      导入
                    </span>
                  </div>

                  {/* 第一排：状态 */}
                  <div className="-ml-2 flex flex-wrap items-center gap-0.5">
                    {(
                      [
                        { id: 'all', label: '全部', count: knowledge.length },
                        {
                          id: 'pending',
                          label: '待入库',
                          count: pendingKnowledge.length,
                          warn: pendingKnowledge.length > 0,
                        },
                        { id: 'stale', label: '可能过时', count: staleKnowledge.length },
                        { id: 'archived', label: '已归档', count: 0 },
                      ] as const
                    ).map((tab) => {
                      const active = knowledgeStatus === tab.id
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setKnowledgeStatus(tab.id)}
                          className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2.5 text-meta transition-colors duration-120 ${
                            active ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                          }`}
                        >
                          <span>{tab.label}</span>
                          {tab.count > 0 && (
                            <span
                              className={`tnum text-micro ${
                                'warn' in tab && tab.warn ? 'text-warn' : 'text-ink3'
                              }`}
                            >
                              {tab.count}
                            </span>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {/* 第二排：类型芯片（与截图 05a/05b 完全一致） */}
                  <div className="flex flex-wrap items-center gap-1.5 text-micro">
                    <span className="text-ink3">类型</span>
                    {(['调研笔记', '对话沉淀', '工作记录', '导入', '网页'] as const).map((kind) => {
                      const count = knowledge.filter((k) => k.kind === kind).length
                      const active = knowledgeKind === kind
                      return (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => setKnowledgeKind((prev) => (prev === kind ? null : kind))}
                          className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 transition-colors duration-120 ${
                            active
                              ? 'bg-ink font-medium text-bg'
                              : 'bg-soft text-ink2 hover:bg-sel'
                          }`}
                        >
                          <span>{kind}</span>
                          <span className={`tnum ${active ? 'opacity-75' : 'text-ink3'}`}>
                            {count}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                </header>

                <div className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto px-4 pt-1 pb-6">
                  {filteredKnowledge.map((item) => {
                    const active = item.id === selectedKnowledge.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedKnowledgeId(item.id)}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-[10px] px-3 py-2.5 text-left transition-colors duration-120 ${
                          active ? 'bg-sel' : 'hover:bg-hover'
                        }`}
                      >
                        <span className="mt-0.5">
                          <KnowledgeKindIcon item={item} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate text-ui font-medium text-ink">
                                {item.title}
                              </span>
                              <span className="shrink-0 rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink2">
                                {item.kind}
                              </span>
                            </div>
                            <span className="tnum shrink-0 text-micro text-ink3">{item.time}</span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-micro text-ink3">{item.summary}</p>
                          <div
                            className={`mt-0.5 flex items-center gap-1 text-micro ${
                              item.stale || item.kind === '工作记录' && item.workSubKind === 'pr'
                                ? 'text-warn'
                                : 'text-ink3'
                            }`}
                          >
                            {item.sourceType === 'external-mcp' && (
                              <Blocks className="h-3 w-3 shrink-0" strokeWidth={1.65} />
                            )}
                            <span>{item.meta}</span>
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 右侧 308px 知识预览栏 */}
              <aside className="hidden w-[308px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-line bg-bg p-5 lg:flex">
                <div>
                  <div className="flex items-center gap-2 text-micro text-ink3">
                    <span className="rounded-[5px] bg-soft px-1.5 py-0.5 text-ink2">
                      {selectedKnowledge.kind}
                    </span>
                    <span>·</span>
                    <span>{selectedKnowledge.status === 'pending' ? '草稿' : '第 2 版'}</span>
                  </div>
                  <div className="mt-2 text-[15px] leading-[1.45] font-semibold text-ink">
                    {selectedKnowledge.title}
                  </div>
                  <p className="mt-2 text-meta leading-[1.6] text-ink2">
                    {selectedKnowledge.summary}
                  </p>
                </div>

                {selectedKnowledge.status === 'pending' && (
                  <div className="rounded-[10px] bg-warn-soft px-3.5 py-3 text-meta">
                    <div className="font-medium text-warn">待入库：审核后才可被检索</div>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => decideKnowledge(selectedKnowledge.id, 'accept')}
                        className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                      >
                        入库
                      </button>
                      <button
                        type="button"
                        onClick={() => decideKnowledge(selectedKnowledge.id, 'reject')}
                        className="h-7 cursor-pointer rounded-[7px] bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                      >
                        不采纳
                      </button>
                    </div>
                  </div>
                )}

                {selectedKnowledge.stale && (
                  <div className="rounded-[10px] bg-warn-soft px-3.5 py-3 text-meta">
                    <div className="flex items-center gap-1.5 font-medium text-warn">
                      <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>可能过时</span>
                    </div>
                    <p className="mt-1 text-micro text-ink2">{selectedKnowledge.staleReason}</p>
                    <button
                      type="button"
                      onClick={() => markKnowledgeFresh(selectedKnowledge.id)}
                      className="mt-2.5 h-7 cursor-pointer rounded-[7px] bg-bg px-2.5 text-micro text-ink transition-colors duration-120 hover:bg-hover"
                    >
                      标为仍有效
                    </button>
                  </div>
                )}

                {selectedKnowledge.sources && selectedKnowledge.sources.length > 0 ? (
                  <div className="border-t border-line pt-3.5 text-micro">
                    <div className="mb-2 flex items-center justify-between text-ink3">
                      <span>来源</span>
                      <span className="tnum">{selectedKnowledge.sources.length}</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {selectedKnowledge.sources.map((src) => (
                        <div key={src.title} className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5 text-ink">
                            <Link2 className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                            <span className="truncate">{src.title}</span>
                          </span>
                          <span className="shrink-0 text-ink3">{src.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-line pt-3.5 text-micro">
                    <div className="text-ink3">来源</div>
                    <div className="mt-1 break-all text-ink2">{selectedKnowledge.sourceLabel}</div>
                  </div>
                )}

                {selectedKnowledge.usedIn && selectedKnowledge.status !== 'pending' && (
                  <div className="border-t border-line pt-3.5 text-micro">
                    <div className="mb-1.5 flex items-center justify-between text-ink3">
                      <span>被引用</span>
                      <span className="tnum">1 次</span>
                    </div>
                    <div className="flex items-center gap-2 text-ink">
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
                      <span className="truncate">{selectedKnowledge.usedIn}</span>
                    </div>
                  </div>
                )}
              </aside>
            </div>
          )}

          {/* 5. 扩展页（1:1 复刻 ExtensionsPage.tsx 五标签：MCP / Skills / 本地命令 / 内置工具 / 插件） */}
          {activeTab === 'extensions' && (
            <ExtensionsView
              subTab={extSubTab}
              onSubTabChange={setExtSubTab}
              selectedPluginId={extPluginId}
              onSelectPlugin={setExtPluginId}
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
            />
          )}
        </div>

        {/* 设置弹窗（1:1 复刻 SettingsDialog.tsx：通用 / 模型与网关 / 偏好与记忆 + 全局档案子视图） */}
        {modelModalOpen && (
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
            defaultModel={defaultModel}
            onChangeModel={(m) => {
              setDirty(true)
              setDefaultModel(m)
            }}
            defaultEffort={defaultEffort}
            onChangeEffort={(e) => {
              setDirty(true)
              setDefaultEffort(e)
            }}
            defaultPermission={defaultPermission}
            onChangePermission={(p) => {
              setDirty(true)
              setDefaultPermission(p)
            }}
            subtaskConcurrency={subtaskConcurrency}
            onChangeConcurrency={(n) => {
              setDirty(true)
              setSubtaskConcurrency(n)
            }}
            embeddingPreset={embeddingPreset}
            onChangeEmbeddingPreset={(p) => {
              setDirty(true)
              setEmbeddingPreset(p)
            }}
            onClose={() => setModelModalOpen(false)}
          />
        )}
      </div>
    </div>
  )
}

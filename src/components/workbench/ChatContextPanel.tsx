import {
  Blocks,
  BookMarked,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Gauge,
  GitFork,
  Layers,
  Signpost,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import {
  type ChatViewMode,
  CONTEXT_SEGMENTS,
  DEMO_CONVERSATION_TASKS,
  type HandoffTargetItem,
  type KnowledgeItem,
  type LocalCommandItem,
  type McpServerItem,
  type MemoryItem,
  type ProfileProposalItem,
  type ProfileState,
  type SkillItem,
} from './data'
import { AttentionDot, CopyIconButton } from './primitives'

export type ContextDrillView =
  | { kind: 'memory'; id: string }
  | { kind: 'knowledge'; id: string }
  | { kind: 'usage' }
  | { kind: 'connected' }
  | { kind: 'subtask' }

interface ChatContextPanelProps {
  chatMode: ChatViewMode
  drillView: ContextDrillView | null
  onOpenDrill: (view: ContextDrillView) => void
  onPopDrill: () => void
  profile: ProfileState
  profileProposal: ProfileProposalItem
  manualKnowledgeSaved: boolean
  memories: MemoryItem[]
  knowledge: KnowledgeItem[]
  mcpServers: McpServerItem[]
  skills: SkillItem[]
  commands: LocalCommandItem[]
  handoffTargets: HandoffTargetItem[]
  onToggleMemoryInject: (id: string) => void
  onOpenMemoryPage: (id: string) => void
  onOpenKnowledgePage: (id: string) => void
  onOpenExtensionsPage: () => void
  onOpenProfileSettings: () => void
}

function DrillShell({
  onBack,
  headerRight,
  footer,
  children,
}: {
  onBack: () => void
  headerRight?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <aside
      aria-label="上下文详情"
      className="panel-fade-in hidden w-[280px] shrink-0 flex-col border-l border-line bg-bg px-4 pt-3 pb-3.5 text-ui text-ink2 lg:flex"
    >
      <div className="mb-3 flex shrink-0 items-center justify-between gap-2 border-b border-line pb-2.5">
        <button
          type="button"
          onClick={onBack}
          className="-ml-1 inline-flex h-[26px] shrink-0 cursor-pointer items-center gap-1 rounded-[6px] pr-2 pl-1 text-meta font-medium text-ink2 transition-colors duration-120 hover:bg-hover"
        >
          <ChevronLeft className="h-3.5 w-3.5 text-ink3" strokeWidth={1.75} />
          <span>上下文</span>
        </button>
        {headerRight}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto">{children}</div>
      {footer && (
        <div className="mt-3 flex shrink-0 items-center gap-2 border-t border-line pt-3">{footer}</div>
      )}
    </aside>
  )
}

function DrillKvRow({
  label,
  value,
  tabular = false,
}: {
  label: string
  value: ReactNode
  tabular?: boolean
}) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3 border-b border-line py-1.5 text-meta">
      <span className="shrink-0 text-ink3">{label}</span>
      <span className={`min-w-0 truncate text-right text-ink ${tabular ? 'tnum' : ''}`}>{value}</span>
    </div>
  )
}

// 同底色右侧上下文栏（bg-bg + 1px 分割线）：支持概览列表与 5 套面板内原地下钻
export function ChatContextPanel({
  chatMode,
  drillView,
  onOpenDrill,
  onPopDrill,
  profile,
  profileProposal,
  manualKnowledgeSaved,
  memories,
  knowledge,
  mcpServers,
  skills,
  commands,
  handoffTargets,
  onToggleMemoryInject,
  onOpenMemoryPage,
  onOpenKnowledgePage,
  onOpenExtensionsPage,
  onOpenProfileSettings,
}: ChatContextPanelProps) {
  const connectedCount =
    mcpServers.filter((m) => m.enabled && m.status === 'connected').length +
    skills.filter((s) => s.enabled).length +
    commands.filter((c) => c.enabled).length +
    handoffTargets.filter((t) => t.enabled).length
  const [contextTasksExpanded, setContextTasksExpanded] = useState(true)
  const [openContextTaskSeqs, setOpenContextTaskSeqs] = useState<Record<number, boolean>>({})

  // 下钻视图 1：记忆详情
  if (drillView?.kind === 'memory') {
    const item = memories.find((m) => m.id === drillView.id) ?? memories[2] ?? memories[0]
    if (item) {
      const isOff = item.inject === '不参与对话'
      return (
        <DrillShell
          onBack={onPopDrill}
          headerRight={
            <button
              type="button"
              aria-label="在记忆页查看"
              title="在记忆页查看"
              onClick={() => onOpenMemoryPage(item.id)}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.65} />
            </button>
          }
          footer={
            <>
              <button
                type="button"
                onClick={() => onOpenMemoryPage(item.id)}
                className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-line2 bg-bg px-3 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover"
              >
                <ExternalLink className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                <span>在记忆页查看</span>
              </button>
              <CopyIconButton text={item.content} label="复制记忆" />
            </>
          }
        >
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft text-ink2">
              <Signpost className="h-3.5 w-3.5" strokeWidth={1.65} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-title leading-[1.4] font-semibold text-ink">{item.type}记忆</div>
              <div className="mt-0.5 inline-flex items-center gap-1.5 text-meta text-ink3">
                {item.status === 'pending' && <AttentionDot tone="attn" />}
                <span>
                  {item.type} · {item.status === 'pending' ? '待审核' : item.inject}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-[10px] border border-line bg-surface p-3">
            <p className="m-0 text-ui leading-[1.6] text-ink">{item.content}</p>
            <span className="tnum text-micro text-ink3">注入约 42 tokens</span>
          </div>

          {item.status === 'active' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleMemoryInject(item.id)}
                className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-meta text-ink transition-colors duration-120 hover:bg-hover"
              >
                {isOff ? '恢复注入' : '不再注入'}
              </button>
            </div>
          )}

          <div className="flex flex-col">
            <div className="mb-1 text-meta font-medium text-ink3">记忆信息</div>
            <div className="flex flex-col border-t border-line">
              <DrillKvRow label="分类" value={item.type} />
              <DrillKvRow label="注入方式" value={item.inject} />
              <DrillKvRow label="生效范围" value={item.scope} />
              <DrillKvRow label="历史引用" value={`累计 ${item.usedTimes} 次`} tabular />
            </div>
          </div>
        </DrillShell>
      )
    }
  }

  // 下钻视图 2：知识摘录
  if (drillView?.kind === 'knowledge') {
    const item = knowledge.find((k) => k.id === drillView.id) ?? knowledge[2] ?? knowledge[0]
    if (item) {
      const hitChunks = item.chunks ?? [
        { seq: 0, heading: '核心摘录', tokens: 168, text: item.summary },
      ]
      const hitTokens = hitChunks.reduce((sum, c) => sum + c.tokens, 0)
      return (
        <DrillShell
          onBack={onPopDrill}
          headerRight={
            <button
              type="button"
              aria-label="打开完整知识"
              title="打开完整知识"
              onClick={() => onOpenKnowledgePage(item.id)}
              className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.65} />
            </button>
          }
          footer={
            <>
              <button
                type="button"
                onClick={() => onOpenKnowledgePage(item.id)}
                className="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-line2 bg-bg px-3 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover"
              >
                <ExternalLink className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                <span>打开完整知识</span>
              </button>
              <CopyIconButton text={item.summary} label="复制摘录" />
            </>
          }
        >
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft text-ink2">
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-ui leading-[1.45] font-semibold text-ink">{item.title}</div>
              <div className="mt-0.5 text-micro text-ink3">
                知识库 · 第 {item.version} 版 · 检索命中 {hitChunks.length} 段
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-meta font-medium text-ink3">
              <span>本轮命中片段</span>
              <span className="tnum">共 {hitTokens} tokens</span>
            </div>
            {hitChunks.map((chunk) => (
              <div
                key={chunk.seq}
                className="flex flex-col gap-1 rounded-[10px] border border-line bg-surface p-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-micro text-ink3">
                  <span className="truncate">{chunk.heading}</span>
                  <span className="tnum shrink-0">片段 {chunk.seq + 1}</span>
                </div>
                <p className="m-0 text-meta leading-[1.6] text-ink">{chunk.text}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col">
            <div className="mb-1 text-meta font-medium text-ink3">引用信息</div>
            <div className="flex flex-col border-t border-line">
              <DrillKvRow label="召回方式" value="混合检索（RRF）" />
              <DrillKvRow label="来源类型" value={item.kind} />
              <DrillKvRow
                label="状态"
                value={`第 ${item.version} 版 · ${item.status === 'pending' ? '待入库' : '生效中'}`}
              />
            </div>
          </div>
        </DrillShell>
      )
    }
  }

  // 下钻视图 3：窗口占用明细
  if (drillView?.kind === 'usage') {
    const usedText = chatMode === 'handoff' ? '14.3k / 200k' : '16.8k / 200k'
    const cachePct = chatMode === 'handoff' ? '86.2%' : '89.4%'
    return (
      <DrillShell
        onBack={onPopDrill}
        headerRight={<span className="tnum text-micro text-ink3">200k 窗口</span>}
        footer={
          <div className="tnum flex w-full items-center justify-between text-micro text-ink3">
            <span>缓存命中 {cachePct}</span>
            <span>本轮 16.0k</span>
          </div>
        }
      >
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft text-ink2">
            <Gauge className="h-3.5 w-3.5" strokeWidth={1.65} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-title leading-[1.4] font-semibold text-ink">窗口占用明细</div>
            <div className="tnum mt-0.5 text-meta text-ink3">当前已用 {usedText} tokens</div>
          </div>
        </div>

        <div className="flex h-[6px] w-full overflow-hidden rounded-full bg-line">
          {CONTEXT_SEGMENTS.map((seg) => (
            <span
              key={seg.key}
              className={`h-full ${seg.colorClass}`}
              style={{ width: `${seg.barPct}%` }}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {CONTEXT_SEGMENTS.map((seg) => (
            <div key={seg.key} className="flex items-center gap-2 text-meta">
              <span className={`size-2 shrink-0 rounded-[2px] ${seg.colorClass}`} />
              <span className="min-w-0 flex-1 truncate text-ink2">{seg.label}</span>
              <span className="tnum text-ink3">{seg.tokens}</span>
              <span className="tnum w-8 text-right text-ink">{seg.pct}</span>
            </div>
          ))}
        </div>
      </DrillShell>
    )
  }

  // 下钻视图 4：已连接能力
  if (drillView?.kind === 'connected') {
    return (
      <DrillShell
        onBack={onPopDrill}
        headerRight={
          <button
            type="button"
            aria-label="前往扩展管理"
            title="前往扩展管理"
            onClick={onOpenExtensionsPage}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        }
        footer={
          <button
            type="button"
            onClick={onOpenExtensionsPage}
            className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-line2 bg-bg px-3 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover"
          >
            <Blocks className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
            <span>前往扩展管理</span>
          </button>
        }
      >
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft text-ink2">
            <Blocks className="h-3.5 w-3.5" strokeWidth={1.65} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-title leading-[1.4] font-semibold text-ink">已连接能力</div>
            <div className="mt-0.5 text-meta text-ink3">当前会话可用的扩展与工具</div>
          </div>
        </div>

        <div className="flex flex-col gap-3 text-meta">
          <div className="flex flex-col gap-1.5">
            <div className="text-micro font-medium text-ink3">MCP 服务</div>
            {mcpServers.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-2 py-0.5">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-ink">
                  <AttentionDot tone={s.status === 'connected' ? 'ok' : 'danger'} />
                  <span className="truncate font-mono">{s.name}</span>
                </span>
                <span className={`shrink-0 text-micro ${s.status === 'offline' ? 'text-danger' : 'text-ink3'}`}>
                  {s.status === 'connected' ? `${s.tools.length} 个工具` : '离线'}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5 border-t border-line pt-2.5">
            <div className="text-micro font-medium text-ink3">Skills 与本地命令</div>
            {skills
              .filter((s) => s.enabled)
              .map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-2 py-0.5">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-ink2">
                    <BookMarked className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                    <span className="truncate font-mono">{s.name}</span>
                  </span>
                  <span className="shrink-0 text-micro text-ink3">Skill</span>
                </div>
              ))}
            {commands
              .filter((c) => c.enabled)
              .map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 py-0.5">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-ink2">
                    <Terminal className="h-3 w-3 shrink-0 text-ink3" strokeWidth={1.65} />
                    <span className="truncate font-mono">{c.name}</span>
                  </span>
                  <span className="tnum shrink-0 text-micro text-ink3">
                    {c.subcommands.length} 子命令
                  </span>
                </div>
              ))}
          </div>

          <div className="flex flex-col gap-1.5 border-t border-line pt-2.5">
            <div className="text-micro font-medium text-ink3">外部交接</div>
            {handoffTargets
              .filter((t) => t.enabled)
              .map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 py-0.5">
                  <span className="truncate text-ink2">{t.name}</span>
                  <span className="inline-flex items-center gap-1 text-micro text-ok">
                    <Check className="h-3 w-3" strokeWidth={2} />
                    可交接
                  </span>
                </div>
              ))}
          </div>
        </div>
      </DrillShell>
    )
  }

  // 下钻视图 5：子任务执行过程
  if (drillView?.kind === 'subtask') {
    return (
      <DrillShell onBack={onPopDrill} headerRight={<span className="tnum text-micro text-ink3">1.2s</span>}>
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft text-ink2">
            <GitFork className="h-3.5 w-3.5" strokeWidth={1.65} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-ui leading-[1.45] font-semibold text-ink">检索方案延迟对比调研</div>
            <div className="mt-0.5 text-micro text-ink3">只读子任务 · 继承上下文 · 已完成</div>
          </div>
        </div>
        <div className="flex flex-col border-t border-line">
          <DrillKvRow label="上下文" value="继承上下文" />
        </div>
        <div className="flex flex-col gap-2 rounded-[10px] border border-line bg-rc-well p-3 text-meta leading-[1.6] text-ink2">
          <div className="flex items-center gap-1.5 text-ink">
            <Check className="h-3.5 w-3.5 text-ink3" strokeWidth={2} />
            <span className="font-medium">检索知识库：sqlite-vec vs Qdrant</span>
          </div>
          <div className="flex items-center gap-1.5 text-ink">
            <Check className="h-3.5 w-3.5 text-ink3" strokeWidth={2} />
            <span className="font-medium">汇总 Top-5 中文召回率与冷启动耗时</span>
          </div>
          <p className="m-0 border-t border-rc-line pt-2 text-micro text-ink3">
            继承当前对话上下文完成只读核查，不新建对话；摘要返还主对话，原始明细按结果编号留存本机。
          </p>
        </div>
      </DrillShell>
    )
  }

  // 概览态（与主工作板同底色 bg-bg，低密度条目 + 底部常驻「窗口占用 / 已连接能力」披露行）
  const activeMemId = chatMode === 'handoff' ? 'm-active-3' : 'm-active-2'
  const activeKnowId = chatMode === 'handoff' ? 'k-adr' : 'k-vector'
  const activeMem = memories.find((m) => m.id === activeMemId) ?? memories[2]
  const activeKnow = knowledge.find((k) => k.id === activeKnowId) ?? knowledge[2]

  return (
    <aside
      aria-label="上下文"
      className="hidden w-[280px] shrink-0 flex-col border-l border-line bg-bg text-ui text-ink2 lg:flex"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3.5 pt-3.5 pb-3">
        {chatMode === 'new' ? (
          <div className="flex flex-1 flex-col items-center justify-center px-3 text-center text-meta text-ink3">
            发第一条消息后，这里会展示命中的记忆、知识与窗口占用
          </div>
        ) : (
          <>
            {/* 1. 记忆与知识 */}
            <section aria-label="记忆与知识" className="flex flex-col gap-1">
              <div className="flex items-center justify-between px-1.5 pb-0.5 text-meta font-medium text-ink3">
                <span>记忆与知识</span>
                <span className="tnum">{chatMode === 'handoff' ? '3' : '4'}</span>
              </div>

              <button
                type="button"
                onClick={onOpenProfileSettings}
                className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
              >
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.65} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-ui text-ink">
                    全局档案 v{profile.version} · 表达规范
                  </span>
                  <span className="block text-micro text-ink3">固定头 + 尾部重申</span>
                </span>
                <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
              </button>

              {activeMem && (
                <button
                  type="button"
                  onClick={() => onOpenDrill({ kind: 'memory', id: activeMem.id })}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                    <Signpost className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ui text-ink">{activeMem.content}</span>
                    <span className="tnum block text-micro text-ink3">
                      {activeMem.type} · 检索命中 {chatMode === 'handoff' ? '0.94' : '0.91'}
                    </span>
                  </span>
                  <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
                </button>
              )}

              {activeKnow && (
                <button
                  type="button"
                  onClick={() => onOpenDrill({ kind: 'knowledge', id: activeKnow.id })}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                    <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ui text-ink">{activeKnow.title}</span>
                    <span className="tnum block text-micro text-ink3">
                      知识库 · 命中 2 段 · {chatMode === 'handoff' ? '0.95' : '0.92'}
                    </span>
                  </span>
                  <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
                </button>
              )}
            </section>

            {/* 2. 执行步骤（与主对话底部固定任务卡同源同步，支持手动折叠，完成后自动收起单行） */}
            {chatMode === 'review' && (
              <section aria-label="执行步骤" className="flex flex-col gap-1">
                {contextTasksExpanded ? (
                  <button
                    type="button"
                    aria-expanded="true"
                    onClick={() => setContextTasksExpanded(false)}
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-1.5 py-1 text-left text-meta font-medium text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    <span>执行步骤</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="tnum">{DEMO_CONVERSATION_TASKS.length}</span>
                      <ChevronDown className="h-3 w-3 rotate-180 text-ink4" strokeWidth={1.75} />
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-expanded="false"
                    onClick={() => setContextTasksExpanded(true)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                  >
                    <span className="size-[7px] shrink-0 rounded-full bg-ink3" />
                    <span className="min-w-0 flex-1 truncate text-meta text-ink2">
                      执行步骤 · 补充方案对比与时间排期
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="tnum text-micro text-ink3">2 / 4</span>
                      <ChevronDown className="h-3 w-3 text-ink4" strokeWidth={1.75} />
                    </span>
                  </button>
                )}
                {contextTasksExpanded && (
                  <>
                    <div className="tnum px-1.5 pb-0.5 text-micro text-ink3">
                      已完成 2 · 进行中 1 · 待开始 1
                    </div>
                    {DEMO_CONVERSATION_TASKS.map((task, idx) => {
                  const open = Boolean(openContextTaskSeqs[task.seq])
                  const waiting = task.blockedBy.filter(
                    (dep) =>
                      DEMO_CONVERSATION_TASKS.find((t) => t.seq === dep)?.status !== 'completed',
                  )
                  const blocking =
                    task.status === 'completed'
                      ? []
                      : task.blocks.filter(
                          (seq) =>
                            DEMO_CONVERSATION_TASKS.find((t) => t.seq === seq)?.status !==
                            'completed',
                        )
                  const isFirst = idx === 0
                  const isLast = idx === DEMO_CONVERSATION_TASKS.length - 1
                  const walked = task.status === 'completed'
                  const meta = [
                    walked ? '已完成' : task.status === 'in_progress' ? '进行中' : '待开始',
                    ...(waiting.length > 0 ? ['等待前置'] : []),
                    ...(blocking.length > 0 ? ['阻塞后续'] : []),
                  ]
                  const tipParts: string[] = []
                  if (waiting.length > 0) {
                    tipParts.push(
                      `等待：${waiting
                        .map(
                          (dep) =>
                            DEMO_CONVERSATION_TASKS.find((t) => t.seq === dep)?.subject ??
                            '前置步骤',
                        )
                        .join('、')}`,
                    )
                  }
                  if (blocking.length > 0) {
                    tipParts.push(
                      `阻塞：${blocking
                        .map(
                          (seq) =>
                            DEMO_CONVERSATION_TASKS.find((t) => t.seq === seq)?.subject ??
                            '后续步骤',
                        )
                        .join('、')}`,
                    )
                  }
                  const metaTooltip = tipParts.length > 0 ? tipParts.join(' · ') : undefined
                  return (
                    <div key={task.seq} className="flex items-stretch">
                      <div className="relative ml-1 flex w-5 shrink-0 flex-col items-center">
                        <span
                          aria-hidden="true"
                          className={`h-[9px] w-[2px] ${
                            isFirst
                              ? 'bg-transparent'
                              : walked || task.status === 'in_progress'
                                ? 'bg-line2'
                                : 'bg-line'
                          }`}
                        />
                        <span className="z-10 mt-[3px] flex size-4 shrink-0 items-center justify-center text-ink2">
                          {walked ? (
                            <span className="flex size-3.5 items-center justify-center rounded-full bg-bg ring-2 ring-bg">
                              <Check className="h-3.5 w-3.5 text-ink3" strokeWidth={1.8} />
                            </span>
                          ) : task.status === 'in_progress' ? (
                            <span className="size-[7px] rounded-full bg-ink3 ring-2 ring-bg" />
                          ) : (
                            <span className="size-[7px] rounded-full border-[1.5px] border-line2 bg-bg ring-2 ring-bg" />
                          )}
                        </span>
                        {!isLast && (
                          <span
                            aria-hidden="true"
                            className={`min-h-[10px] w-[2px] flex-1 ${walked ? 'bg-line2' : 'bg-line'}`}
                          />
                        )}
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <button
                          type="button"
                          aria-expanded={open}
                          onClick={() =>
                            setOpenContextTaskSeqs((prev) => ({
                              ...prev,
                              [task.seq]: !prev[task.seq],
                            }))
                          }
                          className="flex w-full cursor-pointer items-start gap-1.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                        >
                          <span className="min-w-0 flex-1">
                            <span
                              className={`block truncate text-ui ${
                                walked ? 'text-ink3' : 'font-medium text-ink'
                              }`}
                            >
                              {task.subject}
                            </span>
                            <span
                              title={metaTooltip}
                              className="block truncate text-micro text-ink3"
                            >
                              {meta.join(' · ')}
                            </span>
                          </span>
                          <ChevronRight
                            className={`mt-1 h-3.5 w-3.5 shrink-0 text-ink4 transition-transform duration-150 ${
                              open ? 'rotate-90' : ''
                            }`}
                            strokeWidth={1.65}
                          />
                        </button>
                        {open && (
                          <div className="pr-2 pb-1.5 pl-1.5 text-micro leading-[1.55] text-ink3">
                            {task.description}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
                  </>
                )}
              </section>
            )}

            {/* 3. 子任务 */}
            {chatMode === 'review' && (
              <section aria-label="子任务" className="flex flex-col gap-1">
                <div className="flex items-center justify-between px-1.5 pb-0.5 text-meta font-medium text-ink3">
                  <span>子任务</span>
                  <span className="tnum">1</span>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenDrill({ kind: 'subtask' })}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                    <GitFork className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ui text-ink">检索方案延迟对比调研</span>
                    <span className="tnum block text-micro text-ink3">继承上下文 · 已完成 · 1.2s</span>
                  </span>
                  <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
                </button>
              </section>
            )}

            {/* 3. 本轮生成 */}
            <section aria-label="本轮生成" className="flex flex-col gap-1">
              <div className="flex items-center justify-between px-1.5 pb-0.5 text-meta font-medium text-ink3">
                <span className="inline-flex items-center gap-1.5">
                  {profileProposal.status === 'pending' && <AttentionDot tone="attn" />}
                  <span className={profileProposal.status === 'pending' ? 'text-ink' : 'text-ink3'}>
                    本轮生成
                  </span>
                </span>
                <span className="tnum">
                  {chatMode === 'handoff' ? '1' : manualKnowledgeSaved ? '3' : '2'}
                </span>
              </div>

              {chatMode === 'handoff' ? (
                <button
                  type="button"
                  onClick={() => onOpenKnowledgePage('k-pr148')}
                  className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                    <Terminal className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-ui text-ink">PR #148 交接指令卡</span>
                    <span className="block text-micro text-ink3">等待确认拉起</span>
                  </span>
                  <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onOpenProfileSettings}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                  >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                      <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.65} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-ui text-ink">
                        全局规范提案（v{profileProposal.baseVersion}）
                      </span>
                      <span className="inline-flex items-center gap-1 text-micro text-ink3">
                        {profileProposal.status === 'pending' && <AttentionDot tone="attn" />}
                        <span>
                          {profileProposal.status === 'pending'
                            ? '待确认'
                            : profileProposal.status === 'accepted'
                              ? '已采纳'
                              : '已忽略'}
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDrill({ kind: 'memory', id: 'm-pending-1' })}
                    className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                  >
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                      <Layers className="h-3.5 w-3.5" strokeWidth={1.65} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-ui text-ink">
                        Ledge 发布打 tag 前必须通过…
                      </span>
                      <span className="inline-flex items-center gap-1 text-micro text-ink3">
                        <AttentionDot tone="attn" />
                        <span>待审核</span>
                      </span>
                    </span>
                    <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
                  </button>

                  {manualKnowledgeSaved && (
                    <button
                      type="button"
                      onClick={() => onOpenDrill({ kind: 'knowledge', id: 'k-manual-turn' })}
                      className="flex w-full cursor-pointer items-start gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors duration-120 hover:bg-hover"
                    >
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink2">
                        <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-ui text-ink">
                          固定头部 + 尾部上下文缓存…
                        </span>
                        <span className="inline-flex items-center gap-1 text-micro text-ink3">
                          <AttentionDot tone="attn" />
                          <span>待入库</span>
                        </span>
                      </span>
                      <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
                    </button>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </div>

      {/* 底部常驻披露入口行（窗口占用 + 已连接能力，点击面板内原地下钻） */}
      <div className="flex shrink-0 flex-col gap-0.5 border-t border-line px-3 py-2">
        <button
          type="button"
          disabled={chatMode === 'new'}
          onClick={() => onOpenDrill({ kind: 'usage' })}
          className="flex h-[34px] w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 text-left text-ui text-ink2 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
        >
          <span className="inline-flex items-center gap-2">
            <Gauge className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
            <span>窗口占用</span>
          </span>
          <span className="tnum inline-flex items-center gap-1.5 text-meta text-ink3">
            {chatMode === 'new' ? (
              <span>—</span>
            ) : (
              <>
                <span className="font-medium text-ink">
                  {chatMode === 'handoff' ? '7.1%' : '8.4%'}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
              </>
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onOpenDrill({ kind: 'connected' })}
          className="flex h-[34px] w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 text-left text-ui text-ink2 transition-colors duration-120 hover:bg-hover"
        >
          <span className="inline-flex items-center gap-2">
            <Blocks className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
            <span>已连接能力</span>
          </span>
          <span className="tnum inline-flex items-center gap-1.5 text-meta text-ink3">
            <span>{connectedCount}</span>
            <ChevronRight className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
          </span>
        </button>
      </div>
    </aside>
  )
}

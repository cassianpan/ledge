import {
  ArrowRight,
  Blocks,
  ChevronDown,
  ChevronRight,
  Download,
  FileSearch,
  FileText,
  GitPullRequest,
  Globe,
  Layers,
  Link2,
  MessageSquare,
  PackageCheck,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Signpost,
  SlidersHorizontal,
  Sprout,
  Upload,
} from 'lucide-react'
import { useState } from 'react'
import type { ChatViewMode, InjectionMode, KnowledgeItem, MemoryItem } from './data'
import { AttentionDot, DiffBox, EmbeddingPill } from './primitives'

export type MemoryFilter = 'all' | 'pending' | 'always' | '偏好' | '决策' | '想法' | '背景' | 'archived'
export type KnowledgeStatusFilter = 'all' | 'pending' | 'stale' | 'archived'
export type KnowledgeKindFilter = KnowledgeItem['kind'] | null

function MemoryTypeIcon({ type }: { type: MemoryItem['type'] }) {
  switch (type) {
    case '偏好':
      return <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    case '决策':
      return <Signpost className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    case '想法':
      return <Sprout className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    case '背景':
      return <FileText className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
  }
}

function KnowledgeKindIcon({ item }: { item: KnowledgeItem }) {
  if (item.kind === '工作记录') {
    return item.workSubKind === 'deploy' ? (
      <PackageCheck className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    ) : (
      <GitPullRequest className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    )
  }
  switch (item.kind) {
    case '调研笔记':
      return <FileSearch className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    case '对话沉淀':
      return <MessageSquare className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    case '导入':
      return <FileText className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
    case '网页':
      return <Globe className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
  }
}

interface MemoryWorkspaceViewProps {
  memories: MemoryItem[]
  filter: MemoryFilter
  onFilterChange: (f: MemoryFilter) => void
  detailId: string | null
  onOpenDetail: (id: string) => void
  tidyState: 'pending' | 'accepted' | 'ignored'
  onAcceptTidy: () => void
  onIgnoreTidy: () => void
  onUndoTidy: () => void
  onDecideMemory: (id: string, action: 'approve' | 'reject', editedContent?: string) => void
  onRestoreArchived: (id: string) => void
  onUpdateInject: (id: string, inject: InjectionMode) => void
  onUpdateType: (id: string, type: MemoryItem['type']) => void
  onOpenChat: (mode: ChatViewMode) => void
  onOpenEmbeddingSettings: () => void
  query: string
  onQueryChange: (q: string) => void
}

// 记忆全宽列表 + 740px 四段式整页下钻详情
export function MemoryWorkspaceView({
  memories,
  filter,
  onFilterChange,
  detailId,
  onOpenDetail,
  tidyState,
  onAcceptTidy,
  onIgnoreTidy,
  onUndoTidy,
  onDecideMemory,
  onRestoreArchived,
  onUpdateInject,
  onUpdateType,
  onOpenChat,
  onOpenEmbeddingSettings,
  query,
  onQueryChange: setQuery,
}: MemoryWorkspaceViewProps) {
  const [tidyExpanded, setTidyExpanded] = useState(false)
  // 按条目 ID 绑定编辑态，切条步进时自动失效，避免把上一条草稿误存到新条目
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftContent, setDraftContent] = useState('')
  const [extraOpen, setExtraOpen] = useState(false)

  const pendingMemories = memories.filter((m) => m.status === 'pending')
  const activeMemories = memories.filter((m) => m.status === 'active')
  const archivedMemories = memories.filter((m) => m.status === 'archived')

  const filtered = memories.filter((m) => {
    const tabOk =
      filter === 'pending'
        ? m.status === 'pending'
        : filter === 'archived'
          ? m.status === 'archived'
          : filter === 'always'
            ? m.status === 'active' && m.inject === '每轮常驻'
            : filter === '偏好' || filter === '决策' || filter === '想法' || filter === '背景'
              ? m.status !== 'archived' && m.type === filter
              : m.status !== 'archived'
    const q = query.trim().toLowerCase()
    const queryOk = !q || m.content.toLowerCase().includes(q) || m.source.toLowerCase().includes(q)
    return tabOk && queryOk
  })

  // 整页四段式详情下钻（最大宽 740px）
  if (detailId) {
    const m = memories.find((item) => item.id === detailId) ?? memories[0]
    if (!m) return null
    const editingContent = editingId === m.id
    const INJECT_OPTIONS: InjectionMode[] = ['每轮常驻', '按需检索', '不参与对话']
    const TYPE_OPTIONS: MemoryItem['type'][] = ['偏好', '决策', '想法', '背景']

    return (
      <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
        <div className="mx-auto flex w-full max-w-[740px] flex-col gap-5">
          {/* ① 改动对比与操作卡（不重复大 H1） */}
          {m.status === 'pending' ? (
            <section
              aria-label="待审核改动"
              className="flex flex-col gap-3.5 rounded-[12px] border border-line bg-surface p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-ui font-semibold text-ink">
                  <AttentionDot tone="attn" />
                  <span>{m.reviewNote ? `${m.reviewNote} · 待审核` : '待审核'}</span>
                </span>
                <span className="tnum text-meta text-ink3">
                  {m.pendingDaysLeft ? `${m.pendingDaysLeft} 天未确认自动归档` : m.time}
                </span>
              </div>

              <DiffBox
                before={m.replacesOld ?? null}
                after={editingContent ? draftContent : m.content}
                beforeLabel="原来"
                afterLabel={m.replacesOld ? '改为' : '内容'}
                editing={editingContent}
                onChangeAfter={setDraftContent}
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {editingContent ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const next = draftContent.trim()
                          if (next) onDecideMemory(m.id, 'approve', next)
                          setEditingId(null)
                        }}
                        className="btn-primary h-8 cursor-pointer rounded-[8px] px-3.5 text-meta font-medium"
                      >
                        保存并确认
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="h-8 cursor-pointer rounded-[8px] px-3 text-meta text-ink2 transition-colors duration-120 hover:bg-hover"
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onDecideMemory(m.id, 'approve')}
                        className="btn-primary h-8 cursor-pointer rounded-[8px] px-3.5 text-meta font-medium"
                      >
                        {m.replacesOld ? '确认更新' : '采纳'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDraftContent(m.content)
                          setEditingId(m.id)
                        }}
                        className="h-8 cursor-pointer rounded-[8px] border border-line2 bg-bg px-3 text-meta text-ink transition-colors duration-120 hover:bg-hover"
                      >
                        修改正文
                      </button>
                      <button
                        type="button"
                        onClick={() => onDecideMemory(m.id, 'reject')}
                        className="h-8 cursor-pointer rounded-[8px] px-2.5 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                      >
                        {m.replacesOld ? '保留原记忆' : '忽略'}
                      </button>
                    </>
                  )}
                </div>
                <span className="text-micro text-ink3">
                  {m.replacesOld ? '确认后替换原记录，旧版留存修订历史' : '确认后开始参与检索'}
                </span>
              </div>
            </section>
          ) : (
            <section className="flex flex-col gap-3 rounded-[12px] border border-line bg-surface p-5">
              <div className="flex items-center justify-between gap-2 text-meta text-ink3">
                <span className="inline-flex items-center gap-1.5">
                  <MemoryTypeIcon type={m.type} />
                  <span>
                    {m.type} · {m.status === 'archived' ? '已归档' : '已生效'}
                  </span>
                </span>
                <span className="tnum">{m.time}</span>
              </div>
              <p
                className={`m-0 text-title leading-[1.55] font-medium ${
                  m.status === 'archived' ? 'text-ink3 line-through' : 'text-ink'
                }`}
              >
                {m.content}
              </p>
              {m.status === 'archived' && (
                <div className="flex items-center justify-between gap-3 border-t border-line pt-3 text-meta">
                  <span className="text-ink3">
                    {m.archivedFromPending
                      ? '超过 14 天未确认自动归档；恢复后将重新进入待审核。'
                      : '恢复后重新参与按需检索。'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRestoreArchived(m.id)}
                    className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                  >
                    {m.archivedFromPending ? '恢复到待审核' : '恢复记忆'}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* ② 来源上下文 */}
          <section aria-label="来源上下文" className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-meta text-ink3">
              <span className="font-medium">来源</span>
              <span className="tnum">{m.time}</span>
            </div>
            <div className="flex flex-col gap-2.5 rounded-[10px] border border-line bg-surface-subtle px-4 py-3.5">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-ui font-medium text-ink">
                  <MessageSquare className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
                  <span className="truncate">{m.source}</span>
                </span>
                {m.sourceChatMode && (
                  <button
                    type="button"
                    onClick={() => onOpenChat(m.sourceChatMode ?? 'review')}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover"
                  >
                    <span>打开来源对话</span>
                    <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
                  </button>
                )}
              </div>
              {m.sourceExchange ? (
                <div className="flex flex-col gap-1.5 border-l-2 border-line2 pl-2.5 text-meta leading-[1.6]">
                  {m.sourceExchange.map((turn, idx) => (
                    <div key={idx} className="grid grid-cols-[40px_minmax(0,1fr)] gap-2">
                      <span className="text-ink3">{turn.role === 'user' ? '我' : 'Ledge'}</span>
                      <span className={turn.highlight ? 'text-ink' : 'text-ink2'}>{turn.text}</span>
                    </div>
                  ))}
                </div>
              ) : (
                m.sourceSnippet && (
                  <p className="m-0 border-l-2 border-line2 pl-2.5 text-meta leading-[1.6] text-ink2">
                    {m.sourceSnippet}
                  </p>
                )
              )}
            </div>
          </section>

          {/* ③ 全宽三列无框属性条（上下 1px 细线，内部零嵌套框） */}
          <section aria-label="属性">
            <div className="grid grid-cols-1 border-y border-line sm:grid-cols-3">
              <div className="flex items-center justify-between gap-2 py-2.5 pr-3 sm:border-r sm:border-line">
                <span className="text-meta text-ink3">类型</span>
                <select
                  aria-label="记忆类型"
                  value={m.type}
                  onChange={(e) => onUpdateType(m.id, e.target.value as MemoryItem['type'])}
                  className="cursor-pointer rounded-[6px] bg-transparent px-1.5 py-0.5 text-ui font-medium text-ink outline-none hover:bg-hover"
                >
                  {TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-line py-2.5 sm:border-t-0 sm:border-r sm:px-3">
                <span className="text-meta text-ink3">注入方式</span>
                <select
                  aria-label="注入方式"
                  value={m.inject}
                  disabled={m.status === 'archived'}
                  onChange={(e) => onUpdateInject(m.id, e.target.value as InjectionMode)}
                  className="cursor-pointer rounded-[6px] bg-transparent px-1.5 py-0.5 text-ui font-medium text-ink outline-none hover:bg-hover disabled:cursor-default disabled:opacity-50"
                >
                  {INJECT_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-line py-2.5 sm:border-t-0 sm:pl-3">
                <span className="text-meta text-ink3">生效范围</span>
                <span className="text-ui font-medium text-ink">{m.scope}</span>
              </div>
            </div>
          </section>

          {/* ④ 审计轨迹（修订历史与被引用） + 低频元数据折叠 */}
          <section aria-label="修订与引用" className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <div className="text-meta font-medium text-ink3">
                修订历史 · {m.revisions?.length ?? 1}
              </div>
              <div className="flex flex-col gap-2 text-meta">
                {(
                  m.revisions ?? [
                    { version: 1, action: '初始写入', time: m.time, origin: m.source, content: m.content },
                  ]
                ).map((rev) => (
                  <div key={rev.version} className="flex flex-col gap-0.5 border-l border-line pl-3">
                    <div className="flex items-center gap-2">
                      <span className="tnum font-mono text-micro text-ink">v{rev.version}</span>
                      <span className="text-ink2">{rev.action}</span>
                      <span className="tnum ml-auto text-micro text-ink3">{rev.time}</span>
                    </div>
                    <span className="truncate text-micro text-ink3">{rev.origin}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-meta font-medium text-ink3">被引用 · {m.usedTimes} 次</div>
              {m.usedIn && m.usedIn.length > 0 ? (
                <div className="flex flex-col gap-1">
                  {m.usedIn.map((u) => (
                    <button
                      key={u.title}
                      type="button"
                      onClick={() => onOpenChat(u.chatMode ?? 'review')}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-left text-meta transition-colors duration-120 hover:bg-hover"
                    >
                      <span className="min-w-0 flex-1 truncate text-ink">{u.title}</span>
                      <span className="tnum shrink-0 text-micro text-ink3">{u.via}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <span className="text-meta text-ink3">尚未在对话中被引用</span>
              )}
            </div>
          </section>

          <div className="border-t border-line pt-3">
            <button
              type="button"
              aria-expanded={extraOpen}
              onClick={() => setExtraOpen((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between rounded-[8px] px-1 py-1.5 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
            >
              <span>检索索引与注入预览</span>
              <span className="inline-flex items-center gap-1 text-micro">
                <span>关键词已建 · 约 42 tokens</span>
                {extraOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.65} />
                )}
              </span>
            </button>
            {extraOpen && (
              <div className="mt-2 rounded-[9px] border border-line bg-rc-well px-3.5 py-2.5 font-mono text-micro leading-[1.6] text-ink2">
                {`[${m.type}] ${m.content}`}
              </div>
            )}
          </div>
        </div>
      </main>
    )
  }

  // 全宽记忆列表（最大宽 920px）
  const pendingFiltered = filtered.filter((m) => m.status === 'pending')
  const nonPendingFiltered = filtered.filter((m) => m.status !== 'pending')

  return (
    <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
      <div className="mx-auto flex w-full max-w-[920px] flex-col">
        <header className="flex shrink-0 flex-col">
          <div className="mb-3.5 flex items-center gap-2.5">
            <h3 className="m-0 shrink-0 text-page leading-[1.35] font-semibold tracking-[-0.015em] text-ink">
              记忆
            </h3>
            <span className="tnum shrink-0 pt-0.5 text-ui whitespace-nowrap text-ink3">
              {memories.length - archivedMemories.length} 条 · 今天 +3
            </span>
            <span className="flex-1" />
            <div className="hidden h-8 w-[180px] items-center gap-1.5 rounded-[8px] border border-line2 bg-bg px-2.5 text-meta text-ink3 sm:flex">
              <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.65} />
              <input
                type="text"
                aria-label="搜索记忆"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索记忆"
                className="min-w-0 flex-1 border-0 bg-transparent text-meta text-ink outline-none placeholder:text-ink3"
              />
            </div>
            <span
              title="导出为 Markdown"
              className="hidden h-8 w-8 items-center justify-center rounded-[7px] text-ink3 sm:inline-flex"
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.65} />
            </span>
            <span className="btn-primary inline-flex h-8 items-center gap-1 rounded-[8px] px-3 text-meta font-medium">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>新增记忆</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
            <div className="-ml-2 flex flex-wrap items-center gap-0.5">
              {(
                [
                  { id: 'all', label: '全部', count: memories.length - archivedMemories.length },
                  {
                    id: 'pending',
                    label: '待审核',
                    count: pendingMemories.length,
                    attn: pendingMemories.length > 0,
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
                const active = filter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onFilterChange(tab.id)}
                    className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2 text-meta transition-colors duration-120 ${
                      active ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {'count' in tab && (
                      <span
                        className={`tnum inline-flex items-center gap-1 text-micro ${
                          'attn' in tab && tab.attn ? 'font-medium text-attn' : 'text-ink3'
                        }`}
                      >
                        {'attn' in tab && tab.attn && <AttentionDot tone="attn" />}
                        {tab.count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <EmbeddingPill onClick={onOpenEmbeddingSettings} />
          </div>
        </header>

        {/* 单行整理建议内联条：仅在有建议或刚采纳可撤销时展示 */}
        {filter === 'all' && !query.trim() && tidyState === 'pending' && (
          <section aria-label="整理建议" className="mt-4 flex flex-col">
            <button
              type="button"
              aria-expanded={tidyExpanded}
              onClick={() => setTidyExpanded((v) => !v)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] border border-line bg-rc-well px-3.5 py-[9px] text-left text-meta text-ink2 transition-colors duration-120 hover:bg-soft"
            >
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <Layers className="h-3.5 w-3.5 shrink-0 text-ink2" strokeWidth={1.65} />
                <span className="tnum shrink-0 font-medium text-ink">1 条整理建议</span>
                <span aria-hidden="true" className="shrink-0 text-ink4">
                  ·
                </span>
                <span className="min-w-0 truncate text-ink2">
                  两条架构决策可归纳为一条高层常驻原则（原记忆保留）
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-0.5 text-meta font-medium whitespace-nowrap text-ink">
                <span>{tidyExpanded ? '收起建议' : '查看建议'}</span>
                <ChevronRight
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    tidyExpanded ? 'rotate-90' : ''
                  }`}
                  strokeWidth={1.65}
                />
              </span>
            </button>
            {tidyExpanded && (
              <div className="mt-2.5 flex flex-col gap-2.5 rounded-[10px] border border-line bg-surface px-4 py-3.5 text-meta">
                <div className="font-medium text-ink">可归纳为一条更高层的记忆（原记忆保留）</div>
                <div className="rounded-[8px] bg-rc-well px-3 py-2 text-ui text-ink">
                  桌面工作台架构原则：数据留在本地 SQLite 单库，外部动作均走参数化模板并由用户二次确认。
                </div>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onIgnoreTidy}
                    className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    忽略
                  </button>
                  <button
                    type="button"
                    onClick={onAcceptTidy}
                    className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                  >
                    归纳
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {filter === 'all' && tidyState === 'accepted' && (
          <div className="mt-4 flex items-center justify-between gap-2 rounded-[9px] border border-line bg-surface-subtle px-3.5 py-2 text-meta text-ink2">
            <span className="truncate">已采纳归纳建议，新增 1 条常驻架构原则</span>
            <button
              type="button"
              onClick={onUndoTidy}
              className="shrink-0 cursor-pointer rounded px-2 py-0.5 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
            >
              撤销
            </button>
          </div>
        )}

        {/* 待审核白卡组 */}
        {pendingFiltered.length > 0 && (
          <section aria-label="待审核" className="mt-5 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 px-0.5 text-meta font-semibold text-ink">
              <AttentionDot tone="attn" />
              <span>待审核</span>
              <span className="tnum font-normal text-ink3">{pendingFiltered.length}</span>
            </div>
            <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
              {pendingFiltered.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenDetail(m.id)}
                  className="flex w-full cursor-pointer items-start gap-3 px-3.5 py-3 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft">
                    <MemoryTypeIcon type={m.type} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-ui leading-[1.5] font-medium text-ink">{m.content}</span>
                    <span className="truncate text-meta text-ink3">
                      {m.reviewNote ?? '待审核'} · {m.source}
                    </span>
                  </span>
                  <span className="tnum flex shrink-0 items-center gap-2 pt-0.5 text-meta whitespace-nowrap text-ink3">
                    <span className="rounded-[6px] bg-sel px-2 py-0.5 text-micro font-medium text-ink">
                      去确认
                    </span>
                    <span>{m.time}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 已生效 / 已归档无框列表 */}
        {nonPendingFiltered.length > 0 && (
          <section
            aria-label={filter === 'archived' ? '已归档' : '已生效'}
            className="mt-5 flex flex-col gap-1.5"
          >
            <div className="flex items-center gap-1.5 px-0.5 text-meta font-medium text-ink3">
              <span>{filter === 'archived' ? '已归档' : '已生效'}</span>
              <span className="tnum font-normal">{nonPendingFiltered.length}</span>
            </div>
            <div className="flex flex-col divide-y divide-line">
              {nonPendingFiltered.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onOpenDetail(m.id)}
                  className="-mx-2 flex w-[calc(100%+16px)] cursor-pointer items-start gap-3 rounded-[10px] px-2 py-2.5 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft">
                    <MemoryTypeIcon type={m.type} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span
                      className={`text-ui leading-[1.5] ${
                        m.status === 'archived' ? 'text-ink3' : 'text-ink'
                      }`}
                    >
                      {m.content}
                    </span>
                    <span className="truncate text-meta text-ink3">
                      {m.type} · {m.source}
                      {m.usedTimes > 0 ? ` · 被引用 ${m.usedTimes} 次` : ''}
                    </span>
                  </span>
                  <span className="tnum flex shrink-0 items-center gap-1.5 pt-0.5 text-meta whitespace-nowrap text-ink3">
                    {m.inject === '每轮常驻' && m.status === 'active' && (
                      <Pin className="h-3 w-3" strokeWidth={1.75} />
                    )}
                    <span>{m.time}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

interface KnowledgeWorkspaceViewProps {
  knowledge: KnowledgeItem[]
  statusFilter: KnowledgeStatusFilter
  kindFilter: KnowledgeKindFilter
  onStatusChange: (s: KnowledgeStatusFilter) => void
  onKindChange: (k: KnowledgeKindFilter) => void
  detailId: string | null
  onOpenDetail: (id: string) => void
  onDecideKnowledge: (id: string, action: 'accept' | 'reject') => void
  onMarkFresh: (id: string) => void
  onDecideProposal: (id: string, action: 'accept' | 'reject') => void
  onOpenChat: (mode: ChatViewMode) => void
  onOpenEmbeddingSettings: () => void
  query: string
  onQueryChange: (q: string) => void
}

type KnowledgeDetailTab = 'body' | 'source' | 'chunks' | 'uses' | 'versions'

// 知识库全宽列表 + 780px 五标签整页下钻详情
export function KnowledgeWorkspaceView({
  knowledge,
  statusFilter,
  kindFilter,
  onStatusChange,
  onKindChange,
  detailId,
  onOpenDetail,
  onDecideKnowledge,
  onMarkFresh,
  onDecideProposal,
  onOpenChat,
  onOpenEmbeddingSettings,
  query,
  onQueryChange: setQuery,
}: KnowledgeWorkspaceViewProps) {
  const [detailTab, setDetailTab] = useState<KnowledgeDetailTab>('body')

  const pendingItems = knowledge.filter((k) => k.status === 'pending')
  const staleItems = knowledge.filter((k) => k.stale)

  const filtered = knowledge.filter((k) => {
    const statusOk =
      statusFilter === 'all'
        ? k.status !== 'archived'
        : statusFilter === 'pending'
          ? k.status === 'pending'
          : statusFilter === 'stale'
            ? Boolean(k.stale)
            : k.status === 'archived'
    const kindOk = kindFilter === null || k.kind === kindFilter
    const q = query.trim().toLowerCase()
    const queryOk = !q || k.title.toLowerCase().includes(q) || k.summary.toLowerCase().includes(q)
    return statusOk && kindOk && queryOk
  })

  // 知识库整页五标签下钻详情（最大宽 780px）
  if (detailId) {
    const k = knowledge.find((item) => item.id === detailId) ?? knowledge[0]
    if (!k) return null
    const hasPendingProposal = k.proposal?.status === 'pending'
    const tabs: { key: KnowledgeDetailTab; label: string; count?: number }[] = [
      { key: 'body', label: hasPendingProposal ? '改动' : '正文' },
      { key: 'source', label: '来源', count: k.sources?.length ?? 1 },
      { key: 'chunks', label: '索引片段', count: k.chunks?.length ?? 1 },
      { key: 'uses', label: '被引用', count: k.usedIn?.length ?? 0 },
      { key: 'versions', label: '版本', count: k.versions?.length ?? 1 },
    ]

    return (
      <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
        <div className="mx-auto flex w-full max-w-[780px] flex-col gap-5">
          {/* 顶部紧凑元信息与操作行 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-6 items-center gap-1.5 rounded-[6px] bg-soft px-2 text-meta font-medium text-ink2">
                <KnowledgeKindIcon item={k} />
                <span>{k.kind}</span>
              </span>
              {k.status === 'pending' ? (
                <span className="inline-flex items-center gap-1.5 text-meta font-medium text-attn">
                  <AttentionDot tone="attn" />
                  <span>待入库</span>
                  <span className="font-normal text-ink3">· {k.time}</span>
                </span>
              ) : hasPendingProposal ? (
                <span className="inline-flex items-center gap-1.5 text-meta text-ink3">
                  <span className="tnum">第 {k.version} 版</span>
                  <span>·</span>
                  <AttentionDot tone="attn" />
                  <span className="font-medium text-attn">有修改待审</span>
                </span>
              ) : k.stale ? (
                <span className="inline-flex items-center gap-1.5 text-meta text-ink3">
                  <span className="tnum">第 {k.version} 版</span>
                  <span>·</span>
                  <AttentionDot tone="attn" />
                  <span className="font-medium text-attn">可能过时</span>
                </span>
              ) : (
                <span className="tnum text-meta text-ink3">
                  第 {k.version} 版 · 更新于 {k.time}
                </span>
              )}
            </div>

            {k.status === 'active' && k.kind === '网页' && (
              <button
                type="button"
                onClick={() => onMarkFresh(k.id)}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] border border-line2 bg-bg px-2.5 text-meta text-ink2 transition-colors duration-120 hover:bg-hover"
              >
                <RefreshCw className="h-3 w-3" strokeWidth={1.65} />
                <span>重新抓取</span>
              </button>
            )}
          </div>

          <h3 className="m-0 text-page leading-[1.35] font-semibold tracking-[-0.015em] text-ink">
            {k.title}
          </h3>

          {/* 待入库 / 过时 / 修改提案横幅（无旧橙色块，采用 10px 细边白卡 + AttentionDot + DiffBox） */}
          {k.status === 'pending' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-surface px-4 py-3 text-meta">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <AttentionDot tone="attn" />
                <span>待入库：审核后才会建立索引并参与对话检索</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDecideKnowledge(k.id, 'reject')}
                  className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  不采纳
                </button>
                <button
                  type="button"
                  onClick={() => onDecideKnowledge(k.id, 'accept')}
                  className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                >
                  入库
                </button>
              </div>
            </div>
          )}

          {k.stale && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line bg-rc-well px-4 py-3 text-meta">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <AttentionDot tone="attn" />
                  <span>可能过时</span>
                </div>
                <p className="m-0 mt-0.5 text-micro text-ink3">{k.staleReason}</p>
              </div>
              <button
                type="button"
                onClick={() => onMarkFresh(k.id)}
                className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
              >
                标为仍有效
              </button>
            </div>
          )}

          {hasPendingProposal && k.proposal && (
            <div className="flex flex-col gap-3 rounded-[10px] border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-2 text-meta">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <AttentionDot tone="attn" />
                  <span>修改提案待审</span>
                </span>
                <span className="text-micro text-ink3">{k.proposal.reason}</span>
              </div>
              <DiffBox
                before={k.proposal.before}
                after={k.proposal.after}
                beforeLabel="原来"
                afterLabel="改为"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onDecideProposal(k.id, 'reject')}
                  className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  忽略提案
                </button>
                <button
                  type="button"
                  onClick={() => onDecideProposal(k.id, 'accept')}
                  className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                >
                  接受修改
                </button>
              </div>
            </div>
          )}

          {/* 五标签切换栏：正文或改动 / 来源 / 索引片段 / 被引用 / 版本 */}
          <div className="flex flex-wrap items-center gap-0.5 border-b border-line pb-2.5">
            {tabs.map((t) => {
              const active = detailTab === t.key
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setDetailTab(t.key)}
                  className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-meta transition-colors duration-120 ${
                    active ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                  }`}
                >
                  <span>{t.label}</span>
                  {t.count !== undefined && (
                    <span className="tnum text-micro text-ink3">{t.count}</span>
                  )}
                </button>
              )
            })}
          </div>

          {/* Tab 1：正文 / 改动 */}
          {detailTab === 'body' && (
            <div className="flex flex-col gap-4">
              <div className="rounded-[9px] bg-rc-well px-4 py-3 text-ui leading-[1.65] text-ink2">
                <strong className="font-semibold text-ink">摘要：</strong>
                {k.summary}
              </div>
              <article className="flex flex-col gap-2.5 text-body leading-[1.7] text-ink2">
                {k.body.split('\n\n').map((para, idx) =>
                  para.startsWith('### ') ? (
                    <h4 key={idx} className="m-0 pt-1 text-title font-semibold text-ink">
                      {para.replace(/^### /, '')}
                    </h4>
                  ) : (
                    <p key={idx} className="m-0 whitespace-pre-line">
                      {para}
                    </p>
                  ),
                )}
              </article>
            </div>
          )}

          {/* Tab 2：来源 */}
          {detailTab === 'source' && (
            <div className="flex flex-col divide-y divide-line rounded-[10px] border border-line bg-surface-subtle">
              {k.sources && k.sources.length > 0 ? (
                k.sources.map((src) => (
                  <div
                    key={src.title}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-meta"
                  >
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1.5 font-medium text-ink">
                        <Link2 className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
                        <span className="truncate">{src.title}</span>
                      </div>
                      {src.url && (
                        <div className="truncate font-mono text-micro text-ink3">{src.url}</div>
                      )}
                    </div>
                    <span className="shrink-0 text-micro text-ink3">{src.status}</span>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-between gap-3 px-4 py-3 text-meta">
                  <span className="text-ink">{k.sourceLabel}</span>
                  <span className="text-micro text-ink3">{k.kind}</span>
                </div>
              )}
            </div>
          )}

          {/* Tab 3：索引片段 */}
          {detailTab === 'chunks' && (
            <div className="flex flex-col gap-2.5">
              {(
                k.chunks ?? [{ seq: 0, heading: '默认分段', tokens: 160, text: k.summary }]
              ).map((chunk) => (
                <div
                  key={chunk.seq}
                  className="flex flex-col gap-1.5 rounded-[10px] border border-line bg-surface p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-micro text-ink3">
                    <span className="font-medium text-ink2">{chunk.heading}</span>
                    <span className="tnum">
                      片段 {chunk.seq + 1} · {chunk.tokens} tokens
                    </span>
                  </div>
                  <p className="m-0 text-ui leading-[1.6] text-ink">{chunk.text}</p>
                </div>
              ))}
            </div>
          )}

          {/* Tab 4：被引用 */}
          {detailTab === 'uses' && (
            <div className="flex flex-col gap-1">
              {k.usedIn && k.usedIn.length > 0 ? (
                k.usedIn.map((u) => (
                  <button
                    key={u.title}
                    type="button"
                    onClick={() => onOpenChat(u.chatMode ?? 'review')}
                    className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-[9px] px-3 py-2.5 text-left text-meta transition-colors duration-120 hover:bg-hover"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2 text-ink">
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
                      <span className="truncate font-medium">{u.title}</span>
                    </span>
                    <span className="tnum shrink-0 text-micro text-ink3">
                      {u.via} · {u.time}
                    </span>
                  </button>
                ))
              ) : (
                <p className="m-0 py-6 text-center text-meta text-ink3">尚未在对话中被引用</p>
              )}
            </div>
          )}

          {/* Tab 5：版本 */}
          {detailTab === 'versions' && (
            <div className="flex flex-col divide-y divide-line rounded-[10px] border border-line bg-surface-subtle">
              {(
                k.versions ?? [{ version: k.version, action: '入库', time: k.time, note: k.meta }]
              ).map((ver) => (
                <div
                  key={ver.version}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-meta"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="tnum rounded bg-soft px-1.5 py-0.5 font-mono text-micro font-medium text-ink">
                      v{ver.version}
                    </span>
                    <span className="font-medium text-ink">{ver.action}</span>
                    <span className="truncate text-ink3">{ver.note}</span>
                  </div>
                  <span className="tnum shrink-0 text-micro text-ink3">{ver.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    )
  }

  // 全宽知识库列表（最大宽 920px）
  const pendingList = filtered.filter((k) => k.status === 'pending')
  const activeList = filtered.filter((k) => k.status !== 'pending')

  return (
    <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
      <div className="mx-auto flex w-full max-w-[920px] flex-col">
        <header className="flex shrink-0 flex-col">
          <div className="mb-3.5 flex items-center gap-2.5">
            <h3 className="m-0 shrink-0 text-page leading-[1.35] font-semibold tracking-[-0.015em] text-ink">
              知识库
            </h3>
            <span className="tnum shrink-0 pt-0.5 text-ui whitespace-nowrap text-ink3">
              {knowledge.length} 条
            </span>
            <span className="flex-1" />
            <div className="hidden h-8 w-[180px] items-center gap-1.5 rounded-[8px] border border-line2 bg-bg px-2.5 text-meta text-ink3 sm:flex">
              <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.65} />
              <input
                type="text"
                aria-label="搜索知识"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜索知识"
                className="min-w-0 flex-1 border-0 bg-transparent text-meta text-ink outline-none placeholder:text-ink3"
              />
            </div>
            <span className="btn-primary inline-flex h-8 items-center gap-1 rounded-[8px] px-3 text-meta font-medium">
              <Upload className="h-3.5 w-3.5" strokeWidth={1.65} />
              <span>导入</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3.5">
            <div className="-ml-2 flex flex-wrap items-center gap-0.5">
              {(
                [
                  { id: 'all', label: '全部', count: knowledge.length },
                  {
                    id: 'pending',
                    label: '待入库',
                    count: pendingItems.length,
                    attn: pendingItems.length > 0,
                  },
                  { id: 'stale', label: '可能过时', count: staleItems.length },
                  { id: 'archived', label: '已归档', count: 0 },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onStatusChange(tab.id)}
                    className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-meta transition-colors duration-120 ${
                      active ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span
                        className={`tnum inline-flex items-center gap-1 text-micro ${
                          'attn' in tab && tab.attn ? 'font-medium text-attn' : 'text-ink3'
                        }`}
                      >
                        {'attn' in tab && tab.attn && <AttentionDot tone="attn" />}
                        {tab.count}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <EmbeddingPill onClick={onOpenEmbeddingSettings} />
              <select
                aria-label="类型筛选"
                value={kindFilter ?? 'all'}
                onChange={(e) =>
                  onKindChange(
                    e.target.value === 'all' ? null : (e.target.value as KnowledgeItem['kind']),
                  )
                }
                className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2 text-micro text-ink outline-none hover:bg-hover"
              >
                <option value="all">全部类型</option>
                <option value="调研笔记">调研笔记</option>
                <option value="对话沉淀">对话沉淀</option>
                <option value="工作记录">工作记录</option>
                <option value="导入">导入</option>
                <option value="网页">网页</option>
              </select>
            </div>
          </div>
        </header>

        {/* 待入库白卡组 */}
        {pendingList.length > 0 && (
          <section aria-label="待入库" className="mt-5 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 px-0.5 text-meta font-semibold text-attn">
              <AttentionDot tone="attn" />
              <span>待入库</span>
              <span className="tnum font-normal text-ink4">{pendingList.length}</span>
            </div>
            <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
              {pendingList.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setDetailTab('body')
                    onOpenDetail(item.id)
                  }}
                  className="flex w-full cursor-pointer items-start gap-3 px-3.5 py-3 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft">
                    <KnowledgeKindIcon item={item} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-ui font-medium text-ink">{item.title}</span>
                        <span className="shrink-0 rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink2">
                          {item.kind}
                        </span>
                      </div>
                      <span className="tnum shrink-0 text-micro text-ink3">{item.time}</span>
                    </div>
                    <p className="m-0 mt-0.5 line-clamp-1 text-meta text-ink3">{item.summary}</p>
                    <div className="mt-0.5 inline-flex items-center gap-1 text-micro text-ink3">
                      {item.sourceType === 'external-mcp' && (
                        <Blocks className="h-3 w-3 shrink-0" strokeWidth={1.65} />
                      )}
                      <span>{item.meta}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 已入库无框列表 */}
        {activeList.length > 0 && (
          <section aria-label="已入库" className="mt-5 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 px-0.5 text-meta font-medium text-ink3">
              <span>已入库</span>
              <span className="tnum font-normal text-ink4">{activeList.length}</span>
            </div>
            <div className="flex flex-col divide-y divide-line">
              {activeList.map((item) => {
                const hasAttention = Boolean(
                  item.stale || item.proposal?.status === 'pending' || item.workSubKind === 'pr',
                )
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDetailTab('body')
                      onOpenDetail(item.id)
                    }}
                    className="-mx-2 flex w-[calc(100%+16px)] cursor-pointer items-start gap-3 rounded-[10px] px-2 py-2.5 text-left transition-colors duration-120 hover:bg-hover"
                  >
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[7px] bg-soft">
                      <KnowledgeKindIcon item={item} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-ui font-medium text-ink">{item.title}</span>
                          <span className="shrink-0 rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink2">
                            {item.kind}
                          </span>
                        </div>
                        <span className="tnum shrink-0 text-micro text-ink3">{item.time}</span>
                      </div>
                      <p className="m-0 mt-0.5 line-clamp-1 text-meta text-ink3">{item.summary}</p>
                      <div className="mt-0.5 inline-flex items-center gap-1.5 text-micro">
                        {hasAttention && <AttentionDot tone="attn" />}
                        <span className={hasAttention ? 'font-medium text-attn' : 'text-ink3'}>
                          {item.proposal?.status === 'pending' ? '有修改提案待审 · ' : ''}
                          {item.meta}
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

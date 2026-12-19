import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  GitPullRequest,
  History,
  Layers,
  Loader2,
  Plus,
  SlidersHorizontal,
  Sprout,
} from 'lucide-react'
import { useState } from 'react'
import type {
  ActivityItem,
  KnowledgeItem,
  McpServerItem,
  MemoryItem,
  ProfileProposalItem,
  TodoItem,
} from './data'
import { AttentionDot } from './primitives'

interface ConsoleViewProps {
  userName: string
  mcpServers: McpServerItem[]
  profileProposal: ProfileProposalItem
  pendingMemories: MemoryItem[]
  activeMemories: MemoryItem[]
  pendingKnowledge: KnowledgeItem[]
  todos: TodoItem[]
  activities: ActivityItem[]
  tidyPending: boolean
  reviewRunning: boolean
  reviewRunCount: number
  onTriggerReview: () => void
  onToggleTodo: (id: string) => void
  onSaveTodoToMemory: (id: string) => void
  onOpenChat: (mode: 'review' | 'handoff') => void
  onOpenMemory: (filter?: 'pending' | 'all', detailId?: string) => void
  onOpenKnowledge: (filter?: 'pending' | 'all') => void
  onOpenExtensionsMcp: () => void
  onOpenSettings: (section: 'model' | 'memory', subview?: 'style' | null) => void
}

const REVIEW_STEPS = [
  { key: 'conversations', label: '回看对话', result: '双游标兜底 2 段对话，无遗漏' },
  { key: 'tidy', label: '记忆整理', result: '1 条归纳建议 · 14 天衰减检查' },
  { key: 'ideas', label: '想法孵化', result: '挑出 1 条可推进想法' },
  { key: 'associations', label: '联想', result: '发现 1 组关联' },
] as const

// 控制台（M29 单列纵向节奏流）：
// Hero 顶行（含 4 步温故弹层）→ 4 列无框 KPI → 双列当前事项（含 MCP 离线提醒）→ 双列推进与记忆 → 全宽执行记录
export function ConsoleView({
  userName,
  mcpServers,
  profileProposal,
  pendingMemories,
  activeMemories,
  pendingKnowledge,
  todos,
  activities,
  tidyPending,
  reviewRunning,
  reviewRunCount,
  onTriggerReview,
  onToggleTodo,
  onSaveTodoToMemory,
  onOpenChat,
  onOpenMemory,
  onOpenKnowledge,
  onOpenExtensionsMcp,
  onOpenSettings,
}: ConsoleViewProps) {
  const [reviewPopoverOpen, setReviewPopoverOpen] = useState(false)

  const offlineMcp = mcpServers.find((s) => s.enabled && s.status === 'offline')
  const inboxTotal =
    (offlineMcp ? 1 : 0) +
    1 +
    (profileProposal.status === 'pending' ? 1 : 0) +
    (pendingMemories.length > 0 ? 1 : 0) +
    (pendingKnowledge.length > 0 ? 1 : 0)
  const openTodoCount = todos.filter((t) => !t.done).length

  return (
    <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-bg px-6 pt-6 pb-8 xl:px-9">
      <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6">
        {/* Hero 顶行：左问候与日期，右「现在温故」与 4 步状态弹层 */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-2">
          <div className="flex items-baseline gap-3">
            <h3 className="m-0 text-page leading-[1.35] font-medium tracking-[-0.01em] text-ink">
              下午好，{userName}
            </h3>
            <span className="text-ui text-ink3">12 月 7 日 周一</span>
          </div>

          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              aria-expanded={reviewPopoverOpen}
              aria-haspopup="dialog"
              onClick={() => setReviewPopoverOpen((v) => !v)}
              className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2 text-meta text-ink3 transition-colors duration-120 ${
                reviewPopoverOpen ? 'bg-sel text-ink' : 'hover:bg-hover'
              }`}
            >
              {reviewRunning ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-ink2" strokeWidth={2} />
              ) : (
                <History className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
              )}
              <span className="tnum whitespace-nowrap">
                {reviewRunning
                  ? '温故状态'
                  : reviewRunCount > 0
                    ? '上次 刚刚 · 手动'
                    : '上次 12:52'}
              </span>
              <ChevronDown
                className={`h-3 w-3 text-ink3 transition-transform duration-120 ${
                  reviewPopoverOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={1.65}
              />
            </button>

            <button
              type="button"
              disabled={reviewRunning}
              onClick={() => {
                onTriggerReview()
                setReviewPopoverOpen(true)
              }}
              className="ui-pressable inline-flex h-7 cursor-pointer items-center rounded-[7px] border border-line2 bg-bg px-2.5 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-45"
            >
              {reviewRunning ? '温故中…' : '现在温故'}
            </button>

            {/* 4 步温故状态纯阴影弹层（bg-bg shadow-pop，无 border-line2） */}
            {reviewPopoverOpen && (
              <>
                <div
                  aria-hidden="true"
                  onClick={() => setReviewPopoverOpen(false)}
                  className="fixed inset-0 z-10"
                />
                <div
                  role="dialog"
                  aria-label="温故状态"
                  className="panel-fade-in absolute top-full right-0 z-20 mt-2 flex w-[328px] max-w-[calc(100vw-48px)] flex-col gap-3 rounded-[12px] bg-bg p-4 text-ink shadow-pop"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="flex min-w-0 items-baseline gap-2">
                      <span className="shrink-0 text-ui font-medium text-ink">温故</span>
                      <span className="tnum truncate text-meta text-ink3">
                        {reviewRunCount > 0 ? '刚刚 · 手动' : '今天 12:52'}
                      </span>
                    </div>
                    <span className="tnum shrink-0 text-meta text-ink3">6.4k token</span>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-line pt-2.5 text-meta">
                    {REVIEW_STEPS.map((step, idx) => {
                      const active = reviewRunning && idx === 0
                      return (
                        <div key={step.key} className="flex items-center gap-2">
                          <span className="flex size-4 shrink-0 items-center justify-center">
                            {active ? (
                              <Loader2
                                className="h-3 w-3 animate-spin text-ink2"
                                strokeWidth={2.2}
                              />
                            ) : (
                              <Check className="h-3.5 w-3.5 text-ink3" strokeWidth={1.9} />
                            )}
                          </span>
                          <span className="shrink-0 text-ink2">{step.label}</span>
                          <span className="min-w-0 flex-1 truncate text-right text-ink3">
                            {reviewRunning ? (idx === 0 ? '执行中…' : '排队中') : step.result}
                          </span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5 text-meta">
                    <div className="flex items-center gap-1.5 text-ink3">
                      <span>空闲自动温故</span>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => {
                          setReviewPopoverOpen(false)
                          onOpenSettings('memory', null)
                        }}
                        className="cursor-pointer rounded px-0.5 text-ink2 underline decoration-line2 underline-offset-2 transition-colors duration-120 hover:bg-hover"
                      >
                        设置
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={reviewRunning}
                      onClick={onTriggerReview}
                      className="h-6 cursor-pointer rounded-[6px] border border-line2 bg-bg px-2 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover disabled:opacity-45"
                    >
                      {reviewRunning ? '温故中…' : '现在温故'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* 4 列无框大数字 KPI 条（第 4 格：记忆与检索） */}
        <section aria-label="今日概览">
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 border-y border-line px-2 py-3.5 md:grid-cols-4">
            <div className="flex min-w-0 flex-col gap-1 border-r border-line pr-3">
              <span className="text-meta text-ink3">今日对话</span>
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="tnum text-detail leading-[1.3] font-semibold tracking-[-0.01em] text-ink">
                  3
                </span>
                <span className="tnum truncate text-meta text-ink3">新建 2 · 继续 1</span>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-1 md:border-r md:border-line md:pr-3">
              <span className="text-meta text-ink3">Token 用量</span>
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="tnum text-detail leading-[1.3] font-semibold tracking-[-0.01em] text-ink">
                  16.7 万
                </span>
                <span className="tnum truncate text-meta text-ink3">缓存命中 84%</span>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-1 border-r border-line pr-3">
              <span className="text-meta text-ink3">今日花费</span>
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="tnum text-detail leading-[1.3] font-semibold tracking-[-0.01em] text-ink">
                  ¥1.84
                </span>
                <span className="tnum truncate text-meta text-ink3">本月 ¥6.67</span>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-meta text-ink3">记忆与检索</span>
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <span className="tnum text-detail leading-[1.3] font-semibold tracking-[-0.01em] text-ink">
                  {activeMemories.length} 条
                </span>
                <span className="inline-flex min-w-0 items-baseline gap-1 text-meta text-ink3">
                  <span className="truncate">仅关键词</span>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenSettings('model', null)}
                    className="shrink-0 cursor-pointer rounded px-0.5 text-ink2 underline decoration-line2 underline-offset-2 transition-colors duration-120 hover:bg-hover"
                  >
                    配置向量
                  </button>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 区块 1：当前事项（双列：去处理含 MCP 离线提醒 + 待办） */}
        <section aria-label="当前事项" className="flex flex-col gap-1">
          <div className="flex h-7 items-center gap-2 px-2 text-ui font-medium text-ink2">
            <span>当前事项</span>
            <span className="tnum font-normal text-ink3">{inboxTotal + openTodoCount}</span>
          </div>

          <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
            {/* 左列：去处理 */}
            <div className="flex min-w-0 flex-col">
              <div className="flex h-7 items-center gap-1.5 px-2 text-meta text-ink3">
                <span>去处理</span>
                <span className="tnum">{inboxTotal}</span>
              </div>

              {/* MCP 离线提醒（克制红仅用于离线图标与异常词，整行底色中性） */}
              {offlineMcp && (
                <button
                  type="button"
                  onClick={onOpenExtensionsMcp}
                  className="flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-danger">
                    <AlertCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col leading-[1.45]">
                    <span className="truncate text-ui font-medium text-ink">
                      MCP 服务 {offlineMcp.name}
                      <span className="ml-1 text-danger">离线</span>
                    </span>
                    <span className="truncate text-meta text-ink3">
                      {offlineMcp.error ?? '点击前往扩展重连'}
                    </span>
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenChat('handoff')}
                className="flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink2">
                  <GitPullRequest className="h-3.5 w-3.5" strokeWidth={1.65} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col leading-[1.45]">
                  <span className="inline-flex min-w-0 items-center gap-1.5 text-ui font-medium text-ink">
                    <AttentionDot tone="attn" />
                    <span className="truncate">合并 PR #148</span>
                  </span>
                  <span className="truncate text-meta text-ink3">
                    审查记录 · 外部交接多目标支持与命令模板校验
                  </span>
                </span>
              </button>

              {profileProposal.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => onOpenSettings('memory', 'style')}
                  className="flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink2">
                    <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col leading-[1.45]">
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-ui font-medium text-ink">
                      <AttentionDot tone="attn" />
                      <span className="truncate">1 条全局档案修改建议</span>
                    </span>
                    <span className="truncate text-meta text-ink3">
                      {profileProposal.fieldLabel} · {profileProposal.reason}
                    </span>
                  </span>
                </button>
              )}

              {pendingMemories.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenMemory('pending')}
                  className="flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink2">
                    <Layers className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col leading-[1.45]">
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-ui font-medium text-ink">
                      <AttentionDot tone="attn" />
                      <span className="truncate">{pendingMemories.length} 条记忆待审核</span>
                    </span>
                    <span className="truncate text-meta text-ink3">
                      {pendingMemories[0]?.content}
                    </span>
                  </span>
                </button>
              )}

              {pendingKnowledge.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenKnowledge('pending')}
                  className="flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[10px] px-2 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink2">
                    <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col leading-[1.45]">
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-ui font-medium text-ink">
                      <AttentionDot tone="attn" />
                      <span className="truncate">{pendingKnowledge.length} 条知识待入库</span>
                    </span>
                    <span className="truncate text-meta text-ink3">
                      {pendingKnowledge[0]?.title}
                    </span>
                  </span>
                </button>
              )}
            </div>

            {/* 右列：待办 */}
            <div className="flex min-w-0 flex-col">
              <div className="flex h-7 items-center justify-between px-2 text-meta text-ink3">
                <span className="flex items-center gap-1.5">
                  <span>待办</span>
                  <span className="tnum">{openTodoCount}</span>
                </span>
                <Plus className="h-3.5 w-3.5" strokeWidth={1.65} />
              </div>

              {todos.map((todo) => (
                <div
                  key={todo.id}
                  className="flex items-start gap-2.5 rounded-[10px] px-2 py-2 transition-colors duration-120 hover:bg-hover"
                >
                  <button
                    type="button"
                    onClick={() => onToggleTodo(todo.id)}
                    aria-label={`标记完成：${todo.title}`}
                    className={`mt-0.5 inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border transition-colors duration-120 ${
                      todo.done
                        ? 'border-btn-primary-bg bg-btn-primary-bg text-btn-primary-fg'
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
                          <span className="shrink-0 text-ink2">已收进记忆</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSaveTodoToMemory(todo.id)}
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

        {/* 区块 2：推进与记忆（双列：可以推进 + 近期记忆点） */}
        <section
          aria-label="推进与记忆"
          className="grid grid-cols-1 items-start gap-6 border-t border-line pt-5 md:grid-cols-2"
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex h-7 items-center gap-2 px-2 text-ui font-medium text-ink2">
              <span>可以推进</span>
              <span className="tnum font-normal text-ink3">2</span>
            </div>

            <button
              type="button"
              onClick={() => onOpenChat('review')}
              className="flex w-full cursor-pointer items-start gap-2.5 rounded-[10px] px-2 py-2 text-left transition-colors duration-120 hover:bg-hover"
            >
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink3">
                <Sprout className="h-3.5 w-3.5" strokeWidth={1.65} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-ui font-medium text-ink">
                  给网页快照补语义变动摘要
                </div>
                <p className="m-0 mt-0.5 line-clamp-2 text-meta text-ink3">
                  刚有 1 条 Electron 侧边浏览器文档因正文变化被标「可能过时」，正好可以拿它做最小验证。
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenChat('handoff')}
              className="flex w-full cursor-pointer items-start gap-2.5 rounded-[10px] px-2 py-2 text-left transition-colors duration-120 hover:bg-hover"
            >
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-soft text-ink3">
                <Sprout className="h-3.5 w-3.5" strokeWidth={1.65} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-soft px-1.5 py-0.5 text-micro text-ink2">联想</span>
                  <span className="truncate text-ui font-medium text-ink">
                    PR #148 合并前可对照 ADR-004 验收
                  </span>
                </div>
                <p className="m-0 mt-0.5 line-clamp-2 text-meta text-ink3">
                  这条待办涉及外部交接表结构与目标快照，和知识库里的 ADR-004 安全约束直接对应。
                </p>
              </div>
            </button>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex h-7 items-center justify-between px-2 text-ui font-medium text-ink2">
              <span>近期记忆点</span>
              <span className="tnum text-meta font-normal text-ink3">
                今天 +1 · 共 {activeMemories.length}
              </span>
            </div>

            {tidyPending && (
              <button
                type="button"
                onClick={() => onOpenMemory('all')}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-[9px] border border-line bg-rc-well px-3 py-2 text-left text-meta transition-colors duration-120 hover:bg-soft"
              >
                <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-ink">
                  <AttentionDot tone="attn" />
                  <span className="truncate">1 条整理建议待查看</span>
                </span>
                <span className="shrink-0 text-micro text-ink3">前往记忆 →</span>
              </button>
            )}

            <div className="flex flex-col divide-y divide-line">
              {activeMemories.slice(0, 3).map((mem) => (
                <button
                  key={mem.id}
                  type="button"
                  onClick={() => onOpenMemory('all', mem.id)}
                  className="flex w-full cursor-pointer items-baseline justify-between gap-3 rounded-[8px] px-2 py-2 text-left transition-colors duration-120 hover:bg-hover"
                >
                  <span className="min-w-0 flex-1 truncate text-meta text-ink">{mem.content}</span>
                  <span className="shrink-0 text-micro text-ink3">{mem.type}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 区块 3：底部全宽执行记录（失败行仅图标与「失败」红字，时间戳保持中性灰） */}
        <section aria-label="执行记录" className="flex flex-col gap-1 border-t border-line pt-5">
          <div className="flex h-7 items-center gap-2 px-2 text-ui font-medium text-ink2">
            <span>执行记录</span>
            <span className="tnum rounded bg-soft px-2 py-0.5 text-micro font-normal text-ink3">
              今天 {activities.length + reviewRunCount}
            </span>
          </div>

          <div className="flex flex-col">
            {activities.map((item) => {
              const failed = item.status === 'failed'
              return (
                <div
                  key={item.id}
                  className="flex min-h-9 items-center gap-3 rounded-[10px] px-2 text-ui transition-colors duration-120 hover:bg-hover"
                >
                  <span
                    aria-hidden="true"
                    className={`flex w-6 shrink-0 justify-center ${
                      failed ? 'text-danger' : 'text-ink3'
                    }`}
                  >
                    {failed ? (
                      <AlertCircle className="h-3.5 w-3.5" strokeWidth={2} />
                    ) : (
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-meta text-ink">
                    <span className="text-ink3">{item.label}</span>
                    {` · ${item.title}`}
                  </span>
                  <span className="tnum shrink-0 text-right text-meta text-ink3">
                    {failed && item.statusText ? (
                      <>
                        <span className="text-danger">{item.statusText}</span>
                        {' · '}
                        {item.detail}
                      </>
                    ) : (
                      item.detail
                    )}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}

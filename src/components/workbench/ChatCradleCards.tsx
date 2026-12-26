import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CornerDownLeft,
  MessageCircleQuestionMark,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { CopyButton } from '../CopyButton'
import {
  clampEffortLevel,
  type ChatViewMode,
  DEMO_CONVERSATION_TASKS,
  type DemoProviderItem,
  EFFORT_LEVELS,
  type EffortLevel,
  effortDisabledTip,
  type HandoffTargetItem,
  type PermissionLevel,
} from './data'
import { AttentionDot } from './primitives'

type CradleQueueItem =
  | {
      id: 'ask-hybrid'
      kind: 'ask'
      question: string
      options: { label: string; recommended?: boolean }[]
    }
  | {
      id: 'perm-write'
      kind: 'permission'
      risk: 'write'
      canGrant: true
      title: string
      detail: string
      tool: string
      params: { key: string; value: string }[]
    }
  | {
      id: 'perm-delete'
      kind: 'permission'
      risk: 'delete'
      canGrant: false
      title: string
      detail: string
      tool: string
      params: { key: string; value: string }[]
    }

const DEMO_QUEUE: readonly CradleQueueItem[] = [
  {
    id: 'ask-hybrid',
    kind: 'ask',
    question: '混合检索默认权重按哪一档起步？',
    options: [
      { label: '均衡（FTS5 0.5 + 向量 0.5，适合中文与代码混搜）', recommended: true },
      { label: '语义优先（FTS5 0.3 + 向量 0.7）' },
      { label: '关键词优先（仅在未命中时补充向量召回）' },
    ],
  },
  {
    id: 'perm-write',
    kind: 'permission',
    risk: 'write',
    canGrant: true,
    title: '向飞书评审文档追加本轮结论',
    detail: '将修改远端文档「Q2 本地检索方案评审」的结论小节',
    tool: 'mcp__feishu__update_doc',
    params: [
      { key: 'doc_token', value: 'docx_q2_retrieval_review' },
      { key: 'section', value: '混合检索 RRF 参数与门禁' },
    ],
  },
  {
    id: 'perm-delete',
    kind: 'permission',
    risk: 'delete',
    canGrant: false,
    title: '删除远端草稿发布标签 v0.1.0-rc1',
    detail: '此操作会永久移除 GitHub Release 草稿与对应附件，无法恢复',
    tool: 'gh release delete',
    params: [
      { key: 'repo', value: 'cassianpan/ledge-app' },
      { key: 'tag', value: 'v0.1.0-rc1' },
      { key: 'cleanup_tag', value: 'true' },
    ],
  },
]

interface ChatCradleComposerProps {
  chatMode: ChatViewMode
  providers: DemoProviderItem[]
  activeProviderId: string
  defaultModel: string
  defaultEffort: EffortLevel
  defaultPermission: PermissionLevel
  onChangeModelTarget: (providerId: string, modelId: string) => void
  onChangeEffort: (e: EffortLevel) => void
  onChangePermission: (p: PermissionLevel) => void
  onOpenModelSettings: () => void
  // 外部交接相关
  enabledHandoffTargets: HandoffTargetItem[]
  activeHandoffTarget?: HandoffTargetItem
  handoffPrompt: string
  handoffCommandPreview: string
  handoffOpenedTarget: string | null
  onChangeHandoffTarget: (id: string) => void
  onOpenHandoff: (name: string) => void
  onMarkDirty: () => void
}

// 附着顶盖外托架（bg-cradle）+ 常驻白底输入框（bg-bg）：
// 完整演示 AskCard（含下方输入框直答）、PermissionCard（普通写与高危红删除）以及 HandoffCard
export function ChatCradleComposer({
  chatMode,
  providers,
  activeProviderId,
  defaultModel,
  defaultEffort,
  defaultPermission,
  onChangeModelTarget,
  onChangeEffort,
  onChangePermission,
  onOpenModelSettings,
  enabledHandoffTargets,
  activeHandoffTarget,
  handoffPrompt,
  handoffCommandPreview,
  handoffOpenedTarget,
  onChangeHandoffTarget,
  onOpenHandoff,
  onMarkDirty,
}: ChatCradleComposerProps) {
  const [composerMenu, setComposerMenu] = useState<'model' | 'permission' | null>(null)
  const [queueIndex, setQueueIndex] = useState(0)

  // 打开模型或权限弹层时优先响应 Esc 关闭，避免事件落到底层上下文下钻或顶栏返回
  useEffect(() => {
    if (!composerMenu) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      setComposerMenu(null)
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [composerMenu])
  const [resolvedMap, setResolvedMap] = useState<Record<string, string>>({})
  const [activeAskOption, setActiveAskOption] = useState(0)
  const [showPermParams, setShowPermParams] = useState(false)
  const [showDenyReason, setShowDenyReason] = useState(false)
  const [denyReason, setDenyReason] = useState('')
  const [bypassActive, setBypassActive] = useState(false)
  const [showBypassConfirm, setShowBypassConfirm] = useState(false)
  const [answeredAsk, setAnsweredAsk] = useState<{
    question: string
    options: { label: string; recommended?: boolean }[]
    selectedIndex: number | null
    other?: string
  } | null>(null)
  const [answeredAskExpanded, setAnsweredAskExpanded] = useState(false)
  const [draft, setDraft] = useState('')
  const [showHandoffPrompt, setShowHandoffPrompt] = useState(false)
  const [handoffDismissed, setHandoffDismissed] = useState(false)
  const [handoffTier, setHandoffTier] = useState<'readonly' | 'edit' | 'full'>('edit')
  const [handoffModeState, setHandoffModeState] = useState<'idle' | 'managed' | 'terminal'>('idle')
  const [tasksExpanded, setTasksExpanded] = useState(true)
  const [openTaskDescMap, setOpenTaskDescMap] = useState<Record<number, boolean>>({})

  const enabledProviderGroups = providers
    .filter((p) => p.enabled)
    .map((p) => ({
      provider: p,
      models: p.models.filter((m) => m.enabled),
    }))
    .filter((group) => group.models.length > 0)

  const resolvedGroup =
    enabledProviderGroups.find((g) => g.provider.id === activeProviderId) ??
    enabledProviderGroups[0]
  const resolvedProvider = resolvedGroup?.provider
  const resolvedModelEntry =
    resolvedGroup?.models.find((m) => m.id === defaultModel) ?? resolvedGroup?.models[0]
  const hasResolvedModel = Boolean(resolvedProvider && resolvedModelEntry)
  const resolvedSupportedEfforts = resolvedModelEntry
    ? resolvedModelEntry.supportedEfforts
    : []
  const resolvedEffort = hasResolvedModel
    ? clampEffortLevel(defaultEffort, resolvedSupportedEfforts)
    : '关'

  const pendingItems = DEMO_QUEUE.filter((item) => !resolvedMap[item.id])
  const safeIdx = Math.min(queueIndex, Math.max(0, pendingItems.length - 1))
  const activePending = chatMode === 'review' ? (pendingItems[safeIdx] ?? null) : null
  const isAskMode = activePending?.kind === 'ask'

  const hasHighPriorityCap =
    (chatMode === 'review' && activePending !== null) ||
    (chatMode === 'handoff' && Boolean(activeHandoffTarget) && !handoffDismissed)
  const showTasksBar = chatMode === 'review'
  const hasCradleCap = hasHighPriorityCap
  const isTasksOpen = showTasksBar && tasksExpanded && !hasHighPriorityCap
  const completedTaskCount = DEMO_CONVERSATION_TASKS.filter((t) => t.status === 'completed').length
  const activeTask = DEMO_CONVERSATION_TASKS.find((t) => t.status === 'in_progress') ?? null

  function resolveItem(id: string, receipt: string) {
    onMarkDirty()
    setResolvedMap((prev) => ({ ...prev, [id]: receipt }))
    setShowPermParams(false)
    setShowDenyReason(false)
    setDenyReason('')
    setActiveAskOption(0)
  }

  function handleComposerSubmit() {
    const trimmed = draft.trim()
    if (!trimmed) return
    if (isAskMode && activePending && activePending.kind === 'ask') {
      setAnsweredAsk({
        question: activePending.question,
        options: activePending.options,
        selectedIndex: null,
        other: trimmed,
      })
      resolveItem(activePending.id, `已自定义回复：${trimmed}`)
      setDraft('')
      return
    }
    setDraft('')
  }

  return (
    <div className="relative shrink-0 bg-bg px-5 pt-1 pb-2.5">
      <div
        aria-hidden="true"
        className="composer-top-fade pointer-events-none absolute right-0 bottom-full left-0 h-10"
      />
      <div className="mx-auto flex w-full max-w-[620px] flex-col">
        {/* 已答提问记录块：默认仅展示已选答案，点击顶行展开回看当时全部选项，完成态保持中性无色 */}
        {chatMode === 'review' && answeredAsk && (
          <div className="mb-2 flex flex-col gap-1.5 rounded-[12px] border border-line bg-surface-subtle px-3.5 py-2.5">
            <button
              type="button"
              aria-expanded={answeredAskExpanded}
              onClick={() => setAnsweredAskExpanded((v) => !v)}
              className="-mx-1.5 -my-1 flex w-[calc(100%+12px)] cursor-pointer items-start gap-2 rounded-[8px] px-1.5 py-1 text-left transition-colors duration-120 hover:bg-hover"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-tile text-ink3"
              >
                <MessageCircleQuestionMark className="h-3 w-3" strokeWidth={1.7} />
              </span>
              <span className="min-w-0 flex-1 text-meta leading-[1.45] font-medium text-ink">
                {answeredAsk.question}
              </span>
              <span className="flex shrink-0 items-center gap-1 text-micro text-ink4">
                <span>
                  {answeredAskExpanded
                    ? '已回答'
                    : `已回答 · 共 ${answeredAsk.options.length} 项`}
                </span>
                <ChevronRight
                  className={`h-3 w-3 transition-transform duration-150 ${
                    answeredAskExpanded ? 'rotate-90' : ''
                  }`}
                  strokeWidth={1.8}
                />
              </span>
            </button>
            {answeredAsk.other && (
              <div className="ml-[28px] rounded-[7px] border border-line bg-bg px-2.5 py-1.5 text-meta text-ink">
                {answeredAsk.other}
              </div>
            )}
            {(answeredAskExpanded || !answeredAsk.other) && (
              <div className="ml-[28px] flex flex-col gap-0.5">
                {answeredAsk.options.map((opt, idx) => {
                  const selected = !answeredAsk.other && answeredAsk.selectedIndex === idx
                  if (!answeredAskExpanded && !selected) return null
                  return (
                    <div
                      key={opt.label}
                      className={`flex items-center gap-2 rounded-[8px] px-2 py-1 text-meta ${
                        selected ? 'bg-soft font-medium text-ink' : 'text-ink3'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`tnum flex size-[20px] shrink-0 items-center justify-center rounded-[5px] text-micro font-medium ${
                          selected ? 'bg-btn-primary-bg text-btn-primary-fg' : 'bg-tile text-ink4'
                        }`}
                      >
                        {selected ? (
                          <Check className="h-3 w-3" strokeWidth={2.4} />
                        ) : (
                          idx + 1
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{opt.label}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* 若对话 1 全部顶盖卡都已交互处理，给出一条低调重开入口 */}
        {chatMode === 'review' && pendingItems.length === 0 && (
          <div className="mb-1.5 flex items-center justify-between gap-2 px-1 text-micro text-ink3">
            <span>本轮 3 张顶盖交互卡已全部处理完成</span>
            <button
              type="button"
              onClick={() => {
                setResolvedMap({})
                setAnsweredAsk(null)
                setQueueIndex(0)
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-1.5 py-0.5 text-ink2 transition-colors duration-120 hover:bg-hover"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.65} />
              <span>重放顶盖卡</span>
            </button>
          </div>
        )}

        {/* 外部交接已取消态：轮次下方留一行中性记录，支持演示重开 */}
        {chatMode === 'handoff' && activeHandoffTarget && handoffDismissed && (
          <div className="mb-1.5 flex items-center justify-between px-1 text-meta text-ink3">
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
              <span>已取消交给 {activeHandoffTarget.name}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setHandoffDismissed(false)
                setHandoffModeState('idle')
              }}
              className="cursor-pointer rounded-[6px] px-2 py-0.5 text-micro font-medium text-ink2 transition-colors duration-120 hover:bg-hover"
            >
              重放卡片
            </button>
          </div>
        )}

        {/* 主对话底部独立固定任务卡片：脱离输入框 bg-cradle，与输入框保持清晰留白，进行中默认展开 */}
        {showTasksBar && (
          <div
            data-composer-tasks="true"
            data-chat-tasks-card="true"
            className="mb-2 flex flex-col overflow-hidden rounded-[12px] border border-line bg-rc-well px-1.5 py-1"
          >
            <button
              type="button"
              aria-expanded={isTasksOpen}
              disabled={hasHighPriorityCap}
              onClick={() => setTasksExpanded((v) => !v)}
              className="flex min-w-0 cursor-pointer items-center gap-2 rounded-[8px] px-2 py-1 text-left transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:hover:bg-transparent"
            >
              {isTasksOpen ? (
                <span
                  aria-hidden="true"
                  className="mx-[3px] size-[7px] shrink-0 rounded-full bg-ink3"
                />
              ) : activeTask?.status === 'in_progress' ? (
                <span
                  aria-hidden="true"
                  className="relative mx-[1.5px] flex size-[10px] shrink-0 items-center justify-center"
                >
                  <span className="ledge-working-halo absolute inset-0 rounded-full bg-ink3" />
                  <span className="relative size-[6px] rounded-full bg-ink2" />
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className="mx-[3px] size-[7px] shrink-0 rounded-full bg-ink3"
                />
              )}
              <span
                className={`min-w-0 flex-1 truncate text-meta ${
                  !isTasksOpen && activeTask?.status === 'in_progress'
                    ? 'ledge-shimmer font-medium'
                    : 'font-medium text-ink2'
                }`}
              >
                {isTasksOpen
                  ? '执行步骤'
                  : (activeTask?.activeForm ?? activeTask?.subject ?? '已完成全部步骤')}
              </span>
              <span className="tnum shrink-0 text-micro text-ink3">
                {completedTaskCount} / {DEMO_CONVERSATION_TASKS.length}
              </span>
              <ChevronRight
                className={`h-3 w-3 shrink-0 text-ink3 transition-transform duration-150 ${
                  isTasksOpen ? 'rotate-90' : ''
                }`}
                strokeWidth={1.8}
              />
            </button>

            {isTasksOpen && (
              <div className="mt-1 max-h-[196px] overflow-y-auto border-t border-rc-line px-1 pt-1.5 pb-1.5">
                <div className="relative ml-2.5 flex flex-col gap-0.5 pl-4">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-full bg-line"
                  />
                  {DEMO_CONVERSATION_TASKS.map((task) => {
                    const descOpen = Boolean(openTaskDescMap[task.seq])
                    const waiting = task.blockedBy.filter(
                      (dep) =>
                        DEMO_CONVERSATION_TASKS.find((t) => t.seq === dep)?.status !==
                        'completed',
                    )
                    const waitingTitle =
                      waiting.length > 0
                        ? `等待：${waiting
                            .map(
                              (dep) =>
                                DEMO_CONVERSATION_TASKS.find((t) => t.seq === dep)?.subject ??
                                '前置步骤',
                            )
                            .join('、')}`
                        : undefined
                    return (
                      <div key={task.seq} className="ledge-step-in relative flex flex-col">
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[11px] -left-[21px] z-10 flex size-3 items-center justify-center rounded-full bg-rc-well ring-2 ring-rc-well"
                        >
                          {task.status === 'completed' ? (
                            <span className="flex size-3 items-center justify-center rounded-full bg-ink3 text-bg">
                              <Check className="h-2 w-2" strokeWidth={2.6} />
                            </span>
                          ) : task.status === 'in_progress' ? (
                            <span className="relative flex size-2.5 items-center justify-center">
                              <span className="ledge-working-halo absolute inset-0 rounded-full bg-ink3" />
                              <span className="relative size-[6px] rounded-full bg-ink2" />
                            </span>
                          ) : (
                            <span className="size-[7px] rounded-full border-[1.5px] border-ink4 bg-rc-well" />
                          )}
                        </span>
                        <button
                          type="button"
                          aria-expanded={descOpen}
                          onClick={() =>
                            setOpenTaskDescMap((prev) => ({
                              ...prev,
                              [task.seq]: !prev[task.seq],
                            }))
                          }
                          className={`flex items-center gap-2 rounded-[7px] px-2 py-1 text-left transition-colors duration-120 ${
                            task.status === 'in_progress' ? 'bg-soft hover:bg-hover' : 'hover:bg-hover'
                          }`}
                        >
                          <span
                            className={`min-w-0 flex-1 truncate text-meta ${
                              task.status === 'completed'
                                ? 'text-ink3'
                                : task.status === 'in_progress'
                                  ? 'ledge-shimmer font-medium'
                                  : 'text-ink'
                            }`}
                          >
                            {task.status === 'in_progress'
                              ? (task.activeForm ?? task.subject)
                              : task.subject}
                          </span>
                          {waiting.length > 0 && (
                            <span
                              title={waitingTitle}
                              className="shrink-0 rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink3"
                            >
                              等待前置
                            </span>
                          )}
                          <ChevronRight
                            className={`h-3 w-3 shrink-0 text-ink4 transition-transform duration-120 ${
                              descOpen ? 'rotate-90' : ''
                            }`}
                            strokeWidth={1.7}
                          />
                        </button>
                        {descOpen && (
                          <p className="m-0 pt-0.5 pr-2 pb-1.5 pl-2 text-micro leading-[1.55] text-ink3">
                            {task.description}
                          </p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 统一附着外托架（bg-cradle）包裹顶盖交互卡与常驻白底输入框 */}
        <div
          className={
            hasCradleCap
              ? 'flex flex-col gap-1 rounded-[16px] border border-line bg-cradle p-1'
              : 'flex flex-col'
          }
        >
          {/* 顶盖卡 A：AskCard */}
          {activePending?.kind === 'ask' && (
            <div className="float-card-enter flex flex-col gap-1.5 px-2.5 pt-2 pb-1">
              <div className="flex items-center gap-2 px-0.5">
                <span
                  aria-hidden="true"
                  className="flex size-[22px] shrink-0 items-center justify-center rounded-[6px] bg-tile text-ink2"
                >
                  <MessageCircleQuestionMark className="h-3.5 w-3.5" strokeWidth={1.65} />
                </span>
                <span className="min-w-0 flex-1 text-ui font-semibold text-ink">
                  {activePending.question}
                </span>
                {pendingItems.length > 1 && (
                  <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-tile px-1 py-0.5">
                    <button
                      type="button"
                      aria-label="上一张顶盖卡"
                      disabled={safeIdx <= 0}
                      onClick={() => setQueueIndex(safeIdx - 1)}
                      className="flex size-4 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-35"
                    >
                      <ChevronLeft className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                    <span className="tnum px-1 text-micro font-medium text-ink3">
                      {safeIdx + 1} / {pendingItems.length}
                    </span>
                    <button
                      type="button"
                      aria-label="下一张顶盖卡"
                      disabled={safeIdx >= pendingItems.length - 1}
                      onClick={() => setQueueIndex(safeIdx + 1)}
                      className="flex size-4 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-35"
                    >
                      <ChevronRight className="h-3 w-3" strokeWidth={1.8} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                {activePending.options.map((opt, idx) => {
                  const typingYield = draft.trim().length > 0
                  const active = !typingYield && idx === activeAskOption
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onMouseEnter={() => setActiveAskOption(idx)}
                      onClick={() => {
                        setAnsweredAsk({
                          question: activePending.question,
                          options: activePending.options,
                          selectedIndex: idx,
                        })
                        resolveItem(activePending.id, `已选：${opt.label}`)
                      }}
                      className={`flex min-h-[36px] cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 text-left text-meta transition-[background-color,transform] duration-120 active:scale-[0.99] motion-reduce:active:scale-100 ${
                        active
                          ? 'bg-side-active text-ink shadow-side-active'
                          : 'bg-transparent text-ink2 hover:bg-hover'
                      }`}
                    >
                      <span
                        className={`tnum flex size-[22px] shrink-0 items-center justify-center rounded-[6px] text-micro font-medium transition-colors duration-120 ${
                          active
                            ? 'bg-btn-primary-bg text-btn-primary-fg'
                            : 'bg-tile text-ink3'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className={`min-w-0 flex-1 truncate ${active ? 'font-medium text-ink' : ''}`}>
                        {opt.label}
                      </span>
                      {opt.recommended && (
                        <span className="shrink-0 rounded-full bg-attn-soft px-1.5 py-0.5 text-micro font-medium text-attn">
                          推荐
                        </span>
                      )}
                      {active && (
                        <CornerDownLeft
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-ink3"
                          strokeWidth={1.85}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* 顶盖卡 B：PermissionCard（普通写操作 & 高危删除确认 + 物理叠卡幽灵层） */}
          {activePending?.kind === 'permission' && (
            <div className="flex flex-col">
              {pendingItems.length > 2 && (
                <div
                  aria-hidden="true"
                  className="mx-5 h-[4px] rounded-t-[8px] border-x border-t border-line bg-bg/55"
                />
              )}
              {pendingItems.length > 1 && (
                <div
                  aria-hidden="true"
                  className="mx-2.5 h-[5px] rounded-t-[9px] border-x border-t border-line bg-bg/80"
                />
              )}
              <div className="float-card-enter flex flex-col gap-2 px-3 pt-2.5 pb-1.5">
              <div className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={`flex size-6 shrink-0 items-center justify-center rounded-[7px] ${
                    activePending.risk === 'delete'
                      ? 'bg-danger-soft text-danger'
                      : 'bg-tile text-ink'
                  }`}
                >
                  {activePending.risk === 'delete' ? (
                    <ShieldAlert className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Terminal className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-ui font-semibold text-ink">{activePending.title}</span>
                    <div className="flex shrink-0 items-center gap-2">
                      {activePending.risk === 'delete' ? (
                        <span className="text-meta font-medium text-danger">删除 · 不可撤销</span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-meta font-medium text-ink2">
                          <AttentionDot tone="attn" />
                          <span>写操作</span>
                        </span>
                      )}
                      {pendingItems.length > 1 && (
                        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-tile px-1 py-0.5">
                          <button
                            type="button"
                            aria-label="上一张顶盖卡"
                            disabled={safeIdx <= 0}
                            onClick={() => {
                              setShowPermParams(false)
                              setQueueIndex(safeIdx - 1)
                            }}
                            className="flex size-4 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-35"
                          >
                            <ChevronLeft className="h-3 w-3" strokeWidth={1.8} />
                          </button>
                          <span className="tnum px-1 text-micro font-medium text-ink3">
                            {safeIdx + 1} / {pendingItems.length}
                          </span>
                          <button
                            type="button"
                            aria-label="下一张顶盖卡"
                            disabled={safeIdx >= pendingItems.length - 1}
                            onClick={() => {
                              setShowPermParams(false)
                              setQueueIndex(safeIdx + 1)
                            }}
                            className="flex size-4 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-35"
                          >
                            <ChevronRight className="h-3 w-3" strokeWidth={1.8} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <span className="text-meta leading-[1.45] text-ink3">{activePending.detail}</span>
                </div>
              </div>

              <div className="ml-[34px] flex flex-col gap-1">
                <button
                  type="button"
                  aria-expanded={showPermParams}
                  onClick={() => setShowPermParams((v) => !v)}
                  className="-ml-1 inline-flex cursor-pointer items-center gap-1 self-start rounded-[6px] px-1 py-0.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  <ChevronRight
                    className={`h-3 w-3 transition-transform duration-120 ${
                      showPermParams ? 'rotate-90' : ''
                    }`}
                    strokeWidth={2}
                  />
                  <span>
                    调用参数 · <span className="font-mono">{activePending.tool}</span>
                  </span>
                </button>
                {showPermParams && (
                  <div className="rounded-[7px] border border-line bg-bg px-2.5 py-1.5 font-mono text-[11px] leading-[1.55] text-ink2">
                    {activePending.params.map((p) => (
                      <div key={p.key} className="truncate">
                        <span className="text-ink4">{p.key}: </span>
                        <span>{p.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {showDenyReason && (
                <div className="ml-[34px] flex items-center gap-1">
                  <input
                    type="text"
                    value={denyReason}
                    onChange={(e) => setDenyReason(e.target.value)}
                    placeholder="可选：告诉模型拒绝原因以便调整方案…"
                    className="h-7 min-w-0 flex-1 rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink outline-none placeholder:text-ink4"
                  />
                  <button
                    type="button"
                    aria-label="收起拒绝理由"
                    onClick={() => setShowDenyReason(false)}
                    className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </button>
                </div>
              )}

              <div className="ml-[34px] flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <span className="text-micro text-ink4">
                  {activePending.risk === 'delete'
                    ? '删除与付费操作每次均需逐项确认'
                    : '本对话内允许仅放行此工具'}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {!showDenyReason && (
                    <button
                      type="button"
                      onClick={() => setShowDenyReason(true)}
                      className="h-7 cursor-pointer rounded-[7px] px-2 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                    >
                      附理由
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      resolveItem(
                        activePending.id,
                        denyReason.trim() ? `已拒绝：${denyReason.trim()}` : '已拒绝执行',
                      )
                    }
                    className={`h-7 cursor-pointer rounded-[7px] px-2.5 text-meta transition-colors duration-120 ${
                      activePending.risk === 'delete'
                        ? 'border border-line2 bg-bg text-ink2 hover:bg-hover'
                        : 'text-ink2 hover:bg-hover'
                    }`}
                  >
                    拒绝
                  </button>
                  {activePending.canGrant && (
                    <button
                      type="button"
                      onClick={() => resolveItem(activePending.id, '已在本对话内允许')}
                      className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-meta text-ink transition-colors duration-120 hover:bg-hover"
                    >
                      本对话内允许
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      resolveItem(
                        activePending.id,
                        activePending.risk === 'delete' ? '已确认删除' : '已允许一次',
                      )
                    }
                    className={
                      activePending.risk === 'delete'
                        ? 'btn-danger-fill h-7 cursor-pointer rounded-[7px] bg-danger-fill px-3 text-meta font-medium text-danger-on'
                        : 'btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-meta font-medium'
                    }
                  >
                    {activePending.risk === 'delete' ? '确认删除' : '允许一次'}
                  </button>
                </div>
              </div>
              </div>
            </div>
          )}

          {/* 顶盖卡 C：外部交接卡（handoff 模式放入同一 bg-cradle 外托架） */}
          {chatMode === 'handoff' && activeHandoffTarget && !handoffDismissed && (
            <div className="float-card-enter flex flex-col gap-2 px-3 pt-2.5 pb-1.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-ui font-semibold text-ink">
                    交给 {activeHandoffTarget.name} 执行？
                  </span>
                  <span className="text-micro text-ink3">
                    默认由 Ledge 后台托管执行并回传结果，也可以直接在 Terminal 中交互打开。
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="relative">
                    <select
                      aria-label="交接目标"
                      value={activeHandoffTarget.id}
                      onChange={(e) => {
                        setHandoffModeState('idle')
                        onChangeHandoffTarget(e.target.value)
                      }}
                      className="h-[28px] min-w-[128px] cursor-pointer appearance-none rounded-[7px] border border-line2 bg-bg pr-7 pl-2.5 text-meta text-ink outline-none transition-colors duration-120 hover:bg-hover"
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
                  <button
                    type="button"
                    aria-label="取消交接"
                    onClick={() => setHandoffDismissed(true)}
                    className="flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-meta">
                <span className="shrink-0 text-micro text-ink3">目录</span>
                <div className="flex h-[28px] min-w-0 flex-1 items-center truncate rounded-[7px] border border-line2 bg-bg px-2.5 font-mono text-micro text-ink">
                  ~/project/workspace/private/ledge
                </div>
              </div>

              {showHandoffPrompt && (
                <pre className="m-0 max-h-[110px] overflow-y-auto rounded-[8px] border border-line bg-bg px-3 py-2 font-mono text-micro leading-[1.55] whitespace-pre-wrap text-ink2">
                  {handoffPrompt}
                </pre>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowHandoffPrompt((v) => !v)}
                  className="-ml-1 cursor-pointer rounded-[6px] px-1.5 py-0.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  {showHandoffPrompt ? '收起指令' : '查看指令'}
                </button>
                <div
                  role="group"
                  aria-label="托管权限档位"
                  className="inline-flex h-6 items-center gap-0.5 rounded-[6px] bg-soft p-[2px]"
                >
                  {(
                    [
                      { id: 'readonly', label: '只读' },
                      { id: 'edit', label: '允许编辑' },
                      { id: 'full', label: '全托管' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setHandoffTier(opt.id)}
                      className={`h-5 cursor-pointer rounded-[4px] px-2 text-micro transition-colors duration-120 ${
                        handoffTier === opt.id
                          ? 'bg-surface font-medium text-ink shadow-seg'
                          : 'text-ink3 hover:bg-hover'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                {handoffModeState === 'managed' && (
                  <span className="text-micro text-ok">✓ 托管完成并已回传对话</span>
                )}
                {handoffModeState === 'terminal' && handoffOpenedTarget && (
                  <span className="text-micro text-ink2">
                    已在 Terminal 打开 {handoffOpenedTarget}（已挂载单次嗅探）
                  </span>
                )}
                <span className="flex-1" />
                <button
                  type="button"
                  onClick={() => setHandoffDismissed(true)}
                  className="h-7 cursor-pointer rounded-[7px] px-2 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  取消
                </button>
                <CopyButton
                  text={handoffCommandPreview}
                  label="复制"
                  copiedLabel="已复制"
                  size="sm"
                  className="h-7 rounded-[7px] px-2 text-micro"
                />
                <button
                  type="button"
                  onClick={() => {
                    setHandoffModeState('terminal')
                    onOpenHandoff(activeHandoffTarget.name)
                  }}
                  className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink transition-colors duration-120 hover:bg-hover"
                >
                  在 Terminal 打开
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHandoffModeState('managed')
                    onOpenHandoff(activeHandoffTarget.name)
                  }}
                  className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                >
                  托管执行
                </button>
              </div>
            </div>
          )}

          {/* 一体化双层写作卡（#60）：日常态底栏收拢权限与模型菜单，Ask 激活时底栏 170ms 平滑收起让位 */}
          <div
            className={`composer-card flex flex-col bg-bg ${
              hasCradleCap ? 'rounded-[12px] shadow-side-active' : 'rounded-[14px]'
            }`}
          >
            {!hasCradleCap && <span aria-hidden="true" className="composer-drop-layer" />}
            <div className="flex items-center gap-2 py-2 pr-2 pl-3.5">
              <input
                type="text"
                aria-label={isAskMode ? '输入其他回答' : '输入消息'}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleComposerSubmit()
                  }
                }}
                placeholder={
                  isAskMode
                    ? '或直接输入其他回答…'
                    : chatMode === 'new'
                      ? '有什么要处理的？'
                      : '回复…'
                }
                className="min-w-0 flex-1 border-0 bg-transparent py-0.5 text-ui text-ink outline-none placeholder:text-ink3"
              />
              {isAskMode && (
                <button
                  type="button"
                  disabled={!draft.trim()}
                  onClick={handleComposerSubmit}
                  aria-label="发送"
                  className={`ui-press-icon inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] transition-colors duration-120 ${
                    draft.trim()
                      ? 'cursor-pointer bg-btn-primary-bg text-btn-primary-fg'
                      : 'cursor-default bg-soft text-ink4'
                  }`}
                >
                  <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>
              )}
            </div>

            <div
              data-toolbar-open={isAskMode ? 'false' : 'true'}
              className="composer-toolbar-collapse"
            >
              <div className="overflow-hidden">
                {!isAskMode && (
                  <div className="relative flex items-center justify-between gap-2 px-2.5 pt-0.5 pb-2 text-micro text-ink2">
                    {/* 左区：权限档位（纯图标触发，悬停与菜单展示档位说明） */}
                    <div className="relative">
                      <button
                        type="button"
                        aria-label={`工具权限：${bypassActive ? '免确认' : defaultPermission}`}
                        title={`工具权限：${bypassActive ? '免确认' : defaultPermission}`}
                        onClick={() => {
                          setShowBypassConfirm(false)
                          setComposerMenu((cur) => (cur === 'permission' ? null : 'permission'))
                        }}
                        className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors duration-120 ${
                          composerMenu === 'permission' ? 'bg-sel' : 'hover:bg-hover'
                        } ${
                          bypassActive
                            ? 'text-danger'
                            : defaultPermission === '全部放行'
                              ? 'text-warn'
                              : 'text-ink3'
                        }`}
                      >
                        {bypassActive ? (
                          <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.65} />
                        ) : (
                          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.65} />
                        )}
                      </button>
                      {composerMenu === 'permission' && (
                        <div className="panel-fade-in absolute bottom-8 left-0 z-20 w-[256px] rounded-[10px] bg-bg p-1.5 shadow-pop">
                          {showBypassConfirm ? (
                            <div className="flex flex-col gap-2 p-1.5">
                              <span className="text-meta font-semibold text-ink">
                                仅在本对话开启「免确认」？
                              </span>
                              <span className="text-[11px] leading-[1.5] text-ink3">
                                开启后将跳过常规与删除确认（覆盖扩展页「先问我」设置）；付费操作、跳过沙箱运行、隐私目录（含 ~/.ledge/）与提权保护以及已禁用工具限制仍然生效。新对话与分支不继承，可随时切回。
                              </span>
                              <div className="flex items-center justify-end gap-1.5 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => setShowBypassConfirm(false)}
                                  className="h-7 cursor-pointer rounded-[7px] px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                                >
                                  取消
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    onMarkDirty()
                                    setBypassActive(true)
                                    setShowBypassConfirm(false)
                                    setComposerMenu(null)
                                  }}
                                  className="btn-danger-fill h-7 cursor-pointer rounded-[7px] bg-danger-fill px-2.5 text-micro font-medium text-danger-on"
                                >
                                  确认开启免确认
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              {(['逐项确认', '低风险自动', '全部放行'] as const).map((perm) => {
                                const selected = !bypassActive && defaultPermission === perm
                                return (
                                  <button
                                    key={perm}
                                    type="button"
                                    onClick={() => {
                                      onMarkDirty()
                                      setBypassActive(false)
                                      onChangePermission(perm)
                                      setComposerMenu(null)
                                    }}
                                    className={`flex h-7 w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 text-left text-micro transition-colors duration-120 ${
                                      selected
                                        ? 'bg-sel font-medium text-ink'
                                        : 'text-ink2 hover:bg-hover'
                                    }`}
                                  >
                                    <span className={perm === '全部放行' ? 'text-warn' : undefined}>
                                      {perm}
                                    </span>
                                    {selected && <Check className="h-3 w-3 text-ink" strokeWidth={2} />}
                                  </button>
                                )
                              })}
                              <button
                                type="button"
                                onClick={() => {
                                  if (bypassActive) {
                                    setComposerMenu(null)
                                    return
                                  }
                                  setShowBypassConfirm(true)
                                }}
                                className={`flex w-full cursor-pointer flex-col gap-0.5 rounded-[7px] px-2.5 py-1.5 text-left transition-colors duration-120 ${
                                  bypassActive ? 'bg-sel' : 'hover:bg-hover'
                                }`}
                              >
                                <div className="flex w-full items-center justify-between text-micro">
                                  <span className="font-medium text-danger">免确认</span>
                                  {bypassActive && (
                                    <Check className="h-3 w-3 text-danger" strokeWidth={2} />
                                  )}
                                </div>
                                <span className="text-[10.5px] leading-[1.35] text-ink3">
                                  仅本对话生效：跳过常规与删除确认；付费、无沙箱运行与隐私目录仍受保护
                                </span>
                              </button>
                              <div className="mt-1 border-t border-line px-2 pt-1.5 text-[10.5px] text-ink3">
                                付费、跳过沙箱运行与隐私目录在所有档位下均受保护
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 右区：模型菜单 + 主发送键 */}
                    <div className="flex shrink-0 items-center gap-1.5">
                      <div className="relative">
                        <button
                          type="button"
                          aria-label="模型与思考强度"
                          aria-expanded={composerMenu === 'model'}
                          onClick={() => setComposerMenu((cur) => (cur === 'model' ? null : 'model'))}
                          className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2 transition-colors duration-120 ${
                            composerMenu === 'model' ? 'bg-sel text-ink' : 'hover:bg-hover'
                          }`}
                        >
                          <span className="max-w-[150px] truncate font-medium">
                            {hasResolvedModel ? resolvedModelEntry?.id : '暂无可用模型'}
                          </span>
                          {hasResolvedModel && resolvedEffort !== '关' && (
                            <span className="text-ink3">· {resolvedEffort}</span>
                          )}
                          <ChevronDown className="h-3 w-3 text-ink3" strokeWidth={1.65} />
                        </button>
                        {composerMenu === 'model' && (
                          <div
                            role="dialog"
                            aria-label="选择模型"
                            className="panel-fade-in absolute right-0 bottom-8 z-20 w-[308px] max-w-[calc(100vw-48px)] rounded-[12px] bg-bg p-1.5 shadow-pop"
                          >
                            <div className="max-h-[250px] overflow-y-auto px-0.5">
                              {enabledProviderGroups.length === 0 ? (
                                <div className="px-2 py-3 text-center text-micro text-ink3">
                                  暂无已勾选模型，请在「模型与网关」勾选
                                </div>
                              ) : (
                                enabledProviderGroups.map(({ provider, models: items }, idx) => (
                                  <div
                                    key={provider.id}
                                    className={idx > 0 ? 'mt-1 border-t border-line pt-1' : ''}
                                  >
                                    <div className="flex items-center justify-between gap-2 px-2 py-1 text-micro text-ink3">
                                      <span className="truncate font-medium">{provider.name}</span>
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                      {items.map((m) => {
                                        const selected =
                                          resolvedProvider?.id === provider.id &&
                                          (resolvedModelEntry?.id ?? defaultModel) === m.id
                                        return (
                                          <button
                                            key={`${provider.id}::${m.id}`}
                                            type="button"
                                            onClick={() => {
                                              onMarkDirty()
                                              onChangeModelTarget(provider.id, m.id)
                                            }}
                                            className={`flex h-7 w-full cursor-pointer items-center gap-2 rounded-[7px] px-2 text-left text-micro transition-colors duration-120 ${
                                              selected
                                                ? 'bg-sel font-medium text-ink'
                                                : 'text-ink2 hover:bg-hover'
                                            }`}
                                          >
                                            <span className="inline-flex w-3 shrink-0 items-center justify-center">
                                              {selected && (
                                                <Check className="h-3 w-3 text-ink" strokeWidth={2.2} />
                                              )}
                                            </span>
                                            <span className="min-w-0 flex-1 truncate font-mono">
                                              {m.id}
                                            </span>
                                            <span className="tnum shrink-0 font-mono text-[10.5px] text-ink3">
                                              {m.context}
                                            </span>
                                          </button>
                                        )
                                      })}
                                    </div>
                                  </div>
                                ))
                              )}
                            </div>

                            <div className="mt-1.5 border-t border-line px-1 pt-2">
                              <div className="flex items-center justify-between gap-2 pb-1.5">
                                <span className="pl-1 text-micro text-ink2">思考强度</span>
                                <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5">
                                  {EFFORT_LEVELS.map((lvl) => {
                                    const supported =
                                      hasResolvedModel && resolvedSupportedEfforts.includes(lvl)
                                    const tip = hasResolvedModel
                                      ? effortDisabledTip(lvl, resolvedSupportedEfforts)
                                      : '请先启用至少一个供应商并勾选模型'
                                    return (
                                      <button
                                        key={lvl}
                                        type="button"
                                        disabled={!supported}
                                        title={tip}
                                        onClick={() => {
                                          onMarkDirty()
                                          onChangeEffort(lvl)
                                        }}
                                        className={`h-6 rounded px-2 text-center text-micro transition-colors duration-120 ${
                                          !supported
                                            ? 'cursor-not-allowed text-ink4 opacity-40'
                                            : resolvedEffort === lvl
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
                              <button
                                type="button"
                                onClick={() => {
                                  setComposerMenu(null)
                                  onOpenModelSettings()
                                }}
                                className="flex h-7 w-full cursor-pointer items-center rounded-[7px] px-2 text-left text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                              >
                                模型与网关设置…
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={!draft.trim()}
                        onClick={handleComposerSubmit}
                        aria-label="发送"
                        className={`ui-press-icon inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] transition-colors duration-120 ${
                          draft.trim()
                            ? 'cursor-pointer bg-btn-primary-bg text-btn-primary-fg'
                            : 'cursor-default bg-soft text-ink4'
                        }`}
                      >
                        <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* 卡片下方仅按需留一条极克制的单行元提示 */}
        {(chatMode === 'review' && Object.keys(resolvedMap).length > 0) || isAskMode ? (
          <div className="mt-1.5 flex items-center px-1.5 text-micro text-ink3">
            <span className="truncate">
              {chatMode === 'review' && Object.keys(resolvedMap).length > 0
                ? Object.values(resolvedMap).slice(-1)[0]
                : '点选上方编号项，或在输入框直接回复'}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  )
}

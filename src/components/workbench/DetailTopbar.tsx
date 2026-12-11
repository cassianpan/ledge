import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  PanelLeft,
  PanelRight,
  Pin,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'

export interface TopbarStepper {
  index: number
  total: number
  onPrev: () => void
  onNext: () => void
}

export interface DetailTopbarProps {
  sidebarOpen: boolean
  onToggleSidebar: () => void
  // 对话页：分组 / 标题 ▾
  chatBreadcrumb?: {
    group?: string
    title: string
    onNewChat?: () => void
  } | null
  // 整页详情下钻：< 返回 / 标题
  detailBreadcrumb?: {
    backLabel: string
    title: string
    mono?: boolean
    onBack: () => void
  } | null
  stepper?: TopbarStepper | null
  // 右侧上下文栏开关（仅对话页激活，其余页面低对比禁态占位）
  rightPanel?: {
    open: boolean
    onToggle: () => void
  } | null
}

// 全局 42px 顶栏（Layer 0 bg-side）：红黄绿灯 + 侧栏切换 + 声明式左槽 + 右侧「1 / N ‹ › | [panel-right]」
export function DetailTopbar({
  sidebarOpen,
  onToggleSidebar,
  chatBreadcrumb,
  detailBreadcrumb,
  stepper,
  rightPanel,
}: DetailTopbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const canPrev = stepper ? stepper.index > 0 : false
  const canNext = stepper ? stepper.index < stepper.total - 1 : false

  return (
    <header className="relative z-10 flex h-[42px] shrink-0 items-center bg-side text-ink select-none">
      {/* 左区：与展开左侧栏宽度对齐，确保中间槽位与工作板左缘齐平 */}
      <div
        className={`flex h-full shrink-0 items-center gap-3 pl-4 ${
          sidebarOpen ? 'md:w-[220px]' : 'pr-3'
        }`}
      >
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-dot-close" />
          <span className="h-2.5 w-2.5 rounded-full bg-dot-min" />
          <span className="h-2.5 w-2.5 rounded-full bg-dot-max" />
        </div>
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-pressed={sidebarOpen}
          aria-label={sidebarOpen ? '收起侧栏' : '展开侧栏'}
          title={sidebarOpen ? '收起侧栏' : '展开侧栏'}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
        >
          <PanelLeft className="h-4 w-4" strokeWidth={1.65} />
        </button>
      </div>

      {/* 中左槽位：对话页「分组 / 标题 ▾」、详情页「< 返回 / 标题」、列表页严格留白 */}
      <div className="flex h-full min-w-0 flex-1 items-center gap-1.5 pr-3">
        {detailBreadcrumb ? (
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={detailBreadcrumb.onBack}
              className="-ml-1 inline-flex h-[26px] shrink-0 cursor-pointer items-center gap-0.5 rounded-[6px] pr-2 pl-1 text-ui font-medium text-ink3 transition-colors duration-120 hover:bg-hover"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{detailBreadcrumb.backLabel}</span>
            </button>
            <span aria-hidden="true" className="text-meta text-ink4">
              /
            </span>
            <span
              className={`truncate text-ui font-medium text-ink ${
                detailBreadcrumb.mono ? 'font-mono' : ''
              }`}
            >
              {detailBreadcrumb.title}
            </span>
          </div>
        ) : chatBreadcrumb ? (
          <div className="relative flex min-w-0 items-center gap-1.5">
            {chatBreadcrumb.group && (
              <>
                <span className="hidden shrink-0 text-ui text-ink3 sm:inline">
                  {chatBreadcrumb.group}
                </span>
                <span aria-hidden="true" className="hidden text-meta text-ink4 sm:inline">
                  /
                </span>
              </>
            )}
            <button
              type="button"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className={`inline-flex h-[26px] max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 text-ui font-medium text-ink transition-colors duration-120 ${
                menuOpen ? 'bg-sel' : 'hover:bg-hover'
              }`}
            >
              <span className="truncate">{chatBreadcrumb.title}</span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
            </button>
            {menuOpen && (
              <>
                <div
                  aria-hidden="true"
                  onClick={() => setMenuOpen(false)}
                  className="fixed inset-0 z-10"
                />
                <div
                  role="menu"
                  aria-label="对话操作"
                  className="panel-fade-in absolute top-full left-0 z-20 mt-1.5 flex w-[188px] flex-col gap-0.5 rounded-[10px] bg-bg p-1 text-ui shadow-pop"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-7 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                  >
                    <Pin className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                    <span className="flex-1">已置顶</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false)
                      chatBreadcrumb.onNewChat?.()
                    }}
                    className="flex h-7 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                    <span className="flex-1">基于此开新思路</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-7 w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Download className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                      <span>导出 Markdown</span>
                    </span>
                    <span className="text-micro text-ink4">⇧⌘E</span>
                  </button>
                  <div className="my-1 h-px bg-line" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-7 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-left text-danger transition-colors duration-120 hover:bg-danger-soft"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.65} />
                    <span>删除对话</span>
                  </button>
                </div>
              </>
            )}
          </div>
        ) : null}
      </div>

      {/* 右端：详情步进器「1 / N ‹ › |」+ 固定 panel-right 槽位 */}
      <div className="flex h-full shrink-0 items-center justify-end gap-2 pr-3">
        {stepper && stepper.total > 0 && (
          <>
            <div className="flex items-center gap-0.5">
              <span className="tnum mr-1.5 text-meta text-ink3">
                {stepper.index + 1} / {stepper.total}
              </span>
              <button
                type="button"
                disabled={!canPrev}
                onClick={stepper.onPrev}
                aria-label="上一条"
                title="上一条 (←)"
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink2 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                disabled={!canNext}
                onClick={stepper.onNext}
                aria-label="下一条"
                title="下一条 (→)"
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink2 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
              >
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
            <span aria-hidden="true" className="h-3.5 w-px shrink-0 bg-line2" />
          </>
        )}

        {rightPanel ? (
          <button
            type="button"
            onClick={rightPanel.onToggle}
            aria-pressed={rightPanel.open}
            aria-label="切换上下文面板"
            title="上下文面板"
            className={`hidden size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] transition-colors duration-120 lg:inline-flex ${
              rightPanel.open ? 'bg-sel text-ink' : 'text-ink3 hover:bg-hover'
            }`}
          >
            <PanelRight className="h-4 w-4" strokeWidth={1.65} />
          </button>
        ) : (
          <button
            type="button"
            disabled
            aria-label="右侧辅助面板"
            className="hidden size-7 shrink-0 cursor-default items-center justify-center rounded-[7px] text-ink4 opacity-60 lg:inline-flex"
          >
            <PanelRight className="h-4 w-4" strokeWidth={1.65} />
          </button>
        )}
      </div>
    </header>
  )
}

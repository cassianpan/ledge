import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Globe,
  Maximize2,
  Minimize2,
  PanelLeft,
  PanelRight,
  Pin,
  Plus,
  Sparkles,
  Terminal,
  Trash2,
  Wrench,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { DemoFileTypeIcon } from './DemoFileTypeIcon'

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
  // 右侧工作区：上下文栏与侧边浏览器多标签（W9、E4）
  rightPanel?: {
    open: boolean
    onToggle: () => void
  } | null
  browserDock?: {
    open: boolean
    terminalOpen?: boolean
    filePreview?: {
      name: string
      ext: 'ts' | 'sql'
      iconTone: 'fn' | 'kw'
      lineSuffix: string
    } | null
    genViewPreview?: {
      title: string
      revision?: number
    } | null
    expanded: boolean
    activeTabId: string
    tabs: readonly { id: string; title: string }[]
    onToggleOpen: () => void
    onOpenTerminal?: () => void
    onSelectTab: (id: string) => void
    onToggleExpand: () => void
    onClose: () => void
  } | null
}

// 全局 42px 顶栏（Layer 0 bg-side）：红黄绿灯 + 侧栏切换 + 声明式左槽 + 右侧工作区标签/步进/切换
export function DetailTopbar({
  sidebarOpen,
  onToggleSidebar,
  chatBreadcrumb,
  detailBreadcrumb,
  stepper,
  rightPanel,
  browserDock,
}: DetailTopbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [newMenuOpen, setNewMenuOpen] = useState(false)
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
      <div
        className={`h-full min-w-0 flex-1 items-center gap-1.5 pr-3 ${
          browserDock?.open && browserDock.expanded
            ? 'hidden'
            : browserDock?.open
              ? 'hidden lg:flex'
              : 'flex'
        }`}
      >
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
        ) : chatBreadcrumb && !(browserDock?.open && browserDock.expanded) ? (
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

      {/* 右端：#60 极简顶栏（[◫] 模式按钮 + 激活全称/非激活 28px 图标折叠标签 + [+] + 拖拽留白 + [⤢]） */}
      <div
        className={`flex h-full items-center justify-end gap-1 pr-3 ${
          browserDock?.open ? 'min-w-0 flex-1 lg:flex-initial' : 'shrink-0'
        }`}
      >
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

        {/* 最左固定上下文模式按钮 ◫（不是可关闭标签，无 ×） */}
        {rightPanel && (
          <button
            type="button"
            onClick={rightPanel.onToggle}
            aria-pressed={rightPanel.open}
            aria-label="切换上下文面板"
            title={rightPanel.open ? '收起或回到上一文档' : '上下文面板'}
            className={`hidden size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] transition-colors duration-120 lg:inline-flex ${
              rightPanel.open
                ? 'bg-side-active text-ink shadow-side-active'
                : 'text-ink3 hover:bg-hover'
            }`}
          >
            <PanelRight className="h-4 w-4" strokeWidth={1.65} />
          </button>
        )}

        {/* 文档标签区：激活标签展全称，非激活标签折为 28px 图标；[+ ▾] 支持新建网页或新建终端（#61） */}
        {browserDock?.open ? (
          <div className="flex min-w-0 flex-1 items-center gap-1 lg:flex-initial">
            <div className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {browserDock.genViewPreview ? (
                <div className="flex h-[28px] max-w-[220px] shrink-0 items-center gap-1.5 rounded-[7px] bg-side-active pr-1 pl-2 text-ink shadow-side-active transition-colors duration-120">
                  <Wrench className="h-3 w-3 shrink-0 text-ink4" strokeWidth={1.65} />
                  <span className="min-w-0 truncate text-[12.5px] leading-[1.35] font-medium tracking-[-0.01em] -translate-y-[0.5px]">
                    {browserDock.genViewPreview.title}
                  </span>
                  {browserDock.genViewPreview.revision && browserDock.genViewPreview.revision > 1 && (
                    <span className="tnum shrink-0 text-[11px] text-ink4">
                      v{browserDock.genViewPreview.revision}
                    </span>
                  )}
                  <button
                    type="button"
                    aria-label="关闭生成式视图"
                    onClick={browserDock.onClose}
                    className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-ink4 transition-colors duration-120 hover:bg-hover"
                  >
                    <X className="h-2.5 w-2.5" strokeWidth={1.8} />
                  </button>
                </div>
              ) : browserDock.filePreview ? (
                <div className="flex h-[28px] max-w-[210px] shrink-0 items-center gap-1.5 rounded-[7px] bg-side-active pr-1 pl-2 text-ink shadow-side-active transition-colors duration-120">
                  <DemoFileTypeIcon ext={browserDock.filePreview.ext} size={13} />
                  <span className="min-w-0 truncate text-[12.5px] leading-[1.35] font-medium tracking-[-0.01em] -translate-y-[0.5px]">
                    {browserDock.filePreview.name}
                  </span>
                  <span className="tnum shrink-0 text-[11px] text-ink4">
                    {browserDock.filePreview.lineSuffix}
                  </span>
                  <button
                    type="button"
                    aria-label="关闭文件预览"
                    onClick={browserDock.onClose}
                    className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-ink4 transition-colors duration-120 hover:bg-hover"
                  >
                    <X className="h-2.5 w-2.5" strokeWidth={1.8} />
                  </button>
                </div>
              ) : browserDock.terminalOpen ? (
                <div className="flex h-[28px] max-w-[180px] shrink-0 items-center gap-1 rounded-[7px] bg-side-active pr-1 pl-2 text-ink shadow-side-active transition-colors duration-120">
                  <Terminal className="h-3 w-3 shrink-0 text-ink4" strokeWidth={1.65} />
                  <span className="truncate text-[12.5px] leading-[1.35] font-medium tracking-[-0.01em] -translate-y-[0.5px]">
                    终端
                  </span>
                  <span className="truncate font-mono text-[11px] text-ink4">ledge-app</span>
                  <button
                    type="button"
                    aria-label="关闭终端"
                    onClick={browserDock.onClose}
                    className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-ink4 transition-colors duration-120 hover:bg-hover"
                  >
                    <X className="h-2.5 w-2.5" strokeWidth={1.8} />
                  </button>
                </div>
              ) : (
                browserDock.tabs.map((tab) => {
                  const active = browserDock.activeTabId === tab.id
                  const initial = tab.title.trim().charAt(0).toUpperCase()
                  if (!active) {
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        title={tab.title}
                        aria-label={tab.title}
                        onClick={() => browserDock.onSelectTab(tab.id)}
                        className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                      >
                        {initial && /[A-Z0-9]/.test(initial) ? (
                          <span className="inline-flex size-4 items-center justify-center rounded-[4px] bg-soft text-[10px] font-semibold text-ink2">
                            {initial}
                          </span>
                        ) : (
                          <Globe className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                        )}
                      </button>
                    )
                  }
                  return (
                    <div
                      key={tab.id}
                      className="flex h-[28px] max-w-[160px] shrink-0 items-center gap-1 rounded-[7px] bg-side-active pr-1 pl-2 text-ink shadow-side-active transition-colors duration-120"
                    >
                      <button
                        type="button"
                        onClick={() => browserDock.onSelectTab(tab.id)}
                        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left outline-none"
                      >
                        <Globe className="h-3 w-3 shrink-0 text-ink4" strokeWidth={1.65} />
                        <span className="min-w-0 flex-1 truncate text-[12.5px] leading-[1.35] font-medium tracking-[-0.01em] -translate-y-[0.5px]">
                          {tab.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label="关闭侧边浏览器"
                        onClick={browserDock.onClose}
                        className="flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[4px] text-ink4 transition-colors duration-120 hover:bg-hover"
                      >
                        <X className="h-2.5 w-2.5" strokeWidth={1.8} />
                      </button>
                    </div>
                  )
                })
              )}
            </div>
            <div className="relative">
              <button
                type="button"
                onClick={() => setNewMenuOpen((v) => !v)}
                aria-label="新建标签页"
                title="新建网页或终端"
                className="inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-[7px] px-1.5 text-ink3 transition-colors duration-120 hover:bg-hover"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                <ChevronDown className="h-2.5 w-2.5 text-ink4" strokeWidth={1.75} />
              </button>
              {newMenuOpen && (
                <>
                  <div
                    aria-hidden="true"
                    onClick={() => setNewMenuOpen(false)}
                    className="fixed inset-0 z-10"
                  />
                  <div
                    role="menu"
                    className="panel-fade-in absolute top-full right-0 z-20 mt-1 flex w-[156px] flex-col gap-0.5 rounded-[10px] bg-bg p-1 text-ui shadow-pop"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setNewMenuOpen(false)
                        browserDock.onToggleOpen()
                      }}
                      className="flex h-7 w-full cursor-pointer items-center justify-between rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Globe className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                        <span>新建网页</span>
                      </span>
                      <span className="text-micro text-ink4">⌘T</span>
                    </button>
                    {browserDock.onOpenTerminal && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setNewMenuOpen(false)
                          browserDock.onOpenTerminal?.()
                        }}
                        className="flex h-7 w-full cursor-pointer items-center justify-between rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Terminal className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                          <span>新建终端</span>
                        </span>
                        <span className="text-micro text-ink4">⌘J</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="min-w-6 flex-1" aria-hidden="true" />
            <button
              type="button"
              onClick={browserDock.onToggleExpand}
              aria-label={browserDock.expanded ? '还原分栏' : '展开全宽'}
              title={browserDock.expanded ? '还原分栏' : '展开全宽'}
              className="hidden size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover lg:inline-flex"
            >
              {browserDock.expanded ? (
                <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.65} />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.65} />
              )}
            </button>
          </div>
        ) : (
          browserDock && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNewMenuOpen((v) => !v)}
                aria-pressed={false}
                aria-label="新建标签页"
                title="新建网页或终端"
                className="inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-[7px] px-1.5 text-ink3 transition-colors duration-120 hover:bg-hover"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
                <ChevronDown className="h-2.5 w-2.5 text-ink4" strokeWidth={1.75} />
              </button>
              {newMenuOpen && (
                <>
                  <div
                    aria-hidden="true"
                    onClick={() => setNewMenuOpen(false)}
                    className="fixed inset-0 z-10"
                  />
                  <div
                    role="menu"
                    className="panel-fade-in absolute top-full right-0 z-20 mt-1 flex w-[156px] flex-col gap-0.5 rounded-[10px] bg-bg p-1 text-ui shadow-pop"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setNewMenuOpen(false)
                        browserDock.onToggleOpen()
                      }}
                      className="flex h-7 w-full cursor-pointer items-center justify-between rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Globe className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                        <span>新建网页</span>
                      </span>
                      <span className="text-micro text-ink4">⌘T</span>
                    </button>
                    {browserDock.onOpenTerminal && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setNewMenuOpen(false)
                          browserDock.onOpenTerminal?.()
                        }}
                        className="flex h-7 w-full cursor-pointer items-center justify-between rounded-[6px] px-2 text-left text-ink transition-colors duration-120 hover:bg-hover"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Terminal className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                          <span>新建终端</span>
                        </span>
                        <span className="text-micro text-ink4">⌘J</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )
        )}
      </div>
    </header>
  )
}

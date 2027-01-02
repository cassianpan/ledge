import { Folder, Search, Terminal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export interface TerminalDockPreviewProps {
  expanded: boolean
  onQuoteToChat?: (quote: { command: string; output: string }) => void
  onClose?: () => void
}

type TerminalDemoLine =
  | { id: string; kind: 'cmd'; cmd: string; fullText: string }
  | { id: string; kind: 'ok'; label: string; timing: string; fullText: string }
  | {
      id: string
      kind: 'summary'
      pass: string
      rest: string
      timing: string
      fullText: string
    }

const DEMO_LINES: readonly TerminalDemoLine[] = [
  {
    id: 'cmd-test',
    kind: 'cmd',
    cmd: 'bun test src/terminal',
    fullText: '~/project/ledge-app (main) $ bun test src/terminal',
  },
  {
    id: 'ok-env',
    kind: 'ok',
    label: 'T1 PTY 环境脱敏（D36） · 剥离全部 LEDGE_* 内部变量',
    timing: '[0.16ms]',
    fullText: '✓ T1 PTY 环境脱敏（D36） · 剥离全部 LEDGE_* 内部变量 [0.16ms]',
  },
  {
    id: 'ok-backpressure',
    kind: 'ok',
    label: 'T1 高/低水位背压与 256 KiB 安全边界回放',
    timing: '[1.51ms]',
    fullText: '✓ T1 高/低水位背压与 256 KiB 安全边界回放 [1.51ms]',
  },
  {
    id: 'ok-theme',
    kind: 'ok',
    label: 'T3 四组合 --term-* 令牌与聚焦/失焦光标切换',
    timing: '[0.08ms]',
    fullText: '✓ T3 四组合 --term-* 令牌与聚焦/失焦光标切换 [0.08ms]',
  },
  {
    id: 'ok-run',
    kind: 'ok',
    label: 'T6 Shell 代码块一键执行与高危命令失败闭合',
    timing: '[1.69ms]',
    fullText: '✓ T6 Shell 代码块一键执行与高危命令失败闭合 [1.69ms]',
  },
  {
    id: 'summary',
    kind: 'summary',
    pass: '24 pass',
    rest: '· 0 fail · 192 expect() calls',
    timing: '[128ms]',
    fullText: '24 pass · 0 fail · 192 expect() calls [128ms]',
  },
]

const DEMO_CWD = '~/project/ledge-app'

// 官网互动预览：右侧工作区内嵌交互式终端（微沉降圆角凹槽 + 细竖线聚焦/失焦光标 + 底部状态快捷微条，D70）
export function TerminalDockPreview({
  expanded,
  onQuoteToChat,
  onClose,
}: TerminalDockPreviewProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [canvasFocused, setCanvasFocused] = useState(true)
  const [query, setQuery] = useState('')
  const [cleared, setCleared] = useState(false)
  const [quoted, setQuoted] = useState(false)
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  const quoteTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (quoteTimerRef.current !== null) {
        window.clearTimeout(quoteTimerRef.current)
      }
    }
  }, [])

  const activeLines = cleared ? [] : DEMO_LINES
  const trimmedQuery = query.trim().toLowerCase()
  const visibleLines =
    searchOpen && trimmedQuery
      ? activeLines.filter((line) => line.fullText.toLowerCase().includes(trimmedQuery))
      : activeLines
  const effectiveFocused = canvasFocused && !searchFocused

  function closeSearch() {
    setSearchOpen(false)
    setQuery('')
    setSearchFocused(false)
    setCanvasFocused(true)
  }

  function toggleSearch() {
    if (searchOpen) {
      closeSearch()
      return
    }
    setSearchOpen(true)
    setSearchFocused(true)
    window.requestAnimationFrame(() => searchInputRef.current?.focus())
  }

  function handleClearToggle() {
    if (cleared) {
      setCleared(false)
      setCanvasFocused(true)
      setSearchFocused(false)
      return
    }
    setCleared(true)
    setQuery('')
    setCanvasFocused(true)
    setSearchFocused(false)
  }

  function handleQuote() {
    const output = (cleared ? DEMO_LINES : activeLines)
      .slice(1)
      .map((line) => line.fullText)
      .join('\n')
    onQuoteToChat?.({
      command: 'bun test src/terminal',
      output,
    })
    setQuoted(true)
    if (quoteTimerRef.current !== null) {
      window.clearTimeout(quoteTimerRef.current)
    }
    quoteTimerRef.current = window.setTimeout(() => setQuoted(false), 1800)
  }

  return (
    <aside
      aria-label="应用内终端预览"
      data-terminal-view="true"
      data-terminal-focused={effectiveFocused ? 'true' : 'false'}
      className={`flex min-h-0 flex-col border-l border-line bg-bg ${
        expanded ? 'min-w-0 flex-1' : 'w-full shrink-0 lg:w-[460px]'
      }`}
    >
      {/* 顶部 32px 单行轻标题条（点击可切换画布失焦态，展示 1px 静态失焦光标） */}
      <div
        onClick={() => {
          setCanvasFocused(false)
          setSearchFocused(false)
        }}
        className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-line px-3 text-meta text-ink3 select-none"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <Terminal className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
          <span className="font-medium text-ink">终端</span>
          <span className="truncate font-mono text-micro text-ink4">ledge-app</span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClose()
            }}
            aria-label="关闭终端"
            className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        )}
      </div>

      {/* 主体：p-3 呼吸边距包裹内嵌圆角微沉降凹槽画布 */}
      <div className="flex min-h-0 flex-1 flex-col p-3">
        <div className="terminal-card-container relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] border border-line bg-term-bg text-term-fg">
          {/* 卡片内右上角纯 shadow-pop 悬浮查找轻卡 */}
          {searchOpen && (
            <div
              role="search"
              aria-label="在终端中查找"
              className="float-card-enter absolute top-2 right-2 z-10 flex w-[236px] max-w-[calc(100%-16px)] items-center gap-1 rounded-[10px] bg-bg p-1 shadow-pop"
            >
              <Search className="ml-1.5 h-3.5 w-3.5 shrink-0 text-ink4" strokeWidth={1.65} />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    e.preventDefault()
                    e.stopPropagation()
                    closeSearch()
                  }
                }}
                placeholder="过滤终端输出…"
                aria-label="过滤终端输出"
                className="h-6 min-w-0 flex-1 rounded-[6px] bg-transparent px-1 text-meta text-ink outline-none placeholder:text-ink4"
              />
              {trimmedQuery && (
                <span className="tnum shrink-0 px-1 text-micro text-ink4">
                  {visibleLines.length}/{activeLines.length}
                </span>
              )}
              <button
                type="button"
                onClick={closeSearch}
                aria-label="关闭查找"
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.65} />
              </button>
            </div>
          )}

          {/* 终端输出正文区（对称呼吸留白 + 12.5px / 1.52 排版） */}
          <div
            onClick={() => {
              setCanvasFocused(true)
              setSearchFocused(false)
            }}
            className="flex min-h-0 flex-1 cursor-text flex-col overflow-auto px-3.5 pt-3 pb-2 font-mono text-[12.5px] leading-[1.52]"
          >
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {visibleLines.map((line) => (
                <div key={line.id} className="whitespace-pre-wrap break-words">
                  {line.kind === 'cmd' ? (
                    <>
                      <span style={{ color: 'var(--term-cyan)' }}>{DEMO_CWD}</span>{' '}
                      <span style={{ color: 'var(--term-bright-black)' }}>(main) $</span>{' '}
                      <span style={{ color: 'var(--term-fg)' }}>{line.cmd}</span>
                    </>
                  ) : line.kind === 'ok' ? (
                    <>
                      <span style={{ color: 'var(--term-green)' }}>✓</span>{' '}
                      <span style={{ color: 'var(--term-fg)' }}>{line.label}</span>{' '}
                      <span style={{ color: 'var(--term-bright-black)' }}>{line.timing}</span>
                    </>
                  ) : (
                    <>
                      <span style={{ color: 'var(--term-green)' }}>{line.pass}</span>{' '}
                      <span style={{ color: 'var(--term-white)' }}>{line.rest}</span>{' '}
                      <span style={{ color: 'var(--term-bright-black)' }}>{line.timing}</span>
                    </>
                  )}
                </div>
              ))}
              {searchOpen && trimmedQuery && visibleLines.length === 0 && (
                <div style={{ color: 'var(--term-bright-black)' }}>未找到匹配输出</div>
              )}
              <div className="mt-1 flex items-center gap-1.5">
                <span style={{ color: 'var(--term-cyan)' }}>{DEMO_CWD}</span>
                <span style={{ color: 'var(--term-bright-black)' }}>(main) $</span>
                <span
                  aria-hidden="true"
                  data-terminal-cursor={effectiveFocused ? 'focused' : 'inactive'}
                  style={{
                    background: effectiveFocused
                      ? 'var(--term-cursor)'
                      : 'var(--term-cursor-inactive)',
                  }}
                  className={
                    effectiveFocused
                      ? 'inline-block h-4 w-[2px] shrink-0 animate-pulse'
                      : 'inline-block h-4 w-px shrink-0'
                  }
                />
              </div>
            </div>
          </div>

          {/* 极轻底部同底状态与快捷微条（零实心主按钮，悬停仅 hover:bg-hover） */}
          <div
            data-terminal-footer="true"
            className="flex h-7 shrink-0 items-center justify-between gap-2 border-t border-rc-line px-3 text-micro text-ink3 select-none"
          >
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <Folder className="h-3 w-3 shrink-0 text-ink4" strokeWidth={1.65} />
              <span className="truncate font-mono text-micro text-ink3" title={DEMO_CWD}>
                {DEMO_CWD}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={toggleSearch}
                aria-label="在终端中查找"
                aria-pressed={searchOpen}
                className={`inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 text-micro transition-colors duration-120 ${
                  searchOpen ? 'bg-sel font-medium text-ink' : 'text-ink3 hover:bg-hover'
                }`}
              >
                <span>查找</span>
                <span className="terminal-kbd-hint font-sans text-[10px] text-ink4">⌘F</span>
              </button>
              <button
                type="button"
                onClick={handleClearToggle}
                aria-label={cleared ? '恢复示例输出' : '清空终端屏幕'}
                className="inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
              >
                <span>{cleared ? '恢复示例' : '清屏'}</span>
                {!cleared && (
                  <span className="terminal-kbd-hint font-sans text-[10px] text-ink4">⌘K</span>
                )}
              </button>
              <button
                type="button"
                onClick={handleQuote}
                aria-label="引用终端输出到对话"
                className={`inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 text-micro transition-colors duration-120 ${
                  quoted ? 'bg-sel font-medium text-ink' : 'text-ink3 hover:bg-hover'
                }`}
              >
                <span>{quoted ? '已引用' : '引用到对话'}</span>
                {!quoted && (
                  <span className="terminal-kbd-hint font-sans text-[10px] text-ink4">⌘⇧L</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

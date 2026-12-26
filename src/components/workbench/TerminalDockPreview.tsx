import { Quote, Search, Terminal, X } from 'lucide-react'
import { useState } from 'react'

export interface TerminalDockPreviewProps {
  expanded: boolean
  onQuoteToChat?: (quote: { command: string; output: string }) => void
  onClose?: () => void
}

const DEMO_LINES = [
  { kind: 'cmd', text: '~/project/ledge-app (main) $ bun test src/terminal' },
  { kind: 'ok', text: '✓ T1 PTY 环境脱敏（D36） · 剥离全部 LEDGE_* 内部变量 [0.16ms]' },
  { kind: 'ok', text: '✓ T1 高/低水位背压与 256 KiB 安全边界回放 [1.51ms]' },
  { kind: 'ok', text: '✓ T3 四组合 --term-* 令牌与 OSC 133 状态槽 [0.08ms]' },
  { kind: 'ok', text: '✓ T6 Shell 代码块一键执行与高危命令失败闭合 [1.69ms]' },
  { kind: 'dim', text: ' 24 pass · 0 fail · 192 expect() calls [128ms]' },
] as const

// 官网互动预览：右侧工作区内嵌交互式终端（与主仓 CC 极简风 + --term-* 四组合令牌一致，D70）
export function TerminalDockPreview({
  expanded,
  onQuoteToChat,
  onClose,
}: TerminalDockPreviewProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [quoted, setQuoted] = useState(false)

  const visibleLines =
    searchOpen && query.trim()
      ? DEMO_LINES.filter((l) => l.text.toLowerCase().includes(query.trim().toLowerCase()))
      : DEMO_LINES

  return (
    <aside
      aria-label="应用内终端预览"
      style={{ background: 'var(--term-bg)', color: 'var(--term-fg)' }}
      className={`flex min-h-0 flex-col border-l border-line ${
        expanded ? 'min-w-0 flex-1' : 'w-full shrink-0 lg:w-[460px]'
      }`}
    >
      <div className="flex h-8 shrink-0 items-center justify-between gap-2 border-b border-line px-3 text-meta text-ink3 select-none">
        <div className="flex min-w-0 items-center gap-1.5">
          <Terminal className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
          <span className="font-medium text-ink">终端</span>
          <span className="truncate font-mono text-micro text-ink4">ledge-app</span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="在终端中查找"
            title="查找 (⌘F)"
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <Search className="h-3 w-3" strokeWidth={1.65} />
          </button>
          {onQuoteToChat && (
            <button
              type="button"
              onClick={() => {
                onQuoteToChat({
                  command: 'bun test src/terminal',
                  output: DEMO_LINES.slice(1).map((l) => l.text).join('\n'),
                })
                setQuoted(true)
              }}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-1.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
            >
              <Quote className="h-3 w-3 text-ink3" strokeWidth={1.65} />
              <span>{quoted ? '已附带' : '附带到对话'}</span>
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭终端"
              className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.65} />
            </button>
          )}
        </div>
      </div>

      {searchOpen && (
        <div className="flex shrink-0 items-center gap-2 border-b border-line bg-surface-subtle px-3 py-1.5 text-meta">
          <Search className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="过滤终端输出行…"
            className="min-w-0 flex-1 bg-transparent text-meta text-ink outline-none placeholder:text-ink4"
          />
        </div>
      )}

      <div className="flex min-h-0 flex-1 overflow-auto px-2 py-3 font-mono text-[12px] leading-[1.6]">
        {/* 左侧 12px OSC 133 状态槽 */}
        <div aria-hidden="true" className="flex w-3 shrink-0 flex-col items-center pt-1.5">
          <span className="size-1.5 rounded-full bg-line2" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {visibleLines.map((line, i) => (
            <div
              key={`${i}-${line.text}`}
              style={{
                color:
                  line.kind === 'ok'
                    ? 'var(--term-green)'
                    : line.kind === 'dim'
                      ? 'var(--term-white)'
                      : 'var(--term-fg)',
              }}
              className="whitespace-pre-wrap break-all"
            >
              {line.text}
            </div>
          ))}
          <div className="mt-1 flex items-center gap-1.5 text-ink3">
            <span>~/project/ledge-app (main) $</span>
            <span
              aria-hidden="true"
              style={{ background: 'var(--term-cursor)' }}
              className="inline-block h-3.5 w-1.5 animate-pulse"
            />
          </div>
        </div>
      </div>
    </aside>
  )
}

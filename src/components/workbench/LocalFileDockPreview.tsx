import { FolderOpen, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { DemoLocalFileItem, DemoLocalFileToken } from './data'
import { DemoFileTypeIcon } from './DemoFileTypeIcon'
import { CopyIconButton } from './primitives'

const TOKEN_CLASSES: Record<NonNullable<DemoLocalFileToken['kind']>, string> = {
  kw: 'text-syn-kw',
  str: 'text-syn-str',
  fn: 'text-syn-fn',
  num: 'text-syn-num',
  com: 'text-syn-com',
}

// 右侧工作区只读本机文件预览视图（D56、D59、D78.1）：
// 单层极简文件头（无双色重顶栏，仅用 1px 底线分隔）+ 单底色软凹槽代码视图 + select-none 行号与目标行 bg-hl 高亮
export function LocalFileDockPreview({
  file,
  expanded,
  onClose,
}: {
  file: DemoLocalFileItem
  expanded: boolean
  onClose: () => void
}) {
  const highlightRef = useRef<HTMLDivElement | null>(null)
  const revealTimerRef = useRef<number | null>(null)
  const [revealNotice, setRevealNotice] = useState(false)

  useEffect(() => {
    return () => {
      if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current)
    }
  }, [])

  useEffect(() => {
    setRevealNotice(false)
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    highlightRef.current?.scrollIntoView?.({
      block: 'center',
      behavior: reduced ? 'auto' : 'smooth',
    })
  }, [file.id, file.lineStart, file.lineEnd])

  const plainContent = file.lines.map((tokens) => tokens.map((t) => t.text).join('')).join('\n')

  return (
    <aside
      aria-label={`只读文件预览：${file.name}`}
      className={`panel-fade-in flex min-h-0 flex-col border-l border-line bg-bg ${
        expanded ? 'min-w-0 flex-1' : 'w-full shrink-0 lg:w-[440px]'
      }`}
    >
      {/* 单层极简文件头 */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <DemoFileTypeIcon ext={file.ext} size={15} />
          <div className="min-w-0">
            <div className="truncate text-ui font-medium text-ink">{file.name}</div>
            <div className="tnum truncate font-mono text-micro text-ink4">
              {file.displayPath} · {file.sizeText}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {revealNotice && (
            <span className="text-micro text-ink3">已定位 Finder</span>
          )}
          <button
            type="button"
            aria-label="在 Finder 中显示"
            title="在 Finder 中显示"
            onClick={() => {
              setRevealNotice(true)
              if (revealTimerRef.current !== null) window.clearTimeout(revealTimerRef.current)
              revealTimerRef.current = window.setTimeout(() => {
                setRevealNotice(false)
                revealTimerRef.current = null
              }, 1600)
            }}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <CopyIconButton text={plainContent} label="复制内容" size="sm" />
          <button
            type="button"
            aria-label="关闭文件预览"
            title="关闭预览"
            onClick={onClose}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        </div>
      </div>

      {/* 只读代码主体：单底色 bg-rc-well + scroll-fade-x + select-none 行号 + 目标行 bg-hl 高亮 */}
      <div className="scroll-fade-y min-h-0 flex-1 overflow-y-auto px-3.5 py-3">
        <div className="scroll-fade-x overflow-x-auto rounded-[10px] bg-rc-well py-2 font-mono text-[12px] leading-[1.6]">
          {file.lines.map((tokens, idx) => {
            const lineNo = idx + 1
            const highlighted = lineNo >= file.lineStart && lineNo <= file.lineEnd
            const isFirstHighlight = lineNo === file.lineStart
            return (
              <div
                key={lineNo}
                ref={isFirstHighlight ? highlightRef : undefined}
                data-line-number={lineNo}
                data-highlighted={highlighted ? 'true' : undefined}
                className={`flex min-w-max items-baseline px-3 ${highlighted ? 'bg-hl' : ''}`}
              >
                <span
                  aria-hidden="true"
                  data-copy-ignore="true"
                  className="tnum mr-3 w-6 shrink-0 text-right text-[11px] text-ink4 select-none"
                >
                  {lineNo}
                </span>
                <span className="whitespace-pre text-ink2">
                  {tokens.length === 0
                    ? ' '
                    : tokens.map((tok, tIdx) =>
                        tok.kind ? (
                          <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                            {tok.text}
                          </span>
                        ) : (
                          <span key={tIdx}>{tok.text}</span>
                        ),
                      )}
                </span>
              </div>
            )
          })}
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2 px-1 text-micro text-ink4">
          <span>只读预览 · 已校验本机可信目录</span>
          <span className="tnum">共 {file.lines.length} 行</span>
        </div>
      </div>
    </aside>
  )
}

import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Download,
  FileCode2,
  FolderOpen,
  Image as ImageIcon,
  ImagePlus,
  Info,
  Maximize2,
  Minus,
  Plus,
  ShieldAlert,
  Terminal,
  X,
} from 'lucide-react'
import { useId, useState } from 'react'
import type { DemoStreamImageItem } from './data'
import { CopyIconButton } from './primitives'

// 1. 可折叠只读终端块：单底色凹槽，展开以 1px border-rc-line 分隔，不提供复制按钮
export function RichTerminalPreview({
  command,
  output,
  summary = '已完成',
  duration = '1.4s',
  defaultOpen = false,
}: {
  command: string
  output: string
  summary?: string
  duration?: string
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  const parts = command.split(' ')
  const lines = output.split('\n')

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-rc-well font-mono text-[11.5px] leading-[1.6] text-ink2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-3 py-2 text-left transition-colors duration-120 hover:bg-hover"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
          <Terminal className="h-[13px] w-[13px] shrink-0 text-ink4" strokeWidth={1.65} />
          <code className="min-w-0 truncate font-mono">
            {parts.map((part, idx) => {
              const cls =
                idx === 0
                  ? 'font-semibold text-ink'
                  : part.startsWith('-')
                    ? 'text-syn-fn'
                    : 'text-ink2'
              return (
                <span key={`${idx}-${part}`} className={cls}>
                  {idx > 0 ? ' ' : ''}
                  {part}
                </span>
              )
            })}
          </code>
        </span>
        <span className="tnum flex shrink-0 items-center gap-1.5 font-sans text-micro text-ink4">
          <span className="text-ink3">
            {summary} · {duration}
          </span>
          {open ? (
            <ChevronUp className="h-[13px] w-[13px] text-ink4" strokeWidth={1.65} />
          ) : (
            <ChevronRight className="h-[13px] w-[13px] text-ink4" strokeWidth={1.65} />
          )}
        </span>
      </button>
      {open && (
        <pre className="m-0 overflow-x-auto border-t border-rc-line px-3 py-2.5 font-mono whitespace-pre text-ink2">
          {lines.map((line, i) => {
            const trimmed = line.trimStart()
            const lead = trimmed.charAt(0)
            if (lead === '✓' || lead === '✗') {
              const indent = line.slice(0, line.length - trimmed.length)
              return (
                <div key={`${i}-${line}`} className="min-h-[1.6em]">
                  {indent}
                  <span className={lead === '✓' ? 'font-semibold text-ok' : 'font-semibold text-danger'}>
                    {lead}
                  </span>
                  {trimmed.slice(1)}
                </div>
              )
            }
            return (
              <div key={`${i}-${line}`} className="min-h-[1.6em]">
                {line}
              </div>
            )
          })}
        </pre>
      )}
    </div>
  )
}

export interface CodeLineToken {
  text: string
  kind?: 'kw' | 'str' | 'fn' | 'num' | 'com'
}

const SYNTAX_CLASSES: Record<NonNullable<CodeLineToken['kind']>, string> = {
  kw: 'text-syn-kw',
  str: 'text-syn-str',
  fn: 'text-syn-fn',
  num: 'text-syn-num',
  com: 'text-syn-com',
}

// 2. 轻标题代码凹槽：单底色 bg-rc-well + 1px border-rc-line + 纯图标复制
export function RichCodePreview({
  title,
  lang,
  lines,
}: {
  title: string
  lang: string
  lines: readonly (readonly CodeLineToken[])[]
}) {
  const plain = lines.map((line) => line.map((t) => t.text).join('')).join('\n')

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-rc-well font-mono text-[11.5px] leading-[1.62] text-ink2">
      <div className="flex items-center justify-between gap-2 border-b border-rc-line py-1.5 pr-2 pl-3.5 text-micro text-ink3">
        <span className="flex min-w-0 items-center gap-2">
          <FileCode2 className="h-[13px] w-[13px] shrink-0 text-ink4" strokeWidth={1.65} />
          <span className="truncate font-medium text-ink2">{title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          <span className="text-[10px] text-ink4 select-none">{lang}</span>
          <CopyIconButton text={plain} size="sm" label="复制代码" />
        </span>
      </div>
      <pre className="m-0 overflow-x-auto px-3.5 pt-[9px] pb-2.5 font-mono">
        <code>
          {lines.map((tokens, lineIdx) => (
            <span key={lineIdx} className="block min-h-[1.62em]">
              {tokens.map((tok, tokIdx) =>
                tok.kind ? (
                  <span key={tokIdx} className={SYNTAX_CLASSES[tok.kind]}>
                    {tok.text}
                  </span>
                ) : (
                  <span key={tokIdx}>{tok.text}</span>
                ),
              )}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}

export interface DiffLineItem {
  kind: 'hunk' | 'ctx' | 'del' | 'add'
  text: string
}

// 3. 轻标题 Diff 凹槽：单底色 bg-rc-well + 1px border-rc-line + 柔底增删行 + 纯图标复制
export function RichDiffPreview({
  title,
  lines,
}: {
  title: string
  lines: readonly DiffLineItem[]
}) {
  const additions = lines.filter((l) => l.kind === 'add').length
  const deletions = lines.filter((l) => l.kind === 'del').length
  const plain = lines
    .map((l) =>
      l.kind === 'add' ? `+${l.text}` : l.kind === 'del' ? `-${l.text}` : l.kind === 'ctx' ? ` ${l.text}` : l.text,
    )
    .join('\n')

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-rc-well font-mono text-[11.5px] leading-[1.62]">
      <div className="flex items-center justify-between gap-2 border-b border-rc-line py-1.5 pr-2 pl-3.5 text-micro text-ink3">
        <span className="flex min-w-0 items-center gap-2">
          <FileCode2 className="h-[13px] w-[13px] shrink-0 text-ink4" strokeWidth={1.65} />
          <span className="truncate font-medium text-ink2">{title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="tnum inline-flex items-center gap-1.5 font-sans text-micro">
            {additions > 0 && <span className="text-ok">+{additions}</span>}
            {deletions > 0 && <span className="text-danger">-{deletions}</span>}
          </span>
          <CopyIconButton text={plain} size="sm" label="复制变更" />
        </span>
      </div>
      <div className="overflow-x-auto py-[5px]">
        {lines.map((line, idx) => {
          const rowCls =
            line.kind === 'add'
              ? 'bg-diff-add-bg text-ink'
              : line.kind === 'del'
                ? 'bg-diff-del-bg text-ink2'
                : line.kind === 'hunk'
                  ? 'text-ink4'
                  : 'text-ink3'
          const mark = line.kind === 'add' ? '+' : line.kind === 'del' ? '-' : ''
          const markCls = line.kind === 'add' ? 'text-ok' : line.kind === 'del' ? 'text-danger' : ''
          return (
            <div
              key={`${idx}-${line.text}`}
              className={`grid grid-cols-[24px_minmax(0,1fr)] py-px pr-3.5 pl-2 whitespace-pre ${rowCls}`}
            >
              <span aria-hidden="true" className={`text-center font-semibold select-none ${markCls}`}>
                {mark}
              </span>
              <span className="min-h-[1.62em]">{line.text}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

interface FlowNodeSpec {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
  terminal?: boolean
  round?: boolean
}

interface FlowEdgeSpec {
  from: string
  to: string
  label?: string
}

const FLOW_NODES: readonly FlowNodeSpec[] = [
  { id: 'q', label: '查询输入', x: 16, y: 40, w: 86, h: 34, terminal: true, round: true },
  { id: 'fts', label: 'FTS5 关键词', x: 146, y: 14, w: 108, h: 34 },
  { id: 'vec', label: 'sqlite-vec 向量', x: 146, y: 66, w: 108, h: 34 },
  { id: 'rrf', label: 'RRF 融合排序', x: 298, y: 40, w: 108, h: 34 },
  { id: 'ctx', label: '尾部注入', x: 446, y: 40, w: 86, h: 34, terminal: true, round: true },
]

const FLOW_EDGES: readonly FlowEdgeSpec[] = [
  { from: 'q', to: 'fts' },
  { from: 'q', to: 'vec' },
  { from: 'fts', to: 'rrf' },
  { from: 'vec', to: 'rrf' },
  { from: 'rrf', to: 'ctx', label: 'Top-5' },
]

const FLOW_MERMAID_SOURCE = `flowchart LR
  q([查询输入]) --> fts[FTS5 关键词]
  q --> vec[sqlite-vec 向量]
  fts --> rrf[RRF 融合排序]
  vec --> rrf
  rrf -->|Top-5| ctx([尾部注入])`

function FlowchartSvg({ title, expanded = false }: { title: string; expanded?: boolean }) {
  const rawId = useId()
  const markerId = `flow-${rawId.replace(/[^A-Za-z0-9_-]/g, '')}`
  const nodeMap = new Map(FLOW_NODES.map((n) => [n.id, n]))
  const width = 548
  const height = 114

  return (
    <svg
      role="img"
      aria-label={title}
      viewBox={`0 0 ${width} ${height}`}
      width={expanded ? Math.round(width * 1.2) : width}
      height={expanded ? Math.round(height * 1.2) : height}
      className={expanded ? 'mx-auto block shrink-0' : 'mx-auto block h-auto max-w-full'}
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX={8}
          refY={5}
          markerWidth={6}
          markerHeight={6}
          orient="auto-start-reverse"
        >
          <polygon points="0,1.5 8.5,5 0,8.5" className="fill-ink4" />
        </marker>
      </defs>

      {FLOW_EDGES.map((edge) => {
        const from = nodeMap.get(edge.from)
        const to = nodeMap.get(edge.to)
        if (!from || !to) return null
        const x1 = from.x + from.w
        const y1 = from.y + from.h / 2
        const x2 = to.x - 2
        const y2 = to.y + to.h / 2
        const dx = Math.max(18, (x2 - x1) * 0.48)
        const d =
          Math.abs(y1 - y2) < 1
            ? ['M', x1, y1, 'L', x2, y2].join(' ')
            : ['M', x1, y1, 'C', x1 + dx, y1, x2 - dx, y2, x2, y2].join(' ')
        const midX = (x1 + x2) / 2
        const midY = (y1 + y2) / 2
        return (
          <g key={`${edge.from}-${edge.to}`}>
            <path
              d={d}
              className="fill-none stroke-ink4"
              strokeWidth={1.15}
              markerEnd={`url(#${markerId})`}
            />
            {edge.label && (
              <g>
                <rect
                  x={midX - 19}
                  y={midY - 9}
                  width={38}
                  height={18}
                  rx={4}
                  className="fill-rc-well"
                />
                <text
                  x={midX}
                  y={midY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={10}
                  className="fill-ink3"
                >
                  {edge.label}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {FLOW_NODES.map((node) => (
        <g key={node.id}>
          <rect
            x={node.x}
            y={node.y}
            width={node.w}
            height={node.h}
            rx={node.round ? Math.round(node.h / 2) : 8}
            className={`${node.terminal ? 'fill-soft' : 'fill-surface'} stroke-line2`}
            strokeWidth={1}
          />
          <text
            x={node.x + node.w / 2}
            y={node.y + node.h / 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11.5}
            fontWeight={node.terminal ? 500 : 400}
            className="fill-ink"
          >
            {node.label}
          </text>
        </g>
      ))}
    </svg>
  )
}

// 4. 简约流程图凹槽：支持复制源码与放大弹窗查看
export function RichFlowchartPreview({ title = '混合检索召回链路' }: { title?: string }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-rc-well">
      <div className="flex items-center justify-between gap-2.5 pt-[9px] pr-2.5 pl-3.5 text-[11.5px] font-medium text-ink3">
        <span className="min-w-0 truncate">{title}</span>
        <div className="flex shrink-0 items-center gap-0.5">
          <CopyIconButton text={FLOW_MERMAID_SOURCE} size="sm" label="复制源码" />
          <button
            type="button"
            aria-label="放大查看流程图"
            title="放大查看"
            onClick={() => setExpanded(true)}
            className="ui-pressable inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-transparent text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <Maximize2 className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
        </div>
      </div>
      <div className="overflow-x-auto px-3.5 pt-1.5 pb-3">
        <FlowchartSvg title={title} />
      </div>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="panel-fade-in flex max-h-[82vh] w-[min(92vw,760px)] flex-col overflow-hidden rounded-[14px] bg-bg shadow-pop"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <span className="truncate text-ui font-medium text-ink">{title}</span>
              <div className="flex items-center gap-1">
                <CopyIconButton text={FLOW_MERMAID_SOURCE} size="sm" label="复制源码" />
                <button
                  type="button"
                  aria-label="关闭流程图预览"
                  onClick={() => setExpanded(false)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.65} />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-rc-well p-6">
              <FlowchartSvg title={title} expanded />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export interface BarChartRowSpec {
  label: string
  values: readonly number[]
  displayValue: string
}

const BAR_SERIES_COLORS = ['bg-ctx-messages', 'bg-ctx-mcp', 'bg-ctx-builtin'] as const

// 5. 纯 DOM Flexbox 横向柱图（零 SVG）：7px 细胶囊条 + 右上角图例
export function RichBarChartPreview({
  title,
  series,
  rows,
}: {
  title: string
  series: readonly string[]
  rows: readonly BarChartRowSpec[]
}) {
  const maxTotal = Math.max(
    1,
    ...rows.map((row) => row.values.reduce((acc, v) => acc + v, 0)),
  )

  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-[9px] pr-3.5 pb-0.5 pl-3.5 text-[11.5px] font-medium text-ink3">
        <span className="min-w-0 truncate">{title}</span>
        {series.length > 0 && (
          <div className="ml-auto flex flex-wrap items-center gap-[11px] text-micro font-normal text-ink3">
            {series.map((name, idx) => (
              <span key={name} className="inline-flex items-center gap-1.5">
                <span
                  className={`size-[7px] shrink-0 rounded-[2px] ${
                    BAR_SERIES_COLORS[idx % BAR_SERIES_COLORS.length]
                  }`}
                />
                <span>{name}</span>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 px-3.5 pt-2.5 pb-3.5">
        {rows.map((row) => {
          const visible = row.values
            .map((v, idx) => ({ v, idx }))
            .filter((seg) => seg.v > 0)
          return (
            <div key={row.label} className="flex items-center gap-2.5 text-[11.5px]">
              <span className="w-[88px] shrink-0 truncate text-ink2">{row.label}</span>
              <div className="flex h-[7px] min-w-0 flex-1 overflow-hidden rounded-full bg-rc-head">
                {visible.map((seg, i) => {
                  const pct = Math.min(100, Number(((seg.v / maxTotal) * 100).toFixed(2)))
                  const cls = BAR_SERIES_COLORS[seg.idx % BAR_SERIES_COLORS.length]
                  const round = `${i === 0 ? 'rounded-l-full' : ''} ${
                    i === visible.length - 1 ? 'rounded-r-full' : ''
                  }`
                  return (
                    <div
                      key={seg.idx}
                      className={`h-full shrink-0 ${cls} ${round}`}
                      style={{ width: `${pct}%` }}
                    />
                  )
                })}
              </div>
              <span className="tnum min-w-[40px] shrink-0 text-right text-micro text-ink3">
                {row.displayValue}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// 6. 冷暖联动表头表格（thead 跟随 bg-rc-head 在 Satin/Warm 间自动切换冷暖，悬停右上角支持复制与放大弹窗）
export function RichTablePreview({
  headers,
  rows,
}: {
  headers: readonly string[]
  rows: readonly (readonly string[])[]
}) {
  const [expanded, setExpanded] = useState(false)
  const markdownText = [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((cells) => `| ${cells.join(' | ')} |`),
  ].join('\n')
  const summaryLabel = `表格 · ${rows.length} 行 × ${headers.length} 列`

  const renderTable = (stickyHead: boolean) => (
    <table className="w-full border-collapse text-left text-meta">
      <thead className={stickyHead ? 'sticky top-0 z-10 bg-rc-head text-ink3' : 'bg-rc-head text-ink3'}>
        <tr>
          {headers.map((h) => (
            <th
              key={h}
              className="border-b border-line px-3 py-[7px] text-micro font-medium whitespace-nowrap"
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-rc-line text-ink">
        {rows.map((cells, rIdx) => (
          <tr key={rIdx} className="transition-colors duration-120 hover:bg-rc-well">
            {cells.map((cell, cIdx) => (
              <td
                key={cIdx}
                className={`px-3 py-2 align-top leading-[1.55] whitespace-nowrap ${
                  cIdx === 0 ? 'font-medium text-ink' : 'tnum'
                }`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )

  return (
    <div className="group/table relative">
      <div className="pointer-events-none absolute top-[2.5px] right-1.5 z-10 flex items-center gap-0.5 rounded-[7px] border border-line bg-surface p-px opacity-0 transition-opacity duration-120 focus-within:pointer-events-auto focus-within:opacity-100 group-hover/table:pointer-events-auto group-hover/table:opacity-100">
        <CopyIconButton text={markdownText} size="sm" label="复制表格" />
        <button
          type="button"
          aria-label="放大查看表格"
          title="放大查看"
          onClick={() => setExpanded(true)}
          className="ui-pressable inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] bg-transparent text-ink3 transition-colors duration-120 hover:bg-hover"
        >
          <Maximize2 className="h-[13px] w-[13px]" strokeWidth={1.65} />
        </button>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
        <div className="overflow-x-auto">{renderTable(false)}</div>
      </div>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={summaryLabel}
          onClick={() => setExpanded(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="panel-fade-in flex max-h-[85vh] w-[min(92vw,960px)] flex-col overflow-hidden rounded-[14px] bg-bg shadow-pop"
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
              <span className="truncate text-ui font-medium text-ink tnum">{summaryLabel}</span>
              <div className="flex items-center gap-1">
                <CopyIconButton text={markdownText} size="sm" label="复制表格" />
                <button
                  type="button"
                  aria-label="关闭表格预览"
                  onClick={() => setExpanded(false)}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.65} />
                </button>
              </div>
            </div>
            <div className="overflow-auto bg-surface">{renderTable(true)}</div>
          </div>
        </div>
      )}
    </div>
  )
}

// 7. 单底色软凹槽提示卡（无左粗色条，配 20×20 白底图标块）
export function RichCalloutPreview({
  variant = 'note',
  title,
  body,
}: {
  variant?: 'note' | 'warning' | 'caution'
  title: string
  body: string
}) {
  const isCaution = variant === 'caution'
  return (
    <div
      role="note"
      className="flex items-start gap-[9px] rounded-[10px] border border-line bg-rc-well px-[13px] py-2.5 text-meta leading-[1.55] text-ink2"
    >
      <span
        className={`mt-px inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] border border-line bg-bg ${
          isCaution ? 'text-danger' : 'text-attn'
        }`}
      >
        {isCaution ? (
          <ShieldAlert className="h-[13px] w-[13px]" strokeWidth={1.65} />
        ) : variant === 'warning' ? (
          <AlertTriangle className="h-[13px] w-[13px]" strokeWidth={1.65} />
        ) : (
          <Info className="h-[13px] w-[13px]" strokeWidth={1.65} />
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[11.5px] leading-[1.4] font-semibold text-ink">{title}</span>
        <span className="text-meta leading-[1.55] text-ink2">{body}</span>
      </div>
    </div>
  )
}

function PreviewArtwork({
  variant,
  compact = false,
}: {
  variant: DemoStreamImageItem['variant']
  compact?: boolean
}) {
  if (variant === 'architecture') {
    return (
      <div
        className={`flex size-full flex-col justify-between bg-rc-well ${compact ? 'p-1.5' : 'p-3.5'}`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="h-1.5 w-12 rounded-full bg-ink3 opacity-45" />
          <span className="h-1.5 w-6 rounded-full bg-ctx-mcp opacity-75" />
        </div>
        <div className="grid grid-cols-3 items-center gap-2 py-2">
          <div className="flex flex-col gap-1 rounded-[7px] border border-line bg-surface p-2">
            <span className="h-1.5 w-8 rounded-full bg-ink2 opacity-60" />
            <span className="h-1 w-full rounded-full bg-line2" />
          </div>
          <div className="flex flex-col gap-1 rounded-[7px] border border-line bg-surface p-2">
            <span className="h-1.5 w-9 rounded-full bg-ctx-messages opacity-80" />
            <span className="h-1 w-4/5 rounded-full bg-line2" />
          </div>
          <div className="flex flex-col gap-1 rounded-[7px] border border-line bg-surface p-2">
            <span className="h-1.5 w-7 rounded-full bg-ctx-builtin opacity-80" />
            <span className="h-1 w-3/4 rounded-full bg-line2" />
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="h-1 w-16 rounded-full bg-line2" />
          <span className="h-1.5 w-8 rounded-full bg-ink4 opacity-50" />
        </div>
      </div>
    )
  }
  if (variant === 'dashboard') {
    return (
      <div
        className={`flex size-full flex-col justify-between bg-rc-well ${compact ? 'p-1.5' : 'p-3.5'}`}
      >
        <div className="flex items-center justify-between">
          <span className="h-1.5 w-14 rounded-full bg-ink3 opacity-45" />
          <span className="h-1.5 w-8 rounded-full bg-ctx-messages opacity-70" />
        </div>
        <div className="flex flex-1 items-end gap-2 pt-3 pb-1">
          <span className="h-[42%] flex-1 rounded-t-[4px] bg-ctx-builtin opacity-80" />
          <span className="h-[74%] flex-1 rounded-t-[4px] bg-ctx-messages opacity-85" />
          <span className="h-[58%] flex-1 rounded-t-[4px] bg-ctx-mcp opacity-80" />
          <span className="h-[90%] flex-1 rounded-t-[4px] bg-ctx-messages opacity-95" />
          <span className="h-[66%] flex-1 rounded-t-[4px] bg-ctx-builtin opacity-75" />
        </div>
        <span className="h-px w-full bg-rc-line" />
      </div>
    )
  }
  return (
    <div
      className={`flex size-full flex-col justify-between bg-rc-well ${compact ? 'p-1.5' : 'p-3.5'}`}
    >
      <div className="flex items-center justify-between">
        <span className="h-1.5 w-16 rounded-full bg-ink3 opacity-45" />
        <span className="h-1.5 w-5 rounded-full bg-ok opacity-75" />
      </div>
      <div className="grid grid-cols-4 gap-1.5 py-2">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <span
            key={n}
            className={`h-5 rounded-[5px] border border-line ${
              n % 3 === 0 ? 'bg-soft' : 'bg-surface'
            }`}
          />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <span className="h-1 w-20 rounded-full bg-line2" />
        <span className="h-1 w-10 rounded-full bg-ink4 opacity-40" />
      </div>
    </div>
  )
}

const DEMO_ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4] as const

// 8. 信息流四源图片网格、外链 HTTPS 单行域名放行胶囊与桌面级缩放灯箱预览（D74）
export function RichImageGalleryPreview({
  images,
  externalImage,
}: {
  images: readonly DemoStreamImageItem[]
  externalImage: DemoStreamImageItem
}) {
  const [externalAllowed, setExternalAllowed] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [scale, setScale] = useState(1)
  const [metaExpanded, setMetaExpanded] = useState(false)
  const [actionNotice, setActionNotice] = useState<string | null>(null)
  const [copiedPrompt, setCopiedPrompt] = useState(false)

  const lightboxItems: DemoStreamImageItem[] = externalAllowed
    ? [...images, externalImage]
    : [...images]
  const current =
    lightboxIndex !== null && lightboxIndex >= 0 && lightboxIndex < lightboxItems.length
      ? lightboxItems[lightboxIndex]
      : undefined

  const flashNotice = (text: string) => {
    setActionNotice(text)
    setTimeout(() => {
      setActionNotice((prev) => (prev === text ? null : prev))
    }, 1800)
  }

  const openLightboxAt = (idx: number) => {
    setLightboxIndex(idx)
    setScale(1)
    setMetaExpanded(false)
    setCopiedPrompt(false)
  }

  const stepZoom = (dir: 'in' | 'out') => {
    setScale((cur) => {
      if (dir === 'in') {
        return DEMO_ZOOM_STEPS.find((s) => s > cur + 0.005) ?? 4
      }
      for (let i = DEMO_ZOOM_STEPS.length - 1; i >= 0; i -= 1) {
        const s = DEMO_ZOOM_STEPS[i]
        if (s !== undefined && s < cur - 0.005) return s
      }
      return 0.25
    })
  }

  const renderQuickBar = (item: DemoStreamImageItem) => (
    <span className="pointer-events-none absolute top-1.5 right-1.5 z-10 inline-flex items-center gap-0.5 rounded-[8px] bg-bg p-0.5 opacity-0 shadow-pop transition-opacity duration-100 group-focus-within/img:pointer-events-auto group-focus-within/img:opacity-100 group-hover/img:pointer-events-auto group-hover/img:opacity-100">
      <button
        type="button"
        aria-label={`复制图片：${item.filename}`}
        title="复制图片"
        onClick={(e) => {
          e.stopPropagation()
          flashNotice(`已复制 ${item.filename}`)
        }}
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
      >
        <Copy className="h-[13px] w-[13px]" strokeWidth={1.65} />
      </button>
      <button
        type="button"
        aria-label={`另存为：${item.filename}`}
        title="另存为"
        onClick={(e) => {
          e.stopPropagation()
          flashNotice(`已准备另存 ${item.filename}`)
        }}
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
      >
        <Download className="h-[13px] w-[13px]" strokeWidth={1.65} />
      </button>
      <button
        type="button"
        aria-label={`带回输入框继续修改：${item.filename}`}
        title="带回输入框继续修改"
        onClick={(e) => {
          e.stopPropagation()
          flashNotice(`已带回输入框：${item.filename}`)
        }}
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
      >
        <ImagePlus className="h-[13px] w-[13px]" strokeWidth={1.65} />
      </button>
    </span>
  )

  return (
    <div className="flex flex-col gap-2">
      {/* 助手结构化/工具产图左对齐 2 列网格（rounded-[10px] + 0px 占位 shadow-card-ring 内细环） */}
      <div className="grid max-w-[460px] grid-cols-2 gap-2">
        {images.map((item, idx) => (
          <div
            key={item.id}
            className="group/img relative aspect-[4/3] overflow-hidden rounded-[10px] bg-rc-well"
          >
            <button
              type="button"
              aria-label={`查看大图：${item.caption}`}
              onClick={() => openLightboxAt(idx)}
              className="block size-full cursor-pointer p-0 text-left outline-none"
            >
              <PreviewArtwork variant={item.variant} />
            </button>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-card-ring"
            />
            {renderQuickBar(item)}
          </div>
        ))}
      </div>

      {/* Markdown 外部 HTTPS 图片：h-7 无外边框单底色软凹槽 + 1px 竖线 + 无框「显示图片」内联按压钮 */}
      {!externalAllowed ? (
        <div className="inline-flex h-7 max-w-full items-center gap-1.5 self-start rounded-[8px] bg-rc-well pr-1 pl-2.5 text-meta text-ink3">
          <ImageIcon className="h-[13px] w-[13px] shrink-0 text-ink4" strokeWidth={1.65} />
          <span className="max-w-[160px] truncate text-ink2">{externalImage.filename}</span>
          <span aria-hidden="true" className="shrink-0 text-ink4">
            ·
          </span>
          <span className="max-w-[180px] truncate text-ink3">{externalImage.hostname}</span>
          <span aria-hidden="true" className="ml-0.5 h-3 w-px shrink-0 bg-line2" />
          <button
            type="button"
            aria-label="加载此域名图片"
            onClick={() => setExternalAllowed(true)}
            className="ui-pressable inline-flex h-[22px] shrink-0 cursor-pointer items-center rounded-[5px] px-2 text-meta font-medium text-ink transition-colors duration-120 hover:bg-sel"
          >
            显示图片
          </button>
        </div>
      ) : (
        <div className="group/img relative aspect-[4/3] w-[320px] max-w-full overflow-hidden rounded-[10px] bg-rc-well">
          <button
            type="button"
            aria-label={`查看大图：${externalImage.caption}`}
            onClick={() => openLightboxAt(images.length)}
            className="block size-full cursor-pointer p-0 text-left outline-none"
          >
            <PreviewArtwork variant={externalImage.variant} />
          </button>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-card-ring"
          />
          {renderQuickBar(externalImage)}
        </div>
      )}

      {actionNotice && (
        <span className="self-start text-micro text-ink3">{actionNotice}</span>
      )}

      {/* 桌面级缩放灯箱预览：无套盒 p-0 三段式布局（纯 bg-bg + shadow-pop，不叠 border-line2） */}
      {current && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.filename}
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="panel-fade-in flex max-h-[88vh] w-[min(92vw,860px)] flex-col overflow-hidden rounded-[14px] bg-bg p-0 shadow-pop"
          >
            <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line bg-bg px-4">
              <div className="flex min-w-0 flex-1 items-center gap-2 text-ui font-medium text-ink">
                <span className="truncate">{current.filename}</span>
                {!current.generation && (
                  <span className="tnum shrink-0 text-meta font-normal text-ink3">
                    {current.width} × {current.height}
                  </span>
                )}
                <span className="tnum shrink-0 text-meta font-normal text-ink3">
                  {lightboxIndex + 1} / {lightboxItems.length}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="缩小"
                    disabled={scale <= 0.25}
                    onClick={() => stepZoom('out')}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover disabled:opacity-35"
                  >
                    <Minus className="h-[14px] w-[14px]" strokeWidth={1.65} />
                  </button>
                  <span className="tnum min-w-[40px] text-center text-meta text-ink3">
                    {Math.round(scale * 100)}%
                  </span>
                  <button
                    type="button"
                    aria-label="放大"
                    disabled={scale >= 4}
                    onClick={() => stepZoom('in')}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover disabled:opacity-35"
                  >
                    <Plus className="h-[14px] w-[14px]" strokeWidth={1.65} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setScale((s) => (Math.abs(s - 1) < 0.01 ? 1.5 : 1))}
                    className="inline-flex h-7 cursor-pointer items-center rounded-[7px] px-2 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    {Math.abs(scale - 1) < 0.01 ? '1:1' : '适应窗口'}
                  </button>
                </div>

                <span aria-hidden="true" className="mx-1 h-3.5 w-px shrink-0 bg-line" />

                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    aria-label="复制图片"
                    title="复制图片"
                    onClick={() => flashNotice(`已复制 ${current.filename}`)}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    <Copy className="h-[14px] w-[14px]" strokeWidth={1.65} />
                  </button>
                  <button
                    type="button"
                    aria-label="另存为"
                    title="另存为"
                    onClick={() => flashNotice(`已准备另存 ${current.filename}`)}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    <Download className="h-[14px] w-[14px]" strokeWidth={1.65} />
                  </button>
                  {current.source === 'asset' && (
                    <button
                      type="button"
                      aria-label="在 Finder 显示"
                      title="在 Finder 显示"
                      onClick={() => flashNotice(`已在 Finder 定位 ${current.filename}`)}
                      className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                    >
                      <FolderOpen className="h-[14px] w-[14px]" strokeWidth={1.65} />
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="带回输入框继续修改"
                    title="带回输入框继续修改"
                    onClick={() => {
                      flashNotice(`已带回输入框：${current.filename}`)
                      setLightboxIndex(null)
                    }}
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    <ImagePlus className="h-[14px] w-[14px]" strokeWidth={1.65} />
                  </button>
                </div>

                <span aria-hidden="true" className="mx-1 h-3.5 w-px shrink-0 bg-line" />

                <button
                  type="button"
                  aria-label="关闭灯箱"
                  onClick={() => setLightboxIndex(null)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
                >
                  <X className="h-[15px] w-[15px]" strokeWidth={1.65} />
                </button>
              </div>
            </div>

            <div
              onDoubleClick={() => setScale((s) => (Math.abs(s - 1) < 0.01 ? 1.5 : 1))}
              className="group/stage relative flex h-[340px] items-center justify-center overflow-hidden bg-rc-well select-none"
            >
              <button
                type="button"
                aria-label="上一张"
                onClick={() =>
                  openLightboxAt((lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length)
                }
                className="absolute left-3 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-bg/85 text-ink2 opacity-0 shadow-pop backdrop-blur-[6px] transition-opacity duration-120 group-hover/stage:opacity-100 hover:bg-bg focus-visible:opacity-100"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.65} />
              </button>

              <div
                style={{ transform: `scale(${scale})` }}
                className="h-[220px] w-[320px] overflow-hidden rounded-[4px] shadow-card-ring transition-transform duration-150"
              >
                <PreviewArtwork variant={current.variant} />
              </div>

              <button
                type="button"
                aria-label="下一张"
                onClick={() => openLightboxAt((lightboxIndex + 1) % lightboxItems.length)}
                className="absolute right-3 z-10 inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-bg/85 text-ink2 opacity-0 shadow-pop backdrop-blur-[6px] transition-opacity duration-120 group-hover/stage:opacity-100 hover:bg-bg focus-visible:opacity-100"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.65} />
              </button>
            </div>

            {/* 底部居中微缩胶片条 */}
            <div className="shrink-0 border-t border-line bg-bg px-4 py-2">
              <div className="scroll-fade-x mx-auto flex w-fit max-w-full items-center gap-1.5 overflow-x-auto px-1 py-0.5">
                {lightboxItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`切换到 ${item.caption}`}
                    onClick={() => openLightboxAt(idx)}
                    className={`h-9 w-12 shrink-0 cursor-pointer overflow-hidden rounded-[6px] bg-rc-well p-0 ${
                      idx === lightboxIndex
                        ? 'ring-[1.5px] ring-ink ring-offset-1 ring-offset-bg'
                        : 'shadow-card-ring hover:bg-hover'
                    }`}
                  >
                    <PreviewArtwork variant={item.variant} compact />
                  </button>
                ))}
              </div>
            </div>

            {/* 无框贯通 generation 轻脚栏（默认收起仅单行元信息，展开直出全文） */}
            {current.generation && (
              <div className="shrink-0 border-t border-line bg-bg px-4 py-2 text-meta text-ink3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="tnum flex flex-wrap items-center gap-1.5 text-ink3">
                    <span className="text-ink2">{current.generation.model}</span>
                    <span aria-hidden="true" className="text-ink4">
                      ·
                    </span>
                    <span>{current.generation.aspectRatio}</span>
                    <span aria-hidden="true" className="text-ink4">
                      ·
                    </span>
                    <span>
                      {current.width} × {current.height}
                    </span>
                    <span aria-hidden="true" className="text-ink4">
                      ·
                    </span>
                    <span>{current.sizeText}</span>
                  </div>
                  <button
                    type="button"
                    aria-expanded={metaExpanded}
                    onClick={() => setMetaExpanded((v) => !v)}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                  >
                    <span>{metaExpanded ? '收起提示词' : '查看提示词'}</span>
                    <ChevronDown
                      className={`h-3 w-3 transition-transform duration-150 ${metaExpanded ? 'rotate-180' : ''}`}
                      strokeWidth={1.65}
                    />
                  </button>
                </div>
                {metaExpanded && (
                  <div className="mt-2 flex items-start justify-between gap-3 border-t border-line pt-2">
                    <p className="m-0 flex-1 text-meta leading-[1.55] text-ink">
                      {current.generation.prompt}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedPrompt(true)
                        setTimeout(() => setCopiedPrompt(false), 1500)
                      }}
                      className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-meta text-ink3 transition-colors duration-120 hover:bg-hover"
                    >
                      {copiedPrompt ? (
                        <Check className="h-3 w-3" strokeWidth={1.65} />
                      ) : (
                        <Copy className="h-3 w-3" strokeWidth={1.65} />
                      )}
                      <span>{copiedPrompt ? '已复制' : '复制提示词'}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

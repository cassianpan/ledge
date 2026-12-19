import {
  AlertTriangle,
  ChevronRight,
  ChevronUp,
  FileCode2,
  Info,
  Maximize2,
  ShieldAlert,
  Terminal,
  X,
} from 'lucide-react'
import { useId, useState } from 'react'
import { CopyIconButton } from './primitives'

// 1. 可折叠只读终端块：单底色凹槽，展开以 1px border-rc-line 分隔，不提供复制按钮
export function RichTerminalPreview({
  command,
  output,
  summary = '通过',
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
        className="flex w-full cursor-pointer items-center justify-between gap-2.5 px-3.5 py-2 text-left transition-colors duration-120 hover:bg-hover"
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
          <span className="inline-flex items-center gap-1">
            <span aria-hidden="true" className="font-semibold text-ok">
              ✓
            </span>
            <span>
              {summary} · {duration}
            </span>
          </span>
          {open ? (
            <ChevronUp className="h-[13px] w-[13px] text-ink4" strokeWidth={1.65} />
          ) : (
            <ChevronRight className="h-[13px] w-[13px] text-ink4" strokeWidth={1.65} />
          )}
        </span>
      </button>
      {open && (
        <pre className="m-0 overflow-x-auto border-t border-rc-line pt-2 pr-3.5 pb-2.5 pl-8 font-mono whitespace-pre text-ink2">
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

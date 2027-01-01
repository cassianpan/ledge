import {
  BookOpen,
  Download,
  Maximize2,
  MoreHorizontal,
  PanelRight,
  Quote,
  X,
} from 'lucide-react'
import { useState } from 'react'

export type DemoGenViewId = 'gen-chart-bench' | 'gen-board-arch' | 'gen-html-calc'

export interface DemoGenViewState {
  boardRevision: number
  boardExtraNode: boolean
  boardSavedLabel: string
  chartSavedToKnowledge: boolean
  boardSavedToKnowledge: boolean
}

const CHART_CATEGORIES = ['Q1', 'Q2', 'Q3', 'Q4'] as const
const CHART_SERIES = [
  { name: '缓存净省', color: 'var(--chart-1)', values: [22, 38, 46, 54] },
  { name: '冷启动损耗', color: 'var(--chart-2)', values: [-14, -8, -5, -3] },
] as const

const COMPARISON_OPTIONS: readonly { name: string; recommended?: boolean }[] = [
  { name: '不可变 COW', recommended: true },
  { name: '原地覆盖' },
]

const COMPARISON_ROWS = [
  { label: '崩溃恢复', values: ['零裂脑 · 孤儿文件自动回收', '存在半写损坏窗口'] },
  { label: '分支隔离', values: ['共享旧文件按需分叉', '跨分支互相覆盖'] },
] as const

const TIMELINE_ITEMS = [
  { date: '阶段一', title: '声明式图表与对比块', status: 'done' as const },
  { date: '阶段二', title: 'Excalidraw 离线白板编辑', status: 'current' as const },
  { date: '阶段三', title: '统一净化导出与知识草稿', status: 'upcoming' as const },
] as const

// 原生低饱和带符号柱图（消费 --chart-1..6 / --chart-grid / --chart-axis，严格零硬编码色值）
export function DemoSignedBarSvg({ compact = false }: { compact?: boolean }) {
  const width = 540
  const height = compact ? 186 : 210
  const padL = 42
  const padR = 16
  const padT = 14
  const padB = 30
  const plotW = width - padL - padR
  const plotH = height - padT - padB

  const minVal = -20
  const maxVal = 60
  const span = maxVal - minVal
  const yOf = (v: number) => padT + plotH - ((v - minVal) / span) * plotH
  const zeroY = yOf(0)
  const ticks = [-20, 0, 20, 40, 60]
  const slotW = plotW / CHART_CATEGORIES.length

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="提示词缓存净省与冷启动损耗柱状图"
      className="block h-auto w-full select-none"
    >
      {ticks.map((val) => {
        const y = yOf(val)
        return (
          <g key={val}>
            <line
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke="var(--chart-grid)"
              strokeWidth={1}
            />
            <text
              x={padL - 8}
              y={y + 3.5}
              textAnchor="end"
              fontSize={10}
              fill="var(--ink3)"
              className="tnum"
            >
              {val}%
            </text>
          </g>
        )
      })}
      <line
        x1={padL}
        y1={zeroY}
        x2={width - padR}
        y2={zeroY}
        stroke="var(--chart-axis)"
        strokeWidth={1}
      />

      {CHART_CATEGORIES.map((cat, ci) => {
        const seriesCount = CHART_SERIES.length
        const gap = 3
        const barW = Math.max(
          8,
          Math.min(20, (slotW * 0.62 - gap * (seriesCount - 1)) / seriesCount),
        )
        const groupW = barW * seriesCount + gap * (seriesCount - 1)
        const groupStart = padL + ci * slotW + (slotW - groupW) / 2
        return (
          <g key={cat}>
            {CHART_SERIES.map((s, si) => {
              const val = s.values[ci] ?? 0
              const yVal = yOf(val)
              const barY = Math.min(yVal, zeroY)
              const barH = Math.max(2, Math.abs(zeroY - yVal))
              const x = groupStart + si * (barW + gap)
              return (
                <rect
                  key={`${s.name}-${cat}`}
                  x={x}
                  y={barY}
                  width={barW}
                  height={barH}
                  rx={2.5}
                  fill={s.color}
                  fillOpacity={0.92}
                />
              )
            })}
            <text
              x={padL + ci * slotW + slotW / 2}
              y={height - 8}
              textAnchor="middle"
              fontSize={10.5}
              fill="var(--ink3)"
            >
              {cat}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// 静默白名单净化 Excalidraw 白板预览 SVG（纯语义令牌，无硬编码色值，适配四组合）
export function DemoExcalidrawSvg({
  extraNode = false,
  compact = false,
}: {
  extraNode?: boolean
  compact?: boolean
}) {
  const width = 560
  const height = compact ? 168 : 230
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="离线 Excalidraw 架构白板预览"
      className="block h-auto w-full select-none"
    >
      {/* 分区框架：单层无白底，细虚线轻标边界 */}
      <rect
        x={14}
        y={14}
        width={532}
        height={height - 28}
        rx={10}
        fill="none"
        stroke="var(--line2)"
        strokeWidth={1.1}
        strokeDasharray="5 4"
      />
      <text x={26} y={32} fontSize={10.5} fill="var(--ink3)">
        本机存储与离线渲染边界
      </text>

      {/* 节点 1：对话流预览卡（Satin 单色墨线节点） */}
      <rect
        x={32}
        y={56}
        width={136}
        height={56}
        rx={8}
        fill="var(--bg)"
        stroke="var(--line2)"
        strokeWidth={1.25}
      />
      <text x={100} y={80} textAnchor="middle" fontSize={11.5} fontWeight={500} fill="var(--ink)">
        对话流静默卡
      </text>
      <text x={100} y={98} textAnchor="middle" fontSize={10} fill="var(--ink3)">
        白名单净化 SVG
      </text>

      {/* 连接线 1→2 */}
      <line
        x1={168}
        y1={84}
        x2={212}
        y2={84}
        stroke="var(--ink3)"
        strokeWidth={1.25}
      />
      <polygon points="212,84 205,80.5 205,87.5" fill="var(--ink3)" />

      {/* 节点 2：右侧 640px 宽画布 */}
      <rect
        x={214}
        y={56}
        width={142}
        height={56}
        rx={8}
        fill="var(--bg)"
        stroke="var(--line2)"
        strokeWidth={1.25}
      />
      <text x={285} y={80} textAnchor="middle" fontSize={11.5} fontWeight={500} fill="var(--ink)">
        右侧 640px 画布
      </text>
      <text x={285} y={98} textAnchor="middle" fontSize={10} fill="var(--ink3)">
        离线 Excalidraw 编辑
      </text>

      {/* 连接线 2→3 */}
      <line
        x1={356}
        y1={84}
        x2={398}
        y2={84}
        stroke="var(--ink3)"
        strokeWidth={1.25}
      />
      <polygon points="398,84 391,80.5 391,87.5" fill="var(--ink3)" />

      {/* 节点 3：不可变 COW 落盘 */}
      <rect
        x={400}
        y={56}
        width={128}
        height={56}
        rx={8}
        fill="var(--bg)"
        stroke="var(--line2)"
        strokeWidth={1.25}
      />
      <text x={464} y={80} textAnchor="middle" fontSize={11.5} fontWeight={500} fill="var(--ink)">
        不可变 COW 文件
      </text>
      <text x={464} y={98} textAnchor="middle" fontSize={10} fill="var(--ink3)">
        新 viewId · 版次递增
      </text>

      {/* 可选批注节点（用户在右侧宽画布添加并保存后同步呈现） */}
      {extraNode && (
        <g>
          <line
            x1={464}
            y1={112}
            x2={464}
            y2={compact ? 128 : 146}
            stroke="var(--ink3)"
            strokeWidth={1.2}
            strokeDasharray="3 3"
          />
          <rect
            x={338}
            y={compact ? 128 : 148}
            width={190}
            height={compact ? 26 : 36}
            rx={7}
            fill="var(--bg)"
            stroke="var(--line2)"
            strokeWidth={1.2}
          />
          <text
            x={433}
            y={compact ? 145 : 170}
            textAnchor="middle"
            fontSize={10.5}
            fill="var(--ink)"
          >
            + 批注：跨设备仅同步摘要
          </text>
        </g>
      )}
    </svg>
  )
}

// 对话流声明式生成式视图软凹槽预览卡（D76.2 / D76.4）
export function GenDeclarativeCardPreview({
  savedToKnowledge,
  onSaveToKnowledge,
  onOpenInDock,
  onBringToChat,
}: {
  savedToKnowledge: boolean
  onSaveToKnowledge: () => void
  onOpenInDock: () => void
  onBringToChat: () => void
}) {
  const [exportNotice, setExportNotice] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [subTab, setSubTab] = useState<'chart' | 'compare' | 'timeline'>('chart')

  return (
    <section
      aria-label="声明式生成式视图预览"
      className="flex flex-col gap-3 rounded-[10px] border border-line bg-rc-well px-4 py-3.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate text-ui font-medium text-ink">
            缓存收益与不可变存储方案视图
          </div>
          <p className="m-0 mt-0.5 text-meta text-ink3">
            带符号柱图、方案对比矩阵与阶段推进时间线
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-0.5">
          {exportNotice && <span className="mr-1 text-micro text-ink3">{exportNotice}</span>}
          <button
            type="button"
            title="在右侧 640px 宽画布展开"
            aria-label="在右侧展开"
            onClick={onOpenInDock}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <PanelRight className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="更多操作"
            aria-label="更多操作"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <MoreHorizontal className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          {menuOpen && (
            <div className="absolute top-7 right-0 z-20 flex w-[144px] flex-col rounded-[8px] bg-surface p-1 text-meta shadow-pop">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onBringToChat()
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <Quote className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                带回对话继续讨论
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onSaveToKnowledge()
                  setExportNotice(savedToKnowledge ? '已在待入库' : '已存待入库')
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <BookOpen className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                存入知识库
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setExportNotice('已导出 SVG')
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <Download className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                导出净化 SVG
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 块切换预览（零主按钮，纯软分段） */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-0.5 rounded-[7px] bg-soft p-0.5 text-micro">
          {(
            [
              { id: 'chart', label: '带符号柱图' },
              { id: 'compare', label: '对比矩阵' },
              { id: 'timeline', label: '阶段时间线' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`h-6 cursor-pointer rounded-[5px] px-2 transition-colors duration-120 ${
                subTab === item.id
                  ? 'bg-surface font-medium text-ink shadow-seg'
                  : 'text-ink3 hover:bg-sel'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {subTab === 'chart' && (
          <div className="flex items-center gap-3 text-micro text-ink3">
            {CHART_SERIES.map((s) => (
              <span key={s.name} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 rounded-[2px]"
                  style={{ backgroundColor: s.color }}
                />
                <span>{s.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {subTab === 'chart' && (
        <div className="pt-1">
          <DemoSignedBarSvg compact />
        </div>
      )}

      {subTab === 'compare' && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-meta">
            <thead className="text-ink3">
              <tr>
                <th className="border-b border-line py-1.5 pr-3 pl-0 text-micro font-medium">
                  维度
                </th>
                {COMPARISON_OPTIONS.map((opt) => (
                  <th
                    key={opt.name}
                    className="border-b border-line py-1.5 pr-3 text-micro font-medium text-ink last:pr-0"
                  >
                    {opt.name}
                    {opt.recommended && (
                      <span className="ml-1.5 rounded bg-sel px-1.5 py-0.5 text-[10px] font-medium text-ink">
                        推荐
                      </span>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-rc-line">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.label}>
                  <td className="py-2 pr-3 pl-0 font-medium text-ink">{row.label}</td>
                  {row.values.map((val, idx) => (
                    <td
                      key={idx}
                      className={`py-2 pr-3 last:pr-0 ${idx === 0 ? 'font-medium text-ink' : 'text-ink2'}`}
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'timeline' && (
        <div className="flex flex-col gap-2 py-1">
          {TIMELINE_ITEMS.map((item) => (
            <div key={item.title} className="flex items-center gap-2.5 text-meta">
              <span
                aria-hidden="true"
                className={`size-2 shrink-0 rounded-full ${
                  item.status === 'current'
                    ? 'bg-ink ring-2 ring-line2'
                    : item.status === 'upcoming'
                      ? 'border border-line2 bg-rc-well'
                      : 'bg-ink3'
                }`}
              />
              <span className="tnum shrink-0 font-mono text-micro text-ink3">{item.date}</span>
              <span
                className={
                  item.status === 'current'
                    ? 'font-medium text-ink'
                    : item.status === 'upcoming'
                      ? 'text-ink3'
                      : 'text-ink2'
                }
              >
                {item.title}
              </span>
              <span className="ml-auto text-micro text-ink3">
                {item.status === 'done'
                  ? '已完成'
                  : item.status === 'current'
                    ? '进行中'
                    : '待推进'}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

// 对话流 Excalidraw 白板无工具栏静默预览软凹槽卡（D76.3 / D76.4）
export function GenExcalidrawCardPreview({
  revision,
  extraNode,
  savedToKnowledge,
  onSaveToKnowledge,
  onOpenInDock,
  onBringToChat,
}: {
  revision: number
  extraNode: boolean
  savedToKnowledge: boolean
  onSaveToKnowledge: () => void
  onOpenInDock: () => void
  onBringToChat: () => void
}) {
  const [notice, setNotice] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <section
      aria-label="Excalidraw 架构白板预览"
      className="flex flex-col gap-3 rounded-[10px] border border-line bg-rc-well px-4 py-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-ui font-medium text-ink">生成式视图存储与编辑架构</span>
          {revision > 1 && (
            <span className="tnum shrink-0 text-micro text-ink3">第 {revision} 版</span>
          )}
        </div>
        <div className="relative flex shrink-0 items-center gap-0.5">
          {notice && <span className="mr-1 text-micro text-ink3">{notice}</span>}
          <button
            type="button"
            title="在右侧 640px 画布编辑"
            aria-label="在右侧画布编辑"
            onClick={onOpenInDock}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <PanelRight className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="大窗查看"
            aria-label="大窗查看"
            onClick={() => setModalOpen(true)}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <Maximize2 className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="更多操作"
            aria-label="更多操作"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <MoreHorizontal className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          {menuOpen && (
            <div className="absolute top-7 right-0 z-20 flex w-[144px] flex-col rounded-[8px] bg-surface p-1 text-meta shadow-pop">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onBringToChat()
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <Quote className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                带回对话继续讨论
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onSaveToKnowledge()
                  setNotice(savedToKnowledge ? '已在待入库' : '已存待入库')
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <BookOpen className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                存入知识库
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setNotice('已导出 SVG')
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <Download className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                导出净化 SVG
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 静默无工具栏预览主体（单层平铺于软凹槽之上） */}
      <div className="overflow-hidden px-1 py-1">
        <DemoExcalidrawSvg extraNode={extraNode} compact />
      </div>

      {/* 纯 shadow-pop 大窗预览 */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="生成式视图存储与编辑架构"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="panel-fade-in flex max-h-[84vh] w-[min(92vw,840px)] flex-col overflow-hidden rounded-[14px] bg-bg shadow-pop"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-body font-medium text-ink">
                  生成式视图存储与编辑架构
                </span>
                <span className="tnum text-micro text-ink3">第 {revision} 版</span>
              </div>
              <button
                type="button"
                aria-label="关闭弹窗"
                onClick={() => setModalOpen(false)}
                className="flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink4 transition-colors duration-120 hover:bg-hover"
              >
                <X className="h-4 w-4" strokeWidth={1.65} />
              </button>
            </div>
            <div className="overflow-auto bg-bg p-5">
              <DemoExcalidrawSvg extraNode={extraNode} />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

// 受控离线 HTML 沙盒交互画布内容（模拟 gen-bridge.css 单层 Satin 参数测算器，D77.2 / D77.3）
export function DemoHtmlCalculatorBody() {
  const [dailyTurns, setDailyTurns] = useState(40)
  const [cacheMode, setCacheMode] = useState<'prefix' | 'none'>('prefix')

  const hitRate = cacheMode === 'prefix' ? 0.72 : 0.12
  const savedTokensK = Math.round(dailyTurns * 30 * 4.2 * hitRate)
  const monthlyUsd = ((dailyTurns * 30 * 4.2 * (1 - hitRate * 0.82)) * 0.0025).toFixed(1)
  const latencyMs = cacheMode === 'prefix' ? Math.max(410, 680 - dailyTurns * 2) : 1140

  return (
    <div className="flex flex-col gap-3">
      {/* 单行紧凑控件：滑块 + 软分段，符合 D77.3 行内轻组件约束 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2.5 text-meta text-ink2">
          <span className="shrink-0 text-ink3">日均对话轮数</span>
          <input
            type="range"
            min={10}
            max={120}
            step={5}
            value={dailyTurns}
            onChange={(e) => setDailyTurns(Number(e.target.value))}
            aria-label="日均对话轮数"
            className="h-1 min-w-0 flex-1 cursor-pointer accent-ink"
          />
          <span className="tnum min-w-[3.25rem] shrink-0 whitespace-nowrap text-right font-mono text-ui font-medium text-ink">
            {dailyTurns} 轮
          </span>
        </label>
        <div className="inline-flex shrink-0 items-center gap-0.5 rounded-[7px] bg-soft p-0.5 text-micro">
          {(
            [
              { id: 'prefix', label: '固定前缀缓存' },
              { id: 'none', label: '无缓存基线' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCacheMode(opt.id)}
              className={`h-6 cursor-pointer rounded-[5px] px-2 transition-colors duration-120 ${
                cacheMode === opt.id
                  ? 'bg-surface font-medium text-ink shadow-seg'
                  : 'text-ink3 hover:bg-sel'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* 对齐 StatsSection 的无框等分指标条（单层平铺 + 细竖线 + 垂直三层阶梯） */}
      <div className="grid grid-cols-1 gap-x-4 gap-y-2.5 border-y border-rc-line py-2.5 sm:grid-cols-3">
        <div className="flex flex-col gap-0.5 sm:border-r sm:border-rc-line sm:pr-4">
          <span className="text-meta text-ink3">月均缓存净省</span>
          <span className="tnum text-detail font-semibold tracking-[-0.01em] text-ink">
            {savedTokensK.toLocaleString()}K
          </span>
          <span className="tnum text-meta text-ink3">命中 {Math.round(hitRate * 100)}%</span>
        </div>
        <div className="flex flex-col gap-0.5 sm:border-r sm:border-rc-line sm:pr-4">
          <span className="text-meta text-ink3">预估月度成本</span>
          <span className="tnum text-detail font-semibold tracking-[-0.01em] text-ink">
            ${monthlyUsd}
          </span>
          <span className="tnum text-meta text-ink3">
            {cacheMode === 'prefix' ? '前缀复用' : '全量重算'}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-meta text-ink3">首字响应估算</span>
          <span className="tnum text-detail font-semibold tracking-[-0.01em] text-ink">
            {latencyMs}ms
          </span>
          <span className="tnum text-meta text-ink3">独立沙盒实时测算</span>
        </div>
      </div>
    </div>
  )
}

// 对话流受控离线 HTML 沙盒轻组件预览（D77.3：<= 420px 透明无外框融入对话流 + 右上角弱化三钮）
export function GenHtmlSandboxCardPreview({
  savedToKnowledge,
  onSaveToKnowledge,
  onOpenInDock,
  onBringToChat,
}: {
  savedToKnowledge: boolean
  onSaveToKnowledge: () => void
  onOpenInDock: () => void
  onBringToChat: () => void
}) {
  const [notice, setNotice] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <section
      aria-label="受控离线 HTML 沙盒交互画布预览"
      className="group flex flex-col gap-2.5 bg-transparent py-1"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate text-ui font-medium text-ink">
            提示词缓存收益与响应延迟测算器
          </div>
          <p className="m-0 mt-0.5 text-meta text-ink3">
            独立离线沙盒进程 · 零外联 CSP · 随四组合主题实时换肤
          </p>
        </div>
        <div className="relative flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-120 group-hover:opacity-100 focus-within:opacity-100">
          {notice && <span className="mr-1 text-micro text-ink3">{notice}</span>}
          <button
            type="button"
            title="在右侧 640px 宽画布展开"
            aria-label="在右侧展开"
            onClick={onOpenInDock}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <PanelRight className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="大窗查看"
            aria-label="大窗查看"
            onClick={() => setModalOpen(true)}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <Maximize2 className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="更多操作"
            aria-label="更多操作"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <MoreHorizontal className="h-[13px] w-[13px]" strokeWidth={1.65} />
          </button>
          {menuOpen && (
            <div className="absolute top-7 right-0 z-20 flex w-[152px] flex-col rounded-[8px] bg-surface p-1 text-meta shadow-pop">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onBringToChat()
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <Quote className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                带回对话继续讨论
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  onSaveToKnowledge()
                  setNotice(savedToKnowledge ? '已在待入库' : '已存待入库')
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <BookOpen className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                存入知识库
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setNotice('已导出离线 HTML')
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <Download className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                导出 HTML
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false)
                  setNotice('已导出 PNG')
                }}
                className="flex cursor-pointer items-center gap-2 rounded-[5px] px-2 py-1.5 text-left text-ink2 hover:bg-hover"
              >
                <Download className="h-3.5 w-3.5 text-ink4" strokeWidth={1.65} />
                导出 PNG
              </button>
            </div>
          )}
        </div>
      </div>

      <DemoHtmlCalculatorBody />

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="提示词缓存收益与响应延迟测算器"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-6 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="panel-fade-in flex max-h-[84vh] w-[min(92vw,760px)] flex-col overflow-hidden rounded-[14px] bg-bg shadow-pop"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
              <span className="truncate text-body font-medium text-ink">
                提示词缓存收益与响应延迟测算器
              </span>
              <button
                type="button"
                aria-label="关闭弹窗"
                onClick={() => setModalOpen(false)}
                className="flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink4 transition-colors duration-120 hover:bg-hover"
              >
                <X className="h-4 w-4" strokeWidth={1.65} />
              </button>
            </div>
            <div className="overflow-auto bg-bg p-5">
              <DemoHtmlCalculatorBody />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

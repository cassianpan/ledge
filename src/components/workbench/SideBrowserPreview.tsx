import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  ExternalLink,
  FileText,
  Lock,
  MessageSquare,
  MousePointerClick,
  RotateCw,
  Search,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export interface BrowserDemoTab {
  id: string
  title: string
  host: string
  path: string
  heading: string
  subtitle: string
  blocks: readonly {
    id: string
    tag: string
    title: string
    text: string
  }[]
  markdown: string
}

export const INITIAL_BROWSER_TABS: readonly BrowserDemoTab[] = [
  {
    id: 'bt-electron',
    title: 'WebContentsView · Electron',
    host: 'electronjs.org',
    path: '/docs/latest/api/web-contents-view',
    heading: 'WebContentsView 独立分区隔离',
    subtitle: 'Electron 45 · 独立持久化分区 persist:side-browser',
    blocks: [
      {
        id: 'b-partition',
        tag: '<section class="partition">',
        title: '持久化会话与 Cookie 隔离',
        text: '使用 persist:side-browser 独立分区保存网页登录态，与主窗口隔离，不经模型上下文传递，可在设置页一键清空。',
      },
      {
        id: 'b-security',
        tag: '<article class="nav-guard">',
        title: '网络层拦截与隐私权限静默拒绝',
        text: '统一挂载 webRequest 导航门禁，后台非活跃标签自动降频，摄像头、麦克风、地理位置与蓝牙设备权限默认拒绝。',
      },
      {
        id: 'b-enhance',
        tag: '<div class="ux-controls">',
        title: '页内查找、独立缩放与右键检查元素',
        text: '支持 ⌘F 右上角悬浮查找条、每标签独立缩放比例与 ⇧+右键 打开原生编辑菜单及缩放校准的检查元素。',
      },
    ],
    markdown: `## WebContentsView 独立分区隔离

- **独立登录态**：使用 \`persist:side-browser\` 分区保存站点 Cookie，与主界面与本地数据库完全隔离。
- **后台降频与即关即毁**：最多 8 个标签页，非活跃标签自动降频，关闭最后一个标签释放全部网页实例。
- **浏览增强**：支持 \`⌘F\` 悬浮页内查找、每标签独立缩放以及 \`⇧+右键\` 检查元素。`,
  },
  {
    id: 'bt-sqlite',
    title: 'sqlite-vec 混合检索参考',
    host: 'alexgarcia.xyz',
    path: '/sqlite-vec/features/knn',
    heading: '单库 SQLite 向量与全文混合检索',
    subtitle: 'FTS5 Trigram + sqlite-vec KNN · 零外部数据库进程',
    blocks: [
      {
        id: 'b-vec',
        tag: '<section class="vec-index">',
        title: '本地单文件零运维部署',
        text: '向量表与业务表同处本机 SQLite 文件中，配合 Ollama 或 LM Studio 即可完成离线中文语义检索。',
      },
      {
        id: 'b-rrf',
        tag: '<article class="rrf-fusion">',
        title: '倒数排名融合（RRF）召回',
        text: '同时结合 FTS5 关键词匹配与向量近邻检索，在专有名词、短词缩写与语义相近查询间保持平衡。',
      },
    ],
    markdown: `## 单库 SQLite 向量与全文混合检索

- **同库存储**：记忆、知识片段与向量索引保存在同一 SQLite 库内，升级自动备份。
- **混合召回**：FTS5 与 \`sqlite-vec\` 经 RRF 融合排序，未配向量服务时无缝退回关键词检索。`,
  },
]

export const EXTRA_BROWSER_TABS: readonly BrowserDemoTab[] = [
  {
    id: 'bt-fts5',
    title: 'SQLite FTS5 Extension 文档',
    host: 'sqlite.org',
    path: '/fts5.html',
    heading: 'SQLite FTS5 全文检索扩展参考',
    subtitle: 'SQLite 3 · Trigram 分词器与 BM25 相关性排序',
    blocks: [
      {
        id: 'b-fts5-trigram',
        tag: '<section class="trigram">',
        title: 'Trigram 分词器与中文子串检索',
        text: 'FTS5 内置 trigram 分词器支持无外部分词依赖的中文与混合代码子串匹配，单库本地即可实现毫秒级关键词召回。',
      },
      {
        id: 'b-fts5-bm25',
        tag: '<article class="bm25-rank">',
        title: 'BM25 相关性得分与列权重',
        text: '通过 bm25() 辅助函数为标题与正文分配不同权重，并与向量近邻检索结果经倒数排名融合生成最终排序。',
      },
    ],
    markdown: `## SQLite FTS5 全文检索扩展参考

- **中文子串匹配**：借助 \`trigram\` 分词器在离线环境下稳定检索中文词组与专有名词。
- **相关性排序**：使用内置 \`bm25()\` 计算关键词得分，作为混合检索的第一路召回信号。`,
  },
  {
    id: 'bt-rrf',
    title: 'Reciprocal Rank Fusion 检索评估',
    host: 'plg.uwaterloo.ca',
    path: '/~gvcormac/cormacksigir09-rrf.pdf',
    heading: 'Reciprocal Rank Fusion（RRF）多路召回融合',
    subtitle: 'Cormack, Clarke & Buettcher · SIGIR 2009',
    blocks: [
      {
        id: 'b-rrf-formula',
        tag: '<section class="formula">',
        title: '无需分数归一化的倒数排名公式',
        text: 'RRF 按 1 / (k + rank) 累加各检索器的排名倒数，避免 BM25 与余弦相似度量纲不同导致的权重失衡。',
      },
      {
        id: 'b-rrf-k60',
        tag: '<article class="k-constant">',
        title: '平滑常数 k = 60 的跨语料鲁棒性',
        text: '实验表明 k = 60 在抑制头部单项异常高分的同时保留尾部共识条目，适合关键词与向量两路轻量融合。',
      },
    ],
    markdown: `## Reciprocal Rank Fusion（RRF）多路召回融合

- **排名融合公式**：\`score = sum(1 / (k + rank))\`，天然免去不同检索器分值标定。
- **经验常数**：\`k = 60\` 在中文与混合语料 Top-5 召回测试中表现稳定。`,
  },
]

export const ALL_BROWSER_TABS: readonly BrowserDemoTab[] = [
  ...INITIAL_BROWSER_TABS,
  ...EXTRA_BROWSER_TABS,
]

interface SideBrowserPreviewProps {
  activeTabId: string
  tabs?: readonly BrowserDemoTab[]
  expanded: boolean
  escDisabled?: boolean
  savedTabStatuses: Record<string, 'pending' | 'active'>
  onSaveToKnowledge: (tab: BrowserDemoTab) => void
  onQuoteToChat: (tab: BrowserDemoTab, excerpt: string) => void
}

const ZOOM_STEPS = [90, 100, 110, 125] as const

function highlightMatches(
  text: string,
  query: string,
  startOffset: number,
  activeMatchIdx: number,
) {
  const q = query.trim()
  if (!q) return { nodes: text, nextOffset: startOffset }
  const lower = text.toLowerCase()
  const needle = q.toLowerCase()
  const parts: Array<{ text: string; hit: boolean; ordinal: number }> = []
  let cursor = 0
  let ordinal = startOffset
  let idx = lower.indexOf(needle, cursor)
  while (idx >= 0) {
    if (idx > cursor) parts.push({ text: text.slice(cursor, idx), hit: false, ordinal: -1 })
    parts.push({ text: text.slice(idx, idx + q.length), hit: true, ordinal })
    ordinal += 1
    cursor = idx + q.length
    idx = lower.indexOf(needle, cursor)
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), hit: false, ordinal: -1 })
  return {
    nextOffset: ordinal,
    nodes: parts.map((p, i) =>
      p.hit ? (
        <mark
          key={i}
          data-find-active={p.ordinal === activeMatchIdx ? 'true' : undefined}
          className={`rounded-[3px] px-0.5 ${
            p.ordinal === activeMatchIdx
              ? 'bg-btn-primary-bg text-btn-primary-fg'
              : 'bg-hl text-ink'
          }`}
        >
          {p.text}
        </mark>
      ) : (
        <span key={i}>{p.text}</span>
      ),
    ),
  }
}

export function SideBrowserPreview({
  activeTabId,
  tabs = ALL_BROWSER_TABS,
  expanded,
  escDisabled = false,
  savedTabStatuses,
  onSaveToKnowledge,
  onQuoteToChat,
}: SideBrowserPreviewProps) {
  const tab = tabs.find((t) => t.id === activeTabId) ?? ALL_BROWSER_TABS.find((t) => t.id === activeTabId) ?? INITIAL_BROWSER_TABS[0]!
  const viewportRef = useRef<HTMLDivElement | null>(null)

  const [zoomByTab, setZoomByTab] = useState<Record<string, number>>({
    'bt-electron': 100,
    'bt-sqlite': 110,
  })
  const [findOpen, setFindOpen] = useState(true)
  const [findQuery, setFindQuery] = useState('隔离')
  const [findIndex, setFindIndex] = useState(0)
  const [annotateMode, setAnnotateMode] = useState(false)
  const [markdownMode, setMarkdownMode] = useState(false)
  const [inspectBlockId, setInspectBlockId] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const zoom = zoomByTab[tab.id] ?? 100
  const savedStatus = savedTabStatuses[tab.id]
  const alreadySaved = Boolean(savedStatus)

  const normalizedQuery = findQuery.trim().toLowerCase()
  const matchCount = normalizedQuery
    ? tab.blocks.reduce((sum, blk) => {
        const hay = `${blk.title}\n${blk.text}`.toLowerCase()
        let count = 0
        let pos = hay.indexOf(normalizedQuery, 0)
        while (pos >= 0) {
          count += 1
          pos = hay.indexOf(normalizedQuery, pos + normalizedQuery.length)
        }
        return sum + count
      }, 0)
    : 0
  const activeMatchIdx = matchCount > 0 ? findIndex % matchCount : -1
  const activeMatchOrdinal = activeMatchIdx >= 0 ? activeMatchIdx + 1 : 0

  const inspectedBlock =
    inspectBlockId ? tab.blocks.find((b) => b.id === inspectBlockId) ?? tab.blocks[0] : null

  useEffect(() => {
    setFindIndex(0)
  }, [activeTabId])

  useEffect(() => {
    if (!findOpen || markdownMode || activeMatchIdx < 0) return
    const activeMark = viewportRef.current?.querySelector<HTMLElement>('[data-find-active="true"]')
    activeMark?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [findOpen, markdownMode, findQuery, activeMatchIdx, activeTabId])

  // 按「页内查找 → 块级标注 → 检查元素」顺序优先消费 Esc，阻止越级触发全宽还原
  useEffect(() => {
    if (escDisabled) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (findOpen && !markdownMode) {
        event.preventDefault()
        setFindOpen(false)
      } else if (annotateMode) {
        event.preventDefault()
        setAnnotateMode(false)
      } else if (inspectBlockId && !markdownMode) {
        event.preventDefault()
        setInspectBlockId(null)
      }
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [escDisabled, findOpen, markdownMode, annotateMode, inspectBlockId])

  function cycleZoom() {
    const curIdx = ZOOM_STEPS.indexOf(zoom as (typeof ZOOM_STEPS)[number])
    const next = ZOOM_STEPS[(curIdx + 1) % ZOOM_STEPS.length] ?? 100
    setZoomByTab((prev) => ({ ...prev, [tab.id]: next }))
  }

  function showNotice(text: string) {
    setNotice(text)
    window.setTimeout(() => {
      setNotice((cur) => (cur === text ? null : cur))
    }, 2400)
  }

  return (
    <aside
      aria-label="侧边浏览器预览"
      className={`flex min-h-0 flex-col bg-bg ${
        expanded
          ? 'min-w-0 flex-1'
          : 'min-w-0 flex-1 lg:w-[390px] lg:flex-none lg:border-l lg:border-line xl:w-[440px]'
      }`}
    >
      {/* 40px 单行地址与动作栏（与 Electron 客户端 SideBrowserToolbar 1:1 对齐） */}
      <div className="flex h-[40px] shrink-0 items-center gap-1 border-b border-line px-2">
        <div className="flex shrink-0 items-center gap-0.5 text-ink3">
          <span className="inline-flex size-6 items-center justify-center rounded-[6px] opacity-40">
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.65} />
          </span>
          <span className="inline-flex size-6 items-center justify-center rounded-[6px] opacity-40">
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.65} />
          </span>
          <button
            type="button"
            aria-label="刷新页面"
            onClick={() => showNotice('已刷新当前网页视图')}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] transition-colors duration-120 hover:bg-hover"
          >
            <RotateCw className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        </div>

        <div className="flex h-[28px] min-w-0 flex-1 items-center gap-1.5 rounded-[8px] bg-soft px-2.5">
          <Lock className="h-3 w-3 shrink-0 text-ink4" strokeWidth={1.65} />
          <span className="flex min-w-0 flex-1 items-center truncate text-ui leading-[1.35] tracking-[-0.01em] -translate-y-[0.5px]">
            <span className="shrink-0 font-medium text-ink">{tab.host}</span>
            <span className="min-w-0 truncate text-ink4">{tab.path}</span>
          </span>
          {zoom !== 100 && (
            <button
              type="button"
              onClick={() => setZoomByTab((prev) => ({ ...prev, [tab.id]: 100 }))}
              title="点击重置缩放至 100% (⌘0)"
              className="tnum shrink-0 cursor-pointer rounded-[5px] bg-bg px-1.5 py-0.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
            >
              {zoom}%
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            aria-label="块级标注选区"
            aria-pressed={annotateMode}
            title={annotateMode ? '退出块级标注' : '标注网页区块引用到对话'}
            onClick={() => {
              setMarkdownMode(false)
              setAnnotateMode((v) => !v)
            }}
            className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors duration-120 ${
              annotateMode ? 'bg-sel text-ink' : 'text-ink3 hover:bg-hover'
            }`}
          >
            <MousePointerClick className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            aria-label="发给当前对话"
            title="发给当前对话"
            onClick={() => {
              onQuoteToChat(tab, tab.blocks[0]?.text ?? tab.heading)
              showNotice('已把当前网页摘要引用到对话')
            }}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <MessageSquare className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            aria-label="存入知识库"
            title={
              savedStatus === 'active'
                ? '该网页已入库知识库'
                : savedStatus === 'pending'
                  ? '已加入知识库待入库'
                  : '抓取并存入知识库待入库'
            }
            onClick={() => {
              if (savedStatus === 'active') {
                showNotice('该网页已入库知识库')
                return
              }
              if (savedStatus === 'pending') {
                showNotice('已在知识库「待入库」列表中')
                return
              }
              onSaveToKnowledge(tab)
              showNotice('已抓取并加入知识库「待入库」')
            }}
            className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors duration-120 ${
              alreadySaved ? 'text-ink' : 'text-ink3 hover:bg-hover'
            }`}
          >
            {alreadySaved ? (
              <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
            ) : (
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
            )}
          </button>
          <button
            type="button"
            aria-label="Markdown 预览"
            aria-pressed={markdownMode}
            title="切换抓取后的 Markdown 预览"
            onClick={() => {
              setAnnotateMode(false)
              setFindOpen(false)
              setMarkdownMode((v) => !v)
            }}
            className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors duration-120 ${
              markdownMode ? 'bg-sel text-ink' : 'text-ink3 hover:bg-hover'
            }`}
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            aria-label="在系统浏览器打开"
            title="在系统浏览器打开"
            onClick={() => showNotice(`外部链接：https://${tab.host}${tab.path}`)}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        </div>
      </div>

      {/* 交互体验提示条：演示 M32 新增的 ⌘F 悬浮查找、每标签独立缩放与 ⇧+右键 检查元素 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-subtle px-3 py-1.5 text-micro text-ink3">
        <span>Electron 独立分区 · 浏览增强体验</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              setMarkdownMode(false)
              setFindOpen((v) => !v)
            }}
            className={`inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 transition-colors duration-120 ${
              findOpen && !markdownMode
                ? 'bg-sel font-medium text-ink'
                : 'text-ink2 hover:bg-hover'
            }`}
          >
            <Search className="h-2.5 w-2.5" strokeWidth={1.8} />
            <span>⌘F 查找</span>
          </button>
          <button
            type="button"
            onClick={cycleZoom}
            className="tnum inline-flex h-5 cursor-pointer items-center rounded-[5px] px-1.5 text-ink2 transition-colors duration-120 hover:bg-hover"
          >
            缩放 {zoom}%
          </button>
          <button
            type="button"
            onClick={() => {
              setMarkdownMode(false)
              setInspectBlockId((cur) => (cur ? null : tab.blocks[0]?.id ?? null))
            }}
            className={`inline-flex h-5 cursor-pointer items-center gap-1 rounded-[5px] px-1.5 transition-colors duration-120 ${
              inspectBlockId && !markdownMode
                ? 'bg-sel font-medium text-ink'
                : 'text-ink2 hover:bg-hover'
            }`}
          >
            <Code2 className="h-2.5 w-2.5" strokeWidth={1.8} />
            <span>⇧+右键检查</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-2 border-b border-line bg-soft px-3 py-1.5 text-micro text-ink2">
          <span>{notice}</span>
          <button
            type="button"
            aria-label="关闭提示"
            onClick={() => setNotice(null)}
            className="cursor-pointer rounded p-0.5 text-ink4 hover:bg-hover"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {/* 主网页视口区域 */}
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-bg">
        {/* Chrome 风格右上角悬浮页内查找卡片（E4、Satin UI） */}
        {findOpen && !markdownMode && (
          <div
            role="search"
            aria-label="页内查找"
            className="panel-fade-in absolute top-2.5 right-3 z-20 flex h-[36px] w-[264px] max-w-[calc(100%-24px)] items-center gap-1 rounded-[10px] border border-line2 bg-surface pr-1.5 pl-2.5 shadow-input"
          >
            <input
              type="text"
              aria-label="查找关键词"
              value={findQuery}
              onChange={(e) => {
                setFindQuery(e.target.value)
                setFindIndex(0)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && matchCount > 0) {
                  e.preventDefault()
                  setFindIndex((i) =>
                    e.shiftKey ? (i - 1 + matchCount) % matchCount : (i + 1) % matchCount,
                  )
                }
              }}
              placeholder="在页面中查找…"
              className="min-w-0 flex-1 bg-transparent text-meta text-ink outline-none placeholder:text-ink4"
            />
            {findQuery.trim() && (
              <span className="tnum shrink-0 px-1 text-micro text-ink3">
                {matchCount > 0 ? `${activeMatchOrdinal} / ${matchCount}` : '无匹配'}
              </span>
            )}
            <span aria-hidden="true" className="mx-0.5 h-3.5 w-px shrink-0 bg-line" />
            <button
              type="button"
              aria-label="上一个匹配"
              disabled={matchCount === 0}
              onClick={() =>
                setFindIndex((i) => (matchCount > 0 ? (i - 1 + matchCount) % matchCount : 0))
              }
              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 hover:bg-hover disabled:opacity-35"
            >
              <ChevronUp className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              aria-label="下一个匹配"
              disabled={matchCount === 0}
              onClick={() => setFindIndex((i) => (matchCount > 0 ? (i + 1) % matchCount : 0))}
              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 hover:bg-hover disabled:opacity-35"
            >
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
            <button
              type="button"
              aria-label="关闭查找"
              onClick={() => setFindOpen(false)}
              className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-ink3 hover:bg-hover"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.7} />
            </button>
          </div>
        )}

        <div ref={viewportRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          {markdownMode ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-micro text-ink3">
                <span>Markdown 抓取预览（与存入知识库完全同源）</span>
                <button
                  type="button"
                  onClick={() => setMarkdownMode(false)}
                  className="cursor-pointer rounded px-1.5 py-0.5 text-ink2 hover:bg-hover"
                >
                  返回网页
                </button>
              </div>
              <pre className="overflow-x-auto rounded-[10px] border border-rc-line bg-rc-well p-3 font-mono text-micro leading-[1.65] whitespace-pre-wrap text-ink2">
                {tab.markdown}
              </pre>
            </div>
          ) : (
            <div
              style={{
                fontSize: `${Math.round(13 * (zoom / 100))}px`,
              }}
              className={findOpen ? 'space-y-3 pt-9' : 'space-y-3'}
            >
              {annotateMode && (
                <div className="rounded-[8px] border border-line2 bg-soft px-2.5 py-1.5 text-micro text-ink2">
                  块级标注已开启：点击下方任意段落区块，即可作为结构化引用插入对话。
                </div>
              )}

              <div>
                <div className="font-mono text-micro text-ink3">{tab.subtitle}</div>
                <h4 className="mt-1 text-[1.15em] font-semibold tracking-[-0.015em] text-ink">
                  {tab.heading}
                </h4>
              </div>

              <div className="space-y-2.5">
                {(() => {
                  let matchOffset = 0
                  const activeQuery = findOpen ? findQuery : ''
                  return tab.blocks.map((blk) => {
                    const inspected = inspectBlockId === blk.id
                    const titleHl = highlightMatches(blk.title, activeQuery, matchOffset, activeMatchIdx)
                    matchOffset = titleHl.nextOffset
                    const textHl = highlightMatches(blk.text, activeQuery, matchOffset, activeMatchIdx)
                    matchOffset = textHl.nextOffset

                    const handleSelectBlock = () => {
                      if (annotateMode) {
                        onQuoteToChat(tab, `${blk.title}：${blk.text}`)
                        setAnnotateMode(false)
                        showNotice(`已标注引用「${blk.title}」`)
                      } else if (inspectBlockId) {
                        setInspectBlockId(blk.id)
                      }
                    }

                    const cardClasses = `w-full rounded-[9px] border p-3 text-left transition-colors duration-120 ${
                      annotateMode
                        ? 'cursor-pointer border-ink bg-surface-subtle hover:bg-sel'
                        : inspected
                          ? 'cursor-pointer border-ink bg-rc-well'
                          : inspectBlockId
                            ? 'cursor-pointer border-rc-line bg-rc-well hover:bg-sel'
                            : 'border-rc-line bg-rc-well'
                    }`

                    const content = (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-ink">{titleHl.nodes}</span>
                          {(annotateMode || inspected) && (
                            <span className="font-mono text-micro text-ink3">{blk.tag}</span>
                          )}
                        </div>
                        <p className="mt-1 leading-[1.6] text-ink2">{textHl.nodes}</p>
                      </>
                    )

                    if (annotateMode || inspectBlockId) {
                      return (
                        <button
                          key={blk.id}
                          type="button"
                          onClick={handleSelectBlock}
                          aria-label={annotateMode ? `标注引用 ${blk.title}` : `检查元素 ${blk.title}`}
                          className={cardClasses}
                        >
                          {content}
                        </button>
                      )
                    }

                    return (
                      <div key={blk.id} className={cardClasses}>
                        {content}
                      </div>
                    )
                  })
                })()}
              </div>
            </div>
          )}
        </div>

        {/* 右键检查元素轻面板（模拟 ⇧+右键 → 检查元素） */}
        {inspectedBlock && !markdownMode && (
          <div className="shrink-0 border-t border-line bg-rc-well px-3 py-2 font-mono text-micro text-ink2">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-medium text-ink">
                检查元素 · {inspectedBlock.tag}
              </span>
              <button
                type="button"
                aria-label="关闭检查元素"
                onClick={() => setInspectBlockId(null)}
                className="cursor-pointer rounded p-0.5 text-ink4 hover:bg-hover"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-ink3">
              <span>partition: persist:side-browser</span>
              <span>zoom: {zoom}%</span>
              <span>permissions: denied</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

import { BookOpen, Check, Download, Plus, Quote, X } from 'lucide-react'
import { useState } from 'react'
import {
  DemoExcalidrawSvg,
  type DemoGenViewId,
  DemoHtmlCalculatorBody,
  DemoSignedBarSvg,
} from './GenViewPreviewBlocks'
import { AttentionDot } from './primitives'

// 右侧 640px 宽画布生成式视图与离线 Excalidraw 白板工作区预览（D56、D76.3、D76.4）
export function GenViewDockPreview({
  viewId,
  expanded,
  boardRevision,
  boardExtraNode,
  savedToKnowledge,
  onSaveBoardCow,
  onSaveToKnowledge,
  onBringToChat,
  onClose,
}: {
  viewId: DemoGenViewId
  expanded: boolean
  boardRevision: number
  boardExtraNode: boolean
  savedToKnowledge: boolean
  onSaveBoardCow: (nextExtraNode: boolean) => void
  onSaveToKnowledge: () => void
  onBringToChat: () => void
  onClose: () => void
}) {
  const isBoard = viewId === 'gen-board-arch'
  const isHtml = viewId === 'gen-html-calc'
  const [draftExtraNode, setDraftExtraNode] = useState(boardExtraNode)
  const [notice, setNotice] = useState<string | null>(null)
  const dirty = isBoard && draftExtraNode !== boardExtraNode

  const title = isBoard
    ? '生成式视图存储与编辑架构'
    : isHtml
      ? '提示词缓存收益与响应延迟测算器'
      : '缓存收益与不可变存储方案视图'

  return (
    <aside
      aria-label={`生成式视图宽画布：${title}`}
      className={`panel-fade-in flex min-h-0 flex-col border-l border-line bg-bg ${
        expanded ? 'min-w-0 flex-1' : 'w-full shrink-0 lg:w-[480px]'
      }`}
    >
      {/* 合并单行顶栏：标题、版次、中性未保存指示与按需主按钮 + 精简动作条 */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-ui font-medium text-ink">{title}</span>
          {isBoard && boardRevision > 1 && (
            <span className="tnum shrink-0 text-micro text-ink3">第 {boardRevision} 版</span>
          )}
          {dirty && (
            <span className="inline-flex shrink-0 items-center gap-1.5 text-meta text-ink3">
              <AttentionDot tone="attn" />
              <span>未保存</span>
            </span>
          )}
          {!dirty && notice && <span className="shrink-0 text-micro text-ink3">{notice}</span>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {isBoard && (
            <button
              type="button"
              onClick={() => {
                setDraftExtraNode((prev) => !prev)
                setNotice(null)
              }}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
            >
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>{draftExtraNode ? '移除批注' : '添加批注'}</span>
            </button>
          )}
          {dirty && (
            <button
              type="button"
              onClick={() => {
                onSaveBoardCow(draftExtraNode)
                setNotice(`已保存为第 ${boardRevision + 1} 版`)
              }}
              className="btn-primary inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2.5 text-micro font-medium"
            >
              <Check className="h-3 w-3" strokeWidth={1.8} />
              <span>保存改动</span>
            </button>
          )}
          <button
            type="button"
            title={isHtml ? '导出双层离线 HTML' : '导出净化 SVG'}
            aria-label={isHtml ? '导出双层离线 HTML' : '导出净化 SVG'}
            onClick={() => setNotice(isHtml ? '已导出离线 HTML' : '已导出 SVG')}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="带回对话继续讨论"
            aria-label="带回对话继续讨论"
            onClick={onBringToChat}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <Quote className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title={savedToKnowledge ? '已在待入库列表' : '存入知识库'}
            aria-label="存入知识库"
            onClick={() => {
              onSaveToKnowledge()
              setNotice(savedToKnowledge ? '已在待入库' : '已存待入库')
            }}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="关闭宽画布"
            aria-label="关闭宽画布"
            onClick={onClose}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink4 transition-colors duration-120 hover:bg-hover"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        </div>
      </div>

      {/* 单层平铺画布内容区：直接依托 --bg 呈现，与桌面版 Excalidraw 画布保持一致 */}
      <div className="scroll-fade-y min-h-0 flex-1 overflow-y-auto p-4">
        {isBoard ? (
          <div className="flex flex-col gap-3">
            <div className="py-1">
              <DemoExcalidrawSvg extraNode={draftExtraNode} />
            </div>
            <p className="m-0 border-t border-rc-line pt-3 text-meta leading-[1.6] text-ink3">
              白板资源完全离线打包（内置本地字体与中文界面），编辑保存采用不可变写时复制生成新文件并递增版次，缩放切换大窗时未保存草稿自动保留。
            </p>
          </div>
        ) : isHtml ? (
          <div className="flex flex-col gap-4">
            <DemoHtmlCalculatorBody />
            <p className="m-0 border-t border-rc-line pt-3 text-meta leading-[1.6] text-ink3">
              画布运行在 Electron 独立跨站 OOPIF 子进程与零外联 CSP 中，通过离线微样式桥实时消费四组合设计令牌；支持导出双层离线沙盒 HTML 与主进程缩放感知无裁切 PNG，一键存入知识库时仅保留脱敏纯 Markdown。
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="text-ui font-medium text-ink">
              提示词缓存净省与冷启动损耗趋势
            </div>
            <DemoSignedBarSvg />
            <p className="m-0 border-t border-rc-line pt-3 text-meta leading-[1.6] text-ink3">
              图表采用墨色主导的低饱和矿物色板（--chart-1..6），随净灰 Satin / 暖纸 Warm × 浅/深四组合实时联动，离线导出完整保留负值域零基线与全部复合块。
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}

import { BookOpen, Check, Download, Plus, Quote, Wrench, X } from 'lucide-react'
import { useState } from 'react'
import {
  DemoExcalidrawSvg,
  type DemoGenViewId,
  DemoSignedBarSvg,
} from './GenViewPreviewBlocks'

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
  const [draftExtraNode, setDraftExtraNode] = useState(boardExtraNode)
  const [notice, setNotice] = useState<string | null>(null)
  const dirty = isBoard && draftExtraNode !== boardExtraNode

  const title = isBoard ? '生成式视图存储与编辑架构' : '缓存收益与不可变存储方案视图'

  return (
    <aside
      aria-label={`生成式视图宽画布：${title}`}
      className={`panel-fade-in flex min-h-0 flex-col border-l border-line bg-bg ${
        expanded ? 'min-w-0 flex-1' : 'w-full shrink-0 lg:w-[480px]'
      }`}
    >
      {/* 顶栏（零主按钮抢焦，共用离线净化导出 / 带回对话 / 存知识库动作） */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <Wrench className="h-3.5 w-3.5 shrink-0 text-ink3" strokeWidth={1.65} />
          <span className="truncate text-ui font-medium text-ink">{title}</span>
          {isBoard && (
            <span className="tnum shrink-0 text-micro text-ink3">第 {boardRevision} 版</span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {notice && <span className="mr-1 text-micro text-ink3">{notice}</span>}
          <button
            type="button"
            title="导出净化 SVG"
            aria-label="导出净化 SVG"
            onClick={() => setNotice('已导出 SVG')}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="带回对话继续讨论"
            aria-label="带回对话继续讨论"
            onClick={onBringToChat}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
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
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
          <button
            type="button"
            title="关闭宽画布"
            aria-label="关闭宽画布"
            onClick={onClose}
            className="flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-ink3 transition-colors duration-120 hover:bg-hover"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.65} />
          </button>
        </div>
      </div>

      {/* 白板编辑状态栏（不可变 COW 保存演示，仅脏态激活主按钮） */}
      {isBoard && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-surface-subtle px-3 py-1.5">
          <div className="flex min-w-0 items-center gap-2 text-meta text-ink3">
            <span className="tnum">640px 离线宽画布</span>
            {dirty && <span className="text-warn">有未保存修改</span>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setDraftExtraNode((prev) => !prev)
                setNotice(null)
              }}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] border border-line2 bg-bg px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
            >
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>{draftExtraNode ? '移除批注节点' : '添加批注节点'}</span>
            </button>
            <button
              type="button"
              disabled={!dirty}
              onClick={() => {
                onSaveBoardCow(draftExtraNode)
                setNotice(`已保存为第 ${boardRevision + 1} 版`)
              }}
              className={`inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] px-2.5 text-micro font-medium transition-colors duration-120 disabled:cursor-default disabled:opacity-40 ${
                dirty ? 'btn-primary' : 'bg-soft text-ink3'
              }`}
            >
              <Check className="h-3 w-3" strokeWidth={1.8} />
              <span>保存改动</span>
            </button>
          </div>
        </div>
      )}

      {/* 画布内容区 */}
      <div className="scroll-fade-y min-h-0 flex-1 overflow-y-auto p-4">
        {isBoard ? (
          <div className="flex flex-col gap-3">
            <div className="rounded-[10px] border border-line bg-rc-well p-3">
              <div className="rounded-[8px] border border-line bg-surface p-3">
                <DemoExcalidrawSvg extraNode={draftExtraNode} />
              </div>
            </div>
            <p className="m-0 text-meta leading-[1.6] text-ink3">
              白板资源完全离线打包（内置本地字体与中文界面），编辑保存采用不可变写时复制生成新文件并递增版次，缩放切换大窗时未保存草稿自动保留。
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <div className="rounded-[10px] border border-line bg-rc-well p-3">
              <div className="mb-2 text-ui font-medium text-ink">
                提示词缓存净省与冷启动损耗趋势
              </div>
              <div className="rounded-[8px] border border-line bg-surface p-3">
                <DemoSignedBarSvg />
              </div>
            </div>
            <p className="m-0 text-meta leading-[1.6] text-ink3">
              图表低饱和语义色板（--chart-1..6）随净灰 Satin / 暖纸 Warm × 浅/深四组合实时联动，离线导出完整保留负值域零基线与全部复合块。
            </p>
          </div>
        )}
      </div>
    </aside>
  )
}

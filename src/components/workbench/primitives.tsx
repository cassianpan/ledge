import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// 6px 语义圆点（Satin 为中性墨点，Warm 随 --attn 切换暖赭；ok/pulse 用于底栏在线呼吸灯）
export function AttentionDot({
  tone = 'attn',
  pulse = false,
  className = '',
}: {
  tone?: 'attn' | 'ok' | 'danger'
  pulse?: boolean
  className?: string
}) {
  const core = tone === 'ok' ? 'bg-ok' : tone === 'danger' ? 'bg-danger' : 'bg-attn'
  const halo = tone === 'ok' ? 'bg-ok/25' : tone === 'danger' ? 'bg-danger/25' : 'bg-attn/25'

  if (!pulse) {
    return (
      <span
        aria-hidden="true"
        className={`inline-block h-[6px] w-[6px] shrink-0 rounded-full ${core} ${className}`}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex h-[6px] w-[6px] shrink-0 items-center justify-center rounded-full ${className}`}
    >
      <span
        className={`sync-breathe pointer-events-none absolute -inset-[3px] rounded-full ${halo}`}
      />
      <span className={`relative block h-[6px] w-[6px] rounded-full ${core}`} />
    </span>
  )
}

// 纯图标复制按钮：用于代码、Diff、流程图与单行命令凹槽
export function CopyIconButton({
  text,
  label = '复制',
  size = 'sm',
  className = '',
}: {
  text: string
  label?: string
  size?: 'xs' | 'sm'
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  async function handleCopy() {
    if (!navigator.clipboard?.writeText) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        setCopied(false)
        timerRef.current = null
      }, 1500)
    } catch {
      // 剪贴板不可用时静默忽略
    }
  }

  const box = size === 'xs' ? 'size-5 rounded-[5px]' : 'size-6 rounded-[6px]'
  const iconCls = size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5'

  return (
    <button
      type="button"
      aria-label={copied ? '已复制' : label}
      title={copied ? '已复制' : label}
      onClick={(e) => {
        e.stopPropagation()
        void handleCopy()
      }}
      className={`ui-pressable inline-flex shrink-0 cursor-pointer items-center justify-center bg-transparent text-ink3 transition-colors duration-120 hover:bg-hover ${box} ${className}`}
    >
      {copied ? (
        <Check className={`${iconCls} text-ink2`} strokeWidth={1.9} />
      ) : (
        <Copy className={iconCls} strokeWidth={1.65} />
      )}
    </button>
  )
}

// 两行 Satin 对比槽（与桌面端 ui/DiffBox.tsx 一致）：上行浅凹槽删除线，下行工作板底色或就地无框编辑
export function DiffBox({
  before,
  after,
  beforeLabel = '原来',
  afterLabel = '改为',
  editing = false,
  onChangeAfter,
  className = '',
}: {
  before?: string | null
  after: string
  beforeLabel?: string
  afterLabel?: string
  editing?: boolean
  onChangeAfter?: (next: string) => void
  className?: string
}) {
  const hasBefore = Boolean(before && before.trim().length > 0)

  return (
    <div className={`overflow-hidden rounded-[9px] border border-line ${className}`}>
      {hasBefore && (
        <div className="grid grid-cols-[44px_minmax(0,1fr)] items-baseline gap-2.5 bg-rc-well px-3.5 py-2.5">
          <span className="text-micro font-medium text-ink3 select-none">{beforeLabel}</span>
          <span className="min-w-0 text-ui leading-[1.6] break-words whitespace-pre-wrap text-ink3 line-through decoration-ink3/55">
            {before}
          </span>
        </div>
      )}
      <div
        className={`grid grid-cols-[44px_minmax(0,1fr)] items-baseline gap-2.5 bg-bg px-3.5 py-2.5 ${
          hasBefore ? 'border-t border-line' : ''
        }`}
      >
        <span className="text-micro font-medium text-ink3 select-none">{afterLabel}</span>
        {editing ? (
          <textarea
            rows={Math.max(2, after.split('\n').length)}
            aria-label={afterLabel}
            value={after}
            onChange={(e) => onChangeAfter?.(e.target.value)}
            className="w-full min-w-0 resize-none border-0 bg-transparent p-0 text-ui leading-[1.6] text-ink outline-none"
          />
        ) : (
          <span className="min-w-0 text-ui leading-[1.6] break-words whitespace-pre-wrap text-ink">
            {after}
          </span>
        )}
      </div>
    </div>
  )
}

// 统一 Satin 开关
export function ToggleSwitch({
  checked,
  label,
  size = 'sm',
  onChange,
}: {
  checked: boolean
  label: string
  size?: 'sm' | 'md'
  onChange: () => void
}) {
  const track = size === 'md' ? 'h-5 w-9' : 'h-[18px] w-[32px]'
  const knob = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'
  const translate =
    size === 'md'
      ? checked
        ? 'translate-x-[18px]'
        : 'translate-x-[2px]'
      : checked
        ? 'translate-x-[15px]'
        : 'translate-x-[2px]'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation()
        onChange()
      }}
      className={`relative inline-flex shrink-0 cursor-pointer items-center rounded-full transition-colors duration-160 ${track} ${
        checked ? 'bg-btn-primary-bg' : 'bg-line2'
      }`}
    >
      <span
        className={`inline-block rounded-full bg-knob shadow-knob transition-transform duration-160 ${knob} ${translate}`}
      />
    </button>
  )
}

// 记忆页、知识库页筛选栏右侧轻量向量提示胶囊
export function EmbeddingPill({
  onClick,
  className = '',
}: {
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      title="当前仅使用关键词检索，点击配置向量服务"
      onClick={onClick}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full bg-soft px-2.5 py-1 text-micro whitespace-nowrap text-ink3 transition-colors duration-120 hover:bg-hover ${className}`}
    >
      <span>关键词检索</span>
      <span aria-hidden="true">·</span>
      <span className="font-medium text-ink">配置向量</span>
    </button>
  )
}

// 无顶栏单行 Satin 命令凹槽（用于 MCP 详情）：轻语法着色 + 右侧纯图标复制
export function CommandWell({
  command,
  args = [],
  url,
  copyLabel,
}: {
  command?: string
  args?: readonly string[]
  url?: string
  copyLabel?: string
}) {
  if (url) {
    let protocol = ''
    let host = url
    let rest = ''
    try {
      const parsed = new URL(url)
      protocol = `${parsed.protocol}//`
      host = parsed.host
      rest = `${parsed.pathname}${parsed.search}${parsed.hash}`
    } catch {
      // 保留原始文本
    }
    return (
      <div className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-rc-well py-2.5 pr-2.5 pl-3.5 font-mono text-meta leading-[1.5]">
        <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
          {protocol ? (
            <>
              <span className="text-syn-com">{protocol}</span>
              <span className="font-medium text-ink">{host}</span>
              <span className="text-syn-fn">{rest}</span>
            </>
          ) : (
            <span className="text-ink">{url}</span>
          )}
        </div>
        <CopyIconButton text={url} label={copyLabel ?? '复制地址'} size="sm" />
      </div>
    )
  }

  const parts = [command ?? '', ...args].filter(Boolean)
  const copyText = parts.join(' ')

  return (
    <div className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-rc-well py-2.5 pr-2.5 pl-3.5 font-mono text-meta leading-[1.5]">
      <div className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap">
        <span aria-hidden="true" className="mr-2 text-syn-com select-none">
          $
        </span>
        {parts.map((part, idx) => {
          const cls =
            idx === 0
              ? 'font-medium text-ink'
              : part.startsWith('-')
                ? 'text-syn-fn'
                : part.startsWith('@') || part.includes('/')
                  ? 'text-syn-str'
                  : 'text-ink2'
          return (
            <span key={`${idx}-${part}`} className={cls}>
              {idx > 0 ? ' ' : ''}
              {part}
            </span>
          )
        })}
      </div>
      {copyText && <CopyIconButton text={copyText} label={copyLabel ?? '复制命令'} size="sm" />}
    </div>
  )
}

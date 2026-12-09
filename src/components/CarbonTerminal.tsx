import { useState } from 'react'
import { CopyButton } from './CopyButton'

interface TerminalPreset {
  id: string
  label: string
  command: string
  output: string[]
}

const PRESETS: readonly [TerminalPreset, ...TerminalPreset[]] = [
  {
    id: 'context',
    label: 'context',
    command: 'ledge context',
    output: [
      'profile   v2 · 测试用户 · 架构设计 / 技术评审（关于我 + 表达与协作规范）',
      'mirror    ~/.ledge/profile.md (0600, auto-synced read-only)',
      'groups    架构与评审 (1) · 产品规划 (2)',
    ],
  },
  {
    id: 'mirror',
    label: 'profile.md',
    command: 'cat ~/.ledge/profile.md',
    output: [
      '<!-- version: v2 | 只读镜像，修改请在 Ledge 设置或提案确认 -->',
      '## 关于我        带领 5 人以内全栈团队，统筹 AI 工程与架构演进',
      '## 表达与协作规范  结论先行、短句克制，技术对比末尾给一句明确推荐',
    ],
  },
  {
    id: 'search',
    label: 'memory search',
    command: 'ledge memory search "本地向量"',
    output: [
      '[0.91] 决策 · 数据持久层坚持 SQLite 单库真源 + sqlite-vec 混合检索',
      '[0.86] 想法 · 网页复查命中变化时先生成语义变动摘要再标可能过时',
      'hit 2 memories (local sqlite-vec + FTS5, 14ms)',
    ],
  },
  {
    id: 'mcp',
    label: 'mcp',
    command: 'ledge mcp',
    output: [
      'stdio MCP server ready (read: profile / memory / knowledge)',
      'propose_profile_update / memory / knowledge → pending review queue',
      'socket connected: desktop UI sync enabled',
    ],
  },
]

export function CarbonTerminal({ compact = false }: { compact?: boolean }) {
  const [activeId, setActiveId] = useState<string>(PRESETS[0].id)
  const active = PRESETS.find((p) => p.id === activeId) ?? PRESETS[0]

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-side shadow-card-ring">
      {/* Carbon 风格极简窗口顶栏 */}
      <div className="flex items-center justify-between gap-2 border-b border-line bg-soft px-3 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-dot-close" />
            <span className="h-2.5 w-2.5 rounded-full bg-dot-min" />
            <span className="h-2.5 w-2.5 rounded-full bg-dot-max" />
          </div>
          <div role="tablist" aria-label="ledge 命令行示例" className="flex items-center gap-0.5 overflow-x-auto">
            {PRESETS.map((preset) => {
              const selected = preset.id === active.id
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(preset.id)}
                  className={`h-6 shrink-0 cursor-pointer rounded px-2 font-mono text-micro transition-colors duration-120 ${
                    selected ? 'bg-surface font-medium text-ink shadow-seg' : 'text-ink3 hover:bg-sel'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
        </div>
        <div className="shrink-0">
          <CopyButton text={active.command} label="复制" copiedLabel="已复制" size="sm" />
        </div>
      </div>

      {/* 终端正文 */}
      <div
        className={`font-mono leading-[1.7] ${compact ? 'px-3.5 py-3 text-micro' : 'px-4 py-3.5 text-meta'}`}
      >
        <div className="flex items-center gap-2 text-ink">
          <span className="select-none text-ink3">$</span>
          <span>{active.command}</span>
        </div>
        <div className="mt-2 space-y-0.5 text-ink2">
          {active.output.map((line) => (
            <div key={line} className="truncate">
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

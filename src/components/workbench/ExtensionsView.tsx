import {
  AlertCircle,
  Blocks,
  BookMarked,
  BookOpen,
  Clock,
  Cloud,
  FileText,
  FolderOpen,
  GitFork,
  Globe,
  Laptop,
  Layers,
  ListTodo,
  MessageCircleQuestionMark,
  PencilLine,
  Plus,
  RotateCw,
  Terminal,
  Trash2,
  UserRoundPen,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import type {
  BuiltinPermission,
  BuiltinToolGroup,
  DemoSkillLoadMode,
  DemoTokenEstimate,
  ExtSubTab,
  HandoffTargetItem,
  LocalCommandItem,
  McpServerItem,
  McpServerPermission,
  PluginItem,
  SkillItem,
} from './data'
import { AttentionDot, CommandWell, ToggleSwitch } from './primitives'

interface ExtensionsViewProps {
  subTab: ExtSubTab
  onSubTabChange: (tab: ExtSubTab) => void
  detailId: string | null
  onOpenDetail: (tab: ExtSubTab, id: string) => void
  mcpServers: McpServerItem[]
  onToggleMcp: (id: string) => void
  onReconnectMcp: (id: string) => void
  onSetMcpPermission: (id: string, perm: McpServerPermission) => void
  handoffTargets: HandoffTargetItem[]
  onToggleHandoffTarget: (id: string) => void
  onSetDefaultHandoffTarget: (id: string) => void
  commands: LocalCommandItem[]
  onToggleCommand: (id: string) => void
  builtinGroups: BuiltinToolGroup[]
  onSetBuiltinPermission: (groupId: string, toolId: string, perm: BuiltinPermission) => void
  plugins: PluginItem[]
  onTogglePlugin: (id: string) => void
  skills: SkillItem[]
  onToggleSkill: (id: string) => void
  onSetSkillLoadMode?: (id: string, mode: DemoSkillLoadMode) => void
}

function BuiltinIcon({ icon }: { icon: BuiltinToolGroup['icon'] }) {
  switch (icon) {
    case 'memory':
      return <Layers className="h-4 w-4" strokeWidth={1.65} />
    case 'profile':
      return <UserRoundPen className="h-4 w-4" strokeWidth={1.65} />
    case 'knowledge':
      return <BookOpen className="h-4 w-4" strokeWidth={1.65} />
    case 'web':
      return <Globe className="h-4 w-4" strokeWidth={1.65} />
    case 'files':
      return <FileText className="h-4 w-4" strokeWidth={1.65} />
    case 'terminal':
      return <Terminal className="h-4 w-4" strokeWidth={1.65} />
    case 'clock':
      return <Clock className="h-4 w-4" strokeWidth={1.65} />
    case 'ask':
      return <MessageCircleQuestionMark className="h-4 w-4" strokeWidth={1.65} />
    case 'subtask':
      return <GitFork className="h-4 w-4" strokeWidth={1.65} />
    case 'tasks':
      return <ListTodo className="h-4 w-4" strokeWidth={1.65} />
  }
}

function formatCompactTokens(tokens: number): string {
  return tokens < 1000 ? String(tokens) : `${(tokens / 1000).toFixed(1)}k`
}

function TokenEstimateInline({
  estimate,
  skillLoadMode,
}: {
  estimate?: DemoTokenEstimate
  skillLoadMode?: DemoSkillLoadMode
}) {
  if (!estimate || skillLoadMode === 'off') return null
  if (skillLoadMode === 'manual') {
    return (
      <span className="tnum hidden shrink-0 text-micro whitespace-nowrap text-ink3 md:inline">
        {`常驻 0 · 加载后 +${formatCompactTokens(estimate.onLoad)}`}
      </span>
    )
  }
  if (skillLoadMode === 'always') {
    const bodyTokens = estimate.onLoad > 0 ? estimate.onLoad : estimate.resident
    return (
      <span className="tnum hidden shrink-0 text-micro font-medium whitespace-nowrap text-warn md:inline">
        {`每轮常驻 ~${formatCompactTokens(bodyTokens)}`}
      </span>
    )
  }
  if (estimate.resident <= 0 && estimate.onLoad <= 0) return null
  const label =
    estimate.onLoad > 0
      ? `常驻 ~${formatCompactTokens(estimate.resident)} · 加载后 +${formatCompactTokens(estimate.onLoad)}`
      : `常驻 ~${formatCompactTokens(estimate.resident)}`
  return (
    <span className="tnum hidden shrink-0 text-micro whitespace-nowrap text-ink3 md:inline">
      {label}
    </span>
  )
}

function TokenEstimateDetail({ estimate }: { estimate?: DemoTokenEstimate }) {
  if (!estimate || (estimate.resident <= 0 && estimate.onLoad <= 0)) return null
  return (
    <span className="tnum inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-ink">
      <span>每轮常驻 ~{estimate.resident.toLocaleString('zh-CN')} tokens</span>
      {estimate.onLoad > 0 && (
        <>
          <span aria-hidden="true" className="text-ink4">
            ·
          </span>
          <span className="text-ink2">
            触发加载后 +{estimate.onLoad.toLocaleString('zh-CN')} tokens
          </span>
        </>
      )}
    </span>
  )
}

function StatusBadge({
  tone,
  label,
}: {
  tone: 'ok' | 'danger' | 'muted'
  label: string
}) {
  if (tone === 'ok') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-meta whitespace-nowrap text-ink2">
        <AttentionDot tone="ok" />
        <span>{label}</span>
      </span>
    )
  }
  if (tone === 'danger') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1.5 text-meta font-medium whitespace-nowrap text-danger">
        <AlertCircle className="h-3.5 w-3.5 text-danger" strokeWidth={1.8} />
        <span>{label}</span>
      </span>
    )
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-meta whitespace-nowrap text-ink3">
      <span aria-hidden="true" className="inline-block size-[6px] shrink-0 rounded-full bg-check" />
      <span>{label}</span>
    </span>
  )
}

function ExtensionSection({
  title,
  count,
  pathPill,
  surface = 'card',
  children,
}: {
  title: string
  count: string
  pathPill?: string
  surface?: 'card' | 'plain'
  children: ReactNode
}) {
  return (
    <section aria-label={title} className="mb-5 flex flex-col gap-2 last:mb-0">
      <div className="flex items-center justify-between gap-3 px-0.5 text-meta">
        <div className="flex min-w-0 items-center gap-2">
          <span className="shrink-0 font-medium text-ink3">{title}</span>
          {pathPill && (
            <span className="truncate rounded-[5px] bg-soft px-[7px] py-[2px] font-mono text-micro text-ink3">
              {pathPill}
            </span>
          )}
        </div>
        <span className="tnum shrink-0 text-ink3">{count}</span>
      </div>
      <div
        className={
          surface === 'card'
            ? 'flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface'
            : 'flex flex-col divide-y divide-line'
        }
      >
        {children}
      </div>
    </section>
  )
}

function ExtensionRow({
  icon,
  name,
  mono = false,
  dim = false,
  badge,
  desc,
  descError = false,
  plain = false,
  onOpen,
  right,
}: {
  icon: ReactNode
  name: string
  mono?: boolean
  dim?: boolean
  badge?: string
  desc: string
  descError?: boolean
  plain?: boolean
  onOpen: () => void
  right: ReactNode
}) {
  return (
    <div
      className={`relative flex items-center justify-between gap-4 transition-colors duration-120 hover:bg-hover ${
        plain ? 'px-2.5 py-3' : 'px-4 py-3'
      }`}
    >
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-[8px] text-left after:absolute after:inset-0"
      >
        <span
          aria-hidden="true"
          className={`flex size-[34px] shrink-0 items-center justify-center rounded-[8px] ${
            dim ? 'bg-surface-subtle text-ink4' : 'bg-soft text-ink2'
          }`}
        >
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span
              className={`truncate text-ui font-medium ${mono ? 'font-mono' : ''} ${
                dim ? 'text-ink3' : 'text-ink'
              }`}
            >
              {name}
            </span>
            {badge && (
              <span className="rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink3">
                {badge}
              </span>
            )}
          </span>
          <span className={`truncate text-meta ${descError ? 'text-danger' : 'text-ink3'}`}>
            {desc}
          </span>
        </span>
      </button>
      <div className="relative z-[1] flex shrink-0 items-center gap-3">{right}</div>
    </div>
  )
}

// 扩展 5 分类：全宽直控列表（Skills 按目录分组）+ 760px 整页详情下钻（MCP 无顶栏单行命令凹槽，移除「最近调用」）
export function ExtensionsView({
  subTab,
  onSubTabChange,
  detailId,
  onOpenDetail,
  mcpServers,
  onToggleMcp,
  onReconnectMcp,
  onSetMcpPermission,
  handoffTargets,
  onToggleHandoffTarget,
  onSetDefaultHandoffTarget,
  commands,
  onToggleCommand,
  builtinGroups,
  onSetBuiltinPermission,
  plugins,
  onTogglePlugin,
  skills,
  onToggleSkill,
  onSetSkillLoadMode,
}: ExtensionsViewProps) {
  const [editingCmdNotice, setEditingCmdNotice] = useState(false)

  // ===== 整页详情下钻（最大宽 760px）=====
  if (detailId) {
    // 1. MCP 详情（无顶栏单行命令凹槽 + 纯图标复制，无「最近调用」）
    if (subTab === 'mcp') {
      const server = mcpServers.find((s) => s.id === detailId) ?? mcpServers[0]
      if (!server) return null
      const isLocal = server.transport === 'local'
      return (
        <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-soft text-ink">
                  {isLocal ? (
                    <Laptop className="h-[18px] w-[18px]" strokeWidth={1.65} />
                  ) : (
                    <Cloud className="h-[18px] w-[18px]" strokeWidth={1.65} />
                  )}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="m-0 font-mono text-detail leading-[1.35] font-semibold text-ink">
                      {server.name}
                    </h3>
                    <span className="rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink3">
                      {isLocal ? '本地 MCP' : '远程 MCP'}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-meta text-ink3">
                    {server.status === 'connected' ? (
                      <StatusBadge
                        tone="ok"
                        label={
                          isLocal && server.processState === 'sleeping'
                            ? '已连接 · 按需待命'
                            : '已连接'
                        }
                      />
                    ) : server.status === 'offline' ? (
                      <StatusBadge tone="danger" label="离线" />
                    ) : (
                      <StatusBadge tone="muted" label="已停用" />
                    )}
                    <span>·</span>
                    <span>{server.checkedAt}</span>
                    <span>·</span>
                    <span className="tnum">{server.tools.length} 个工具</span>
                  </div>
                  <p className="m-0 mt-2 text-ui leading-[1.6] text-ink2">{server.description}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2.5 pt-1">
                {server.status === 'offline' && (
                  <button
                    type="button"
                    onClick={() => onReconnectMcp(server.id)}
                    className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-meta font-medium text-ink transition-colors duration-120 hover:bg-hover"
                  >
                    重连
                  </button>
                )}
                <ToggleSwitch
                  checked={server.enabled}
                  size="md"
                  label={`启用 ${server.name}`}
                  onChange={() => onToggleMcp(server.id)}
                />
              </div>
            </header>

            {server.status === 'offline' && server.error && (
              <div className="flex items-center gap-2 rounded-[9px] border border-line bg-rc-well px-3.5 py-2.5 text-meta text-danger">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                <span>{server.error}</span>
              </div>
            )}

            {/* 无顶栏单行命令凹槽 */}
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-meta">
                <span className="font-medium text-ink3">
                  {isLocal ? '启动命令' : '服务端点'}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingCmdNotice((v) => !v)}
                  className="cursor-pointer rounded px-1.5 py-0.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                >
                  {editingCmdNotice ? '收起' : '修改'}
                </button>
              </div>
              <CommandWell
                command={server.command}
                args={server.args}
                url={server.url}
                copyLabel={isLocal ? '复制启动命令' : '复制服务地址'}
              />
              {editingCmdNotice && (
                <div className="rounded-[9px] border border-line bg-surface-subtle px-3.5 py-2 text-micro text-ink3">
                  可在桌面端就地调整命令参数、工作目录与系统钥匙串环境变量，保存后立即重连。
                </div>
              )}
            </section>

            {/* 环境、工作目录与上下文开销元数据 */}
            {(server.cwd ||
              (server.envNames && server.envNames.length > 0) ||
              server.tokenEstimate) && (
              <dl className="m-0 flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface-subtle text-meta">
                {server.tokenEstimate && (
                  <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                    <dt className="text-ink3">上下文开销</dt>
                    <dd className="m-0">
                      <TokenEstimateDetail estimate={server.tokenEstimate} />
                    </dd>
                  </div>
                )}
                {server.cwd && (
                  <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                    <dt className="text-ink3">工作目录</dt>
                    <dd className="m-0 truncate font-mono text-ink">{server.cwd}</dd>
                  </div>
                )}
                {server.envNames && server.envNames.length > 0 && (
                  <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                    <dt className="text-ink3">环境变量</dt>
                    <dd className="m-0 truncate font-mono text-ink">
                      {server.envNames.join(' · ')}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {/* 工具与权限设置 */}
            <section className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-meta font-medium text-ink3">
                  提供工具 · {server.tools.length}
                </span>
                <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                  {(['按风险', '自动执行', '需确认'] as const).map((perm) => (
                    <button
                      key={perm}
                      type="button"
                      onClick={() => onSetMcpPermission(server.id, perm)}
                      className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                        server.permission === perm
                          ? 'bg-surface font-medium text-ink shadow-seg'
                          : 'text-ink3 hover:bg-sel'
                      }`}
                    >
                      {perm}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
                {server.tools.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-meta"
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-medium text-ink">{tool.name}</div>
                      <div className="truncate text-micro text-ink3">{tool.desc}</div>
                    </div>
                    <span
                      className={`shrink-0 text-micro ${
                        tool.risk === '删除'
                          ? 'font-medium text-danger'
                          : tool.risk === '写'
                            ? 'font-medium text-attn'
                            : 'text-ink3'
                      }`}
                    >
                      {tool.risk === '删除' ? '删除 · 每次确认' : tool.risk}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* 底部柔红危险区 */}
            <div className="flex items-center justify-between border-t border-line pt-4 text-meta">
              <span className="text-ink3">调用历史与执行过程集中在控制台「执行记录」查看</span>
              <button
                type="button"
                className="h-7 cursor-pointer rounded-[7px] bg-danger-soft px-3 text-micro font-medium text-danger-ink transition-colors duration-120 hover:opacity-85"
              >
                移除服务
              </button>
            </div>
          </div>
        </main>
      )
    }

    // 2. Skill 详情（含 4 档载入模式、作用范围与 SKILL.md 单底色凹槽预览）
    if (subTab === 'skills') {
      const skill = skills.find((s) => s.id === detailId) ?? skills[0]
      if (!skill) return null
      const sourceLabel =
        skill.source === 'ledge'
          ? 'Ledge 目录'
          : skill.source === 'antigravity'
            ? 'Antigravity'
            : skill.source === 'codex'
              ? 'Codex'
              : 'Claude Code'
      const modeLabel: Record<DemoSkillLoadMode, string> = {
        auto: '智能按需',
        manual: '手动调用',
        always: '始终生效',
        off: '已停用',
      }
      return (
        <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-soft text-ink">
                  <BookMarked className="h-[18px] w-[18px]" strokeWidth={1.65} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="m-0 font-mono text-detail font-semibold text-ink">
                      {skill.name}
                    </h3>
                    <span className="rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink3">
                      {sourceLabel}
                    </span>
                    {skill.scopeLabel && skill.scopeLabel !== '全部对话' && (
                      <span className="rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink2">
                        分组：{skill.scopeLabel}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-meta text-ink3">
                    <StatusBadge
                      tone={skill.loadMode !== 'off' ? 'ok' : 'muted'}
                      label={modeLabel[skill.loadMode]}
                    />
                    <span>·</span>
                    <span className="truncate font-mono text-micro">{skill.path}</span>
                  </div>
                  <p className="m-0 mt-2 text-ui leading-[1.6] text-ink2">{skill.desc}</p>
                </div>
              </div>
              <select
                aria-label={`${skill.name} 的载入模式`}
                value={skill.loadMode}
                onChange={(e) => {
                  const next = e.target.value as DemoSkillLoadMode
                  if (onSetSkillLoadMode) onSetSkillLoadMode(skill.id, next)
                  else onToggleSkill(skill.id)
                }}
                className={`h-8 cursor-pointer rounded-[7px] border border-line bg-surface-subtle px-2.5 text-meta outline-none hover:bg-hover ${
                  skill.loadMode === 'always'
                    ? 'font-medium text-warn'
                    : skill.loadMode === 'off'
                      ? 'text-ink3'
                      : 'text-ink2'
                }`}
              >
                <option value="auto">智能按需</option>
                <option value="manual">手动调用</option>
                <option value="always">始终生效</option>
                <option value="off">已停用</option>
              </select>
            </header>

            <dl className="m-0 flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface-subtle text-meta">
              <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                <dt className="text-ink3">作用范围</dt>
                <dd className="m-0 text-ink2">{skill.scopeLabel ?? '全部对话'}</dd>
              </div>
              {skill.tokenEstimate && (
                <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                  <dt className="text-ink3">上下文开销</dt>
                  <dd className="m-0">
                    {skill.loadMode === 'manual' ? (
                      <span className="tnum text-ink2">
                        每轮常驻 0 tokens · 手动挂载后 +{skill.tokenEstimate.onLoad.toLocaleString('zh-CN')} tokens
                      </span>
                    ) : skill.loadMode === 'always' ? (
                      <span className="tnum font-medium text-warn">
                        每轮常驻全文 ~{skill.tokenEstimate.onLoad.toLocaleString('zh-CN')} tokens
                      </span>
                    ) : (
                      <TokenEstimateDetail estimate={skill.tokenEstimate} />
                    )}
                  </dd>
                </div>
              )}
            </dl>

            <section className="flex flex-col gap-2">
              <div className="text-meta font-medium text-ink3">SKILL.md 正文预览</div>
              <pre className="m-0 overflow-x-auto rounded-[10px] border border-line bg-rc-well p-4 font-mono text-meta leading-[1.65] whitespace-pre-wrap text-ink2">
                {skill.body}
              </pre>
            </section>
          </div>
        </main>
      )
    }

    // 3. 本地命令详情
    if (subTab === 'commands') {
      const cmd = commands.find((c) => c.id === detailId) ?? commands[0]
      if (!cmd) return null
      return (
        <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
              <div className="flex min-w-0 flex-1 items-start gap-3.5">
                <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-soft text-ink">
                  <Terminal className="h-[18px] w-[18px]" strokeWidth={1.65} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 font-mono text-detail font-semibold text-ink">{cmd.name}</h3>
                  <div className="mt-1.5 flex items-center gap-2 text-meta text-ink3">
                    <StatusBadge
                      tone={cmd.enabled ? 'ok' : 'muted'}
                      label={cmd.enabled ? '已允许 · 仅限列出的子命令' : '已停用'}
                    />
                  </div>
                </div>
              </div>
              <ToggleSwitch
                checked={cmd.enabled}
                size="md"
                label={`启用 ${cmd.name}`}
                onChange={() => onToggleCommand(cmd.id)}
              />
            </header>

            <dl className="m-0 flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface-subtle text-meta">
              <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                <dt className="text-ink3">路径</dt>
                <dd className="m-0 truncate font-mono text-ink">{cmd.path}</dd>
              </div>
              <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                <dt className="text-ink3">版本</dt>
                <dd className="tnum m-0 font-mono text-ink">{cmd.version}</dd>
              </div>
              <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                <dt className="text-ink3">工作目录</dt>
                <dd className="m-0 truncate font-mono text-ink">{cmd.cwd}</dd>
              </div>
            </dl>

            <section className="flex flex-col gap-2">
              <div className="text-meta font-medium text-ink3">允许的子命令</div>
              <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
                {cmd.subcommands.map((item) => (
                  <div
                    key={item.sub}
                    className="flex items-center justify-between gap-2 px-4 py-2.5 text-meta"
                  >
                    <span className="font-mono text-ink">{item.sub}</span>
                    <span
                      className={
                        item.risk === '删除'
                          ? 'font-medium text-danger'
                          : item.risk === '写'
                            ? 'font-medium text-attn'
                            : 'text-ink3'
                      }
                    >
                      {item.risk}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      )
    }

    // 4. 内置工具组详情
    if (subTab === 'builtin') {
      const group = builtinGroups.find((g) => g.id === detailId) ?? builtinGroups[0]
      if (!group) return null
      return (
        <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
            <header className="flex items-start gap-3.5 border-b border-line pb-5">
              <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-soft text-ink">
                <BuiltinIcon icon={group.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="m-0 text-detail font-semibold text-ink">{group.name}</h3>
                <div className="mt-1.5 text-meta text-ink3">
                  <StatusBadge tone="ok" label="内置 · 可用" />
                </div>
                <p className="m-0 mt-2 text-ui text-ink2">{group.desc}</p>
              </div>
            </header>

            <section className="flex flex-col gap-2">
              <div className="text-meta font-medium text-ink3">工具与权限</div>
              <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
                {group.tools.map((tool) => (
                  <div
                    key={tool.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="text-ui font-medium text-ink">{tool.name}</div>
                      <div
                        className={`text-micro ${
                          tool.risk === '写' ? 'font-medium text-attn' : 'text-ink3'
                        }`}
                      >
                        {tool.risk}操作
                      </div>
                    </div>
                    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                      {(['自动执行', '需确认', '禁用'] as const).map((perm) => (
                        <button
                          key={perm}
                          type="button"
                          onClick={() => onSetBuiltinPermission(group.id, tool.id, perm)}
                          className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                            tool.permission === perm
                              ? 'bg-surface font-medium text-ink shadow-seg'
                              : 'text-ink3 hover:bg-sel'
                          }`}
                        >
                          {perm}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      )
    }

    // 5. 内置插件详情（含外部交接目标管理）
    const plugin = plugins.find((p) => p.id === detailId) ?? plugins[0]
    if (!plugin) return null
    return (
      <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6">
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
            <div className="flex min-w-0 flex-1 items-start gap-3.5">
              <span className="flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-soft text-ink">
                <Blocks className="h-[18px] w-[18px]" strokeWidth={1.65} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="m-0 text-detail font-semibold text-ink">{plugin.name}</h3>
                  {plugin.core && (
                    <span className="rounded-[5px] bg-soft px-1.5 py-0.5 text-micro text-ink3">
                      核心
                    </span>
                  )}
                </div>
                <div className="mt-1.5">
                  <StatusBadge
                    tone={plugin.enabled ? 'ok' : 'muted'}
                    label={plugin.enabled ? '已打开' : '已关闭'}
                  />
                </div>
                <p className="m-0 mt-2 text-ui leading-[1.6] text-ink2">{plugin.desc}</p>
              </div>
            </div>
            <ToggleSwitch
              checked={plugin.enabled}
              size="md"
              label={`开关 ${plugin.name}`}
              onChange={() => onTogglePlugin(plugin.id)}
            />
          </header>

          <section className="flex flex-col gap-2">
            <div className="text-meta font-medium text-ink3">提供能力</div>
            <dl className="m-0 flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface-subtle text-meta">
              {plugin.tokenEstimate && (
                <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                  <dt className="text-ink3">上下文开销</dt>
                  <dd className="m-0">
                    <TokenEstimateDetail estimate={plugin.tokenEstimate} />
                  </dd>
                </div>
              )}
              {plugin.provides.map((item) => (
                <div key={item.area} className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 px-4 py-2.5">
                  <dt className="text-ink3">{item.area}</dt>
                  <dd className="m-0 text-ink">{item.detail}</dd>
                </div>
              ))}
            </dl>
          </section>

          {plugin.id === 'handoff' && (
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 text-meta">
                <span className="font-medium text-ink3">交接目标</span>
                <span className="tnum text-micro text-ink4">
                  {handoffTargets.filter((t) => t.enabled).length} / {handoffTargets.length} 已启用
                </span>
                <span className="flex-1" />
                <span className="inline-flex h-6 items-center gap-1 rounded px-2 text-micro text-ink3">
                  <RotateCw className="h-3 w-3" strokeWidth={1.65} />
                  重新检测
                </span>
              </div>
              <div className="flex flex-col divide-y divide-line overflow-hidden rounded-[10px] border border-line bg-surface">
                {handoffTargets.map((target) => (
                  <div
                    key={target.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-ui font-medium ${
                            target.enabled ? 'text-ink' : 'text-ink3'
                          }`}
                        >
                          {target.name}
                        </span>
                        {target.isDefault && (
                          <span className="rounded bg-soft px-1.5 py-0.5 text-micro text-ink2">
                            默认
                          </span>
                        )}
                        <StatusBadge
                          tone={target.installed ? 'ok' : 'muted'}
                          label={target.installed ? '已安装' : '未检测到'}
                        />
                      </div>
                      <div className="truncate font-mono text-micro text-ink3">{target.command}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {target.enabled && !target.isDefault && (
                        <button
                          type="button"
                          onClick={() => onSetDefaultHandoffTarget(target.id)}
                          className="h-6 cursor-pointer rounded px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                        >
                          设为默认
                        </button>
                      )}
                      {!target.builtin && (
                        <span className="inline-flex items-center gap-1.5 text-ink3">
                          <PencilLine className="h-3.5 w-3.5" strokeWidth={1.65} />
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.65} />
                        </span>
                      )}
                      <ToggleSwitch
                        checked={target.enabled}
                        label={`开关 ${target.name}`}
                        onChange={() => onToggleHandoffTarget(target.id)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    )
  }

  // ===== 全宽 5 分类直控开关列表 =====
  const connectedMcpCount = mcpServers.filter((s) => s.enabled && s.status === 'connected').length
  const hasOfflineMcp = mcpServers.some((s) => s.enabled && s.status === 'offline')
  const enabledSkillCount = skills.filter((s) => s.enabled).length
  const enabledCmdCount = commands.filter((c) => c.enabled).length
  const enabledPluginCount = plugins.filter((p) => p.enabled).length

  const ledgeSkills = skills.filter((s) => s.source === 'ledge')
  const externalSkills = skills.filter((s) => s.source !== 'ledge')

  const subtitle =
    subTab === 'skills'
      ? `${enabledSkillCount} 个 Skill 已启用`
      : subTab === 'commands'
        ? `${enabledCmdCount} 个本地命令已允许`
        : subTab === 'builtin'
          ? `${builtinGroups.length} 组内置工具已启用`
          : subTab === 'plugins'
            ? `${enabledPluginCount} 个内置插件已打开`
            : `${connectedMcpCount} 个 MCP 已连接`

  const tabs: { id: ExtSubTab; label: string; count: number; attn?: boolean }[] = [
    { id: 'mcp', label: 'MCP', count: mcpServers.length, attn: hasOfflineMcp },
    { id: 'skills', label: 'Skills', count: skills.length },
    { id: 'commands', label: '本地命令', count: commands.length },
    { id: 'builtin', label: '内置工具', count: builtinGroups.length },
    { id: 'plugins', label: '插件', count: plugins.length },
  ]

  return (
    <main className="panel-fade-in flex min-h-0 min-w-0 flex-1 overflow-y-auto bg-bg px-6 pt-6 pb-10 xl:px-10">
      <div className="mx-auto flex w-full max-w-[900px] flex-col">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h3 className="m-0 text-page leading-[1.35] font-semibold tracking-[-0.015em] text-ink">
              扩展
            </h3>
            <span className="tnum text-ui text-ink3">{subtitle}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {subTab === 'skills' && (
              <span className="hidden h-8 items-center gap-1.5 rounded-[8px] border border-line2 bg-bg px-2.5 text-meta text-ink2 sm:inline-flex">
                <FolderOpen className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                <span>打开目录</span>
              </span>
            )}
            <span className="btn-primary inline-flex h-8 items-center gap-1 rounded-[8px] px-3 text-meta font-medium">
              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{subTab === 'plugins' ? '添加插件' : '添加'}</span>
            </span>
          </div>
        </header>

        <div className="mb-5 border-b border-line pb-3.5">
          <div className="-ml-2 flex flex-wrap items-center gap-0.5" role="tablist" aria-label="扩展分类">
            {tabs.map((tab) => {
              const active = subTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSubTabChange(tab.id)}
                  className={`inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-meta transition-colors duration-120 ${
                    active ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tnum inline-flex items-center gap-1 text-micro ${
                      tab.attn ? 'font-medium text-attn' : 'text-ink3'
                    }`}
                  >
                    {tab.attn && <AttentionDot tone="attn" />}
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 1. MCP 全宽列表 */}
        {subTab === 'mcp' && (
          <ExtensionSection title="已配置服务" count={`${mcpServers.length} 项`} surface="card">
            {mcpServers.map((server) => {
              const isOffline = server.enabled && server.status === 'offline'
              const isConnected = server.enabled && server.status === 'connected'
              return (
                <ExtensionRow
                  key={server.id}
                  icon={
                    server.transport === 'local' ? (
                      <Laptop className="h-4 w-4" strokeWidth={1.65} />
                    ) : (
                      <Cloud className="h-4 w-4" strokeWidth={1.65} />
                    )
                  }
                  name={server.name}
                  mono
                  dim={!server.enabled}
                  badge={server.transport === 'local' ? '本地' : '远程'}
                  desc={
                    isOffline && server.error
                      ? server.error
                      : `${server.description} · ${server.tools.length} 个工具`
                  }
                  descError={isOffline}
                  onOpen={() => onOpenDetail('mcp', server.id)}
                  right={
                    <>
                      {server.enabled && !isOffline && (
                        <TokenEstimateInline estimate={server.tokenEstimate} />
                      )}
                      {isOffline ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onReconnectMcp(server.id)
                          }}
                          className="h-6 cursor-pointer rounded-[6px] border border-line2 bg-bg px-2 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                        >
                          重连
                        </button>
                      ) : (
                        <StatusBadge
                          tone={isConnected ? 'ok' : 'muted'}
                          label={
                            isConnected
                              ? server.transport === 'local' && server.processState === 'sleeping'
                                ? '按需待命'
                                : '已连接'
                              : '已停用'
                          }
                        />
                      )}
                      <ToggleSwitch
                        checked={server.enabled}
                        label={`启用 ${server.name}`}
                        onChange={() => onToggleMcp(server.id)}
                      />
                    </>
                  }
                />
              )
            })}
          </ExtensionSection>
        )}

        {/* 2. Skills 全宽按目录分组列表 */}
        {subTab === 'skills' && (
          <div className="flex flex-col">
            <ExtensionSection
              title="Ledge 目录"
              pathPill="~/.ledge/skills"
              count={`${ledgeSkills.length} 项`}
              surface="card"
            >
              {ledgeSkills.map((skill) => (
                <ExtensionRow
                  key={skill.id}
                  icon={<BookMarked className="h-4 w-4" strokeWidth={1.65} />}
                  name={skill.name}
                  mono
                  badge={
                    skill.scopeLabel && skill.scopeLabel !== '全部对话'
                      ? skill.scopeLabel
                      : undefined
                  }
                  dim={skill.loadMode === 'off'}
                  desc={skill.desc}
                  onOpen={() => onOpenDetail('skills', skill.id)}
                  right={
                    <>
                      <TokenEstimateInline
                        estimate={skill.tokenEstimate}
                        skillLoadMode={skill.loadMode}
                      />
                      <select
                        aria-label={`${skill.name} 的载入模式`}
                        value={skill.loadMode}
                        onChange={(e) => {
                          const next = e.target.value as DemoSkillLoadMode
                          if (onSetSkillLoadMode) onSetSkillLoadMode(skill.id, next)
                          else onToggleSkill(skill.id)
                        }}
                        className={`h-7 cursor-pointer rounded-[6px] border border-line bg-surface-subtle px-2 text-meta outline-none hover:bg-hover ${
                          skill.loadMode === 'always'
                            ? 'font-medium text-warn'
                            : skill.loadMode === 'off'
                              ? 'text-ink3'
                              : 'text-ink2'
                        }`}
                      >
                        <option value="auto">智能按需</option>
                        <option value="manual">手动调用</option>
                        <option value="always">始终生效</option>
                        <option value="off">已停用</option>
                      </select>
                    </>
                  }
                />
              ))}
            </ExtensionSection>

            {externalSkills.length > 0 && (
              <ExtensionSection
                title="外部引用"
                pathPill="~/.claude/skills · ~/.gemini/config/skills"
                count={`${externalSkills.length} 项`}
                surface="plain"
              >
                {externalSkills.map((skill) => (
                  <ExtensionRow
                    key={skill.id}
                    icon={<BookMarked className="h-4 w-4" strokeWidth={1.65} />}
                    name={skill.name}
                    mono
                    plain
                    badge={
                      skill.scopeLabel && skill.scopeLabel !== '全部对话'
                        ? skill.scopeLabel
                        : undefined
                    }
                    dim={skill.loadMode === 'off'}
                    desc={skill.desc}
                    onOpen={() => onOpenDetail('skills', skill.id)}
                    right={
                      <>
                        <TokenEstimateInline
                          estimate={skill.tokenEstimate}
                          skillLoadMode={skill.loadMode}
                        />
                        <select
                          aria-label={`${skill.name} 的载入模式`}
                          value={skill.loadMode}
                          onChange={(e) => {
                            const next = e.target.value as DemoSkillLoadMode
                            if (onSetSkillLoadMode) onSetSkillLoadMode(skill.id, next)
                            else onToggleSkill(skill.id)
                          }}
                          className={`h-7 cursor-pointer rounded-[6px] border border-line bg-surface-subtle px-2 text-meta outline-none hover:bg-hover ${
                            skill.loadMode === 'always'
                              ? 'font-medium text-warn'
                              : skill.loadMode === 'off'
                                ? 'text-ink3'
                                : 'text-ink2'
                          }`}
                        >
                          <option value="auto">智能按需</option>
                          <option value="manual">手动调用</option>
                          <option value="always">始终生效</option>
                          <option value="off">已停用</option>
                        </select>
                      </>
                    }
                  />
                ))}
              </ExtensionSection>
            )}
          </div>
        )}

        {/* 3. 本地命令全宽列表 */}
        {subTab === 'commands' && (
          <ExtensionSection title="已允许命令" count={`${commands.length} 项`} surface="card">
            {commands.map((cmd) => (
              <ExtensionRow
                key={cmd.id}
                icon={<Terminal className="h-4 w-4" strokeWidth={1.65} />}
                name={cmd.name}
                mono
                dim={!cmd.enabled}
                desc={`${cmd.path} · ${cmd.version} · ${cmd.subcommands.length} 个子命令`}
                onOpen={() => onOpenDetail('commands', cmd.id)}
                right={
                  <>
                    <StatusBadge
                      tone={cmd.enabled ? 'ok' : 'muted'}
                      label={cmd.enabled ? '已允许' : '已停用'}
                    />
                    <ToggleSwitch
                      checked={cmd.enabled}
                      label={`启用 ${cmd.name}`}
                      onChange={() => onToggleCommand(cmd.id)}
                    />
                  </>
                }
              />
            ))}
          </ExtensionSection>
        )}

        {/* 4. 内置工具组全宽列表 */}
        {subTab === 'builtin' && (
          <ExtensionSection title="内置工具组" count={`${builtinGroups.length} 项`} surface="card">
            {builtinGroups.map((group) => (
              <ExtensionRow
                key={group.id}
                icon={<BuiltinIcon icon={group.icon} />}
                name={group.name}
                desc={`${group.desc} · ${group.tools.length} 个工具`}
                onOpen={() => onOpenDetail('builtin', group.id)}
                right={<StatusBadge tone="ok" label="可用" />}
              />
            ))}
          </ExtensionSection>
        )}

        {/* 5. 内置插件全宽列表 */}
        {subTab === 'plugins' && (
          <ExtensionSection title="内置插件" count={`${plugins.length} 项`} surface="card">
            {plugins.map((plugin) => (
              <ExtensionRow
                key={plugin.id}
                icon={<Blocks className="h-4 w-4" strokeWidth={1.65} />}
                name={plugin.name}
                dim={!plugin.enabled}
                badge={plugin.core ? '核心' : undefined}
                desc={plugin.shortDesc}
                onOpen={() => onOpenDetail('plugins', plugin.id)}
                right={
                  <>
                    {plugin.enabled && <TokenEstimateInline estimate={plugin.tokenEstimate} />}
                    <StatusBadge
                      tone={plugin.enabled ? 'ok' : 'muted'}
                      label={plugin.enabled ? '已打开' : '已关闭'}
                    />
                    <ToggleSwitch
                      checked={plugin.enabled}
                      label={`开关 ${plugin.name}`}
                      onChange={() => onTogglePlugin(plugin.id)}
                    />
                  </>
                }
              />
            ))}
          </ExtensionSection>
        )}
      </div>
    </main>
  )
}

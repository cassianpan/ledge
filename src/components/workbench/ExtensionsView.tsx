import {
  Blocks,
  BookMarked,
  BookOpen,
  Clock,
  Folder,
  GitFork,
  Globe,
  Layers,
  MessageCircleQuestionMark,
  PencilLine,
  Plus,
  RotateCw,
  Terminal,
  Trash2,
} from 'lucide-react'
import { useState } from 'react'
import type {
  BuiltinPermission,
  BuiltinToolGroup,
  ExtSubTab,
  HandoffTargetItem,
  LocalCommandItem,
  PluginItem,
  SkillItem,
} from './data'

interface ExtensionsViewProps {
  subTab: ExtSubTab
  onSubTabChange: (tab: ExtSubTab) => void
  selectedPluginId: string
  onSelectPlugin: (id: string) => void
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
}

function ToggleSwitch({
  checked,
  label,
  onChange,
}: {
  checked: boolean
  label: string
  onChange: () => void
}) {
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
      className={`relative inline-flex h-[18px] w-[32px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-120 ${
        checked ? 'bg-ink' : 'bg-line2'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 rounded-full bg-knob shadow-knob transition-transform duration-120 ${
          checked ? 'translate-x-[15px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  )
}

function BuiltinIcon({ icon }: { icon: BuiltinToolGroup['icon'] }) {
  switch (icon) {
    case 'memory':
      return <Layers className="h-3.5 w-3.5" strokeWidth={1.65} />
    case 'knowledge':
      return <BookOpen className="h-3.5 w-3.5" strokeWidth={1.65} />
    case 'web':
      return <Globe className="h-3.5 w-3.5" strokeWidth={1.65} />
    case 'clock':
      return <Clock className="h-3.5 w-3.5" strokeWidth={1.65} />
    case 'ask':
      return <MessageCircleQuestionMark className="h-3.5 w-3.5" strokeWidth={1.65} />
    case 'subtask':
      return <GitFork className="h-3.5 w-3.5" strokeWidth={1.65} />
  }
}

export function ExtensionsView({
  subTab,
  onSubTabChange,
  selectedPluginId,
  onSelectPlugin,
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
}: ExtensionsViewProps) {
  const [selectedCmdId, setSelectedCmdId] = useState(commands[0]?.id ?? 'gh')
  const [selectedGroupId, setSelectedGroupId] = useState(builtinGroups[0]?.id ?? 'memory')
  const [selectedSkillId, setSelectedSkillId] = useState(skills[0]?.id ?? 'pr-review-checklist')

  const activeCmd = commands.find((c) => c.id === selectedCmdId) ?? commands[0]
  const activeGroup = builtinGroups.find((g) => g.id === selectedGroupId) ?? builtinGroups[0]
  const activePlugin = plugins.find((p) => p.id === selectedPluginId) ?? plugins[0]
  const activeSkill = skills.find((s) => s.id === selectedSkillId) ?? skills[0]

  const enabledCmdCount = commands.filter((c) => c.enabled).length
  const enabledPluginCount = plugins.filter((p) => p.enabled).length
  const enabledSkillCount = skills.filter((s) => s.enabled).length

  // 与 apps/desktop/src/extensions/ExtensionsPage.tsx 完全一致的 5 个标签
  const tabs: { id: ExtSubTab; label: string; count: number }[] = [
    { id: 'mcp', label: 'MCP', count: 0 },
    { id: 'skills', label: 'Skills', count: skills.length },
    { id: 'commands', label: '本地命令', count: commands.length },
    { id: 'builtin', label: '内置工具', count: builtinGroups.length },
    { id: 'plugins', label: '插件', count: plugins.length },
  ]

  const isPlugins = subTab === 'plugins'

  return (
    <div className="panel-fade-in flex min-w-0 flex-1 overflow-hidden bg-bg">
      {/* 左侧主区（插件页占满宽，其余 4 标签带右侧 320px 详情栏，与客户端一致） */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-col gap-3 px-6 pt-6 pb-3">
          <div className="flex items-center gap-2.5">
            <h3 className="text-[20px] leading-[1.35] font-medium tracking-[-0.01em] text-ink">
              扩展
            </h3>
            <span className="tnum pt-0.5 text-meta text-ink3">
              {subTab === 'skills'
                ? `${enabledSkillCount} 个 Skill 已启用`
                : subTab === 'commands'
                  ? `${enabledCmdCount} 个本地命令已允许`
                  : subTab === 'plugins'
                    ? `${enabledPluginCount} 个插件已打开`
                    : '0 个 MCP 已连接'}
            </span>
            <span className="flex-1" />
            {isPlugins ? (
              <div className="hidden items-center gap-1.5 sm:flex">
                <span className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-meta text-ink2">
                  <BookOpen className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                  开发指南
                </span>
                <span className="inline-flex h-7 items-center gap-1 rounded-md border border-line2 px-2.5 text-meta text-ink2">
                  <Folder className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                  扫描目录
                </span>
                <span className="btn-primary inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-meta font-medium">
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  添加插件
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                {subTab === 'skills' && (
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink3">
                    <Folder className="h-3.5 w-3.5" strokeWidth={1.65} />
                  </span>
                )}
                <span className="btn-primary inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-meta font-medium">
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  添加
                </span>
              </div>
            )}
          </div>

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
                  <span className="tnum text-micro text-ink3">{tab.count}</span>
                </button>
              )
            })}
          </div>
        </header>

        {/* 插件总览：左 220px 内置/自定义插件列表 + 右插件详情（外部交接在此页！） */}
        {isPlugins && activePlugin && (
          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[216px_1fr]">
            <div className="flex flex-col gap-1 border-b border-line px-4 pt-1 pb-5 lg:border-r lg:border-b-0">
              <div className="px-2 pb-1 text-micro text-ink3">内置插件</div>
              {plugins.map((plugin) => {
                const selected = plugin.id === activePlugin.id
                return (
                  <div
                    key={plugin.id}
                    onClick={() => onSelectPlugin(plugin.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 transition-colors duration-120 ${
                      selected ? 'bg-sel' : 'hover:bg-hover'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-ui font-medium text-ink">{plugin.name}</span>
                        {plugin.core && (
                          <span className="rounded bg-soft px-1.5 py-0.5 text-micro text-ink3">
                            核心
                          </span>
                        )}
                      </div>
                      <div className="truncate text-micro text-ink3">{plugin.shortDesc}</div>
                    </div>
                    <ToggleSwitch
                      checked={plugin.enabled}
                      label={`开关 ${plugin.name}`}
                      onChange={() => onTogglePlugin(plugin.id)}
                    />
                  </div>
                )
              })}

              <div className="mt-3 border-t border-line pt-3">
                <div className="flex items-center justify-between px-2 text-micro text-ink3">
                  <span>自定义插件</span>
                  <span>扫描</span>
                </div>
                <p className="mt-1.5 px-2 text-micro leading-relaxed text-ink3">
                  尚未添加自定义插件，可从右上角添加本地插件或配置扫描目录
                </p>
              </div>
            </div>

            {/* 插件详情 */}
            <div className="flex min-w-0 flex-col gap-4 overflow-y-auto px-6 pt-2 pb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[16px] font-semibold text-ink">{activePlugin.name}</span>
                  {activePlugin.core && (
                    <span className="rounded bg-soft px-1.5 py-0.5 text-micro text-ink3">核心</span>
                  )}
                </div>
                <p className="mt-1.5 text-meta leading-[1.6] text-ink2">{activePlugin.desc}</p>
                <div className="mt-1 text-micro text-ink3">
                  {activePlugin.core ? '核心内置插件' : '内置插件'} ·{' '}
                  {activePlugin.enabled ? '已打开' : '已关闭'}
                </div>
              </div>

              <div className="border-t border-line pt-3.5">
                <div className="mb-2 text-meta font-semibold text-ink">提供</div>
                <dl className="grid grid-cols-[76px_1fr] gap-y-1.5 text-meta">
                  {activePlugin.provides.map((item) => (
                    <div key={item.area} className="contents">
                      <dt className="text-ink3">{item.area}</dt>
                      <dd className="text-ink2">{item.detail}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* 外部交接插件专属：交接目标管理区（与截图 06 1:1 对齐） */}
              {activePlugin.id === 'handoff' && (
                <div className="flex flex-col gap-2.5 border-t border-line pt-4">
                  <div className="flex items-center gap-2">
                    <span className="text-meta font-semibold text-ink">交接目标</span>
                    <span className="tnum text-micro text-ink3">
                      {handoffTargets.filter((t) => t.enabled).length} / {handoffTargets.length} 已启用
                    </span>
                    <span className="flex-1" />
                    <span className="inline-flex h-6 items-center gap-1 rounded px-2 text-micro text-ink3">
                      <RotateCw className="h-3 w-3" strokeWidth={1.65} />
                      重新检测
                    </span>
                    <span className="inline-flex h-6 items-center gap-1 rounded border border-line2 px-2 text-micro text-ink2">
                      <Plus className="h-3 w-3" strokeWidth={1.75} />
                      新增目标
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {handoffTargets.map((target) => (
                      <div
                        key={target.id}
                        className="flex flex-wrap items-center justify-between gap-2.5 rounded-[10px] border border-line px-3 py-2"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink3">
                            <Terminal className="h-3.5 w-3.5" strokeWidth={1.65} />
                          </span>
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
                              <span className="inline-flex items-center gap-1 text-micro">
                                <span
                                  className={`h-1.5 w-1.5 rounded-full ${
                                    target.installed ? 'bg-live' : 'bg-warn'
                                  }`}
                                />
                                <span className={target.installed ? 'text-ink3' : 'text-warn'}>
                                  {target.installed ? '已安装' : '未检测到命令'}
                                </span>
                              </span>
                            </div>
                            <div className="truncate font-mono text-micro text-ink3">
                              {target.command}
                            </div>
                          </div>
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
                </div>
              )}
            </div>
          </div>
        )}

        {/* MCP 空态 */}
        {subTab === 'mcp' && (
          <div className="flex flex-1 flex-col items-center justify-center gap-1.5 p-8 text-center">
            <Blocks className="h-5 w-5 text-ink3" strokeWidth={1.65} />
            <div className="mt-1 text-ui font-medium text-ink">暂无 MCP 服务</div>
            <p className="text-meta text-ink3">连接本地或远程 MCP 服务，扩展可用工具</p>
          </div>
        )}

        {/* Skills 列表 */}
        {subTab === 'skills' && activeSkill && (
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 pt-1 pb-6">
            <div className="px-3 pt-1 pb-1 text-micro text-ink3">Ledge</div>
            {skills.map((skill) => {
              const selected = skill.id === activeSkill.id
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setSelectedSkillId(skill.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors duration-120 ${
                    selected ? 'bg-sel' : 'hover:bg-hover'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink3">
                      <BookMarked className="h-3.5 w-3.5" strokeWidth={1.65} />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-ui font-medium text-ink">{skill.name}</div>
                      <div className="truncate text-micro text-ink3">{skill.desc}</div>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-micro text-ink3">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${skill.enabled ? 'bg-live' : 'bg-line2'}`}
                    />
                    {skill.enabled ? '已启用' : '已停用'}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* 本地命令列表 */}
        {subTab === 'commands' && activeCmd && (
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 pt-1 pb-6">
            {commands.map((cmd) => {
              const selected = cmd.id === activeCmd.id
              return (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => setSelectedCmdId(cmd.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors duration-120 ${
                    selected ? 'bg-sel' : 'hover:bg-hover'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink3">
                      <Terminal className="h-3.5 w-3.5" strokeWidth={1.65} />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-ui font-medium text-ink">{cmd.name}</div>
                      <div className="truncate font-mono text-micro text-ink3">
                        {cmd.path} · {cmd.version}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-micro text-ink3">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${cmd.enabled ? 'bg-live' : 'bg-line2'}`}
                    />
                    {cmd.enabled ? '已允许' : '已停用'}
                  </span>
                </button>
              )
            })}
          </div>
        )}

        {/* 内置工具列表 */}
        {subTab === 'builtin' && activeGroup && (
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 pt-1 pb-6">
            {builtinGroups.map((group) => {
              const selected = group.id === activeGroup.id
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-left transition-colors duration-120 ${
                    selected ? 'bg-sel' : 'hover:bg-hover'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-tile text-ink3">
                      <BuiltinIcon icon={group.icon} />
                    </span>
                    <div className="min-w-0">
                      <div className="text-ui font-medium text-ink">{group.name}</div>
                      <div className="truncate text-micro text-ink3">{group.desc}</div>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-micro text-ink3">
                    <span className="h-1.5 w-1.5 rounded-full bg-live" />
                    可用
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* 右侧固定 308px 详情栏（非插件页展示，与客户端 1:1 对齐） */}
      {!isPlugins && (
        <aside className="hidden w-[308px] shrink-0 flex-col gap-4 border-l border-line bg-bg p-5 lg:flex">
          {subTab === 'mcp' && (
            <div className="flex flex-1 items-center justify-center text-meta text-ink3">
              选一个扩展查看详情
            </div>
          )}

          {subTab === 'commands' && activeCmd && (
            <>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-micro text-ink3">
                    <Terminal className="h-3.5 w-3.5" strokeWidth={1.65} />
                    <span>本地命令</span>
                  </div>
                  <div className="mt-1 font-mono text-[16px] font-semibold text-ink">
                    {activeCmd.name}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-micro text-ink3">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${activeCmd.enabled ? 'bg-live' : 'bg-line2'}`}
                    />
                    {activeCmd.enabled ? '已允许 · 仅限列出的子命令' : '已停用，不提供给模型'}
                  </div>
                </div>
                <ToggleSwitch
                  checked={activeCmd.enabled}
                  label={`启用 ${activeCmd.name}`}
                  onChange={() => onToggleCommand(activeCmd.id)}
                />
              </div>

              <dl className="grid grid-cols-[54px_1fr] gap-y-2 border-t border-line pt-4 text-micro">
                <dt className="text-ink3">路径</dt>
                <dd className="truncate font-mono text-ink2">{activeCmd.path}</dd>
                <dt className="text-ink3">版本</dt>
                <dd className="tnum text-ink2">{activeCmd.version}</dd>
                <dt className="text-ink3">工作目录</dt>
                <dd className="truncate font-mono text-ink2">{activeCmd.cwd}</dd>
              </dl>

              <div className="border-t border-line pt-4">
                <div className="mb-2.5 flex items-center justify-between text-micro">
                  <span className="text-ink3">允许的子命令</span>
                  <span className="text-ink2">编辑</span>
                </div>
                <div className="flex flex-col gap-2">
                  {activeCmd.subcommands.map((item) => (
                    <div
                      key={item.sub}
                      className="flex items-center justify-between gap-2 font-mono text-micro"
                    >
                      <span className="text-ink">{item.sub}</span>
                      <span
                        className={`font-sans ${
                          item.risk === '读'
                            ? 'text-ink3'
                            : item.risk === '写'
                              ? 'text-warn'
                              : 'text-danger'
                        }`}
                      >
                        {item.risk}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-micro text-ink3">未列出的子命令不可运行；删除每次需确认</p>
              </div>
            </>
          )}

          {subTab === 'builtin' && activeGroup && (
            <>
              <div>
                <div className="inline-flex items-center gap-1.5 text-micro text-ink3">
                  <BuiltinIcon icon={activeGroup.icon} />
                  <span>内置工具</span>
                </div>
                <div className="mt-1 text-[16px] font-semibold text-ink">{activeGroup.name}</div>
                <p className="mt-1 text-micro text-ink2">{activeGroup.desc}</p>
                <div className="mt-1.5 inline-flex items-center gap-1.5 text-micro text-ink3">
                  <span className="h-1.5 w-1.5 rounded-full bg-live" />
                  内置 · 可用
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-line pt-4">
                <div className="flex items-center justify-between text-micro">
                  <span className="text-ink3">工具与权限</span>
                  <span className="text-ink3 underline underline-offset-2">默认按风险</span>
                </div>
                {activeGroup.tools.map((tool) => (
                  <div key={tool.id} className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-meta font-medium text-ink">{tool.name}</div>
                      <div
                        className={`text-micro ${tool.risk === '写' ? 'text-warn' : 'text-ink3'}`}
                      >
                        {tool.risk}
                      </div>
                    </div>
                    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                      {(['自动执行', '需确认', '禁用'] as const).map((perm) => {
                        const active = tool.permission === perm
                        return (
                          <button
                            key={perm}
                            type="button"
                            onClick={() => onSetBuiltinPermission(activeGroup.id, tool.id, perm)}
                            className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                              active
                                ? 'bg-surface font-medium text-ink shadow-seg'
                                : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {perm}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {subTab === 'skills' && activeSkill && (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 text-micro text-ink3">
                    <BookMarked className="h-3.5 w-3.5" strokeWidth={1.65} />
                    <span>Skill · Ledge</span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[16px] font-semibold text-ink">
                    {activeSkill.name}
                  </div>
                  <div className="mt-1 inline-flex items-center gap-1.5 text-micro text-ink3">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${activeSkill.enabled ? 'bg-live' : 'bg-line2'}`}
                    />
                    {activeSkill.enabled ? '已启用，模型按说明决定何时读取' : '已停用'}
                  </div>
                </div>
                <ToggleSwitch
                  checked={activeSkill.enabled}
                  label={`启用 ${activeSkill.name}`}
                  onChange={() => onToggleSkill(activeSkill.id)}
                />
              </div>

              <div className="border-t border-line pt-3.5 text-micro">
                <div className="text-ink3">说明</div>
                <p className="mt-1.5 leading-relaxed text-ink2">{activeSkill.desc}</p>
                <pre className="mt-2.5 overflow-x-auto rounded-lg bg-code p-3 font-mono text-micro leading-relaxed whitespace-pre-wrap text-ink2">
                  {activeSkill.body}
                </pre>
              </div>
            </>
          )}
        </aside>
      )}
    </div>
  )
}

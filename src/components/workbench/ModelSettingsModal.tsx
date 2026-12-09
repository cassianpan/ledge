import {
  Check,
  Cpu,
  History,
  Minus,
  PencilLine,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { CopyButton } from '../CopyButton'
import type { ProfileRevisionItem, ProfileState, SettingsSection } from './data'

export type EffortLevel = '关' | '低' | '中' | '高'
export type PermissionLevel = '逐项确认' | '低风险自动' | '全部放行'

export interface ModelConfigItem {
  id: string
  context: string
  inputPrice: string
  outputPrice: string
}

export const INITIAL_MODELS: readonly ModelConfigItem[] = [
  { id: 'claude-sonnet-4-5', context: '200k', inputPrice: '¥21', outputPrice: '¥105' },
  { id: 'gpt-5.2', context: '256k', inputPrice: '¥18', outputPrice: '¥72' },
  { id: 'gemini-2.5-pro', context: '1M', inputPrice: '¥9', outputPrice: '¥36' },
]

interface ModelSettingsModalProps {
  section: SettingsSection
  onChangeSection: (section: SettingsSection) => void
  profile: ProfileState
  profileRevisions: ProfileRevisionItem[]
  onSaveProfile: (next: Pick<ProfileState, 'name' | 'role' | 'background' | 'rules'>) => void
  onRollbackProfile: (revisionId: string) => void
  defaultModel: string
  onChangeModel: (model: string) => void
  defaultEffort: EffortLevel
  onChangeEffort: (effort: EffortLevel) => void
  defaultPermission: PermissionLevel
  onChangePermission: (perm: PermissionLevel) => void
  subtaskConcurrency: number
  onChangeConcurrency: (n: number) => void
  embeddingPreset: 'ollama' | 'lmstudio'
  onChangeEmbeddingPreset: (preset: 'ollama' | 'lmstudio') => void
  onClose: () => void
}

export function ModelSettingsModal({
  section,
  onChangeSection,
  profile,
  profileRevisions,
  onSaveProfile,
  onRollbackProfile,
  defaultModel,
  onChangeModel,
  defaultEffort,
  onChangeEffort,
  defaultPermission,
  onChangePermission,
  subtaskConcurrency,
  onChangeConcurrency,
  embeddingPreset,
  onChangeEmbeddingPreset,
  onClose,
}: ModelSettingsModalProps) {
  const [pulling, setPulling] = useState(false)
  const [pulledAt, setPulledAt] = useState<string | null>(null)
  const [draftName, setDraftName] = useState(profile.name)
  const [draftRole, setDraftRole] = useState(profile.role)
  const [draftBackground, setDraftBackground] = useState(profile.background)
  const [draftRules, setDraftRules] = useState(profile.rules)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    setDraftName(profile.name)
    setDraftRole(profile.role)
    setDraftBackground(profile.background)
    setDraftRules(profile.rules)
  }, [profile.version, profile.name, profile.role, profile.background, profile.rules])

  const profileDirty =
    draftName !== profile.name ||
    draftRole !== profile.role ||
    draftBackground !== profile.background ||
    draftRules !== profile.rules
  const totalChars = draftBackground.length + draftRules.length
  const rulesChars = draftRules.length

  function handleSaveProfile() {
    if (!profileDirty) return
    onSaveProfile({
      name: draftName.trim() || profile.name,
      role: draftRole.trim(),
      background: draftBackground,
      rules: draftRules,
    })
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 1800)
  }

  function handlePull() {
    if (pulling) return
    setPulling(true)
    window.setTimeout(() => {
      setPulling(false)
      setPulledAt('刚刚已同步 3 个模型')
    }, 550)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={section === 'general' ? '设置 · 通用与全局档案' : '设置 · 模型与网关'}
      onClick={onClose}
      className="absolute inset-0 z-20 flex items-center justify-center bg-bg/65 p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="panel-fade-in flex h-[560px] max-h-full w-[780px] max-w-full overflow-hidden rounded-[14px] border border-line2 bg-surface shadow-pop"
      >
        {/* 左侧设置分类（1:1 复刻 SettingsDialog.tsx） */}
        <nav
          aria-label="设置分类"
          className="hidden w-[184px] shrink-0 flex-col gap-0.5 border-r border-line bg-side px-2.5 py-4 sm:flex"
        >
          <div className="px-2.5 pb-3 text-body font-semibold text-ink">设置</div>
          {(
            [
              { id: 'general' as const, label: '通用与全局档案', icon: Settings },
              { id: 'model' as const, label: '模型与网关', icon: Cpu },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeSection(item.id)}
                className={`flex h-[34px] w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-left text-ui transition-colors duration-120 ${
                  active ? 'bg-sel font-medium text-ink' : 'text-ink2 hover:bg-hover'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-ink' : 'text-ink3'}`}
                  strokeWidth={1.65}
                />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* 右侧：通用与全局档案 / 模型与网关 */}
        <div className="flex min-w-0 flex-1 flex-col bg-surface">
          <div className="flex h-[50px] shrink-0 items-center justify-between border-b border-line pr-3.5 pl-6">
            <div className="flex items-center gap-2.5">
              <h4 className="text-title font-semibold tracking-[-0.01em] text-ink">
                {section === 'general' ? '通用与全局档案' : '模型与网关'}
              </h4>
              {section === 'general' && (
                <span className="tnum rounded bg-soft px-1.5 py-0.5 font-mono text-micro text-ink3">
                  v{profile.version}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro sm:hidden">
                {(
                  [
                    { id: 'general' as const, label: '档案' },
                    { id: 'model' as const, label: '模型' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeSection(tab.id)}
                    className={`h-6 cursor-pointer rounded px-2 ${
                      section === tab.id ? 'bg-surface font-medium text-ink shadow-seg' : 'text-ink3'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭设置"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-ink3 transition-colors duration-120 hover:bg-hover"
              >
                <X className="h-4 w-4" strokeWidth={1.65} />
              </button>
            </div>
          </div>

          {section === 'general' ? (
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 py-5 text-ui">
              {/* 1. 唯一全局档案（双栏编辑 + 版本历史） */}
              <section className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-medium text-ink">个人档案与全局偏好</div>
                    <div className="text-micro text-ink3">
                      每轮放进固定头部保持缓存命中；长对话时在尾部自动重申协作规范
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHistoryOpen((v) => !v)}
                      className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-2.5 text-micro transition-colors duration-120 ${
                        historyOpen ? 'bg-sel font-medium text-ink' : 'bg-soft text-ink2 hover:bg-sel'
                      }`}
                    >
                      <History className="h-3.5 w-3.5" strokeWidth={1.65} />
                      <span>历史 ({profileRevisions.length})</span>
                    </button>
                    <button
                      type="button"
                      disabled={!profileDirty}
                      onClick={handleSaveProfile}
                      className="btn-primary inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] px-3 text-micro font-medium disabled:cursor-default disabled:opacity-45"
                    >
                      {savedNotice ? (
                        <>
                          <Check className="h-3 w-3" strokeWidth={2} />
                          <span>已保存</span>
                        </>
                      ) : (
                        <span>保存</span>
                      )}
                    </button>
                  </div>
                </div>

                {historyOpen && (
                  <div className="rounded-[10px] border border-line bg-bg p-3 text-micro">
                    <div className="mb-2 flex items-center justify-between text-ink3">
                      <span>修订记录（只追加，回滚会生成新版本）</span>
                      <span className="tnum">当前 v{profile.version}</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      {profileRevisions.map((rev) => {
                        const isCurrent = rev.version === profile.version
                        return (
                          <div
                            key={rev.id}
                            className="flex items-center justify-between gap-3 rounded-[8px] bg-side px-2.5 py-2"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-ink">
                                <span className="tnum font-mono font-medium">v{rev.version}</span>
                                <span className="rounded bg-soft px-1.5 py-0.5 text-ink2">
                                  {rev.action}
                                </span>
                                <span className="truncate text-ink3">{rev.reason}</span>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-2">
                              <span className="tnum text-ink3">{rev.time}</span>
                              {!isCurrent && (
                                <button
                                  type="button"
                                  onClick={() => onRollbackProfile(rev.id)}
                                  className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] bg-soft px-2 text-ink2 transition-colors duration-120 hover:bg-sel"
                                >
                                  <RotateCcw className="h-3 w-3" strokeWidth={1.65} />
                                  <span>回滚到此版</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="text-micro text-ink3">称呼</span>
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="h-8 rounded-[8px] border border-line2 bg-bg px-2.5 text-ui text-ink outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-micro text-ink3">常用方向</span>
                    <input
                      type="text"
                      value={draftRole}
                      onChange={(e) => setDraftRole(e.target.value)}
                      className="h-8 rounded-[8px] border border-line2 bg-bg px-2.5 text-ui text-ink outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between text-micro">
                      <span className="font-medium text-ink">关于我</span>
                      <span className="text-ink3">只放固定头部</span>
                    </div>
                    <textarea
                      rows={5}
                      value={draftBackground}
                      onChange={(e) => setDraftBackground(e.target.value)}
                      className="resize-none rounded-[10px] border border-line2 bg-bg px-3 py-2 text-meta leading-[1.6] text-ink outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between text-micro">
                      <span className="font-medium text-ink">表达与协作规范</span>
                      <span className={`tnum ${rulesChars > 600 ? 'text-warn' : 'text-ink3'}`}>
                        {rulesChars} / 建议 600 字
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      value={draftRules}
                      onChange={(e) => setDraftRules(e.target.value)}
                      className="resize-none rounded-[10px] border border-line2 bg-bg px-3 py-2 text-meta leading-[1.6] text-ink outline-none"
                    />
                  </label>
                </div>

                <div className="tnum flex items-center justify-between text-micro text-ink3">
                  <span>双栏总字数：{totalChars} / 建议 2,000 字</span>
                  <span>任何 Agent 修改须经你点确认卡片，不会静默覆写</span>
                </div>
              </section>

              {/* 2. 本机只读镜像 ~/.ledge/profile.md */}
              <section className="flex flex-col gap-2">
                <div className="text-micro font-medium text-ink3">外部复用 · 本机只读镜像</div>
                <div className="rounded-[10px] border border-line bg-bg px-3.5 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-meta font-medium text-ink">
                          {profile.mirrorPath}
                        </code>
                        <span className="rounded bg-soft px-1.5 py-0.5 font-mono text-micro text-ink3">
                          0600 · v{profile.version}
                        </span>
                      </div>
                      <div className="mt-0.5 text-micro text-ink3">
                        保存或采纳提案后异步刷新，可供 Claude Code、Codex、Antigravity 直接读取或软链
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CopyButton
                        text="~/.ledge/profile.md"
                        label="复制路径"
                        copiedLabel="已复制"
                        size="sm"
                      />
                      <CopyButton
                        text="ln -sf ~/.ledge/profile.md ./CLAUDE.md"
                        label="复制软链"
                        copiedLabel="已复制"
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 py-5 text-ui">
            {/* 1. 接入点 */}
            <section className="flex flex-col gap-2">
              <div className="text-micro font-medium text-ink3">接入点</div>
              <div className="divide-y divide-line rounded-[10px] border border-line bg-bg">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="font-medium text-ink">模型供应商</div>
                    <div className="truncate font-mono text-micro text-ink3">
                      https://api.example.com/v1 · OpenAI 兼容 · 密钥存系统钥匙串
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-micro text-ok">
                      <span className="h-1.5 w-1.5 rounded-full bg-live" />
                      已连接 · {INITIAL_MODELS.length} 个模型
                    </span>
                    <PencilLine className="h-3.5 w-3.5 text-ink3" strokeWidth={1.65} />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="font-medium text-ink">本地向量服务</div>
                    <div className="truncate font-mono text-micro text-ink3">
                      {embeddingPreset === 'ollama'
                        ? 'http://127.0.0.1:11434/v1 · nomic-embed-text'
                        : 'http://127.0.0.1:1234/v1 · text-embedding-bge-m3'}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                    {(
                      [
                        { id: 'ollama', label: 'Ollama' },
                        { id: 'lmstudio', label: 'LM Studio' },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onChangeEmbeddingPreset(preset.id)}
                        className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                          embeddingPreset === preset.id
                            ? 'bg-surface font-medium text-ink shadow-seg'
                            : 'text-ink3 hover:bg-sel'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 2. 默认设置（实时同步到对话输入栏） */}
            <section className="flex flex-col gap-2">
              <div className="text-micro font-medium text-ink3">默认</div>
              <div className="divide-y divide-line rounded-[10px] border border-line bg-bg">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div>
                    <div className="font-medium text-ink">默认模型</div>
                    <div className="text-micro text-ink3">新对话默认使用，单对话内可随时切换</div>
                  </div>
                  <select
                    aria-label="默认模型"
                    value={defaultModel}
                    onChange={(e) => onChangeModel(e.target.value)}
                    className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-surface px-2.5 font-mono text-micro text-ink outline-none"
                  >
                    {INITIAL_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.id}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div>
                    <div className="font-medium text-ink">默认思考强度</div>
                    <div className="text-micro text-ink3">实时联动对话底栏思考档位</div>
                  </div>
                  <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                    {(['关', '低', '中', '高'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onChangeEffort(lvl)}
                        className={`h-6 cursor-pointer rounded px-2.5 transition-colors duration-120 ${
                          defaultEffort === lvl
                            ? 'bg-surface font-medium text-ink shadow-seg'
                            : 'text-ink3 hover:bg-sel'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div>
                    <div className="font-medium text-ink">默认工具权限</div>
                    <div className="text-micro text-ink3">删除与付费操作在任何档位均需确认</div>
                  </div>
                  <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                    {(['逐项确认', '低风险自动', '全部放行'] as const).map((perm) => (
                      <button
                        key={perm}
                        type="button"
                        onClick={() => onChangePermission(perm)}
                        className={`h-6 cursor-pointer rounded px-2 transition-colors duration-120 ${
                          defaultPermission === perm
                            ? 'bg-surface font-medium text-ink shadow-seg'
                            : 'text-ink3 hover:bg-sel'
                        }`}
                      >
                        {perm}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                  <div>
                    <div className="font-medium text-ink">只读子任务并发上限</div>
                    <div className="text-micro text-ink3">复杂调研时并行拆分的子任务数量</div>
                  </div>
                  <div className="inline-flex items-center gap-1 rounded-[7px] border border-line2 px-1 py-0.5">
                    <button
                      type="button"
                      aria-label="减少并发数"
                      onClick={() => onChangeConcurrency(Math.max(1, subtaskConcurrency - 1))}
                      className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-ink3 hover:bg-hover"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="tnum w-5 text-center text-micro font-medium text-ink">
                      {subtaskConcurrency}
                    </span>
                    <button
                      type="button"
                      aria-label="增加并发数"
                      onClick={() => onChangeConcurrency(Math.min(6, subtaskConcurrency + 1))}
                      className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-ink3 hover:bg-hover"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 3. 模型列表与单价 */}
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-micro font-medium text-ink3">模型与单价（每百万 token）</span>
                <div className="flex items-center gap-2">
                  {pulledAt && (
                    <span className="inline-flex items-center gap-1 text-micro text-ok">
                      <Check className="h-3 w-3" />
                      {pulledAt}
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={pulling}
                    onClick={handlePull}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[6px] border border-line2 px-2 text-micro text-ink2 transition-colors duration-120 hover:bg-hover disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${pulling ? 'animate-spin' : ''}`}
                      strokeWidth={1.65}
                    />
                    <span>{pulling ? '拉取中…' : '从供应商拉取'}</span>
                  </button>
                </div>
              </div>

              <div className="divide-y divide-line rounded-[10px] border border-line bg-bg text-micro">
                {INITIAL_MODELS.map((m) => {
                  const isDef = m.id === defaultModel
                  return (
                    <div
                      key={m.id}
                      onClick={() => onChangeModel(m.id)}
                      className="flex cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 transition-colors duration-120 hover:bg-hover"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-mono font-medium text-ink">{m.id}</span>
                        {isDef && (
                          <span className="rounded bg-soft px-1.5 py-0.5 text-ink2">默认</span>
                        )}
                      </div>
                      <div className="tnum flex shrink-0 items-center gap-3 text-ink3">
                        <span>窗口 {m.context}</span>
                        <span>
                          输入 {m.inputPrice} · 输出 {m.outputPrice}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
          )}
        </div>
      </div>
    </div>
  )
}

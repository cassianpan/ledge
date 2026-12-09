import {
  ArrowLeft,
  Check,
  ChevronDown,
  Cpu,
  Layers,
  Minus,
  PencilLine,
  Plus,
  RefreshCw,
  Settings,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { CopyButton } from '../CopyButton'
import type {
  ProfileProposalItem,
  ProfileRevisionItem,
  ProfileState,
  SettingsSection,
  SettingsSubview,
} from './data'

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

const FOCUS_PRESETS = ['架构设计', '技术评审', '产品规划', '调研整理', '思路碰撞', '创意发散']
const DEFAULT_RULES = '结论先行、短句克制，重点概念用加粗标出。'

type EditorMode = 'preview' | 'edit' | 'history'

interface ModelSettingsModalProps {
  section: SettingsSection
  subview: SettingsSubview
  onChangeSection: (section: SettingsSection, subview?: SettingsSubview) => void
  profile: ProfileState
  profileRevisions: ProfileRevisionItem[]
  profileProposal: ProfileProposalItem
  onSaveProfile: (next: Pick<ProfileState, 'name' | 'role' | 'background' | 'rules'>) => void
  onRollbackProfile: (revisionId: string) => void
  onDecideProfileProposal: (action: 'accept' | 'reject') => void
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
  subview,
  onChangeSection,
  profile,
  profileRevisions,
  profileProposal,
  onSaveProfile,
  onRollbackProfile,
  onDecideProfileProposal,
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
  const [themePref, setThemePref] = useState<'浅色' | '深色' | '跟随系统'>('跟随系统')
  const [devMode, setDevMode] = useState(true)
  const [reviewAuto, setReviewAuto] = useState(true)

  // 通用页：个人资料（称呼 + 偏好方向）
  const [draftName, setDraftName] = useState(profile.name)
  const [draftRole, setDraftRole] = useState(profile.role)

  // 偏好与记忆 → 全局档案与偏好子视图（1:1 复刻 StylePreferenceEditor.tsx）
  const [editorMode, setEditorMode] = useState<EditorMode>('preview')
  const [draftBackground, setDraftBackground] = useState(profile.background)
  const [draftRules, setDraftRules] = useState(profile.rules)

  useEffect(() => {
    setDraftName(profile.name)
    setDraftRole(profile.role)
    setDraftBackground(profile.background)
    setDraftRules(profile.rules)
  }, [profile.version, profile.name, profile.role, profile.background, profile.rules])

  const generalDirty = draftName.trim() !== profile.name || draftRole.trim() !== profile.role
  const styleDirty =
    draftBackground.trim() !== profile.background.trim() ||
    draftRules.trim() !== profile.rules.trim()
  const totalChars = draftBackground.trim().length + draftRules.trim().length
  const rulesChars = draftRules.trim().length
  const overRecommendedRules = rulesChars > 600
  const overRecommendedTotal = totalChars > 2000

  function toggleFocusPreset(preset: string) {
    const parts = draftRole
      .split(/[、,，]/)
      .map((s) => s.trim())
      .filter(Boolean)
    const exists = parts.includes(preset)
    const next = exists ? parts.filter((p) => p !== preset) : [...parts, preset]
    setDraftRole(next.join('、'))
  }

  function hasFocusPreset(preset: string) {
    return draftRole
      .split(/[、,，]/)
      .map((s) => s.trim())
      .includes(preset)
  }

  function handleSaveGeneral() {
    if (!generalDirty || !draftName.trim()) return
    onSaveProfile({
      name: draftName.trim(),
      role: draftRole.trim(),
      background: profile.background,
      rules: profile.rules,
    })
  }

  function handleSaveStyle() {
    if (!styleDirty || totalChars > 8000) return
    onSaveProfile({
      name: profile.name,
      role: profile.role,
      background: draftBackground.trim(),
      rules: draftRules.trim(),
    })
    setEditorMode('preview')
  }

  function handlePull() {
    if (pulling) return
    setPulling(true)
    window.setTimeout(() => {
      setPulling(false)
      setPulledAt('刚刚已同步 3 个模型')
    }, 550)
  }

  const headerTitle =
    section === 'general' ? '通用' : section === 'model' ? '模型与网关' : '偏好与记忆'

  const styleSummaryLine =
    profile.rules
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find(Boolean) ?? '未设置'
  const styleDesc = `v${profile.version} · 已自定义 · ${
    styleSummaryLine.length > 26 ? `${styleSummaryLine.slice(0, 26)}…` : styleSummaryLine
  }`

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`设置 · ${headerTitle}`}
      onClick={() => {
        if (subview) onChangeSection(section, null)
        else onClose()
      }}
      className="absolute inset-0 z-20 flex items-center justify-center bg-scrim p-4 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="panel-fade-in flex h-[580px] max-h-full w-[820px] max-w-full overflow-hidden rounded-[14px] bg-surface shadow-pop"
      >
        {/* 左侧三标签导航（1:1 复刻 apps/desktop/src/settings/SettingsDialog.tsx） */}
        <nav
          aria-label="设置分类"
          className="hidden w-[200px] shrink-0 flex-col gap-0.5 border-r border-line bg-side px-2.5 py-4 sm:flex"
        >
          <div className="px-2.5 pb-3 text-body font-semibold text-ink">设置</div>
          {(
            [
              { id: 'general' as const, label: '通用', icon: Settings },
              { id: 'model' as const, label: '模型与网关', icon: Cpu },
              { id: 'memory' as const, label: '偏好与记忆', icon: Layers },
            ] as const
          ).map((item) => {
            const Icon = item.icon
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onChangeSection(item.id, null)}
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

        {/* 右侧主体 */}
        <div className="flex min-w-0 flex-1 flex-col bg-surface">
          <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line pr-3.5 pl-7">
            <h4 className="text-title font-semibold tracking-[-0.01em] text-ink">{headerTitle}</h4>
            <div className="flex items-center gap-1.5">
              {/* 窄屏兜底标签切换 */}
              <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro sm:hidden">
                {(
                  [
                    { id: 'general' as const, label: '通用' },
                    { id: 'model' as const, label: '模型' },
                    { id: 'memory' as const, label: '偏好' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onChangeSection(tab.id, null)}
                    className={`h-6 cursor-pointer rounded px-2 ${
                      section === tab.id
                        ? 'bg-surface font-medium text-ink shadow-seg'
                        : 'text-ink3'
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

          <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto px-7 pt-6 pb-8 text-ui">
            {/* 1. 通用页（1:1 复刻 GeneralTab.tsx：个人资料 + 外观 + 命令行与外部接入） */}
            {section === 'general' && (
              <>
                <section className="flex flex-col">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-ui font-semibold text-ink">个人资料</span>
                    {generalDirty && (
                      <button
                        type="button"
                        onClick={handleSaveGeneral}
                        className="btn-primary h-7 cursor-pointer rounded-[7px] px-3 text-micro font-medium"
                      >
                        保存
                      </button>
                    )}
                  </div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">称呼</span>
                      <input
                        aria-label="称呼"
                        type="text"
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="h-8 w-[240px] max-w-full rounded-[8px] border border-line2 bg-bg px-2.5 text-ui text-ink"
                      />
                    </div>
                    <div className="flex flex-col gap-2.5 py-3">
                      <div className="flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="font-medium text-ink">偏好方向</div>
                          <div className="text-meta text-ink3">随系统提示带入对话</div>
                        </div>
                        <input
                          aria-label="偏好方向"
                          type="text"
                          value={draftRole}
                          onChange={(e) => setDraftRole(e.target.value)}
                          className="h-8 w-[240px] max-w-full rounded-[8px] border border-line2 bg-bg px-2.5 text-ui text-ink"
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {FOCUS_PRESETS.map((preset) => {
                          const active = hasFocusPreset(preset)
                          return (
                            <button
                              key={preset}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleFocusPreset(preset)}
                              className={`h-[26px] cursor-pointer rounded-[6px] border border-line2 px-2.5 text-meta transition-colors duration-120 ${
                                active
                                  ? 'bg-sel font-medium text-ink'
                                  : 'bg-transparent text-ink3 hover:bg-hover'
                              }`}
                            >
                              {preset}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">外观</div>
                  <div className="border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">主题</span>
                      <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro">
                        {(['浅色', '深色', '跟随系统'] as const).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setThemePref(t)}
                            className={`h-6 cursor-pointer rounded px-2.5 transition-colors duration-120 ${
                              themePref === t
                                ? 'bg-surface font-medium text-ink shadow-seg'
                                : 'text-ink3 hover:bg-sel'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">数据与调试</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">数据位置</div>
                        <div className="truncate font-mono text-meta text-ink3">
                          ~/Library/Application Support/dev.ledge.workbench
                        </div>
                      </div>
                      <span className="shrink-0 text-micro text-ink3">本机 SQLite</span>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">开发者模式</div>
                        <div className="text-meta text-ink3">消息下显示「查看这一轮」</div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={devMode}
                        aria-label="开发者模式"
                        onClick={() => setDevMode((v) => !v)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-160 ${
                          devMode ? 'bg-ink' : 'bg-line2'
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-knob shadow-knob transition-transform duration-160 ${
                            devMode ? 'translate-x-[18px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">命令行与外部接入</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">ledge 命令行与 Skill</div>
                        <div className="font-mono text-meta text-ink3">
                          ~/.local/bin/ledge · 已连接本机 Socket
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-micro text-ok">
                        <span className="h-1.5 w-1.5 rounded-full bg-live" />
                        已就绪
                      </span>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* 2. 模型与网关页（1:1 复刻 ModelTab.tsx） */}
            {section === 'model' && (
              <>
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
                        className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-surface px-2.5 font-mono text-micro text-ink"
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

                <section className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-micro font-medium text-ink3">
                      模型与单价（每百万 token）
                    </span>
                    <div className="flex items-center gap-2">
                      {pulledAt && (
                        <span className="inline-flex items-center gap-1 text-micro text-ink2">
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
              </>
            )}

            {/* 3a. 偏好与记忆主页（1:1 复刻 MemoryTab.tsx） */}
            {section === 'memory' && subview === null && (
              <>
                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">全局偏好</div>
                  <div className="border-t border-line">
                    <div
                      onClick={() => onChangeSection('memory', 'style')}
                      className="flex cursor-pointer items-center justify-between gap-4 rounded-[8px] px-1 py-3 transition-colors duration-120 hover:bg-hover"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-ink">个人档案与表达规范</div>
                        <div className="truncate text-meta text-ink3">{styleDesc}</div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onChangeSection('memory', 'style')
                        }}
                        className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                      >
                        查看
                      </button>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">温故</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium text-ink">空闲自动温故</div>
                        <div className="text-meta text-ink3">
                          双游标兜底遗漏对话、整理记忆、检查 14 天待审衰减
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={reviewAuto}
                        aria-label="空闲自动温故"
                        onClick={() => setReviewAuto((v) => !v)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-160 ${
                          reviewAuto ? 'bg-ink' : 'bg-line2'
                        }`}
                      >
                        <span
                          className={`h-4 w-4 rounded-full bg-knob shadow-knob transition-transform duration-160 ${
                            reviewAuto ? 'translate-x-[18px]' : 'translate-x-[2px]'
                          }`}
                        />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3 text-meta">
                      <span className="font-medium text-ink">温故四步</span>
                      <span className="text-ink3">回看对话 · 记忆整理 · 想法孵化 · 联想</span>
                    </div>
                  </div>
                </section>

                <section className="flex flex-col">
                  <div className="pb-2 text-ui font-semibold text-ink">检索与分块</div>
                  <div className="divide-y divide-line border-t border-line">
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">记忆检索</span>
                      <span className="tnum inline-flex items-center gap-1.5 text-meta text-ink3">
                        <span>最多 6 条 · 1600 tokens</span>
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-3">
                      <span className="font-medium text-ink">知识分块</span>
                      <span className="tnum inline-flex items-center gap-1.5 text-meta text-ink3">
                        <span>600 字 / 块 · 重叠 80 字</span>
                        <ChevronDown className="h-3.5 w-3.5" strokeWidth={1.65} />
                      </span>
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* 3b. 个人档案与表达规范子视图（1:1 复刻 StylePreferenceEditor.tsx） */}
            {section === 'memory' && subview === 'style' && (
              <div className="flex flex-col gap-5">
                {/* 顶部返回栏：← 偏好与记忆 + 右侧版本号 */}
                <div className="-mt-1 -ml-2 flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="返回"
                    onClick={() => onChangeSection('memory', null)}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-ink2 transition-colors duration-120 hover:bg-hover"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.65} />
                  </button>
                  <span className="text-ui text-ink2">偏好与记忆</span>
                  <span className="tnum ml-auto font-mono text-meta text-ink3">
                    v{profile.version}
                  </span>
                </div>

                {/* 若有待确认档案修改建议，顶部呈现（按钮降级为 secondary 避免与底部「保存」撞双主按钮） */}
                {profileProposal.status === 'pending' && (
                  <section className="flex flex-col gap-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-ui font-semibold text-ink">档案修改建议</span>
                      <span className="text-meta text-ink3">确认后写入全局档案并留存修订</span>
                    </div>
                    <div className="flex flex-col gap-2 rounded-[8px] border border-line bg-side px-3.5 py-3 text-meta">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-medium text-warn">全局档案建议</span>
                        <span className="tnum font-mono text-ink3">
                          基于 v{profileProposal.baseVersion}
                        </span>
                        <span className="text-ink2">{profileProposal.reason}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="rounded-[6px] bg-soft px-2 py-1 text-ink3 line-through whitespace-pre-line">
                          {profileProposal.before}
                        </div>
                        <div className="rounded-[6px] bg-bg px-2 py-1 text-ink whitespace-pre-line">
                          {profileProposal.after}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={() => onDecideProfileProposal('accept')}
                          className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-surface px-3 text-micro font-medium text-ink transition-colors duration-120 hover:bg-hover"
                        >
                          采纳更新
                        </button>
                        <button
                          type="button"
                          onClick={() => onDecideProfileProposal('reject')}
                          className="h-7 cursor-pointer rounded-[7px] border border-line2 bg-bg px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                        >
                          忽略
                        </button>
                      </div>
                    </div>
                  </section>
                )}

                {/* 主编辑框（boxed）：顶栏 预览 / 编辑 / 历史 三态切换 + 上下 divide-y 分栏 */}
                <section className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2">
                      <span className="text-ui font-semibold text-ink">全局档案与偏好</span>
                      <span className="text-meta text-ink3">唯一事实源，系统提示直接生效</span>
                    </div>
                    <div
                      role="tablist"
                      aria-label="视图模式"
                      className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5 text-micro"
                    >
                      {(
                        [
                          { value: 'preview' as const, label: '预览' },
                          { value: 'edit' as const, label: '编辑' },
                          { value: 'history' as const, label: '历史' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          role="tab"
                          aria-selected={editorMode === opt.value}
                          onClick={() => setEditorMode(opt.value)}
                          className={`h-6 cursor-pointer rounded px-2.5 transition-colors duration-120 ${
                            editorMode === opt.value
                              ? 'bg-surface font-medium text-ink shadow-seg'
                              : 'text-ink3 hover:bg-sel'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-[10px] border border-line bg-bg">
                    {editorMode === 'history' ? (
                      <div className="max-h-[300px] divide-y divide-line overflow-y-auto">
                        {profileRevisions.map((rev) => {
                          const isLatest = rev.version === profile.version
                          const preview = (rev.snapshot.rules || rev.snapshot.background)
                            .trim()
                            .replace(/\s+/g, ' ')
                          return (
                            <div
                              key={rev.id}
                              className="flex items-start justify-between gap-3 px-4 py-3 transition-colors duration-120 hover:bg-hover"
                            >
                              <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <div className="flex items-center gap-2 text-ui">
                                  <span className="tnum font-mono font-medium text-ink">
                                    v{rev.version}
                                  </span>
                                  <span className="text-meta text-ink2">{rev.action}</span>
                                  <span className="tnum text-meta text-ink3">{rev.time}</span>
                                </div>
                                <p className="m-0 text-meta text-ink2">{rev.reason}</p>
                                {preview && (
                                  <p className="m-0 truncate text-meta text-ink3">{preview}</p>
                                )}
                              </div>
                              {!isLatest && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onRollbackProfile(rev.id)
                                    setEditorMode('preview')
                                  }}
                                  className="h-7 shrink-0 cursor-pointer rounded-[7px] border border-line2 bg-surface px-2.5 text-micro text-ink2 transition-colors duration-120 hover:bg-hover"
                                >
                                  恢复此版
                                </button>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <>
                        <div className="divide-y divide-line">
                          {/* 上栏：关于我 */}
                          <div className="flex flex-col">
                            <div className="flex items-center justify-between px-4 pt-3 pb-1">
                              <span className="text-ui font-medium text-ink">关于我</span>
                              <span className="text-meta text-ink3">
                                身份、团队与长期方向 · 仅开头注入
                              </span>
                            </div>
                            {editorMode === 'preview' ? (
                              <div className="max-h-[120px] overflow-y-auto px-4 py-2.5 text-ui leading-[1.65] text-ink">
                                {draftBackground.trim() || (
                                  <span className="text-ink3">
                                    未填写，切换「编辑」补充背景信息
                                  </span>
                                )}
                              </div>
                            ) : (
                              <textarea
                                aria-label="关于我"
                                rows={3}
                                value={draftBackground}
                                onChange={(e) => setDraftBackground(e.target.value)}
                                placeholder="写下你的角色、团队背景与长期关注方向，支持 Markdown"
                                className="block w-full resize-none border-0 bg-transparent px-4 py-2.5 text-ui leading-[1.65] text-ink placeholder:text-ink3"
                              />
                            )}
                          </div>

                          {/* 下栏：表达与协作规范 */}
                          <div className="flex flex-col">
                            <div className="flex items-center justify-between px-4 pt-3 pb-1">
                              <span className="text-ui font-medium text-ink">表达与协作规范</span>
                              <span
                                className={`tnum text-meta ${
                                  overRecommendedRules ? 'text-warn' : 'text-ink3'
                                }`}
                              >
                                {overRecommendedRules
                                  ? `当前 ${rulesChars} 字，建议精简到 600 字内`
                                  : '头尾双生效 · 建议 600 字内'}
                              </span>
                            </div>
                            {editorMode === 'preview' ? (
                              <div className="max-h-[148px] overflow-y-auto px-4 py-2.5 text-ui leading-[1.65] whitespace-pre-line text-ink">
                                {draftRules.trim() || (
                                  <span className="text-ink3">
                                    未设置，留空表示关闭全局表达规范
                                  </span>
                                )}
                              </div>
                            ) : (
                              <textarea
                                aria-label="表达与协作规范"
                                rows={4}
                                value={draftRules}
                                onChange={(e) => setDraftRules(e.target.value)}
                                placeholder="写下沟通风格、输出格式与协作规则，支持 Markdown；留空即关闭"
                                className="block w-full resize-none border-0 bg-transparent px-4 py-2.5 text-ui leading-[1.65] text-ink placeholder:text-ink3"
                              />
                            )}
                          </div>
                        </div>

                        {/* 底部计数条 */}
                        <div className="flex min-h-[34px] items-center justify-between gap-3 border-t border-line px-4 py-1.5 text-meta text-ink3">
                          <span className={overRecommendedTotal ? 'text-warn' : 'text-ink3'}>
                            {overRecommendedTotal
                              ? '总量超过建议 2000 字，仍可保存'
                              : editorMode === 'preview'
                                ? '只读预览'
                                : '支持 Markdown · 建议总量 2000 字内'}
                          </span>
                          <span className="tnum shrink-0">{totalChars} / 8000</span>
                        </div>
                      </>
                    )}
                  </div>
                </section>

                {/* 本机只读镜像（1:1 复刻 StylePreferenceEditor.tsx 底部单行分区） */}
                <section className="flex flex-col">
                  <div className="flex items-baseline justify-between gap-2 pb-1.5">
                    <span className="text-ui font-semibold text-ink">本机只读镜像</span>
                    <span className="text-meta text-ink3">外部工具可直接读取、复制或软链接</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-2.5">
                    <span className="min-w-0 truncate font-mono text-meta text-ink2">
                      {profile.mirrorPath}
                    </span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <CopyButton
                        text="~/.ledge/profile.md"
                        label="复制位置"
                        copiedLabel="已复制"
                        size="sm"
                      />
                      <CopyButton
                        text='ln -s "~/.ledge/profile.md" ./LEDGE_PROFILE.md'
                        label="复制软链接命令"
                        copiedLabel="已复制命令"
                        size="sm"
                      />
                    </div>
                  </div>
                </section>

                {/* 底部操作栏：恢复默认规范 / 取消 / 保存 */}
                {editorMode !== 'history' && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={draftRules.trim() === DEFAULT_RULES}
                      onClick={() => {
                        setDraftRules(DEFAULT_RULES)
                        setEditorMode('edit')
                      }}
                      className="h-8 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-meta text-ink2 transition-colors duration-120 hover:bg-hover disabled:cursor-default disabled:opacity-45"
                    >
                      恢复默认规范
                    </button>
                    <span className="flex-1" />
                    <button
                      type="button"
                      onClick={() => onChangeSection('memory', null)}
                      className="h-8 cursor-pointer rounded-[7px] border border-line2 bg-bg px-3 text-meta text-ink2 transition-colors duration-120 hover:bg-hover"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      disabled={!styleDirty || totalChars > 8000}
                      onClick={handleSaveStyle}
                      className="btn-primary h-8 cursor-pointer rounded-[7px] px-3.5 text-meta font-medium disabled:cursor-default disabled:opacity-45"
                    >
                      保存
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

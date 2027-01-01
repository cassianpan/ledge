import {
  ArrowUpRight,
  Blocks,
  BookOpen,
  Check,
  Cloud,
  Cpu,
  GitPullRequest,
  Globe,
  Layers,
  LayoutDashboard,
  MessageSquare,
  Palette,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { CarbonTerminal } from './CarbonTerminal'
import type { UiStyle } from './ThemeToggle'

type ThinkingLevel = '关' | '低' | '中' | '高' | '极高'

const STYLE_CARDS: readonly {
  value: UiStyle
  name: string
  tag: string
  desc: string
}[] = [
  {
    value: 'satin',
    name: '净灰 Satin',
    tag: '默认',
    desc: '冷净灰壳 · 纯白工作板 · 中性墨点',
  },
  {
    value: 'warm',
    name: '暖纸 Warm',
    tag: '经典',
    desc: '暖米侧栏 · 柔纸白底 · 暖赭提示',
  },
]

function jumpToWorkbench(shortcutId: string) {
  window.dispatchEvent(new CustomEvent('ledge:workbench-jump', { detail: shortcutId }))
}

function ModuleAction({
  shortcutId,
  label = '在工作台查看',
}: {
  shortcutId: string
  label?: string
}) {
  return (
    <button
      type="button"
      onClick={() => jumpToWorkbench(shortcutId)}
      className="inline-flex h-6 shrink-0 cursor-pointer items-center gap-0.5 rounded px-1.5 text-micro text-ink3 transition-colors duration-120 hover:bg-hover"
    >
      <span>{label}</span>
      <ArrowUpRight className="h-3 w-3" strokeWidth={1.65} />
    </button>
  )
}

export function FeatureGrid() {
  const [thinking, setThinking] = useState<ThinkingLevel>('中')
  const [activeStyle, setActiveStyle] = useState<UiStyle>('satin')

  useEffect(() => {
    const syncStyle = () => {
      setActiveStyle(document.documentElement.dataset.style === 'warm' ? 'warm' : 'satin')
    }
    syncStyle()
    const observer = new MutationObserver(syncStyle)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-style'],
    })
    window.addEventListener('ledge:style-change', syncStyle)
    return () => {
      observer.disconnect()
      window.removeEventListener('ledge:style-change', syncStyle)
    }
  }, [])

  function switchSiteStyle(next: UiStyle) {
    if (next === activeStyle) return
    const apply = () => {
      document.documentElement.dataset.style = next
      try {
        localStorage.setItem('ledge-style', next)
      } catch {
        // 忽略受限存储环境
      }
      setActiveStyle(next)
      window.dispatchEvent(new CustomEvent('ledge:style-change', { detail: next }))
    }
    const doc = document as Document & { startViewTransition?: (cb: () => void) => void }
    if (
      typeof doc.startViewTransition === 'function' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      try {
        doc.startViewTransition(apply)
        return
      } catch {
        // 回退同步切换
      }
    }
    apply()
  }

  return (
    <section id="features" className="scroll-mt-20 border-t border-line py-20 sm:py-24">
      <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <div className="font-mono text-meta text-ink3">功能模块</div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-[28px] sm:leading-[1.3]">
            按模块了解 Ledge
          </h2>
          <p className="mt-3 text-body leading-[1.65] text-ink2">
            核心是<strong className="font-medium text-ink">本地独立的个人记忆与知识库</strong>，外围围绕它展开对话、联网研究与侧边浏览器、温故整理、外部交接、多设备加密同步与双风格工作台。
          </p>
        </div>

        {/* 10 大核心能力：5×2 对称排版 */}
        <div className="mt-12 grid grid-cols-1 border-t border-line md:grid-cols-2">
          {/* 1. 全局档案与记忆 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:border-r md:pr-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <Layers className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">全局档案与记忆</h3>
                </div>
                <div className="flex items-center gap-1">
                  <ModuleAction shortcutId="profile" label="全局档案" />
                  <ModuleAction shortcutId="memory" label="记忆" />
                </div>
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                身份背景与表达规范集中在<strong className="font-medium text-ink">唯一全局档案</strong>（双栏编辑、修订回滚、同步写出只读{' '}
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">
                  ~/.ledge/profile.md
                </code>
                ），任何修改提案须经对比确认。记忆库采用<strong className="font-medium text-ink">全宽列表加整页四段式详情</strong>，保存项目决策、偏好、想法与背景；主动记下即时生效且可撤销，对话边界静默沉淀进入<strong className="font-medium text-ink">待审核</strong>，14 天未确认自动归档。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">分层存放与生效方式</span>
                <span className="text-ink3">档案分栏 · 记忆三档注入</span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-micro">
                <div className="rounded-md border border-line bg-bg py-1.5 font-medium text-ink">
                  全局档案固定头
                </div>
                <div className="rounded-md bg-soft py-1.5 text-ink2">按需检索入尾</div>
                <div className="rounded-md bg-soft py-1.5 text-ink3">14 天自然归档</div>
              </div>
            </div>
          </article>

          {/* 2. 本地知识库 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:pl-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <BookOpen className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">知识库</h3>
                </div>
                <ModuleAction shortcutId="knowledge" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                与个人记忆分开，专门存<strong className="font-medium text-ink">外部网页、PDF、Markdown、调研笔记、工作记录与对话沉淀</strong>。消息下方「存为知识」、对话边界沉淀以及外部 CLI / MCP 写回均先进入<strong className="font-medium text-ink">待入库审核</strong>；全宽列表点击即可<strong className="font-medium text-ink">整页五标签下钻阅读</strong>，配合顶栏步进快速翻阅，网页定期复查并标出「可能过时」。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="flex items-center justify-between text-micro">
                <span className="text-ink2">多源导入与五标签整页阅读</span>
                <span className="inline-flex items-center gap-1.5 font-medium text-attn">
                  <span className="h-1.5 w-1.5 rounded-full bg-attn" />
                  待入库 / 可能过时
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-micro text-ink2">
                {['网页快照', 'PDF 文字层', 'Markdown', '调研笔记', '工作记录', '外部 MCP 写回'].map(
                  (tag) => (
                    <span key={tag} className="rounded border border-line bg-bg px-2 py-0.5">
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </div>
          </article>

          {/* 3. 对话与上下文 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:border-r md:pr-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <MessageSquare className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">对话与上下文</h3>
                </div>
                <div className="flex items-center gap-1">
                  <ModuleAction shortcutId="gen-view" label="图表与白板" />
                  <ModuleAction shortcutId="chat-review" />
                </div>
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                固定头部自动复用提示词缓存，按需记忆与长对话规范重申挂在本轮尾部。模型菜单按供应商分组，并按所选模型自动匹配<strong className="font-medium text-ink"> 5 档思考强度</strong>；句尾离线来源 <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">+N</code> 胶囊与本机文件、记忆、知识实体胶囊直接联动右侧工作区只读预览与侧边浏览器。<strong className="font-medium text-ink">同底色右侧上下文栏支持面板内下钻</strong>，提问卡与权限确认卡停靠在常驻输入框上方的<strong className="font-medium text-ink">附着顶盖外托架</strong>，代码、表格、离线数学公式、声明式图表、离线 Excalidraw 白板（支持右侧 <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">640px</code> 宽画布编辑与不可变回写）、受控离线 HTML 交互画布（独立进程隔离与零外联 CSP）及流式生图显影均以单底色软凹槽或透明无外框形态自然融入。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-meta text-ink3">思考强度</span>
                <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5">
                  {(['关', '低', '中', '高', '极高'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setThinking(lvl)}
                      className={`h-6 cursor-pointer rounded px-2.5 text-micro font-medium transition-colors duration-120 ${
                        thinking === lvl ? 'bg-surface text-ink shadow-seg' : 'text-ink3 hover:bg-sel'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rc-line pt-2.5 text-micro">
                <span className="text-ink3">上下文与过程</span>
                <div className="flex flex-wrap items-center gap-1.5 text-ink2">
                  {['窗口占用', '记忆与知识', '联网参考来源', '已连接能力'].map((part) => (
                    <span key={part} className="rounded border border-line bg-bg px-1.5 py-0.5">
                      {part}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>

          {/* 4. 控制台与温故 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:pl-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <LayoutDashboard className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">控制台与温故</h3>
                </div>
                <ModuleAction shortcutId="console" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                单列纵向节奏流呈现 4 列关键指标（含记忆与检索状态）、左<strong className="font-medium text-ink">「去处理」</strong>（聚合档案提案、待审记忆、待入库知识、待合并 PR 与 MCP 离线告警）右「待办」、以及「可以推进」与全宽执行记录。空闲时<strong className="font-medium text-ink">「温故」</strong>按四步运行，顶行随时点「现在温故」查看状态并手动触发。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="mb-2 flex items-center justify-between text-micro">
                <span className="font-medium text-ink">温故四步</span>
                <span className="text-ink3">每步可独立开关</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-micro text-ink2 sm:grid-cols-4">
                {['回看对话', '记忆整理', '想法孵化', '联想'].map((step, i) => (
                  <div
                    key={step}
                    className="flex items-center gap-1.5 rounded-md border border-line bg-bg px-2 py-1.5"
                  >
                    <span className="tnum font-mono text-ink3">0{i + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* 5. 外部交接 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:border-r md:pr-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <GitPullRequest className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">外部交接</h3>
                </div>
                <ModuleAction shortcutId="chat-handoff" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                需要写代码或换别的工具继续干活时，在附着顶盖外托架中生成<strong className="font-medium text-ink">交接指令卡片</strong>。内置 <strong className="font-medium text-ink">Claude Code、Codex、Antigravity</strong>，也支持配置自定义命令模板，核对工作目录与指令确认后即在 macOS Terminal 里拉起。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">内置预设 + 自定义模板</span>
                <span className="text-ink3">自动检测本机命令</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-micro text-ink2">
                {['claude {{prompt}}', 'codex {{prompt}}', 'agy -i {{prompt}}', '+ 自定义命令'].map(
                  (cmd) => (
                    <span key={cmd} className="rounded border border-line bg-bg px-2 py-1">
                      {cmd}
                    </span>
                  ),
                )}
              </div>
            </div>
          </article>

          {/* 6. 扩展与对外接入 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:pl-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <Blocks className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">扩展与对外接入</h3>
                </div>
                <ModuleAction shortcutId="extensions" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                <strong className="font-medium text-ink">MCP、Skills、本地命令、内置工具与内置插件</strong> 5 分类采用全宽直控开关列表与整页详情下钻（支持本地自定义插件{' '}
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">
                  @ledge/plugin-sdk
                </code>
                ）。装上{' '}
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">ledge</code>{' '}
                命令行和按需 MCP，或引用{' '}
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">
                  ~/.ledge/profile.md
                </code>
                ，<strong className="font-medium text-ink">其他 AI 工具随时读取同一份本地档案、记忆与知识库</strong>。
              </p>
            </div>

            <div className="mt-6">
              <CarbonTerminal compact />
            </div>
          </article>

          {/* 7. 模型与网关 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:border-r md:pr-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <Cpu className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">模型与网关</h3>
                </div>
                <ModuleAction shortcutId="models" label="打开模型设置" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                支持<strong className="font-medium text-ink">同时接入多家模型服务与本地模型</strong>，内置 OpenAI、Anthropic、Google Gemini、DeepSeek、OpenRouter、Magpie / 本地代理、Ollama 与自定义预设，兼顾官方直连、本地代理与本机模型。拉取列表自动过滤非对话模型并支持搜索勾选，按模型<strong className="font-medium text-ink">自动匹配可用思考档位</strong>与提示词缓存；支持集中配置<strong className="font-medium text-ink">多协议默认生图模型与画幅比例</strong>（流式模糊显影与基于此图修改）；向量检索支持沿用聊天供应商或连接本地 <strong className="font-medium text-ink">Ollama 与 LM Studio</strong>，所有密钥均保存在 <strong className="font-medium text-ink">macOS 系统钥匙串</strong>。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">多供应商接入 · 自动匹配能力</span>
                <span className="text-ink3">系统钥匙串保管密钥</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-micro text-ink2">
                {[
                  '主流厂商预设',
                  '本地代理与本机模型',
                  '5 档思考强度',
                  '多协议生图显影',
                  'Ollama / LM Studio',
                ].map((item) => (
                  <span key={item} className="rounded border border-line bg-bg px-2 py-1">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </article>

          {/* 8. 三层工作台与双风格外观 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:pl-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <Palette className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">三层工作台与双风格</h3>
                </div>
                <ModuleAction shortcutId="appearance" label="打开外观设置" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                统一外层壳承接 <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">42px</code> 顶栏与可调宽左侧栏，单个圆角工作板承载全部内容。内置<strong className="font-medium text-ink">净灰 Satin（默认）与暖纸 Warm（经典）</strong>两套风格及浅/深共 4 种组合，与双层设置弹窗、独立开发者窗口实时同步。
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {STYLE_CARDS.map((card) => {
                const selected = activeStyle === card.value
                return (
                  <button
                    key={card.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => switchSiteStyle(card.value)}
                    className={`flex cursor-pointer flex-col gap-2 rounded-[10px] border bg-bg p-2.5 text-left transition-colors duration-120 ${
                      selected ? 'border-ink ring-1 ring-ink' : 'border-line2 hover:bg-hover'
                    }`}
                  >
                    <div
                      className="style-preview flex h-[48px] w-full gap-[4px] overflow-hidden rounded-[6px] border border-line bg-side p-1"
                      data-style={card.value}
                      aria-hidden="true"
                    >
                      <div className="flex w-[26px] shrink-0 flex-col gap-[3px] rounded-[3px] bg-side p-0.5">
                        <div className="h-[4px] w-full rounded-[2px] bg-side-active" />
                        <div className="h-[4px] w-[72%] rounded-[2px] bg-line2" />
                        <div className="mt-auto flex items-center justify-between">
                          <span className="h-[3px] w-[10px] rounded-[2px] bg-line2" />
                          <span className="h-[4px] w-[4px] rounded-full bg-ok" />
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col gap-1 rounded-[4px] border border-line bg-bg px-1.5 py-1">
                        <div className="flex items-center gap-1">
                          <span className="h-[4px] w-[4px] shrink-0 rounded-full bg-attn" />
                          <span className="h-[3.5px] w-[50%] rounded-[2px] bg-attn" />
                        </div>
                        <div className="h-[3.5px] w-[80%] rounded-[2px] bg-soft" />
                        <div className="mt-auto flex items-center justify-between">
                          <span className="h-[5px] w-[18px] rounded-[2px] bg-btn-primary-bg" />
                          <span className="h-[4px] w-[4px] rounded-full bg-danger" />
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-meta font-medium text-ink">
                          <span className="truncate">{card.name}</span>
                          <span className="shrink-0 text-micro font-normal text-ink3">
                            · {card.tag}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-micro text-ink3">{card.desc}</div>
                      </div>
                      {selected && (
                        <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-btn-primary-bg text-btn-primary-fg">
                          <Check className="h-2.5 w-2.5" strokeWidth={2.4} />
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </article>
          {/* 9. 联网研究与侧边浏览器 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:border-r md:pr-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <Globe className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">联网研究与侧边浏览器</h3>
                </div>
                <div className="flex items-center gap-1">
                  <ModuleAction shortcutId="side-browser" label="侧边浏览器" />
                  <ModuleAction shortcutId="web-research" label="联网设置" />
                </div>
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                联网搜索在「联网与网页」设置中集中管理，<strong className="font-medium text-ink">优先调用当前模型执行联网检索</strong>，不支持或失败时自动切换外接搜索服务，覆盖 <strong className="font-medium text-ink">Tavily、Exa、Firecrawl、Jina、博查与 SearXNG</strong>。联网结果以可折叠参考来源行呈现在回答底部并默认在右侧<strong className="font-medium text-ink">侧边浏览器</strong>打开；信任站点在独立子页中管理，读取时免弹窗确认。侧边浏览器使用独立本地登录容器，支持多标签、<code className="rounded bg-code px-1 py-0.5 font-mono text-meta">⌘F</code> 悬浮查找、每标签缩放、<code className="rounded bg-code px-1 py-0.5 font-mono text-meta">⇧+右键</code> 检查元素、块级标注引用与一键存为知识库。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">联网搜索与侧边浏览器</span>
                <span className="text-ink3">模型优先 · 自动切换外接</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-micro text-ink2">
                {[
                  '模型优先检索',
                  '紧凑来源卡',
                  '⌘F 悬浮查找',
                  '每标签独立缩放',
                  '划词 / 块级标注',
                  '一键存知识库',
                ].map((tag) => (
                  <span key={tag} className="rounded border border-line bg-bg px-2 py-0.5">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </article>

          {/* 10. 多设备端到端同步 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:pl-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <Cloud className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">多设备端到端同步</h3>
                </div>
                <ModuleAction shortcutId="sync" label="打开同步设置" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                单人多台 Mac 可选开启本地优先同步，支持<strong className="font-medium text-ink">对象存储 S3 直连</strong>（R2 / OSS / S3 / MinIO）或<strong className="font-medium text-ink">自建轻量 Sync Server</strong>（SSE 秒级推送）。数据离开本机前默认经 <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">AES-256-GCM</code> 端到端加密，支持单串配置码与密码管理器接入；钥匙串密钥、本机扩展与侧边浏览器登录态严格留在本地。
              </p>
            </div>

            <div className="mt-6 rounded-[10px] border border-rc-line bg-rc-well p-3.5">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">本地优先 · 远端只存密文</span>
                <span className="text-ink3">AES-256-GCM</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-micro text-ink2">
                {['S3 / R2 / OSS 直连', '自建 Sync Server', '单串配置码', '长文本三方合并'].map(
                  (tag) => (
                    <span key={tag} className="rounded border border-line bg-bg px-2 py-0.5">
                      {tag}
                    </span>
                  ),
                )}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

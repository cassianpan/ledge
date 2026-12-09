import {
  ArrowUpRight,
  Blocks,
  BookOpen,
  Cpu,
  GitPullRequest,
  Layers,
  LayoutDashboard,
  MessageSquare,
} from 'lucide-react'
import { useState } from 'react'
import { CarbonTerminal } from './CarbonTerminal'

type ThinkingLevel = '关' | '低' | '中' | '高'

function jumpToWorkbench(shortcutId: string) {
  window.dispatchEvent(new CustomEvent('ledge:workbench-jump', { detail: shortcutId }))
}

function ModuleAction({ shortcutId, label = '在工作台查看' }: { shortcutId: string; label?: string }) {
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

  return (
    <section id="features" className="scroll-mt-20 border-t border-line py-20 sm:py-24">
      <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <div className="font-mono text-meta text-ink3">功能模块</div>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-[28px] sm:leading-[1.3]">
            按模块了解 Ledge
          </h2>
          <p className="mt-3 text-body leading-[1.65] text-ink2">
            核心是<strong className="font-medium text-ink">本地独立的个人记忆与知识库</strong>，外围围绕它展开对话、温故整理、外部交接和扩展接入。
          </p>
        </div>

        {/* 6 大功能模块：先放核心的记忆与知识库，再展开对话、控制台、交接与扩展 */}
        <div className="mt-12 grid grid-cols-1 border-t border-line md:grid-cols-2">
          {/* 1. 全局档案与记忆管理 */}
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
                全局身份背景与表达规范集中在<strong className="font-medium text-ink">唯一全局档案</strong>（分栏编辑、修订回滚、同步写出只读{' '}
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">
                  ~/.ledge/profile.md
                </code>
                ），任何修改提案须经 diff 确认。记忆库专注保存<strong className="font-medium text-ink">具体项目的决策、偏好、想法与背景</strong>：你主动要求时直接记下并可撤销；切走或停聊后在对话边界静默整段沉淀进<strong className="font-medium text-ink">待审核</strong>，14 天未确认自动归档且恢复后仍回待审。
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-side p-3.5 shadow-card-ring">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">分层存放与生效方式</span>
                <span className="text-ink3">档案分栏 · 记忆三档注入</span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-micro">
                <div className="rounded-md bg-surface py-1.5 font-medium text-ink shadow-card-ring">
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
                与个人记忆分开，专门存<strong className="font-medium text-ink">外部网页、PDF、Markdown、调研笔记和对话沉淀</strong>。对话里可随时点消息下方<strong className="font-medium text-ink">「存为知识」</strong>按轮提炼，切走或停聊后也会整段沉淀为草稿，与外部 CLI / MCP 写回的内容统一进<strong className="font-medium text-ink">「待入库」审核</strong>；网页保留快照并定期复查，内容变动标出<strong className="font-medium text-ink">「可能过时」</strong>。
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-side p-3.5 shadow-card-ring">
              <div className="flex items-center justify-between text-micro">
                <span className="text-ink2">支持多种来源与时效复查</span>
                <span className="rounded bg-warn-soft px-1.5 py-0.5 font-medium text-warn">
                  待入库 / 可能过时
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-micro text-ink2">
                {['网页快照', 'PDF 文字层', 'Markdown', '调研笔记', '外部 MCP 写回'].map((tag) => (
                  <span key={tag} className="rounded bg-surface px-2 py-0.5 shadow-card-ring">
                    {tag}
                  </span>
                ))}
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
                <ModuleAction shortcutId="chat-review" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                固定头部存放系统提示、全局档案与常驻记忆以稳定命中前缀缓存，按需记忆与长对话协作规范重申挂在本轮尾部且不入历史库。右侧实时展示<strong className="font-medium text-ink">窗口占用、缓存命中与尾部上下文</strong>；档案提案、主动记记忆与手动<strong className="font-medium text-ink">「存为知识」</strong>直接在消息下方处理。
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-side p-3.5 shadow-card-ring">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-meta text-ink3">思考强度</span>
                <div className="inline-flex items-center gap-0.5 rounded-md bg-soft p-0.5">
                  {(['关', '低', '中', '高'] as const).map((lvl) => (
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
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-micro">
                <span className="text-ink3">上下文面板</span>
                <div className="flex flex-wrap items-center gap-1.5 text-ink2">
                  {['窗口占用', '记忆与知识', '子任务', '本轮生成', '已连接能力'].map((part) => (
                    <span key={part} className="rounded bg-soft px-1.5 py-0.5">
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
                全局档案修改提案、待审记忆、待入库知识和待办放在同一页处理，完成待办时可顺手将结果<strong className="font-medium text-ink">存进记忆或知识库</strong>。切走或停聊触发<strong className="font-medium text-ink">边界静默沉淀</strong>，空闲时<strong className="font-medium text-ink">「温故」</strong>按双游标兜底遗漏对话、整理记忆、检查 14 天待审归档并孵化想法与联想。
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-side p-3.5 shadow-card-ring">
              <div className="mb-2 flex items-center justify-between text-micro">
                <span className="font-medium text-ink">温故四步</span>
                <span className="text-ink3">每步可独立开关</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-micro text-ink2 sm:grid-cols-4">
                {['回看对话', '记忆整理', '想法孵化', '联想'].map((step, i) => (
                  <div
                    key={step}
                    className="flex items-center gap-1.5 rounded-md bg-surface px-2 py-1.5 shadow-card-ring"
                  >
                    <span className="tnum font-mono text-ink3">0{i + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          {/* 5. 外部交接 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:border-r md:border-b-0 md:pr-9">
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
                需要写代码或换别的工具继续干活时，把当前上下文和你的偏好整理成<strong className="font-medium text-ink">交接指令卡片</strong>。内置 <strong className="font-medium text-ink">Claude Code、Codex、Antigravity</strong>，也支持自己配命令模板，核对目录和指令点「打开」就在 Terminal 里拉起。
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-side p-3.5 shadow-card-ring">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">内置预设 + 自定义模板</span>
                <span className="text-ink3">自动检测本机命令</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-micro text-ink2">
                {['claude {{prompt}}', 'codex {{prompt}}', 'agy -i {{prompt}}', '+ 自定义命令'].map(
                  (cmd) => (
                    <span key={cmd} className="rounded bg-surface px-2 py-1 shadow-card-ring">
                      {cmd}
                    </span>
                  ),
                )}
              </div>
            </div>
          </article>

          {/* 6. 扩展、权限与对外接入（配 Carbon 风格交互式终端卡） */}
          <article className="flex flex-col justify-between py-8 md:pl-9">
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
                支持 <strong className="font-medium text-ink">MCP、Skills</strong>、按子命令划定读/写/删除风险的<strong className="font-medium text-ink">本地命令</strong>，以及本地<strong className="font-medium text-ink">自定义插件</strong>（
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">
                  @ledge/plugin-sdk
                </code>
                ）。装上{' '}
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">ledge</code>{' '}
                命令行和按需 MCP，或直接引用{' '}
                <code className="rounded bg-code px-1 py-0.5 font-mono text-meta">
                  ~/.ledge/profile.md
                </code>{' '}
                只读镜像，<strong className="font-medium text-ink">其他 AI 工具也能随时同步你的全局档案、记忆和知识库</strong>。
              </p>
            </div>

            <div className="mt-6">
              <CarbonTerminal compact />
            </div>
          </article>
        </div>

        {/* 7. 模型与网关管理 */}
        <article className="border-y border-line py-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_420px] lg:items-center">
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
                接任意 <strong className="font-medium text-ink">OpenAI 兼容接口</strong>（云端服务或本地代理），拉取可用模型并自己维护上下文窗口和单价，<strong className="font-medium text-ink">换模型不需要搬迁历史记忆和知识库</strong>。向量检索支持 <strong className="font-medium text-ink">Ollama 与 LM Studio</strong> 本地预设，密钥只保存在 <strong className="font-medium text-ink">macOS 系统钥匙串</strong>。
              </p>
            </div>
            <div className="rounded-lg bg-side p-3.5 shadow-card-ring">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">自由换模型，不丢上下文</span>
                <span className="text-ink3">钥匙串存密钥</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5 text-micro text-ink2">
                {['OpenAI 兼容接口', '单模型窗口与单价', 'Ollama / LM Studio', '只读子任务并发'].map(
                  (item) => (
                    <span key={item} className="rounded bg-surface px-2 py-1 shadow-card-ring">
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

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
          {/* 1. 记忆管理 */}
          <article className="flex flex-col justify-between border-b border-line py-8 md:border-r md:pr-9">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-tile text-ink2">
                    <Layers className="h-4 w-4" strokeWidth={1.65} />
                  </span>
                  <h3 className="text-section font-semibold text-ink">记忆管理</h3>
                </div>
                <ModuleAction shortcutId="memory" />
              </div>
              <p className="mt-3 text-body leading-[1.65] text-ink2">
                专门保存关于你自己的<strong className="font-medium text-ink">偏好、决定、想法和背景</strong>。简单信息自动记下且可撤销；会改动旧记忆或比较重要的判断先进入<strong className="font-medium text-ink">待审核</strong>，让你看「原来 → 现在」对比再决定。每条记忆都有完整修改记录，支持导出 Markdown。
              </p>
            </div>

            <div className="mt-6 rounded-lg bg-side p-3.5 shadow-card-ring">
              <div className="flex items-center justify-between text-micro">
                <span className="font-medium text-ink">生效方式</span>
                <span className="text-ink3">支持全局、分组或单个对话</span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-micro">
                <div className="rounded-md bg-surface py-1.5 font-medium text-ink shadow-card-ring">
                  每轮常驻
                </div>
                <div className="rounded-md bg-soft py-1.5 text-ink2">按需检索</div>
                <div className="rounded-md bg-soft py-1.5 text-ink3">不参与对话</div>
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
                与个人记忆分开，专门存<strong className="font-medium text-ink">外部网页、PDF、Markdown、调研笔记和沉淀结论</strong>。对话整理的笔记以及外部 CLI / MCP 写回的内容先进入<strong className="font-medium text-ink">「待入库」审核</strong>；网页资料保留快照并可定期复查，源内容有变动会标出<strong className="font-medium text-ink">「可能过时」</strong>。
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
                选好模型就能直接聊，随时切换<strong className="font-medium text-ink">思考强度</strong>、按分组管理对话，或从任意一条消息分出<strong className="font-medium text-ink">新思路</strong>。右侧实时列出本轮<strong className="font-medium text-ink">上下文占比、缓存命中</strong>以及带入了哪些记忆和知识；遇到需要确认的记忆变更或知识草稿，直接在消息下方处理。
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
                待审核的记忆、待入库的知识和待办放在同一页处理，完成待办时可以顺手把结果<strong className="font-medium text-ink">存进记忆或知识库</strong>。空闲时<strong className="font-medium text-ink">「温故」</strong>会按顺序回看近期对话、整理重复记忆、挑出可推进的想法与关联，所有结果都留待你决定是否采纳。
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
                命令行和按需 MCP 后，<strong className="font-medium text-ink">其他 AI 工具也能随时读取你的记忆和知识库</strong>。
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

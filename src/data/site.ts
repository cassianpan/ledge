import releasesFile from './releases.json'

export interface ReleaseItem {
  title: string
  detail: string
}

export interface ReleaseSection {
  label: string
  items: ReleaseItem[]
}

export interface ReleaseEntry {
  version: string
  tag: string
  date: string
  title: string
  summary: string
  sections: ReleaseSection[]
}

export const RELEASES: ReleaseEntry[] = releasesFile.releases

const LATEST_RELEASE = RELEASES[0] ?? {
  version: '0.2.0',
  tag: 'v0.2.0',
  date: '2026-12-11',
  title: '',
  summary: '',
  sections: [],
}

export const SITE_META = {
  name: 'Ledge',
  version: LATEST_RELEASE.tag,
  rawVersion: LATEST_RELEASE.version,
  releaseDate: LATEST_RELEASE.date,
  platform: '仅支持 Apple Silicon（M 系列芯片）macOS',
  repoUrl: 'https://github.com/cassianpan/ledge',
  issuesUrl: 'https://github.com/cassianpan/ledge/issues',
} as const

export interface TextSegment {
  text: string
  strong?: boolean
  code?: boolean
}

export const PRINCIPLES: readonly {
  index: string
  title: string
  parts: readonly TextSegment[]
}[] = [
  {
    index: '01',
    title: '记忆和知识库留在本地',
    parts: [
      { text: '同时用几个 AI 工具时，偏好、历史决定和攒下的资料会散落在不同客户端里。Ledge 把这些内容' },
      { text: '单独存在本机 SQLite 里', strong: true },
      { text: '，不绑在某个客户端或模型供应商上，' },
      { text: '换模型不需要搬数据', strong: true },
      { text: '。' },
    ],
  },
  {
    index: '02',
    title: '每条记录都可查看和修改',
    parts: [
      { text: '记忆和知识库' },
      { text: '分开存', strong: true },
      { text: '，记了什么、改过什么、出自哪次对话，以及' },
      { text: '这一轮对话带入了哪些内容', strong: true },
      { text: '都直接在同底色上下文栏与整页详情里呈现，变更先对比确认再落盘。' },
    ],
  },
  {
    index: '03',
    title: '多协议直连，也可给其他工具读取',
    parts: [
      { text: '支持多供应商并存与 ' },
      { text: 'OpenAI Chat / Responses、Anthropic Messages、Google Gemini', strong: true },
      { text: ' 四套纯 fetch 底层协议，搭配本机 Ollama / LM Studio 向量与 ' },
      { text: 'MCP、Skills、本地命令与自定义插件', strong: true },
      { text: '；也能通过 ' },
      { text: '~/.ledge/profile.md 镜像、ledge 命令行、按需 MCP 或外部交接', strong: true },
      { text: '带给 Claude Code、Codex、Antigravity 继续用。' },
    ],
  },
] as const

export const ARCHITECTURE_GUARANTEES: readonly {
  label: string
  value: string
  parts: readonly TextSegment[]
}[] = [
  {
    label: '本地存储',
    value: '单库 SQLite，可选端到端同步',
    parts: [
      { text: '对话、记忆修订记录、知识快照与工作记录均本地优先保存在 SQLite，升级自动备份至 ' },
      { text: 'backups/', code: true },
      { text: '；需要多台 Mac 协作时，可选接入自有 S3 或自建 Sync Server，默认' },
      { text: '端到端加密', strong: true },
      { text: '。' },
    ],
  },
  {
    label: '密钥托管',
    value: '系统钥匙串与端点指纹绑定',
    parts: [
      { text: '模型 API Key 与远程令牌仅存 macOS 系统钥匙串并' },
      { text: '绑定端点指纹', strong: true },
      { text: '，同步变更接口地址或协议后本机自动停用旧密钥并提示重填；运行记录落盘前自动移除认证请求头与 URL 密钥参数。' },
    ],
  },
  {
    label: '权限控制',
    value: '按风险分级确认',
    parts: [
      { text: '工具按读、写、删除、付费标明风险；支持' },
      { text: '逐项确认、低风险自动、全部放行', strong: true },
      { text: '三档，' },
      { text: '删除、付费和打开外部终端', strong: true },
      { text: '在任何档位都会先通过附着顶盖卡确认。' },
    ],
  },
  {
    label: '模型与检索',
    value: '多供应商四协议纯 fetch 直连',
    parts: [
      { text: '支持多供应商并存，以纯 ' },
      { text: 'fetch', code: true },
      { text: ' 适配 ' },
      { text: 'OpenAI Chat / Responses、Anthropic Messages 与 Google Gemini', strong: true },
      { text: ' 四套底层协议，维护模型能力档案、5 档思考强度、按协议自动提示词缓存与模型原生联网单通道路由；内置 ' },
      { text: 'FTS5', code: true },
      { text: ' 全文与 ' },
      { text: 'sqlite-vec', code: true },
      { text: ' 混合检索，可选配 ' },
      { text: 'Ollama 或 LM Studio', strong: true },
      { text: ' 启用本地向量。' },
    ],
  },
  {
    label: '桌面隔离',
    value: 'Electron 外壳与本地内核分离，浏览器独立分区',
    parts: [
      { text: '极薄 Electron 外壳仅承接窗口、托盘与原生 ' },
      { text: 'WebContentsView', code: true },
      { text: ' 侧边浏览器，业务与模型调用留在独立的 Bun 本地内核；侧边浏览器使用' },
      { text: '独立持久化登录分区与网络层导航门禁', strong: true },
      { text: '，默认拒绝摄像头、麦克风、定位与蓝牙权限。' },
    ],
  },
] as const

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`
  const clean = path.startsWith('/') ? path.slice(1) : path
  return `${base}${clean}`
}

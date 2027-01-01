# Ledge

**把知识库和记忆留在本地，不再绑死在某个 AI 工具里。**

把自己的偏好、决定、调研资料和外部笔记独立存在本机。随时换模型、接扩展，也能通过命令行、MCP 和外部交接带给 Claude Code、Codex、Antigravity 等工具继续用。

当前版本 `v26.12.0`，仅支持 **Apple Silicon（M 系列芯片）macOS**，目前处于自用阶段。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/screenshots/chat-context-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/screenshots/chat-context-light.png" />
    <img src="./public/screenshots/chat-context-light.png" alt="Ledge 主对话与实时上下文面板" width="100%" />
  </picture>
</p>

---

## 为什么做 Ledge

同时用几个 AI 工具时，自己的偏好、做过的决定和攒下的资料会散落在不同客户端里。换个模型或工具，很多背景又得重说一遍；各家自带的记忆也大多是黑盒，不知道记了什么、什么时候被改过，也不知道当前对话到底带进去了哪些。

Ledge 把个人记忆和知识库**单独存在本机 SQLite 里**，不绑在某个客户端或模型供应商上：

- **记忆和知识库分开存**，记了什么、改过什么、出自哪次对话，以及**这一轮对话带入了哪些内容**，都能直接查看和修改。
- 支持同时接入 **OpenAI、Anthropic、Google Gemini、DeepSeek** 等主流模型服务与本地模型，向量检索可选本机 **Ollama / LM Studio**，**换模型不需要搬数据**。
- 除了直接对话使用，也能通过 **`ledge` 命令行、按需 MCP 或外部交接**，把同一份本地记忆和知识库带给 **Claude Code、Codex、Antigravity** 等工具继续用。

---

## 界面与工作台

- **三层工作台外壳与统一右侧工作区**：极薄 Electron 外壳与独立 Bun 本地内核协同；统一外层壳承接 `42px` 全局顶栏（含对话面包屑、右侧多标签与通用全宽展开）与可调宽左侧栏，单个 `10px` 圆角工作板承接主区与可拖动右侧工作区（上下文面板、侧边浏览器多标签与详情下钻）。
- **双风格 × 浅深四组合**：提供 **净灰 Satin（默认）** 与 **暖纸 Warm（经典）** 两套风格及浅/深色共 4 种组合，在设置弹窗或账户菜单实时切换，并同步至独立开发者窗口；两套风格下主按钮统一黑白高对比，破坏性确认固定克制红。
- **全宽列表加整页下钻**：记忆、知识库与扩展 5 分类采用全宽列表，点击条目在工作板内整页下钻阅读与配置，顶栏提供 `1 / N ‹ ›` 步进切换与 `Esc` 返回。
- **`860×620` 双层设置弹窗**：左侧外壳色导航栏切换「通用」「模型与网关」「联网与网页」「偏好与记忆」「同步」，右侧工作板底色内容区涵盖个人资料、双风格微缩预览卡、模型与向量配置、联网服务商与登录态清理、唯一全局档案编辑器及多设备加密同步。

---

## 功能模块

### 1. 全局档案与记忆管理

把全局个人背景、表达与协作规范收进**唯一全局档案**，记忆库专注保存与具体项目、主题相关的决策、偏好、想法与背景。

- **全局档案双栏维护与只读镜像**：在设置页分「关于我」与「表达与协作规范」编辑，支持完整修订历史与一键回滚，并自动异步写出 `0600` 只读镜像 `~/.ledge/profile.md` 供其他 AI 工具直接引用或软链；任何 Agent 提出的修改均以对比提案卡片呈现，确认后才落盘。
- **主动记录 + 对话边界静默沉淀**：对话中显式要求记住的内容直接生效且可撤销；切走或停聊后在对话边界按整段弧线静默沉淀待审核记忆，14 天未确认自动归档且恢复后仍回待审。
- **全宽列表与四段式整页详情**：每条记忆保留完整修改记录与来源对话，详情页依次呈现对比动作卡、来源上下文、三列属性条（类型 / 注入方式 / 生效范围）与修订引用轨迹，支持导出 Markdown。

<p align="center">
  <img src="./public/screenshots/memory-light.png" alt="Ledge 记忆管理：温故整理建议与待审核改前改后对比" width="100%" />
</p>

### 2. 知识库

与个人记忆分开，专门存外部网页、PDF、Markdown、调研笔记、工作记录与对话沉淀。

- **多源导入与待入库审核**：支持网页链接、PDF（文字层）、Markdown、纯文本与粘贴导入；消息下方「存为知识」、对话边界沉淀以及外部 CLI / MCP 写回内容统一先进入**待入库**审核，更新已有条目时可对比改动。
- **五标签整页阅读与时效复查**：全宽列表点击后进入五标签整页详情（正文或改动 / 来源 / 索引片段 / 被引用 / 版本），保留原始来源、网页快照与历史版本；按周期复查网页来源，内容有变动时标出**可能过时**。

<p align="center">
  <img src="./public/screenshots/knowledge-external-pending-light.png" alt="Ledge 知识库：外部 MCP 写回待入库审核预览" width="100%" />
</p>

<details>
  <summary>查看已入库调研笔记的来源快照与引用记录</summary>
  <br />
  <img src="./public/screenshots/knowledge-sources-light.png" alt="Ledge 知识库：调研笔记来源快照与引用记录" width="100%" />
</details>

### 3. 对话与上下文

聊天模型菜单按供应商分组展示，提供 **5 档思考强度（关 / 低 / 中 / 高 / 极高）** 并按模型能力动态置灰不支持档位；支持按分组管理对话，或从任意一条消息分出**新思路**继续推演。

- **同底色右侧工作区与内联实体联动**：固定头部自动复用提示词缓存，按需记忆与长对话规范重申挂在本轮尾部；已授权本机文件自动升级为带低饱和类型图标与行号后缀的中性胶囊，点击直开右侧只读代码、Markdown 或文档预览并高亮目标行；记忆、知识库与对话以工作台实体胶囊呈现并支持悬停摘要卡与跳转；句尾离线零 favicon 来源 `+N` 胶囊悬停弹出可翻页摘录卡并联动侧边浏览器；同底色右侧上下文栏支持点击引用项、「窗口占用」或「已连接能力」原地下钻。
- **附着顶盖外托架、富内容凹槽、生成式视图与流式生图显影**：提问卡、权限确认卡与外部交接卡停靠在常驻输入框上方的外托架中；终端、代码、Diff、流程图、柱图、表格、离线 KaTeX 数学公式、安全折叠卡与提示卡采用单底色软凹槽配 `1px` 分割线与纯图标操作，框选复制与对话导出自动脱壳还原纯路径、实体标题与公式源码；声明式图表（柱/折线/饼/环/四象限、对比矩阵、时间线与复合画廊）与离线 Excalidraw 白板以无工具栏软凹槽静默预览，支持右侧 `640px` 宽画布和大弹窗编辑、不可变 COW 回写、统一离线净化导出与幂等存入知识库；原生与工具生图锁定目标画幅并支持流式模糊显影，成图悬停与缩放灯箱提供「基于此图修改」；档案提案与手动「存为知识」直接在消息下方原地处理。
- **分级权限与并行子任务**：工具按读 / 写 / 删除 / 付费标明风险，支持逐项确认、低风险自动、全部放行三档切换，删除与付费在任何档位都会先问你；复杂调研可拆成只读子任务并行处理。
- **独立开发者窗口**：可选开启，按轮查看完整提示词、尾部上下文、检索打分与运行记录，外观与主窗口实时同步。

### 4. 控制台与温故

- **单列节奏流控制台**：顶行右侧常驻「现在温故」按钮与 4 步状态弹层；下方串联 4 列关键指标（含记忆与检索状态）、左「去处理」（聚合档案提案、待审记忆、待入库知识、待合并 PR 与 MCP 离线告警）右「待办」、左「可以推进」右「近期记忆点」，底部全宽呈现执行记录。
- **温故**：应用空闲时按顺序运行四个可独立开关的步骤：**回看对话**、**记忆整理**（归纳 / 合并 / 归档 / 修正与 14 天待审归档检查）、**想法孵化**与**联想**；所有结果都留待你决定是否采纳。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/screenshots/console-review-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/screenshots/console-review-light.png" />
    <img src="./public/screenshots/console-review-light.png" alt="Ledge 控制台与温故四步摘要" width="100%" />
  </picture>
</p>

### 5. 外部交接

需要写代码或换别的工具继续干活时，在附着顶盖外托架里生成**交接指令**卡片。内置 Claude Code、Codex、Antigravity，也支持在扩展页自己配命令模板（自动检测本机 PATH），核对目录和指令确认后在 macOS Terminal 里拉起。

<p align="center">
  <img src="./public/screenshots/handoff-chat-light.png" alt="Ledge 对话外部交接卡片：核对目标工具、工作目录与交接指令" width="100%" />
</p>

<details>
  <summary>查看扩展页多目标配置（Claude Code / Codex / Antigravity 与自定义模板）</summary>
  <br />
  <img src="./public/screenshots/handoff-targets-light.png" alt="Ledge 扩展页外部交接目标配置" width="100%" />
</details>

### 6. 扩展与对外接入

- **5 分类全宽直控与整页详情**：MCP、Skills、本地命令、内置工具与内置插件统一为全宽直控开关列表加整页下钻详情；MCP 详情提供单行凹槽启动命令，Skills 按目录分组并内嵌 `SKILL.md` 预览，本地命令按子命令划定读 / 写 / 删除风险。
- **自定义插件**：支持独立子进程运行的本地自定义插件（`@ledge/plugin-sdk`），扩展视图、工具与导入转换器。
- **只读镜像、对外 CLI 与按需 MCP**：全局档案自动异步写出 `~/.ledge/profile.md`（`0600`）；在「设置 → 通用」安装 `ledge` 命令行与配套 Skill 后，其他 AI 工具也可随时读取档案、记忆和知识库，写回的提案与内容统一进入待审核队列：

```bash
ledge context
cat ~/.ledge/profile.md
ledge memory search "本地向量"
ledge mcp
```

<p align="center">
  <img src="./public/screenshots/extensions-commands-light.png" alt="Ledge 扩展页本地命令配置：按子命令划分读、写、删除风险" width="100%" />
</p>

<details>
  <summary>查看更多扩展界面（内置工具与权限 / 内置插件总览 / Skills）</summary>
  <br />
  <p><strong>内置工具与权限控制</strong></p>
  <img src="./public/screenshots/extensions-builtin-light.png" alt="Ledge 扩展页内置工具与权限控制" width="100%" />
  <br /><br />
  <p><strong>内置插件总览（温故 / 工作记录 / 外部交接 / 待办）</strong></p>
  <img src="./public/screenshots/extensions-plugins-light.png" alt="Ledge 扩展页内置插件总览" width="100%" />
  <br /><br />
  <p><strong>Skills 列表与说明预览</strong></p>
  <img src="./public/screenshots/extensions-skills-light.png" alt="Ledge 扩展页 Skills 列表与说明预览" width="100%" />
</details>

### 7. 模型与网关

支持**同时接入多家模型服务与本地模型**，内置 OpenAI、Anthropic、Google Gemini、DeepSeek、OpenRouter、Magpie / 本地代理、Ollama 与自定义 8 种预设，接口格式按预设自动匹配并收在高级项中。拉取模型列表自动过滤非对话模型并支持搜索勾选聊天菜单常用项，按模型自动匹配可用思考档位并管理提示词缓存；支持统一配置多协议默认生图供应商、生图模型与默认画幅比例。内置 `sqlite-vec` 与 FTS5，可选配 Ollama、LM Studio 或沿用聊天供应商启用本地向量检索；所有密钥均存在 macOS 系统钥匙串中。

### 8. 联网研究与侧边浏览器

- **联网搜索与网页读取**：在「设置 → 联网与网页」集中管理模型原生联网、外接搜索服务（Tavily、Exa、Firecrawl、Jina、博查或 SearXNG）与网页提取服务。对话中的联网搜索统一经 `web_search` 触发，优先调用当前模型执行检索并在不支持或失败时自动切换外接搜索服务，所有权限档位下均可正常确认；信任站点可在「永久允许站点」二级子页中添加、搜索与移除。
- **侧边浏览器**：使用独立本地容器保存站点登录态，支持最多 8 个标签页、后台标签自动降频、`⌘F` 右上角悬浮页内查找、每标签独立缩放、`⇧+右键` 检查元素、划词与块级标注引用到对话及一键存入知识库，隐私设备权限默认静默拒绝。

### 9. 多设备端到端同步

支持对象存储 S3 直连（R2 / OSS / S3 / MinIO）或自建轻量 Sync Server（SSE 秒级实时推送），离开本机前默认经 `AES-256-GCM` 端到端加密，并支持单串配置码与密码管理器接入；钥匙串密钥、本机扩展与侧边浏览器登录态严格留在本地。

---

## 当前状态与仓库目录

Ledge 目前处于自用打磨阶段，暂未开放公开下载。当前 `v26.12.0` 仅支持 **Apple Silicon（M 系列芯片）macOS**。本仓库托管官网页面、设计规范、更新日志与问题反馈，应用源码保持私有。

```
docs/design.md             Satin UI 双风格设计规范
src/styles/                6 块双风格令牌（tokens.css）与 Tailwind 映射（index.css）
src/layouts/               全站骨架与首屏主题/风格同步脚本（BaseLayout.astro）
src/components/            工作台交互预览、双风格切换、模块卡片与命令行示例
src/data/                  站点文案（site.ts）与版本更新日志（releases.json）
src/pages/                 首页（index.astro）与使用文档（docs/index.astro）
```

本地开发与验证命令：

```bash
bun install
bun run dev      # 启动本地预览（http://127.0.0.1:4321）
bun run check    # Astro 与 TypeScript 类型检查
bun run build    # 静态构建
```

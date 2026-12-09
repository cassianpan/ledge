# Ledge

**把知识库和记忆留在本地，不再绑死在某个 AI 工具里。**

把自己的偏好、决定、调研资料和外部笔记独立存在本机。随时换模型、接扩展，也能通过命令行、MCP 和外部交接带给 Claude Code、Codex、Antigravity 等工具继续用。

当前版本 `v0.1.1`，仅支持 **Apple Silicon（M 系列芯片）macOS**，目前处于自用阶段。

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
- 模型接任意 **OpenAI 兼容接口**，向量检索可选本机 **Ollama / LM Studio**，**换模型不需要搬数据**。
- 除了直接对话使用，也能通过 **`ledge` 命令行、按需 MCP 或外部交接**，把同一份本地记忆和知识库带给 **Claude Code、Codex、Antigravity** 等工具继续用。

---

## 功能模块

### 1. 全局档案与记忆管理

把全局个人背景、表达与协作规范收进**唯一全局档案**，记忆库专注保存与具体项目、主题相关的决策、偏好、想法与背景。

- **全局档案双栏维护与只读镜像**：在设置页分「关于我」与「表达与协作规范」编辑，支持完整修订历史与一键回滚，并自动异步写出 `0600` 只读镜像 `~/.ledge/profile.md` 供其他 AI 工具直接引用或软链；任何 Agent 提出的修改均以 diff 提案卡片呈现，确认后才落盘。
- **主动记录 + 对话边界静默沉淀**：对话中显式要求记住的内容直接生效且可撤销；切走或停聊后在对话边界按整段弧线静默沉淀待审核记忆，14 天未确认自动归档且恢复后仍回待审。
- **按范围控制生效**：每条记忆都保留完整修改记录与来源对话，支持按「每轮常驻 / 按需检索 / 不参与对话」以及全局、分组、单对话范围控制何时生效，支持导出 Markdown。

<p align="center">
  <img src="./public/screenshots/memory-light.png" alt="Ledge 记忆管理：温故整理建议与待审核改前改后对比" width="100%" />
</p>

### 2. 知识库

与个人记忆分开，专门存外部网页、PDF、Markdown、调研笔记和沉淀结论。

- **多源导入与待入库审核**：支持网页链接、PDF（文字层）、Markdown、纯文本与粘贴导入；对话中随时可点消息下方「存为知识」按轮提炼，切走或停聊后的整段沉淀以及外部 CLI / MCP 写回内容统一先进入**待入库**审核，更新已有条目时可对比改动。
- **来源快照与时效复查**：保留原始来源、网页快照和历史版本；可按周期复查网页来源，内容有变动时标出**可能过时**。

<p align="center">
  <img src="./public/screenshots/knowledge-external-pending-light.png" alt="Ledge 知识库：外部 MCP 写回待入库审核预览" width="100%" />
</p>

<details>
  <summary>查看已入库调研笔记的来源快照与引用记录</summary>
  <br />
  <img src="./public/screenshots/knowledge-sources-light.png" alt="Ledge 知识库：调研笔记来源快照与引用记录" width="100%" />
</details>

### 3. 对话与上下文

选好模型就能直接聊，随时切换思考强度（关 / 低 / 中 / 高）、按分组管理对话，或从任意一条消息分出**新思路**继续推演。

- **固定头部高缓存命中 + 尾部动态上下文**：系统提示、全局档案与常驻记忆稳定放在固定头部，按需检索记忆与长对话规范重申挂在本轮尾部且不入历史库；右侧上下文面板实时展示窗口占用、缓存命中、带入的记忆与知识、子任务进度和已连接扩展。
- **消息下方原地处理**：全局档案修改提案 diff 卡、主动记记忆轻提示（可撤销）与手动「存为知识」入口直接在消息下方呈现，不打断对话节奏。
- **分级权限与并行子任务**：工具按读 / 写 / 删除 / 付费标明风险，支持逐项确认、低风险自动、全部放行三档切换，删除与付费在任何档位都会先问你；复杂调研可拆成只读子任务并行处理并按摘要跨轮折叠。
- **独立开发者窗口**：可选开启，按轮查看完整提示词、尾部上下文、检索打分、边界沉淀记录与原始请求。

### 4. 控制台与温故

- **控制台**：全局档案修改提案、待审核记忆、待入库知识和待办放在同一页处理；完成待办时可以写清结果，顺手存进记忆或知识库；执行记录统一展示边界沉淀、温故与知识复查活动。
- **温故**：应用空闲时按顺序运行四个可独立开关的步骤：**回看对话**（双游标兜底遗漏对话）、**记忆整理**（归纳 / 合并 / 归档 / 修正与 14 天待审自然归档检查）、**想法孵化**与**联想**；所有结果都留待你决定是否采纳，也可以随时点「现在温故」手动触发。

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/screenshots/console-review-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/screenshots/console-review-light.png" />
    <img src="./public/screenshots/console-review-light.png" alt="Ledge 控制台与温故四步摘要" width="100%" />
  </picture>
</p>

### 5. 外部交接

需要写代码或换别的工具继续干活时，把当前上下文和你的偏好整理成**交接指令**卡片。内置 Claude Code、Codex、Antigravity，也支持在扩展页自己配命令模板（自动检测本机 PATH），核对目录和指令点「打开」就在 macOS Terminal 里拉起。

<p align="center">
  <img src="./public/screenshots/handoff-chat-light.png" alt="Ledge 对话外部交接卡片：核对目标工具、工作目录与上下文指令" width="100%" />
</p>

<details>
  <summary>查看扩展页多目标配置（Claude Code / Codex / Antigravity 与自定义模板）</summary>
  <br />
  <img src="./public/screenshots/handoff-targets-light.png" alt="Ledge 扩展页外部交接目标配置" width="100%" />
</details>

### 6. 扩展与对外接入

- **MCP / Skills / 本地命令**：支持本地与远程 MCP 服务（可从 Claude 配置导入）、复用 `~/.claude/skills` 与 `~/.codex/skills` 中的 Skill，以及按子命令划定读 / 写 / 删除风险的本地命令白名单。
- **自定义插件**：支持独立子进程运行的本地自定义插件（`@ledge/plugin-sdk`），扩展视图、工具与导入转换器。
- **只读镜像、对外 CLI 与按需 MCP**：全局档案自动异步写出 `~/.ledge/profile.md`（`0600`）可供外部工具直接引用或软链；在「设置 → 通用」安装 `ledge` 命令行与配套 Skill 后，其他 AI 工具也可随时读取档案、记忆和知识库，写回的提案与内容统一进入待审核队列：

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
  <summary>查看更多扩展界面（内置工具与权限 / 插件总览 / Skills）</summary>
  <br />
  <p><strong>内置工具与权限控制</strong></p>
  <img src="./public/screenshots/extensions-builtin-light.png" alt="Ledge 扩展页内置工具与权限控制" width="100%" />
  <br /><br />
  <p><strong>插件总览（温故 / 工作记录 / 外部交接 / 待办）</strong></p>
  <img src="./public/screenshots/extensions-plugins-light.png" alt="Ledge 扩展页插件总览" width="100%" />
  <br /><br />
  <p><strong>Skills 列表与说明预览</strong></p>
  <img src="./public/screenshots/extensions-skills-light.png" alt="Ledge 扩展页 Skills 列表与说明预览" width="100%" />
</details>

### 7. 模型与网关

接任意 OpenAI 兼容接口（云端服务或本地代理），拉取可用模型并自己维护上下文窗口和单价，换模型不需要搬迁历史记忆和知识库。内置 `sqlite-vec` 与 FTS5，可选配 Ollama 或 LM Studio 做本地向量检索；密钥只保存在 macOS 系统钥匙串。

---

## 当前状态

Ledge 目前处于自用打磨阶段，暂未开放公开下载。当前 `v0.1.1` 仅支持 **Apple Silicon（M 系列芯片）macOS**。

---

## 说明

- **本地存储**：所有对话、记忆修订记录、知识快照都保存在本机 SQLite，密钥和令牌只进 macOS 系统钥匙串。
- **仓库用途**：本仓库用于托管 Ledge 官网页面、更新日志与问题反馈，应用源码保持私有。

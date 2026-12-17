Universal Agent Harness (UAH)
一个模型无关、供应商无关、可扩展、可自托管的开源 AI Agent Harness。

项目状态：规划与学习阶段（Planning & Learning）
当前优先任务是理解核心概念、研究成熟项目、完成架构设计；暂不进入正式开发。

1. 项目简介
Universal Agent Harness（简称 UAH，暂定名称）希望提供一套通用的
Agent
运行框架，让开发者能够在统一的运行环境中管理模型、工具、会话、工作空间和任务执行过程。

项目希望解决的问题是：不同 AI Agent
产品通常拥有各自独立的运行框架、模型接入方式、工具系统和执行环境。用户更换模型或供应商时，可能需要重新配置工具，甚至更换整套工作流。

UAH 的目标不是简单聚合模型 API，也不是立即复刻 ChatGPT Work、Codex 或
Claude Code，而是建立一套可组合、可替换、可扩展的底层 Harness。
核心目标
- 模型无关：通过 Provider Adapter 接入不同模型和 API 服务。
- 供应商无关：支持官方 API、自定义 Base URL、兼容接口及中转服务。
- 工具无关：统一管理内置工具、CLI、MCP Server 和自定义工具。
- 环境无关：逐步支持本地工作空间、WSL、Docker 和远程执行环境。
- 状态可恢复：支持会话、任务事件、执行记录和中断恢复。
- 安全可控：对文件访问、命令执行、网络访问和凭据使用实施权限控制。
- 开源可扩展：提供清晰的模块边界、接口、文档和测试。
2. 项目定位与边界
UAH 关注的是 Agent Runtime / Harness，而不只是模型调用。

一个便于理解的概念模型：
Agent 产品 = 用户界面 + Harness + 模型 + 工具 + 执行环境 + 持久化
其中：
- LLM：负责理解、推理和生成模型输出。
- Agent：围绕目标持续采取行动的系统。
- Harness：负责组织模型调用、上下文、工具执行、状态流转、权限和错误处理。
- Tool：Agent 可以请求使用的能力，例如文件读取、Shell、GitHub
  或浏览器。
- MCP：一种标准化连接模型上下文与外部工具/资源的协议。
- Sandbox：限制 Agent 执行行为和访问范围的隔离环境。
以上是项目采用的工作定义，不代表行业中唯一的术语划分。
非目标（当前阶段）
以下事项不作为第一版目标：
- 不立即复刻某个商业 Agent 产品的全部功能。
- 不把某一家模型供应商的 API 写死在核心运行时中。
- 不在第一版实现复杂的多 Agent 编排平台。
- 不在第一版建设插件市场、组织权限体系或复杂云端集群。
- 不默认开放任意 Shell 命令或整个电脑的文件访问权限。
- 不承诺与 Codex、Claude Code 等第三方 Harness 完全兼容。
3. 设计原则
3.1 Core 与 Provider 解耦
核心运行时不应直接依赖某个模型厂商的专有 SDK
或请求格式。所有模型调用通过明确的 Provider 接口完成。
3.2 Model Adapter 与 Harness Adapter 分离
这两类适配器解决不同问题：
- Model Adapter：统一不同模型 API
  的请求、响应、流式输出和工具调用格式。
- Harness Adapter：在未来连接外部完整 Agent
  Runtime，例如第三方编码 Agent。
不能把"能够调用某个模型"误认为"能够接入另一个完整 Harness"。
3.3 工具请求不等于工具执行
模型返回的 Tool Call 只是结构化行动请求。Harness
必须先验证工具名称、参数、权限和执行范围，再决定是否执行，并将执行结果反馈给模型。
3.4 状态与事件可追踪
一次任务执行应产生可追踪的事件，例如：
- 用户提交任务
- 模型请求开始/结束
- 模型提出工具调用
- 工具获准或被拒绝
- 工具执行开始/结束
- 任务暂停、失败或完成
事件记录应支持调试、审计和后续恢复。
3.5 安全默认优先
- API Key 由服务端管理，不发送到浏览器。
- 文件操作限制在明确授权的工作目录内。
- Shell 命令采用权限策略和审批机制。
- 高风险操作需要明确授权。
- 不把模型输出当作可信代码或可信指令。
- 对工具输入进行 Schema 校验。
- 对外部 MCP Server 和第三方工具采取最小权限原则。
4. 目标架构
以下是目标架构草图，具体模块和技术选型将在学习与调研后通过架构决策记录（ADR）确定。
┌─────────────────────────────────────────────────────┐
│                    Client Layer                     │
│             Web UI / CLI / Desktop / API             │
└──────────────────────────┬──────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────┐
│                    Core Harness                     │
│                                                     │
│  Agent Runtime   Session Manager   Context Manager  │
│  Task Lifecycle  Permission Engine Event System     │
└───────────────┬──────────────────────┬───────────────┘
                │                      │
┌───────────────▼────────────┐  ┌──────▼───────────────┐
│        Model Layer         │  │      Tool Layer      │
│                            │  │                      │
│ Provider Registry          │  │ Built-in Tools       │
│ OpenAI Adapter             │  │ MCP Client           │
│ Anthropic Adapter          │  │ CLI / API Tools      │
│ OpenAI-compatible Adapter  │  │ Custom Tools         │
│ Custom Gateway / Proxy     │  │                      │
└───────────────┬────────────┘  └──────┬───────────────┘
                │                      │
                └──────────┬───────────┘
                           │
┌──────────────────────────▼──────────────────────────┐
│                 Execution Layer                     │
│       Local Workspace / WSL / Docker / Remote       │
└──────────────────────────┬──────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────┐
│                Persistence Layer                    │
│        SQLite / PostgreSQL / Event Logs             │
└─────────────────────────────────────────────────────┘
主要模块职责
  模块                主要职责
  Core Harness        协调模型、工具、任务状态和权限
Agent Runtime       执行 Agent Loop，处理模型与工具之间的循环
Provider Registry   注册、选择和管理模型供应商
Model Adapter       适配不同模型 API 协议
Tool Registry       注册工具、校验参数和管理工具元数据
MCP Client          连接外部 MCP Server
Session Manager     管理会话、轮次和消息
Context Manager     组织上下文、控制窗口和压缩历史
Permission Engine   决定工具和资源是否允许访问
Execution Layer     在受控环境中执行文件、命令和任务
Persistence Layer   保存会话、事件、配置元数据和检查点
Client Layer        提供 Web、CLI 等交互入口
5. 模型接入与 CCSwitch 设计
UAH 应支持两种主要接入方式。
方式 A：直接连接模型服务或中转站
UAH
  └── Model Adapter
        └── Provider Base URL
              └── Model API
通过配置 Base URL、API Key、模型名称和协议类型，直接连接官方 API
或兼容服务。
方式 B：连接本地代理
UAH
  └── Model Adapter
        └── Local Proxy
              └── CCSwitch / Other Gateway
                    └── Upstream Model Provider
CCSwitch 在这里属于模型配置或代理链路的一部分，不是 UAH
的核心运行时，也不是模型本身。
兼容性原则
"OpenAI-compatible"不代表所有服务完全兼容。不同 API
可能在以下方面存在差异：
- Chat Completions、Responses、Anthropic Messages 等请求协议
- Tool Calling 的参数与返回结构
- 流式事件格式
- 多模态输入
- JSON/结构化输出
- 错误码、重试和限流行为
因此，UAH
需要明确区分协议适配与供应商配置，并通过集成测试验证真实能力。不能仅通过替换
Base URL 就假设所有功能可用。
6. 技术栈候选
当前倾向于 TypeScript 技术路线，以便复用已有的 Node.js、React、Next.js
和 WSL 开发经验。以下是候选方案，不是已经锁定的依赖清单。
  层级                    候选技术                说明
  主语言                  TypeScript              核心运行时和共享类型

  运行环境                Node.js 22+             服务端和 CLI

  Web                     Next.js / React         管理界面和工作空间

  API 服务                Fastify 或 Next.js      按部署形态决定
Route Handlers

  数据校验                Zod                     配置、工具参数和 API
Schema

  模型接入                自建 Adapter；评估      不让 SDK
Vercel AI SDK           成为不可替换的核心

  工具协议                MCP TypeScript SDK      MCP Client 集成

  实时事件                SSE，必要时评估         流式输出和任务事件
WebSocket

  初期存储                SQLite                  单机开发和本地运行

  后续存储                PostgreSQL              多用户或服务端部署

  执行隔离                Docker                  后续引入的隔离执行环境
测试                    Vitest 等               单元、集成和端到端测试
技术选型需要考虑许可证、维护活跃度、兼容性、安全性和实际复杂度。不要为了追求技术栈完整而提前引入不必要的依赖。
7. 规划中的仓库结构
以下为目标结构示意。MVP 阶段应从最少模块开始，避免过早拆分。
universal-agent-harness/
├── apps/
│   ├── web/                 # Web UI
│   ├── server/              # API 服务
│   └── cli/                 # 命令行入口
│
├── packages/
│   ├── core/                # 核心类型和协调逻辑
│   ├── runtime/             # Agent Loop
│   ├── providers/           # 模型适配器
│   ├── tools/               # 内置工具
│   ├── mcp/                 # MCP 集成
│   ├── sandbox/             # 受控执行环境
│   ├── sessions/            # 会话和轮次
│   ├── storage/             # 持久化
│   └── shared/              # 公共类型和工具函数
│
├── docs/
│   ├── architecture/        # 架构文档
│   ├── tutorials/           # 学习和使用教程
│   ├── decisions/           # ADR 架构决策记录
│   └── api/                 # API 文档
│
├── examples/
├── tests/
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
8. 分阶段路线图
Phase 0：知识学习与架构调研
当前阶段。暂不进行正式功能开发。

学习内容：
1. HTTP、JSON、API Key、SSE
2. OpenAI Chat Completions、Responses 与 Anthropic Messages
3. Function Calling / Tool Calling
4. Agent Loop
5. MCP
6. Thread、Turn、Context、Memory 与 Checkpoint
7. Shell、子进程、文件系统权限和 Sandbox
8. Adapter Pattern、事件驱动架构和模块化设计
阶段产出：
- 核心概念学习笔记
- 竞品与开源项目研究报告
- 架构图
- 模块职责说明
- API 和数据结构草案
- 技术选型与 ADR
Phase 1：最小 Agent Runtime
实现一个可运行的 CLI Agent：
- 接入一个 OpenAI-compatible API
- 支持基本 Agent Loop
- 支持一个安全、受限的示例工具
- 支持流式文本输出
- 具备循环次数和超时限制
- 输出可理解的执行日志
验收标准：能够完成一次模型调用、工具请求、工具执行、结果反馈和最终回答的完整闭环。
Phase 2：通用模型适配
- Provider Registry
- OpenAI-compatible Adapter
- DeepSeek 中转站配置
- CCSwitch 本地代理配置
- OpenAI 与 Anthropic 协议适配
- 模型能力声明和兼容性测试
验收标准：更换模型供应商时不需要修改 Agent Runtime 的核心代码。
Phase 3：工具与执行环境
- 文件读取和写入
- 受限 Shell 工具
- MCP Client
- 工作目录管理
- 权限与审批
- 超时、取消和进程清理
- Docker 隔离执行
验收标准：Agent 能在明确授权的范围内完成可验证的文件和命令任务。
Phase 4：完整 Harness 能力
- Thread / Turn
- 会话持久化
- 任务事件流
- Checkpoint
- 中断与恢复
- 上下文管理和压缩
- 错误恢复与重试策略
验收标准：任务中断后可以恢复，并且能够追踪之前执行过的操作。
Phase 5：产品界面与开源发布
- Web UI
- 模型配置管理
- 工作空间管理
- 任务历史
- 工具与 MCP 管理
- 文档、测试和示例
- 许可证、安全政策和贡献指南
验收标准：其他开发者能够依据文档完成安装、配置、运行和扩展。
9. MVP 范围
第一版只聚焦于一个 Agent、多种模型和少量工具。
MVP 必须具备
- [ ] 配置一个 OpenAI-compatible 模型服务
- [ ] 配置 DeepSeek 中转站
- [ ] 配置 CCSwitch 本地代理
- [ ] 在不修改核心代码的情况下切换模型
- [ ] 完成基本 Agent Loop
- [ ] 支持流式输出
- [ ] 支持基础工具调用
- [ ] 读取和修改指定工作目录中的文件
- [ ] 通过审批执行受限命令
- [ ] 支持多轮对话
- [ ] 保存任务记录
- [ ] 具备基础取消和错误处理
MVP 暂不实现
- [ ] 多 Agent 协作
- [ ] 复杂云端部署
- [ ] 插件市场
- [ ] 复杂组织和多租户权限
- [ ] 向量数据库和复杂 RAG
- [ ] 自动化任务市场
- [ ] 第三方 Harness 的完整兼容层
10. 安全要求
Agent Harness 能够调用工具和执行操作，因此安全设计必须先于功能扩张。

最低要求：
1. 凭据保护：API Key 不进入前端、不写入日志、不提交到 Git。
2. 工作目录隔离：文件工具必须限制在用户明确授权的目录。
3. 命令审批：Shell 工具默认采用受限策略，高风险命令需要人工确认。
4. 执行限制：设置超时、输出大小限制、进程清理和资源限制。
5. 输入校验：所有工具参数都必须经过 Schema 校验。
6. MCP 信任边界：外部 MCP Server 按第三方程序处理，实行最小权限。
7. 审计记录：记录工具调用、审批结果和执行状态，但避免记录敏感凭据。
8. 网络控制：后续根据执行环境提供域名或网络访问策略。
11. 重点研究的开源项目
研究目的是理解设计思想，不直接复制代码或假设它们的许可证允许任意复用。
  项目                    重点研究方向                       仓库
  OpenAI Codex            Agent Runtime、任务和事件机制      https://github.com/openai/codex

  Vercel AI SDK           模型                               https://github.com/vercel/ai
Provider、流式输出、工具调用抽象

  OpenHands               Agent 执行环境、工作空间和隔离     https://github.com/All-Hands-AI/OpenHands

  LangGraph               状态、工作流、中断和恢复           https://github.com/langchain-ai/langgraph

  Pydantic AI             类型安全、工具和结构化输出         https://github.com/pydantic/pydantic-ai
MCP TypeScript SDK      MCP Client / Server 的协议实现     https://github.com/modelcontextprotocol/typescript-sdk
研究时应记录：
- 解决什么问题
- 核心模块如何划分
- 关键接口是什么
- 哪些设计值得借鉴
- 哪些设计不适合 UAH
- 许可证和依赖约束
- 是否有可复现的测试或示例
12. 开发约定
在正式开发前，先确立以下约定：
- 使用 TypeScript 严格类型检查。
- 核心模块优先定义清晰接口。
- 模型供应商专有逻辑放在 Adapter 中。
- 工具必须有输入 Schema、权限声明和执行结果类型。
- 关键任务状态通过事件表达。
- 重要架构变化通过 ADR 记录。
- 每个阶段都有可运行示例和验收标准。
- 不为了追求目录完整而提前创建大量空包。
- 不将 API Key、密码、个人访问令牌提交到仓库。
13. 当前状态与下一步
当前状态：Phase 0 --- 知识学习与架构调研。

建议按以下顺序推进：
1. 学习 HTTP API、JSON、SSE 和模型通信机制。
2. 理解 Chat Completions、Responses 和 Anthropic Messages 的区别。
3. 手动分析一次完整的 Tool Calling 请求与响应。
4. 学习 Agent Loop，并画出状态流转图。
5. 研究 MCP 与 Sandbox。
6. 形成 UAH 的第一版架构设计和接口草案。
7. 完成设计评审后，再创建 MVP 工程。
当前不急于编码。先把系统为什么这样设计学明白，再开始实现。
14. 项目愿景
UAH 希望成为一个开放的 Agent Harness 基础设施：
- 开发者可以自由选择模型和 API 服务。
- Agent 可以使用标准化工具并在受控环境中执行任务。
- 不同交互入口可以共享同一套核心运行能力。
- 模型、工具、执行环境和 UI 可以独立扩展。
- 用户能够掌握自己的运行环境、配置和任务数据。
Build once. Connect any model. Extend with any tool. Run anywhere.

Universal Agent Harness --- README draft
项目名称、架构和技术栈均为规划草案，后续以学习成果和架构决策记录为准。
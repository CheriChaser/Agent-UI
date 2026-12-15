# 07 — DSH 官方对话流组件档案

> 本册拆解 [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) `master`（2026-12-05 推送，检索提交 `da0d984`）里 **Web 对话表面**实际挂上的组件。
> 路径都是上游仓库内的真实相对路径。本册只做索引与对照，不移植源码，也不改 `registry-web/`。
>
> 范围：空白首页、会话标题栏、Chat 转录、粘底输入舱、队列与待办坞、composer 接管、贴在转录旁的会话面板。设置页、插件市场、文件侧栏、账号页不展开。Trajectory 只记为并列视图。

---

## 一、装配方式

官方对话不是一个大组件。浏览器侧用 Cordis slot 把外壳、Chat 目标和一批插件拼在一起。事件先折成节点，再由稳定座位按种类分发。

```mermaid
flowchart TD
  shell["ui-conversation 外壳"]
  header["Header 与 View 页签"]
  hero["EmptyHero"]
  chat["ui-chat ChatView"]
  seats["GroupSeat 与 NodeSeat"]
  tools["ui-tool 多态行"]
  composer["InputBar 与 Lexical DraftEditor"]
  docks["QueueDock、TodoDock、composer 接管"]
  primitives["ui-primitives"]
  shell --> header
  shell --> hero
  shell --> chat
  shell --> composer
  shell --> docks
  chat --> seats
  seats --> tools
  chat --> primitives
  composer --> primitives
  tools --> primitives
```

| 层 | 包 | 职责 |
| :--- | :--- | :--- |
| 外壳 | [`packages/client/ui-conversation`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/client/ui-conversation) | 目标无关的会话装配、标题栏、空白首页、输入舱、队列与待办。`main.conversation` 把常驻 header 放在可选 Session 的 `conversation.content` 之外。 |
| Chat 目标 | [`packages/client/ui-chat`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/client/ui-chat) | 把已记录的 Session 节点画成浏览器转录。注册 `conversation.view`，`id: 'chat'`，`order: 0`。 |
| 工具呈现 | [`packages/client/ui-tool`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/client/ui-tool) | 工具调用树和按工具名分发的行。注册 `conversation.chat.node` 的 `tool-call`。 |
| 原语 | [`packages/client/ui-primitives`](https://github.com/deepseek-ai/deepseek-harness/tree/master/packages/client/ui-primitives) | 气泡、Markdown、折叠行、菜单、灯箱等共享控件。 |

分组从外到内是 `exchange` → `input` → `turn` → `process`，定义在 `packages/client/ui-chat/src/client/contract/group-tree.ts`。一个带 `exchange` 位置的节点打开一轮交换，直到下一个开口回合。

---

## 二、表面分区

| 表面 | 组件 | 源文件 | 占用的 slot |
| :--- | :--- | :--- | :--- |
| 常驻外壳 | `ConversationRoot` / `ConversationMainPanel` / `ConversationContent` | `packages/client/ui-conversation/src/client/skeleton/ConversationRoot.tsx`、`ConversationMainPanel.tsx`、`ConversationContent.tsx` | `main.conversation`、Factory `conversation.content` |
| 无会话也能在的顶栏 | `ConversationHeader` | `.../skeleton/ConversationHeader.tsx` | `conversation.header`，子位 `conversation.header.leading` |
| 已开始会话的标题、操作、页签 | `ConversationSession` | `.../skeleton/ConversationSession.tsx` | `conversation.session.header`，以及 `lineage` / `actions` / `utilities` / `corner` / `views.actions` |
| 空白首页 | `EmptyHero` | `.../skeleton/EmptyHero.tsx` | `conversation.hero.frame`、`conversation.hero.brand.mark`、`conversation.hero.workspace`、`conversation.hero.agentPreset`、`conversation.hero.options` |
| 正文与视图切换 | `ConversationPanel` / `DefaultConversationViews` | `.../skeleton/ConversationPanel.tsx`、`DefaultConversationViews.tsx` | `conversation.session`、`conversation.view` |
| 宽度拖柄 | `ConversationWidthControls` | `.../skeleton/ConversationWidthControls.tsx` | Factory 局部位 `widthControls`。主转录默认是正文宽度的 64%，夹在 680px 与 880px 之间 |
| 转录 | `ChatView` → `ChatFlow` | `packages/client/ui-chat/src/client/chat/ChatView.tsx`、`ChatFlow.tsx` | `conversation.view#chat` → `conversation.chat.flow` |
| 节点座位 | `ChatNodeSeat` / `ChatGroupSeat` | `.../chat/ChatNodeSeat.tsx`、`ChatGroupSeat.tsx` | `conversation.chat.node`（按 `ChatNodeKind` 分键） |
| 转录旁的一层 | `ChatAside` | `.../chat/ChatAside.tsx` | `conversation.chat.aside`。零高度层贴在帧顶，滚动时不动，把尾部留白写成 `--dsh-chat-aside-gutter` |
| 回合轨与回到底部 | `TurnNavigator` | `.../chat/TurnNavigator.tsx` | 画在转录裁切区外。可用宽度 ≤ 900px 时隐藏，不看浏览器视口 |
| 粘底输入舱 | `InputBar` | `.../skeleton/InputBar.tsx` | `conversation.composer.bar`。接管走 `conversation.composer` 链，默认输入舱留在下面 |
| 草稿编辑器 | `DraftEditor`、`ReferenceChip`、`CommandChip`、`QuoteNode` | `packages/client/ui-conversation/src/client/input/editor/` | 外壳自有的 Lexical 运行时，芯片是装饰节点 |
| 卡片上方的坞 | `QueueDock`、`TodoDock` | `.../queue/QueueDock.tsx`、`.../skeleton/TodoPanel.tsx` | 都在 `conversation.input.dock`。待办 `id: 'todo'`、`order: 0`；队列 `id: 'queue'` |
| 卡片内浮动层 | 各插件自填 | — | `conversation.input.overlay` |
| 统计条 | `ActivityPill`、`UsagePill` | `packages/client/ui-chat/src/client/chat/StatsPills.tsx` | `conversation.composer.dock`，`id: 'activity'`（order 0）与 `id: 'usage'`（order 1） |
| 上下文环 | `ContextMeter` | `.../skeleton/ContextMeter.tsx` | 输入舱工具行下方，打开锚定面板 |

空白会话仍保留顶栏的前导控件和右上角，标题、操作和视图页签先藏起来。少于两个可用视图时，页签行不出现。

---

## 三、转录节点

`ChatFlow` 按有序条目渲染。每个种类占 `conversation.chat.node` 的一个 key。种类没有注册时，这一行不画。注册表在 `packages/client/ui-chat/src/client/chat/register-node-renderers.ts`；`tool-call`、`question-reply`、`workflow-run`、`command-input` 由别的包补上。

| key | 视图 | 源文件 | 自带的子 slot |
| :--- | :--- | :--- | :--- |
| `user` | `UserMessageNodeView` | `packages/client/ui-chat/src/client/chat/MessageItem.tsx` | `conversation.chat.user.before`（链，画在气泡上方）、`conversation.chat.user-actions` |
| `steering` | 同一个 `UserMessageNodeView` | 同上 | 不占 `user.before`。转向行和用户行共用渲染器 |
| `context` | `ContextMessageNodeView` | `MessageItem.tsx`，正文在 `ContextBody.tsx` | — |
| `turn-trigger` | `TurnTriggerNodeView` | `TurnTriggerNodeView.tsx` | —。非人触发的回合是独立的描边提示 |
| `system-prompt` | `SystemPromptNodeView` | `SystemPromptRow.tsx` | — |
| `assistant-step` | `AssistantNodeView` | `AssistantNodeView.tsx`，Markdown 在 `AssistantMarkdown.tsx` | `conversation.chat.reasoning.body`、`conversation.chat.message.images` |
| `command` | `CommandNodeView` | `CommandNodeView.tsx`，通用卡片 `GenericCommandCard.tsx`，状态行 `CommandStatusRow.tsx` | `conversation.chat.commandview`（按命令名分键；空键用通用卡片） |
| `manual-compaction` / `compaction` | `ManualCompactionNodeView` / `CompactionNodeView` | `MessageItem.tsx`，卡片 `CompactionCommandCard.tsx`、`CompactionItem.tsx` | —。完成后可在右侧栏打开 `compaction/summary` |
| `inherited-history` | `InheritedHistoryNodeView` | `MessageItem.tsx` | —。分叉会话在最新的 `session/end-seed` 处画「上方为继承历史」 |
| `model-retry` | `RetryNodeView` | `MessageItem.tsx` | —。一条折叠行概括整条重试链 |
| `turn-error` | `TurnErrorNodeView` | `MessageItem.tsx` | —。配额失败用中性文案；进程中途退出画成已停止 |
| `turn-max-tokens` | `TurnMaxTokensNodeView` | `MessageItem.tsx` | —。输出上限用琥珀色圆点 |
| `turn-process` | `TurnProcessNodeView` | `TurnProcessNodeView.tsx` | —。整回合过程折叠的标题 |
| `turn-tail` | `TurnTailNodeView` | `TurnTailNodeView.tsx`，用量面板 `TurnUsagePanel.tsx` | `conversation.chat.turnTail`（列表）、`conversation.chat.assistant-actions`（列表） |
| `unknown` | `UnknownNodeView` | `MessageItem.tsx` | — |
| `tool-call` | `ToolCallTree` | `packages/client/ui-tool/src/client/tool/ToolCallTree.tsx` | `tool.call.toolview` |
| `question-reply` | `QuestionReplyView` | `packages/client/ui-user-questions/src/client/QuestionReplyView.tsx` | — |
| `workflow-run` | `WorkflowRunPanel` | `packages/client/ui-workflow-run/src/client/WorkflowRunPanel.tsx` | —。持久工作流运行折成嵌套对话 |
| `command-input` | `GoalCommandInputView` | `packages/client/ui-goal/src/client/GoalCommandInputView.tsx` | — |

助手正文、用户正文和推理正文还走这些 Factory：

| Factory / slot | 组件 | 源文件 |
| :--- | :--- | :--- |
| `conversation.chat.user.content` | `UserContent` | `packages/client/ui-chat/src/client/chat/UserContent.tsx`。只画文本、附件和引用摘要，行壳由调用方保留 |
| `conversation.user.text` | `UserText` | `packages/client/ui-conversation/src/client/user-text/UserText.tsx`。内联节点按 key 分发 |
| `conversation.chat.reasoning.content` | `ReasoningContent` | `packages/client/ui-chat/src/client/chat/ReasoningContent.tsx`。官方 `reasoning.body` 以 priority 100 调用它 |
| `conversation.chat.markdown.fence` | `MathFenceLayer`、`DiffFenceLayer` | `packages/client/ui-chat/src/client/fence/FenceLayers.tsx`。key 为 `math`、`diff`、`patch` |
| 运行中状态 | `RunningStatus`、`RunningWhaleTail` | `RunningStatus.tsx`、`RunningWhaleTail.tsx`。减少动效时退回静态 SVG |
| 复制与分支 | `MessageIconActions` | `MessageIconActions.tsx` |

用户文本节点的内置 key：`text`、`session`（都在 `ui-conversation`）。插件再补 `file`、`folder`、`skill`、`secret`、`command`。

### 3.1 工作细节与折叠

策略在 `packages/client/ui-chat/src/client/presentation-policy.ts`。折叠时机（`completion` 立刻收，或 `next-input` 下一条输入再收）和回复保留（`all` 或 `final`）是另外两个偏好。Verbose 不提供「折叠后保留哪些回复」。

| 模式 | 完成回合折叠过程行 | 步骤分组 | 运行中标题带命令/路径/查询 | 已结束推理显示首行预览 | 程序调用默认展开 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Compact | 是 | 全部可折叠 | 否 | 否 | 否 |
| Standard | 是 | 全部可折叠 | 是 | 是 | 否 |
| Detailed | 是 | 仅历史回合折叠，最新回合的步骤摊开 | 是 | 是 | 否 |
| Verbose | 否。保留时长/状态标题，没有折叠动作 | 不分组，历史过程行直接可见 | 否 | 是 | 是 |

助手回复在 Compact / Standard / Detailed 里保持可见；选「只留最终回答」时，折叠后只留最后一条回复。Verbose 不藏回复。

### 3.2 默认不画进行的行

过滤只影响 Chat 呈现，不改 Session 记录。

- 完整系统提示，以及 `permission` 命令行，在每种工作细节下都不画。带分段元数据的增量系统消息仍以折叠行留在原位。
- 成功的 `/team on` 与 `/team off` 回执隐藏；失败、缺参数或无法识别的命令仍可见。
- 上下文注入以工具调用那种折叠行保留，并在回合内并进过程组。
- 空的 `source.kind: 'retry'` 用户消息画成一条继续请求回执，不画用户气泡。
- 只有空白字符的助手文本和推理不计入「可见回复」。一次尝试若没有可见内容，座位保留 key，不把节点从列表里拿掉。

---

## 四、工具多态

`ToolCallTree` 持有一次根调用的准备、派发和结果，子调用挂在同一棵树上。具体行注册在 `tool.call.toolview`，key 是线上工具名。没有登记的名字走 `GenericToolCard`（`packages/client/ui-tool/src/client/tool/toolviews/GenericToolCard.tsx`）。

共享行壳：

| 组件 | 源文件 | 用途 |
| :--- | :--- | :--- |
| `ToolRow` | `.../tool/components/ToolRow.tsx` | 折叠标题、状态、检查动作 |
| `ToolDetails` | `.../tool/components/ToolDetails.tsx` | 展开后的参数与结果 |
| `ProgramCallRow` | `.../tool/components/ProgramCallRow.tsx` | 程序调用及其子调用 |
| `ExitCodeBadge` | `.../tool/components/ExitCodeBadge.tsx` | 退出码 |
| `QuestionToolRow` / `AskQuestionCard` | `.../tool/components/` | 提问行的标题与选项卡 |
| 卡片模型 | `.../tool/models/*-card-model.ts` | 把记录参数收成行摘要。本册不抄渲染 |

按工具名分发：

| 视图 | 源文件 | 工具名 |
| :--- | :--- | :--- |
| `ReadRow` | `toolviews/read-row.tsx` | `read` |
| `ReadImageRow` | `toolviews/read-image-row.tsx` | `read_image`。图库走子 slot `tool.call.images` |
| `SearchRow` | `toolviews/search-row.tsx` | `grep`、`glob` |
| `WebRow` | `toolviews/web-row.tsx` | `web_search`、`web_fetch` |
| `BashRow` | `toolviews/bash-sample.tsx` | `bash` |
| `FileMutationRow` | `toolviews/file-mutation-row.tsx` | `apply_patch`、`edit`、`write` |
| `OfficeRow` | `toolviews/office-row.tsx` | `document_render`、`document_convert`、`document_recalculate`，以及同名的 `office_*` |
| `TodoRow` | `toolviews/todo-row.tsx` | `todo_write` |
| `SourceCodeRow` | `toolviews/source-code-row.tsx` | `run_code`、`cua_run_code` |
| `AskQuestionRow` | `toolviews/ask-question-row.tsx` | `ask_user_question`。可把回答面板重新放到 composer 前面 |
| `DetailsRow` | `toolviews/details-row.tsx` | 见下表 |
| `PresentRow` | `packages/client/ui-deliverables/src/client/PresentRow.tsx` | `present` |
| `SkillRow` | `packages/client/ui-skill/src/client/SkillRow.tsx` | `skill` |

`DetailsRow` 覆盖的工具名：

| 组 | 工具名 |
| :--- | :--- |
| 目标 | `create_goal`、`get_goal`、`update_goal` |
| 计划任务 | `schedule_create`、`schedule_list`、`schedule_view`、`schedule_edit`、`schedule_delete`、`schedule_update` |
| 运行时检查 | `cordis_inspect`、`cordis_inspect_list`、`cordis_inspect_query`、`cordis_inspect_self` |
| 工作流 | `workflow`、`ralph` |
| 会话记录 | `session_event_read`、`session_event_search`、`session_event_trace`、`session_search`、`session_trace` |
| 子智能体与消息 | `list_subagent_models`、`subagent`、`subagent_fork`、`list_agents`、`send_message`、`session_send_message`、`interrupt_agent`、`spawn_teammate`、`wait_agent` |
| 团队任务 | `team_task_create`、`team_task_get`、`team_task_update`、`team_task_list` |
| 后台任务与终端 | `job_list`、`job_output`、`job_kill`、`terminal_open`、`terminal_read`、`terminal_list`、`terminal_signal`、`terminal_close` |
| 语言服务 | `lsp` |

命令行的额外视图：`packages/client/ui-agent-team/src/client/TeamCommandRow.tsx` 占 `conversation.chat.commandview` 的 key `team`。批准详情不是命令行，而是 `packages/client/ui-chat/src/client/chat/ApprovalCommand.tsx`，挂在 `conversation.approval.detail`。

---

## 五、输入舱

`InputBar` 的子位从左到右是：附件轨、浮层、权限、左侧控件、计划、右侧控件、模型、活动控件，再加上卡片内的 dock 和空草稿占位。定义在 `packages/client/ui-conversation/src/client/contract/slots.ts` 的 `inputBarChildren`。

| 座位 | slot | 官方占用者 | 源文件 |
| :--- | :--- | :--- | :--- |
| 附件轨与拖放 | `conversation.input.attachments` | `ComposerAttachments` | `packages/client/ui-attachment/src/client/ComposerAttachments.tsx`，卡片 `packages/client/ui-attachment/src/FileCard.tsx`，拖放层 `DropOverlay.tsx` |
| 浮层菜单 | `conversation.input.overlay` | `MenuView`（`@` 与内联触发）、`PopupSelectView`（`/` 命令） | `packages/client/ui-input-trigger/src/client/MenuView.tsx`、`packages/client/ui-commands/src/client/PopupSelectView.tsx` |
| 权限 | `conversation.input.permission` | `PermissionSelect` | `packages/client/ui-permission-presets/src/client/PermissionSelect.tsx` |
| 计划 | `conversation.input.plan` | `PlanChip` | `packages/client/ui-plan/src/client/PlanModeControl.tsx` |
| 模型 | `conversation.input.model` | `ModelSelect` | `packages/client/ui-model-selection/src/client/ModelSelect.tsx`。窄行改成只留图标：`--dsh-composer-model-text-display: none` |
| 模型菜单里的团队项 | `conversation.input.model.options` / `conversation.input.model.pane` | `TeamModeToggle`、`TeamModePane` | `packages/client/ui-agent-team/src/client/TeamModeToggle.tsx` |
| 空草稿提示 | `conversation.input.placeholder` | 链。全部放弃时用外壳自带的首页、计划或默认提示 | 外壳 |
| 卡片上方 | `conversation.input.dock` | `TodoDock`、`QueueDock`、`GoalDock` | 见第二节；目标条在 `packages/client/ui-goal/src/client/GoalBar.tsx`，`id: 'goal'` |
| 发送统计 | `conversation.composer.dock` | `ActivityPill`、`UsagePill` | `StatsPills.tsx`。Compact 用量只留速度和缓存命中，不打开统计对话框 |
| 接管 | `conversation.composer` | 见第六节 | 选择器命中后盖住默认输入舱，默认舱保持挂载 |

草稿行为留在外壳里，不拆成独立视觉组件：Lexical 每会话一个编辑器；`/` 命令和 `@` 引用是原子芯片；忙时 Enter 在排队与转向之间切换；连续两次 Esc 停止当前回合；失败回合在空闲空草稿上提供「继续生成」，提交空的 `content: []`。

---

## 六、挂进对话表面的插件

下表只列会画在对话表面上的视图。同一包里的设置行、右侧栏文档页不展开。

| 包 | 画在对话上的组件 | 挂点 |
| :--- | :--- | :--- |
| `ui-attachment` | `ComposerAttachments`、`MessageImages`、`MessageImagesContent` | `conversation.input.attachments`；`conversation.chat.user.images` 与 `conversation.chat.message.images`（priority 100）；`tool.call.images`；Factory `conversation.images.content`。灯箱与缩略图在 `packages/client/ui-attachment/src/MessageImage.tsx` |
| `ui-approval` | `ApprovalPanel`、`ApprovalCard` | `conversation.composer`，priority 1，选择器认 `PendingApproval`。卡片 Factory 是 `conversation.approval.card` |
| `ui-user-questions` | `QuestionComposer`、`QuestionReplyView` | `conversation.composer`；节点 `question-reply` |
| `ui-plan` | `PlanChip`、`PlanCards`、`PlanPreview` | `conversation.input.plan`；`conversation.chat.turnTail`。预览正文在右侧栏 |
| `ui-goal` | `GoalDock`、`GoalCommandInputView`、`GoalCommandReference` | `conversation.input.dock#goal`；节点 `command-input`；用户文本 key `command` |
| `ui-model-selection` | `ModelSelect` | `conversation.input.model` |
| `ui-permission-presets` | `PermissionSelect` | `conversation.input.permission` |
| `ui-agent-preset` | `AgentPresetSeat`、`AgentPresetLabel` | `conversation.hero.agentPreset`；`conversation.session.header.actions` |
| `ui-input-trigger` | `MenuView` | `conversation.input.overlay` |
| `ui-commands` | `PopupSelectView` | `conversation.input.overlay` |
| `ui-reference` | `FileReference` | 用户文本 key `file`、`folder` |
| `ui-skill` | `SkillReference`、`SkillRow` | 用户文本 key `skill`；工具名 `skill` |
| `ui-secret-mask` | `SecretText` | 用户文本 key `secret`，priority 100 |
| `ui-subagent` | `SubagentHeaderLineage`、`SubagentsSection`、`SubagentsProgress`、`SubagentReadOnlyComposer` | 标题世系；会话面板 section `subagents`；`conversation.composer` priority -10，只读子会话 |
| `ui-jobs` | `JobsSection` | 会话面板 section，后台任务可展开流式输出 |
| `ui-agent-team` | `TeamBoard`、`TeamProgress`、`TeamCommandRow`、`TeamDisableConfirmation` | 会话面板 section `shared-tasks`；命令视图 key `team`；`shell.overlay` 上的关闭确认 |
| `ui-session-panel` | `SessionPanel`、`SessionPanelToggle`、`PanelFold`、`PanelDetails`、`EnvironmentSection`、`ProjectRow` | `conversation.chat.aside`；标题 utilities 上的开关；内置「环境」分栏 |
| `ui-deliverables` | `DeliverablesTail`、`PresentRow` | `conversation.chat.turnTail`；工具名 `present`。改动对比在右侧栏 `ReviewTab` |
| `ui-action-cards` | `ActionCardTail`、`HiddenCardBlock` | `conversation.chat.turnTail`；围栏层 key `action-card`，用来藏起卡片源码块 |
| `ui-message-feedback` | `MessageFeedbackActions`、`FeedbackDialog` | `conversation.chat.assistant-actions` id `feedback`；`conversation.input.overlay` id `feedback-dialog` |
| `ui-workflow-run` | `WorkflowRunPanel` | 节点 `workflow-run` |
| `ui-trajectory` | `TrajectoryView` | `conversation.view`，`id: 'trajectory'`，`order: 10`。编码工具关闭时外壳会藏起这一页。本册不逐文件展开其检查器 |

会话面板的分栏协议在 `ui-session-panel`：`conversation.session.panel.section`、`section.actions`、`activity.icon`、`environment.row`。子智能体、后台任务和团队任务都是往这里注册，而不是在 Chat 包里写死。

---

## 七、原语闭包

对话流直接依赖、且和消息呈现绑在一起的原语，都在 `packages/client/ui-primitives/src/client/`：

| 原语 | 文件 | 对话流里的用途 |
| :--- | :--- | :--- |
| `UserMessageBubble` | `UserMessageBubble.tsx` | 用户与转向气泡 |
| `DisclosureRow` | `DisclosureRow.tsx` | 推理、工具、重试、上下文注入的折叠行 |
| `TextShimmer` | `TextShimmer.tsx` | 运行中的组标题、推理预览、工具行和「Deep diving」状态 |
| `MarkdownText` / `CodeBlock` / `FenceBlocks` | `markdown/` | 助手正文、推理正文、无语言围栏 |
| `DiffBlock` | `DiffBlock.tsx` | `diff` / `patch` 围栏与文件改动 |
| `TerminalBlock` | `TerminalBlock.tsx` | 命令输出 |
| `ReadBlock` / `SearchBlock` / `WebBlock` | 同名文件 | 读文件、搜索、网页工具的结果块 |
| `JsonTree` / `JsonBlock` | `JsonTree.tsx`、`markdown/JsonBlock.tsx` | 结构化结果 |
| `ImageLightbox` / `ImagePreview` / `DraggableImage` | 同名文件 | 消息图与独立 Markdown 图 |
| `InlineEditor` | `InlineEditor.tsx` | 队列行再编辑，换行得以保留 |
| `HoverCard` / `QuotePreview` | `HoverCard.tsx`、`QuotePreview.tsx` | 引用预览。每个文本容器自己一组，新的预览立刻换掉旧的 |
| `Menu` / `MenuRow` / `MenuSurface` / `SubmenuPanel` | `Menu*.tsx` | 命令、引用、更多视图 |
| `Tooltip` / `Toast` / `Pill` / `StateDot` / `Tag` | 同名文件 | 统计读数、配额提示、状态点 |
| `FoldToggle` / `InspectButton` / `PathLabel` | 同名文件 | 过程折叠、轨迹检查、路径标签 |
| `ShortcutKeys` | `ShortcutKeys.tsx` | 停止按钮上的 `Esc Esc` |

`Button`、`Input`、`Modal`、`Switch`、`Checkbox`、`SegmentedControl`、`SegmentedTabs`、`SearchField` 是全应用共享控件。对话流会用到，本册不逐个展开。

---

## 八、对照本库

档位只有三档：**已有近似**（数据驱动的对应件已经能演示同一表面）、**只有局部**（有一块，缺官方的装配或种类）、**官方有而本库没有**。

### 8.1 已有近似

| 官方表面 | 本库注册名 | 本库文件 |
| :--- | :--- | :--- |
| Chat 转录：用户气泡、助手 Markdown、推理、工具行、回合操作 | `block-agent-chat-thread` | [`registry-web/registry/blocks/agent-ui/agent-chat-thread.tsx`](../../registry-web/registry/blocks/agent-ui/agent-chat-thread.tsx) |
| 粘底输入舱：附件、`@`、`/`、模型、权限、发送/停止 | `block-composer-panel` | [`registry-web/registry/blocks/agent-ui/composer-panel.tsx`](../../registry-web/registry/blocks/agent-ui/composer-panel.tsx) |
| 单张工具卡（运行、审批、完成、拒绝、错误；Diff 与终端） | `tool-call-card` | [`registry-web/registry/ui/tool-call-card.tsx`](../../registry-web/registry/ui/tool-call-card.tsx) |
| 消息行与气泡 | `message`、`bubble` | `registry-web/registry/ui/message.tsx`、`bubble.tsx` |
| 转录滚动与回到底部 | `message-scroller` | `registry-web/registry/ui/message-scroller.tsx` |
| 助手 Markdown | `markdown-view` | `registry-web/registry/ui/markdown-view.tsx` |
| 图片与文件附件 | `attachment` | `registry-web/registry/ui/attachment.tsx` |
| 回合尾的交付物 | `deliverable-card` | `registry-web/registry/ui/deliverable-card.tsx` |
| 子智能体调用与回执 | `tool-call-card`、`block-agent-chat-thread` | `subagent` 与 `send_message` 是工具行；没有叫醒下一轮的来源消息仍是安静注入行 |
| 叫醒一轮的通知卡 | `turn-trigger` | [`registry-web/registry/ui/turn-trigger.tsx`](../../registry-web/registry/ui/turn-trigger.tsx) |
| 运行中文字微光 | `fx-agent-thinking` | [`registry-web/registry/motion/text/agent-thinking.tsx`](../../registry-web/registry/motion/text/agent-thinking.tsx) |
| 过程步骤树 | `fx-agent-task-list` | [`registry-web/registry/motion/text/agent-task-list.tsx`](../../registry-web/registry/motion/text/agent-task-list.tsx) |

`block-agent-chat-thread` 把这些原语收成一条数据驱动的消息列表。官方则是 slot 座位加四层分组。两边都覆盖「一条用户消息、一段推理、若干工具、一段回答」。

对话核心另有这些原语：`turn-rail`、`thread-notice`、`turn-trigger`、`queue-dock`、`approval-panel`、`question-panel`。转录和输入舱直接组合它们。来源消息带 `waking` 时画成回合触发卡，展开后先写「这条通知触发了本轮回复。」；「正在分析请求」仍是卡片下面的运行行。

文献检索、阅读和审计走 `tool-call-card` 的文献行。`citation-badge` 留在研究工作台，不记成官方缺口。

### 8.2 只有局部

| 官方能力 | 本库现状 |
| :--- | :--- |
| 按工具名分成读、搜、网页、命令、改文件、提问 | `tool-call-tree` 按线上名字分发：`read`、`grep`、`bash`、`edit`、`web_search`、`ask_user_question`。未登记名字走通用卡。办公、待办、源码和技能仍未单列 |
| 批准、提问、计划确认换下输入条 | `ComposerPanel` 的座位在有待处理项时把输入条设为不占排版，草稿仍挂载。优先级是计划 2、提问 1、批准 0。卡片内的就地批准按钮仍保留 |
| 推理折叠，以及 Compact 到 Verbose 四档 | `AgentChatThread` 的 `detail` 为 `compact`、`standard`、`detailed`、`verbose`。已结束且有回答的过程片段收进「过程」折叠。没有滚动折叠时钟 |
| 回到底部 | `message-scroller` 有回到底部。`turn-rail` 按用户消息刻度，点击 `scrollIntoView`。没有语义锚点和历史分页补偿 |
| 输入舱里的模型、权限、`@`、`/`、附件 | `block-composer-panel` 另有 `queue-dock` 和上下文分项。编辑器仍是 textarea，芯片不是原子装饰节点 |
| 运行中状态 | `fx-agent-thinking` 是文字微光。官方运行状态是 `TextShimmer` 加鲸鱼尾，减少动效时换成静态 SVG |
| 子智能体 | 父会话用工具行和来源消息。官方还有标题世系、会话面板里的子会话树，以及只读子会话输入舱 |
| 交付物 | `deliverable-card` 是回合尾列表。官方 `present` 工具行和改动对比页是另一路 |

### 8.3 官方有而本库没有

- 空白首页：工作区选择、智能体预设、品牌标记，以及包住滚动体、首页结束也不重挂输入舱的 `conversation.hero.frame`。
- 会话标题栏：世系、操作、工具、角落、视图页签和「更多视图」。
- 主转录宽度拖柄，以及贴在转录尾侧、不随正文滚动的会话面板。
- 四层分组（交换、输入、回合、过程）。四档过程折叠已接到 `AgentChatThread`，但没有官方的分组树。
- 回合轨已有刻度与点击定位。继承历史、压缩、重试、配额、停止、输出上限由 `thread-notice` 按数据画出。叫醒下一轮的来源消息走 `turn-trigger`。没有叫醒的增量系统提示仍是上下文注入折叠。
- 队列坞已接到输入舱。目标坞、用量与活动统计条还没有。上下文环已能打开未缓存输入、输出、缓存读、缓存写。
- 提问、批准和计划确认已共用输入座位。计划芯片、只读子会话输入舱、团队任务板、工作流嵌套折叠还没有。
- 回合尾的动作卡片、赞踩与反馈弹窗、已发送文本里的凭据遮挡。
- 围栏层：数学、diff、patch，以及被藏起的动作卡片源码。
- Trajectory 作为与 Chat 并列的 `conversation.view`。

### 8.4 留在上游运行时里的部分

这些支撑上面的组件，却不是可以收编的视觉件：

| 运行时 | 路径 | 它负责的事 |
| :--- | :--- | :--- |
| 会话装配器 | `packages/client/ui-conversation/src/client/conversation/assembler.ts` | 把 Session 事件折成节点、分组和位置。替换窗口与增量追加都在这里 |
| 节点定义 | `packages/client/ui-chat/src/client/conversation-nodes/` | 每种业务节点如何从事件长出来。视图只消费结果 |
| Lexical 草稿 | `packages/client/ui-conversation/src/client/input/editor/runtime.ts` | 每会话一个编辑器、芯片、撤销和草稿持久化 |
| Cordis slot | `packages/client/ui-slots` | 注册、优先级和按 key 替换。本库用组件 Props 组合，没有这套插件表 |
| 滚动与折叠时钟 | `packages/client/ui-chat/src/client/chat/use-chat-viewport.ts`、`use-chat-scroll.ts`、`flow-motion.ts` | 尾随、语义锚点、历史分页补偿、完成时折叠与下一条输入再折叠 |

---

## 九、回溯入口

先读包说明，再按上表进源文件：

- 外壳：[packages/client/ui-conversation/README.zh.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/ui-conversation/README.zh.md)，slot 契约在 `src/client/contract/slots.ts`。
- Chat：[packages/client/ui-chat/README.zh.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/ui-chat/README.zh.md)，节点注册在 `src/client/chat/register-node-renderers.ts`。
- 工具：[packages/client/ui-tool/README.zh.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/ui-tool/README.zh.md)，内置注册在 `src/client/apply.ts`。
- 浏览器包地图：[packages/client/README.zh.md](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/client/README.zh.md)。

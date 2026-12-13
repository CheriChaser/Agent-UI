"use client"

import * as React from "react"
import { FolderPlus, Loader2, MessageSquare, X } from "lucide-react"

import { cn } from "@/registry/lib/utils"
import { Button } from "@/registry/ui/button"
import { Chip } from "@/registry/ui/chip"
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/registry/ui/dialog"
import { Empty, EmptyDescription } from "@/registry/ui/empty"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/registry/ui/field"
import { Input } from "@/registry/ui/input"
import { Progress } from "@/registry/ui/progress"
import { Textarea } from "@/registry/ui/textarea"

import {
  EMPTY_DRAFT,
  type DraftFolder,
  type DraftSession,
  type TopicDraft,
} from "./topic-create-wizard-data"

export type WizardPhase = "form" | "organizing" | "card"

type WizardAction = "organize" | "saveOnly" | "save" | "cancel"
type SaveDraft = (draft: TopicDraft) => void | Promise<void>

export interface TopicCreateWizardProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  /** Controlled phase. Leave undefined to let the block walk the steps itself. */
  phase?: WizardPhase
  onPhaseChange?: (phase: WizardPhase) => void
  draft?: TopicDraft
  onDraftChange?: (draft: TopicDraft) => void
  folders?: DraftFolder[]
  onAddFolder?: () => void
  /** Receives the opaque id, or the name only for legacy entries without an id. */
  onRemoveFolder?: (id: string) => void
  renderFolder?: (folder: DraftFolder) => React.ReactNode
  sessions?: DraftSession[]
  /** Opens the session library in select mode. */
  onPickSessions?: () => void
  onRemoveSession?: (id: string) => void
  /**
   * 自定义已关联会话的展示。产品可以传入真实会话卡（如 block-session-row），
   * 缺省仍用 Chip 摘要；回调不参与会话选择逻辑。
   */
  renderSession?: (session: DraftSession) => React.ReactNode
  /** With controlled phase, the host advances to card only when a reviewable result exists. */
  onOrganize?: () => void | Promise<void>
  /** Dismissing the dialog is separate from stopping a running job. */
  onCancelOrganize?: () => void | Promise<void>
  /** Persist name and selected links only; never runs the organizer. */
  onSaveOnly?: SaveDraft
  onSave?: SaveDraft
  /** Show model, permission and readability details before processing. */
  sourceHint?: React.ReactNode
  renderFieldSources?: (field: keyof TopicDraft) => React.ReactNode
  /** User-facing error from a controlled task (including a restored draft). */
  error?: string
  /** Line shown while organising, so the wait explains itself. */
  organizingHint?: string
  className?: string
}

/**
 * The host owns file/session access, processing, and persistence. A controlled draft
 * can be resumed; use a different React key when switching between drafts.
 */
export function TopicCreateWizard({
  open,
  onOpenChange,
  phase,
  onPhaseChange,
  draft,
  onDraftChange,
  folders = [],
  onAddFolder,
  onRemoveFolder,
  renderFolder,
  sessions = [],
  onPickSessions,
  onRemoveSession,
  renderSession,
  onOrganize,
  onCancelOrganize,
  onSaveOnly,
  onSave,
  sourceHint,
  renderFieldSources,
  error,
  organizingHint = "正在整理所选会话与源文件夹…",
  className,
}: TopicCreateWizardProps) {
  const [internalPhase, setInternalPhase] = React.useState<WizardPhase>("form")
  const [internalDraft, setInternalDraft] = React.useState<TopicDraft>(() => ({ ...EMPTY_DRAFT }))
  const [pending, setPending] = React.useState<WizardAction | null>(null)
  const [failure, setFailure] = React.useState("")
  const active = React.useRef<{ kind: WizardAction } | null>(null)
  React.useEffect(() => () => { active.current = null }, [])

  const current = phase ?? internalPhase
  const value = draft ?? internalDraft
  const setPhase = React.useCallback(
    (next: WizardPhase) => {
      if (phase === undefined) setInternalPhase(next)
      onPhaseChange?.(next)
    },
    [phase, onPhaseChange]
  )
  const setValue = React.useCallback(
    (patch: Partial<TopicDraft>) => {
      const next = { ...value, ...patch }
      if (draft === undefined) setInternalDraft(next)
      onDraftChange?.(next)
    },
    [draft, onDraftChange, value]
  )

  const hasSources = folders.length + sessions.length > 0
  const canOrganize = hasSources && !!onOrganize
  const busy = pending !== null
  const canSubmit = !busy && value.name.trim().length > 0
  const message = error || failure

  async function run(kind: WizardAction) {
    if (kind === "cancel") {
      if (!onCancelOrganize || (active.current && active.current.kind !== "organize")) return
    } else if (!canSubmit || active.current) return

    // A stop request invalidates late results from the prior attempt, even on retry.
    const attempt = { kind }
    active.current = attempt
    setPending(kind)
    setFailure("")
    try {
      if (kind === "organize" && onOrganize) {
        setPhase("organizing")
        await onOrganize()
        if (active.current === attempt && phase === undefined) setPhase("card")
      } else if (kind === "cancel" && onCancelOrganize) {
        await onCancelOrganize()
        if (active.current === attempt) setPhase("form")
      } else if (kind === "saveOnly") {
        await onSaveOnly?.(value)
      } else if (kind === "save") {
        await onSave?.(value)
      }
    } catch (cause) {
      if (active.current !== attempt) return
      if (kind === "organize") setPhase("form")
      const action = kind === "organize" ? "整理" : kind === "cancel" ? "停止整理" : "保存"
      setFailure(cause instanceof Error && cause.message ? cause.message : `${action}失败，请重试。`)
    } finally {
      if (active.current === attempt) {
        active.current = null
        setPending(null)
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" data-slot="topic-create-wizard" data-phase={current} className={cn(className)}>
        <DialogHeader>
          <DialogTitle>新建课题</DialogTitle>
          <DialogDescription>
            {onSaveOnly ? "只填名称也能创建课题。" : null}关联已有会话或源文件夹不会移动原件。
          </DialogDescription>
        </DialogHeader>

        <DialogBody>
          {current === "form" ? (
            <div className="flex min-w-0 flex-col gap-4" inert={busy}>
              <Field>
                <FieldLabel htmlFor="topic-name">课题名称</FieldLabel>
                <Input
                  id="topic-name"
                  disabled={busy}
                  value={value.name}
                  onChange={(event) => setValue({ name: event.target.value })}
                  placeholder="例如：城市夜跑热暴露与睡眠恢复"
                  autoFocus
                />
              </Field>

              <Field>
                <FieldLabel>源文件夹</FieldLabel>
                {folders.length > 0 ? (
                  <div className={cn("flex min-w-0 gap-1.5", renderFolder ? "flex-col" : "flex-wrap")}>
                    {folders.map((folder) => {
                      const id = folder.id ?? folder.name
                      return renderFolder ? (
                        <React.Fragment key={id}>{renderFolder(folder)}</React.Fragment>
                      ) : (
                        <Chip key={id} color="gray" variant="subtle" className="max-w-full">
                          <span className="inline-flex min-w-0 items-center gap-1">
                            <span className="truncate" title={folder.name}>{folder.name}</span>
                            {folder.fileCount != null && (
                              <span className="text-muted-foreground tabular-nums">· {folder.fileCount} 个文件</span>
                            )}
                            {onRemoveFolder && (
                              <button
                                type="button"
                                disabled={busy}
                                aria-label={`移除目录 ${folder.name}`}
                                className="cursor-pointer text-muted-foreground hover:text-foreground"
                                onClick={() => onRemoveFolder(id)}
                              >
                                <X className="size-3" />
                              </button>
                            )}
                          </span>
                        </Chip>
                      )
                    })}
                  </div>
                ) : null}
                {onAddFolder && (
                  <Button variant="outline" size="sm" disabled={busy} onClick={onAddFolder}>
                    <FolderPlus />
                    添加源文件夹
                  </Button>
                )}
              </Field>

              <Field>
                <FieldLabel>关联已有会话</FieldLabel>
                {sessions.length > 0 ? (
                  renderSession ? (
                    <div className="flex flex-col gap-1.5">
                      {sessions.map((session) => (
                        <React.Fragment key={session.id}>
                          {renderSession(session)}
                        </React.Fragment>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                    {sessions.map((session) => (
                      <Chip key={session.id} color="blue" variant="subtle" className="max-w-full">
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <MessageSquare className="size-3 shrink-0" />
                          <span className="truncate" title={session.title}>{session.source} · {session.title}</span>
                          {onRemoveSession ? (
                            <button
                              type="button"
                              disabled={busy}
                              aria-label={`移除会话 ${session.title}`}
                              className="cursor-pointer text-muted-foreground hover:text-foreground"
                              onClick={() => onRemoveSession(session.id)}
                            >
                              <X className="size-3" />
                            </button>
                          ) : null}
                        </span>
                      </Chip>
                    ))}
                    </div>
                  )
                ) : null}
                {onPickSessions ? (
                  <Button variant="outline" size="sm" disabled={busy} onClick={onPickSessions}>
                    从会话库选择
                  </Button>
                ) : null}
                {hasSources && (
                  <FieldDescription>
                    <span className="tabular-nums">已选 {sessions.length} 条会话、{folders.length} 个源文件夹。</span>
                    仅关联不会调用模型。
                  </FieldDescription>
                )}
              </Field>
              {!hasSources && (
                <Empty className="p-0">
                  <EmptyDescription>暂未选择来源，可稍后添加。</EmptyDescription>
                </Empty>
              )}
              {sourceHint && <div data-slot="topic-source-hint" className="text-sm wrap-anywhere">{sourceHint}</div>}
            </div>
          ) : null}

          {current === "organizing" ? (
            <div
              className="flex flex-col items-center gap-3 py-8"
              aria-busy="true"
              aria-live="polite"
            >
              <Loader2 aria-hidden className="size-6 text-muted-foreground motion-safe:animate-spin" />
              <p className="text-sm text-foreground">{organizingHint}</p>
              <p className="text-xs text-muted-foreground">
                不会自动拆题或启动任务；整理完仍由你确认。
              </p>
              <Progress aria-label="整理进度" value={null} className="w-full max-w-56" />
            </div>
          ) : null}

          {current === "card" ? (
            <>
              <p className="mb-4 text-sm text-muted-foreground">
                请核对问题卡。暂时无法确认的内容可以留空。
              </p>
              <FieldGroup inert={busy}>
                <Field>
                  <FieldLabel htmlFor="card-name">课题名</FieldLabel>
                  <Input
                    id="card-name"
                    value={value.name}
                    onChange={(event) => setValue({ name: event.target.value })}
                  />
                  {renderFieldSources?.("name")}
                </Field>
                <Field>
                  <FieldLabel htmlFor="card-question">核心问题</FieldLabel>
                  <Textarea
                    id="card-question"
                    rows={2}
                    value={value.question}
                    onChange={(event) =>
                      setValue({ question: event.target.value })
                    }
                    placeholder="一句话说明要回答什么；不确定可以留空"
                  />
                  {renderFieldSources?.("question")}
                </Field>
                <Field>
                  <FieldLabel htmlFor="card-goal">研究目标</FieldLabel>
                  <Textarea
                    id="card-goal"
                    rows={2}
                    value={value.goal}
                    onChange={(event) => setValue({ goal: event.target.value })}
                    placeholder="这项课题要达成什么"
                  />
                  {renderFieldSources?.("goal")}
                </Field>
                <Field>
                  <FieldLabel htmlFor="card-subject">研究对象</FieldLabel>
                  <Input
                    id="card-subject"
                    value={value.subject}
                    onChange={(event) =>
                      setValue({ subject: event.target.value })
                    }
                    placeholder="人群、场地、数据集"
                  />
                  {renderFieldSources?.("subject")}
                </Field>
              </FieldGroup>
            </>
          ) : null}
        </DialogBody>

        {message && (
          <p role="alert" className="line-clamp-3 text-sm wrap-anywhere text-destructive">{message}</p>
        )}
        <DialogFooter className="flex-wrap">
          {current === "form" ? (
            <>
              <Button variant="ghost" onClick={() => onOpenChange?.(false)}>
                取消
              </Button>
              <Button
                variant={canOrganize || onSaveOnly ? "outline" : "default"}
                onClick={() => { setFailure(""); setPhase("card") }}
                disabled={!canSubmit}
              >
                手填问题卡
              </Button>
              {onSaveOnly && (
                <Button
                  variant={canOrganize ? "outline" : "default"}
                  onClick={() => run("saveOnly")}
                  disabled={!canSubmit}
                >
                  {pending === "saveOnly" ? "保存中…" : hasSources ? "仅创建并关联" : "创建课题"}
                </Button>
              )}
              {canOrganize && (
                <Button onClick={() => run("organize")} disabled={!canSubmit}>整理</Button>
              )}
            </>
          ) : null}

          {current === "organizing" ? (
            <>
              <Button variant="ghost" onClick={() => onOpenChange?.(false)}>稍后回来</Button>
              {onCancelOrganize && (
                <Button variant="outline" disabled={pending === "cancel"} onClick={() => run("cancel")}>
                  {pending === "cancel" ? "正在停止…" : "停止整理"}
                </Button>
              )}
            </>
          ) : null}

          {current === "card" ? (
            <>
              <Button
                variant="ghost"
                disabled={busy}
                onClick={() => { setFailure(""); setPhase("form") }}
              >
                返回
              </Button>
              <Button onClick={() => run("save")} disabled={!canSubmit || !onSave}>
                {pending === "save" ? "保存中…" : "确认并开始"}
              </Button>
            </>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

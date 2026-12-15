"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeftIcon,
  CheckIcon,
  ImageIcon,
  MoonIcon,
  SunIcon,
  TerminalIcon,
} from "lucide-react"

import { REGISTRY_BASE_URL } from "@/app/_lib/registry-base"
import { VisualAssetBoard } from "@/registry/blocks/assets/visual-asset-board"
import { THEME_PRESETS, useThemeConfig } from "@/registry/hooks/use-theme-config"
import { cn } from "@/registry/lib/utils"
import { Badge } from "@/registry/ui/badge"
import { Button } from "@/registry/ui/button"
import {
  RESEARCH_AGENT_AVATARS,
  VISUAL_ASSETS,
  type VisualAsset,
} from "@/registry/ui/logo-kit"

const PACKAGES = [
  {
    name: "logo-kit",
    title: "完整 Logo 组件库（聚合包）",
    summary: "一次安装自研头像、LLM 厂商与客户端全部标记与预览原语",
  },
  {
    name: "research-agent-avatar",
    title: "自研头像组件",
    summary: `${RESEARCH_AGENT_AVATARS.length} 角色 × 5 档透明 PNG + SHA-256 二进制安装器`,
  },
  {
    name: "model-provider-mark",
    title: "LLM 厂商 Logo",
    summary: "66 个主流模型厂商与云平台官方矢量标（原色 / 单色）",
  },
  {
    name: "agent-mark",
    title: "智能体客户端 Logo",
    summary: "36 个主流 AI 客户端官方标记，支持铺满型视觉归一化",
  },
] as const

export default function LogoLibraryPage() {
  const { skin, mode, setSkin, toggleMode } = useThemeConfig()
  const [selectedId, setSelectedId] = React.useState<string | null>(
    "avatar:coordinator"
  )
  const [copiedPkg, setCopiedPkg] = React.useState<string | null>(null)

  const avatarCount = VISUAL_ASSETS.filter((a) => a.kind === "avatar").length
  const providerCount = VISUAL_ASSETS.filter((a) => a.kind === "provider").length
  const clientCount = VISUAL_ASSETS.filter((a) => a.kind === "client").length

  function copyInstall(pkgName: string) {
    const cmd = `npx shadcn@latest add ${REGISTRY_BASE_URL}/r/${pkgName}.json`
    navigator.clipboard.writeText(cmd).then(() => {
      setCopiedPkg(pkgName)
      setTimeout(() => {
        setCopiedPkg((current) => (current === pkgName ? null : current))
      }, 1600)
    })
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
              <span>返回组件走廊</span>
            </Link>
            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <ImageIcon className="size-4" aria-hidden="true" />
              </div>
              <h1 className="text-sm font-semibold tracking-tight">
                独立 Logo 组件库
              </h1>
              <Badge variant="secondary">
                <span className="tabular-nums">{VISUAL_ASSETS.length} 项资产</span>
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => copyInstall("logo-kit")}
            >
              {copiedPkg === "logo-kit" ? (
                <CheckIcon aria-hidden="true" />
              ) : (
                <TerminalIcon aria-hidden="true" />
              )}
              <span className="font-mono">
                {copiedPkg === "logo-kit" ? "已复制命令" : "add logo-kit"}
              </span>
            </Button>

            <div className="flex items-center gap-1 rounded-lg border bg-muted/40 p-0.5 pl-2">
              <span className="text-2xs text-muted-foreground">皮肤</span>
              <div
                role="group"
                aria-label="切换主题皮肤"
                className="flex items-center gap-0.5"
              >
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    aria-label={`${preset.label}：${preset.description}`}
                    aria-pressed={skin === preset.value}
                    title={`${preset.label} — ${preset.description}`}
                    onClick={() => setSkin(preset.value)}
                    className="grid size-6 place-items-center rounded-full transition-colors hover:bg-muted"
                  >
                    <span
                      data-theme={preset.value}
                      className="flex items-center justify-center"
                    >
                      <span
                        className={cn(
                          "size-3 rounded-full border border-foreground/15",
                          skin === preset.value &&
                            "ring-2 ring-ring ring-offset-1 ring-offset-background"
                        )}
                        style={{ backgroundColor: "var(--primary)" }}
                      />
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="切换亮暗模式"
              onClick={toggleMode}
            >
              {mode === "dark" ? (
                <SunIcon className="size-4" aria-hidden="true" />
              ) : (
                <MoonIcon className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-5 px-4 py-6 lg:px-8">
        <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 text-card-foreground shadow-2xs">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">按需安装或一键引入整套 Logo 资产</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                自研头像 {avatarCount} 枚 · LLM 与服务商 {providerCount} 枚 · 智能体客户端 {clientCount} 枚；官方彩色标不随皮肤变色，单色标自动跟随亮暗文字色。
              </p>
            </div>
            <code className="rounded-md bg-muted px-2 py-1 font-mono text-2xs text-muted-foreground">
              node scripts/install-research-agent-avatar-assets.mjs
            </code>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.name}
                className="flex flex-col justify-between gap-2 rounded-xl border bg-background/60 p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {pkg.title}
                    </span>
                    <code className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-2xs text-muted-foreground">
                      {pkg.name}
                    </code>
                  </div>
                  <p className="mt-1 line-clamp-2 text-2xs leading-relaxed text-muted-foreground">
                    {pkg.summary}
                  </p>
                </div>
                <div className="flex items-center justify-end">
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => copyInstall(pkg.name)}
                  >
                    {copiedPkg === pkg.name ? (
                      <CheckIcon aria-hidden="true" />
                    ) : (
                      <TerminalIcon aria-hidden="true" />
                    )}
                    <span>
                      {copiedPkg === pkg.name ? "已复制命令" : "复制安装命令"}
                    </span>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <VisualAssetBoard
          id="standalone-logo-corridor"
          assets={VISUAL_ASSETS}
          selectedId={selectedId}
          registryBaseUrl={REGISTRY_BASE_URL}
          onSelect={(asset: VisualAsset) => setSelectedId(asset.id)}
          title="Logo 与自研头像全量走廊"
          description="支持关键词与别名检索、二级分组筛选、整墙亮暗底对照、原色/单色切换，以及右侧一键复制 JSX / SVG 与多尺寸 PNG 下载。"
        />
      </main>
    </div>
  )
}

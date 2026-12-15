#!/usr/bin/env node
/**
 * 自研头像母图入库脚本：把高分辨率透明母图（建议 512px/1024px PNG）
 * 自动切分为 32 / 64 / 128 / 256 / 512 五档透明 PNG，并触发同步与打包。
 *
 * 用法：
 *   1. 单张入库：
 *      node scripts/ingest-avatars.mjs --src ./path/to/mascot.png --id mascot --name "品牌吉祥物" --group brand --aliases "mascot,吉祥物"
 *   2. 批量扫描母图目录（registry/assets/avatars-src/*.png）：
 *      node scripts/ingest-avatars.mjs --dir registry/assets/avatars-src
 *
 * 缩放后端按优先级自动选择：
 *   1. Python Pillow (PIL) — Lanczos 高质量抗锯齿透明缩放
 *   2. Windows PowerShell System.Drawing — 零额外依赖内置高质量双三次缩放
 *   3. macOS sips — 系统自带缩放
 */
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "..")
const metaFile = path.join(root, "registry", "lib", "research-agent-avatars.ts")
const pngRoot = path.join(root, "registry", "assets", "research-agent-avatars", "png")
const SIZES = [32, 64, 128, 256, 512]

function getArg(flag) {
  const idx = process.argv.indexOf(flag)
  if (idx < 0) return undefined
  const value = process.argv[idx + 1]
  return value && !value.startsWith("--") ? value : undefined
}

function hasFlag(flag) {
  return process.argv.includes(flag)
}

function detectBackend() {
  for (const py of ["python3", "python"]) {
    const check = spawnSync(py, ["-c", "import PIL.Image"], { stdio: "ignore" })
    if (check.status === 0) return { kind: "pillow", cmd: py }
  }
  if (process.platform === "win32") {
    return { kind: "win-dotnet", cmd: "pwsh" }
  }
  if (process.platform === "darwin") {
    return { kind: "sips", cmd: "sips" }
  }
  throw new Error("未找到可用的图像缩放工具（请安装 Python Pillow 或在 Windows/macOS 下运行）")
}

function resizeToFiveSizes(backend, srcPath, id) {
  const absSrc = path.resolve(srcPath)
  if (!fs.existsSync(absSrc)) {
    throw new Error(`母图不存在：${absSrc}`)
  }
  for (const size of SIZES) {
    fs.mkdirSync(path.join(pngRoot, String(size)), { recursive: true })
  }

  if (backend.kind === "pillow") {
    const script = [
      "import sys, os",
      "from PIL import Image",
      "src, out_root, avatar_id = sys.argv[1], sys.argv[2], sys.argv[3]",
      "img = Image.open(src).convert('RGBA')",
      "for size in [32, 64, 128, 256, 512]:",
      "    resized = img.resize((size, size), Image.Resampling.LANCZOS)",
      "    resized.save(os.path.join(out_root, str(size), f'{avatar_id}.png'), format='PNG', optimize=True)",
    ].join("\n")
    execFileSync(backend.cmd, ["-c", script, absSrc, pngRoot, id], { stdio: "inherit" })
    return
  }

  if (backend.kind === "win-dotnet") {
    const psScript = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile($args[0])
$outRoot = $args[1]
$avatarId = $args[2]
foreach ($size in @(32, 64, 128, 256, 512)) {
  $bmp = New-Object System.Drawing.Bitmap($size, $size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.DrawImage($src, 0, 0, $size, $size)
  $outPath = Join-Path (Join-Path $outRoot "$size") "$avatarId.png"
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $bmp.Dispose()
}
$src.Dispose()
`
    execFileSync("powershell", ["-NoProfile", "-Command", psScript, absSrc, pngRoot, id], {
      stdio: "inherit",
    })
    return
  }

  if (backend.kind === "sips") {
    for (const size of SIZES) {
      const outPath = path.join(pngRoot, String(size), `${id}.png`)
      execFileSync("sips", ["-z", String(size), String(size), absSrc, "--out", outPath], {
        stdio: "inherit",
      })
    }
  }
}

function registerAvatarInMetadata({ id, name, group, aliases }) {
  const source = fs.readFileSync(metaFile, "utf8")
  if (new RegExp(`id:\\s*"${id}"`).test(source)) {
    return false
  }
  const safeName = name || id
  const safeGroup = group || "custom"
  const aliasList = aliases
    ? aliases
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [id]
  const entry = `  { id: ${JSON.stringify(id)}, name: ${JSON.stringify(safeName)}, group: ${JSON.stringify(safeGroup)}, aliases: ${JSON.stringify(aliasList)} },`
  const marker = "] as const satisfies readonly ResearchAgentAvatarDefinition[]"
  if (!source.includes(marker)) {
    throw new Error("无法定位 RESEARCH_AGENT_AVATARS 结尾标记")
  }
  const updated = source.replace(marker, `${entry}\n${marker}`)
  fs.writeFileSync(metaFile, updated, "utf8")
  return true
}

const src = getArg("--src")
const dir = getArg("--dir")

if (!src && !dir) {
  console.log(`用法：
  单张入库：node scripts/ingest-avatars.mjs --src <母图.png> --id <slug> [--name <显示名>] [--group research-agent|brand|custom] [--aliases "a,b"]
  批量入库：node scripts/ingest-avatars.mjs --dir <母图目录> [--group custom] [--no-sync]`)
  process.exit(0)
}

const backend = detectBackend()
const group = getArg("--group") ?? "custom"

if (src) {
  const id = (getArg("--id") ?? path.basename(src, path.extname(src))).toLowerCase()
  if (!/^[a-z0-9-]+$/.test(id)) {
    throw new Error(`头像 ID 只能包含小写字母、数字和连字符：${id}`)
  }
  resizeToFiveSizes(backend, src, id)
  const added = registerAvatarInMetadata({
    id,
    name: getArg("--name") ?? id,
    group,
    aliases: getArg("--aliases"),
  })
  console.log(`[ingest-avatars] 已切分 5 档 PNG：${id}（${added ? "已新增到清单" : "已覆盖既有档位"}）`)
} else if (dir) {
  const absDir = path.resolve(dir)
  const files = fs
    .readdirSync(absDir)
    .filter((f) => /\.png$/i.test(f))
    .sort()
  if (files.length === 0) {
    throw new Error(`目录中未找到 PNG 母图：${absDir}`)
  }
  for (const file of files) {
    const id = path.basename(file, path.extname(file)).toLowerCase()
    if (!/^[a-z0-9-]+$/.test(id)) {
      throw new Error(`文件名作为头像 ID 不合法（需小写字母/数字/连字符）：${file}`)
    }
    resizeToFiveSizes(backend, path.join(absDir, file), id)
    registerAvatarInMetadata({ id, name: id, group })
    console.log(`[ingest-avatars] 已处理：${id}`)
  }
}

if (!hasFlag("--no-sync")) {
  execFileSync(process.execPath, [path.join(root, "scripts", "sync-visual-assets.mjs")], {
    stdio: "inherit",
  })
}

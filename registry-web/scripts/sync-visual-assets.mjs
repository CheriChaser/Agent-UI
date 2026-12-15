#!/usr/bin/env node
/** 从唯一 PNG 资源源生成画廊静态文件、版本化 ZIP 和安装清单，并逐字节验证。 */
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { zipSync } from "fflate"

const root = path.resolve(import.meta.dirname, "..")
const source = path.join(root, "registry", "assets", "research-agent-avatars")
const destination = path.join(root, "public", "assets", "research-agent-avatars")
const metadataSource = fs.readFileSync(
  path.join(root, "registry", "lib", "research-agent-avatars.ts"),
  "utf8"
)
const version = /RESEARCH_AGENT_AVATAR_VERSION\s*=\s*"([^"]+)"/.exec(
  metadataSource
)?.[1]
if (!version) throw new Error("无法读取科研头像资源版本")

const sizesMatch = /RESEARCH_AGENT_AVATAR_SIZES\s*=\s*\[([^\]]+)\]/.exec(
  metadataSource
)
const sizes = sizesMatch
  ? sizesMatch[1]
      .split(",")
      .map((entry) => Number.parseInt(entry.trim(), 10))
      .filter((entry) => Number.isFinite(entry))
  : []
if (sizes.length === 0) throw new Error("无法读取科研头像尺寸列表")

const avatarIds = [...metadataSource.matchAll(/\{\s*id:\s*"([a-z0-9-]+)"/g)].map(
  (match) => match[1]
)
if (avatarIds.length === 0) throw new Error("无法读取科研头像 ID 清单")

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : [full]
  })
}

if (!fs.existsSync(source)) {
  throw new Error(`缺少科研头像资源源目录：${source}`)
}

const expectedRelatives = avatarIds
  .flatMap((id) => sizes.map((size) => `png/${size}/${id}.png`))
  .sort()

function copyTree(fromDir, toDir) {
  fs.mkdirSync(toDir, { recursive: true })
  for (const entry of fs.readdirSync(fromDir, { withFileTypes: true })) {
    const srcPath = path.join(fromDir, entry.name)
    const dstPath = path.join(toDir, entry.name)
    if (entry.isDirectory()) {
      copyTree(srcPath, dstPath)
    } else {
      fs.copyFileSync(srcPath, dstPath)
    }
  }
}

fs.rmSync(destination, { recursive: true, force: true })
fs.mkdirSync(destination, { recursive: true })
copyTree(path.join(source, "png"), path.join(destination, "png"))

const files = walk(path.join(source, "png"))
  .filter((file) => file.endsWith(".png"))
  .sort()
const actualRelatives = files
  .map((file) => path.relative(source, file).split(path.sep).join("/"))
  .sort()

if (
  actualRelatives.length !== expectedRelatives.length ||
  JSON.stringify(actualRelatives) !== JSON.stringify(expectedRelatives)
) {
  const missing = expectedRelatives.filter((item) => !actualRelatives.includes(item))
  const extra = actualRelatives.filter((item) => !expectedRelatives.includes(item))
  throw new Error(
    `科研头像清单不一致（期望 ${expectedRelatives.length} 张，实际 ${actualRelatives.length} 张）` +
      (missing.length ? `\n缺少：${missing.slice(0, 8).join(", ")}` : "") +
      (extra.length ? `\n多余：${extra.slice(0, 8).join(", ")}` : "")
  )
}
for (const sourceFile of files) {
  const relative = path.relative(source, sourceFile)
  const outputFile = path.join(destination, relative)
  const bytes = fs.readFileSync(sourceFile)
  const expectedSize = Number(relative.split(path.sep)[1])
  if (
    bytes.length < 24 ||
    bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a"
  ) {
    throw new Error(`不是有效 PNG：${relative}`)
  }
  if (
    bytes.readUInt32BE(16) !== expectedSize ||
    bytes.readUInt32BE(20) !== expectedSize
  ) {
    throw new Error(`PNG 实际宽高与目录尺寸不匹配：${relative}`)
  }
  if (!bytes.equals(fs.readFileSync(outputFile))) {
    throw new Error(`静态资源同步后与源文件不一致：${relative}`)
  }
}

const archiveName = `research-agent-avatars-${version}.zip`
const zipEntries = Object.fromEntries(
  files.map((file) => [
    path.relative(source, file).split(path.sep).join("/"),
    [
      new Uint8Array(fs.readFileSync(file)),
      { level: 6, mtime: new Date("2026-01-01T00:00:00Z") },
    ],
  ])
)
const archiveBytes = Buffer.from(zipSync(zipEntries))
fs.writeFileSync(path.join(destination, archiveName), archiveBytes)

const registryBase = (
  process.env.NEXT_PUBLIC_REGISTRY_BASE?.trim() || "http://localhost:3000"
).replace(/\/+$/, "")
const manifest = {
  version,
  archive: archiveName,
  archiveUrl: `${registryBase}/assets/research-agent-avatars/${archiveName}`,
  sha256: crypto.createHash("sha256").update(archiveBytes).digest("hex"),
  bytes: archiveBytes.length,
  fileCount: files.length,
  files: files.map((file) =>
    path.relative(source, file).split(path.sep).join("/")
  ),
}
const manifestText = `${JSON.stringify(manifest, null, 2)}\n`
fs.writeFileSync(path.join(source, "manifest.json"), manifestText)
fs.writeFileSync(path.join(destination, "manifest.json"), manifestText)

console.log(
  `[sync-visual-assets] 已同步并逐字节验证 ${files.length} 张 PNG；生成 v${version} ZIP（${archiveBytes.length} 字节）。`
)

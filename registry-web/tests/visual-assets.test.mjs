import assert from "node:assert/strict"
import { spawn } from "node:child_process"
import fs from "node:fs"
import http from "node:http"
import { createRequire, registerHooks } from "node:module"
import path from "node:path"
import test from "node:test"
import { fileURLToPath, pathToFileURL } from "node:url"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

const require = createRequire(import.meta.url)
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/registry/")) {
      const base = fileURLToPath(new URL("../" + specifier.slice(2), import.meta.url))
      const filename = [".tsx", ".ts"].map((ext) => base + ext).find(fs.existsSync)
      if (filename) return { url: pathToFileURL(filename).href, shortCircuit: true }
    }
    return next(specifier, context)
  },
  load(url, context, next) {
    if (url.includes("/registry/") && /\.tsx?$/.test(url)) {
      const source = ts.transpileModule(fs.readFileSync(new URL(url), "utf8"), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText
      return { source, format: "commonjs", shortCircuit: true }
    }
    return next(url, context)
  },
})

const ROOT = path.resolve(import.meta.dirname, "..")
const {
  RESEARCH_AGENT_AVATARS,
  RESEARCH_AGENT_AVATAR_SIZES,
  getResearchAgentAvatar,
  researchAgentAvatarSrcSet,
} = require("../registry/lib/research-agent-avatars.ts")
const { AGENT_BRANDS } = require("../registry/lib/agent-brands.ts")
const {
  MODEL_PROVIDER_MARKS,
  modelProviderMark,
} = require("../registry/ui/model-providers.ts")
const {
  VISUAL_ASSETS,
  getVisualAsset,
  getVisualAssetJsx,
  getVisualAssetPngUrl,
  getVisualAssetSvg,
  matchVisualAsset,
} = require("../registry/ui/visual-assets.ts")
const { ResearchAgentAvatar } = require("../registry/ui/research-agent-avatar.tsx")
const { ModelProviderMark } = require("../registry/ui/model-provider-mark.tsx")

const render = (component, props) =>
  renderToStaticMarkup(React.createElement(component, props))

test("统一目录完整覆盖 16 个角色、全部服务商和 36 个客户端，ID 不冲突", () => {
  const providers = Object.keys(MODEL_PROVIDER_MARKS)
  assert.equal(RESEARCH_AGENT_AVATARS.length, 16)
  assert.equal(AGENT_BRANDS.length, 36)
  assert.equal(VISUAL_ASSETS.length, 16 + providers.length + AGENT_BRANDS.length)
  assert.equal(VISUAL_ASSETS.filter((asset) => asset.kind === "avatar").length, 16)
  assert.equal(VISUAL_ASSETS.filter((asset) => asset.kind === "provider").length, providers.length)
  assert.equal(VISUAL_ASSETS.filter((asset) => asset.kind === "client").length, 36)
  assert.equal(new Set(VISUAL_ASSETS.map((asset) => asset.id)).size, VISUAL_ASSETS.length)
  assert.equal(getVisualAsset("avatar:coordinator")?.name, "课题总控")
  assert.equal(getVisualAsset("avatar:coordinator")?.version, "1.0.1")
  assert.equal(getVisualAsset("missing")?.id, undefined)
})

test("别名检索命中真实资源，内嵌位图客户端如实标为 PNG，且代码与原图导出可用", () => {
  assert.ok(
    VISUAL_ASSETS.some(
      (asset) => asset.id === "provider:google" && matchVisualAsset(asset, "gemini")
    )
  )
  assert.equal(modelProviderMark("gemini"), MODEL_PROVIDER_MARKS.google)
  assert.equal(modelProviderMark("claude"), MODEL_PROVIDER_MARKS.anthropic)
  for (const id of ["zcode", "teleagent"]) {
    assert.equal(getVisualAsset(`client:${id}`)?.format, "PNG")
  }
  assert.equal(getVisualAsset("client:claude")?.format, "SVG")
  for (const asset of VISUAL_ASSETS) {
    assert.ok(asset.category && asset.categoryLabel, `${asset.id} 缺少二级分组`)
    assert.ok(asset.registryName, `${asset.id} 缺少 registryName`)
  }
  const avatar = getVisualAsset("avatar:coordinator")
  assert.match(getVisualAssetJsx(avatar, { size: 48, avatarShape: "rounded" }), /<ResearchAgentAvatar agent="coordinator" size=\{48\} shape="rounded" \/>/)
  assert.match(getVisualAssetPngUrl(avatar, 256), /\/256\/coordinator\.png$/)
  assert.equal(getVisualAssetSvg(avatar), undefined)

  const deepseek = getVisualAsset("provider:deepseek")
  assert.equal(deepseek?.category, "china-lab")
  assert.match(getVisualAssetJsx(deepseek, { size: 24 }), /<ModelProviderMark providerId="deepseek" size=\{24\} \/>/)
  assert.match(getVisualAssetSvg(deepseek, "auto"), /^<svg[\s\S]*#4D6BFE[\s\S]*<\/svg>$/)
})

test("80 张源 PNG 分五档，签名和 IHDR 实际宽高全部正确", () => {
  const manifest = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "registry/assets/research-agent-avatars/manifest.json"),
      "utf8"
    )
  )
  assert.equal(manifest.fileCount, 80)
  assert.equal(manifest.files.length, 80)
  for (const avatar of RESEARCH_AGENT_AVATARS) {
    for (const size of RESEARCH_AGENT_AVATAR_SIZES) {
      const relative = `png/${size}/${avatar.id}.png`
      assert.ok(manifest.files.includes(relative), relative)
      const bytes = fs.readFileSync(
        path.join(ROOT, "registry/assets/research-agent-avatars", relative)
      )
      assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", relative)
      assert.equal(bytes.readUInt32BE(16), size, relative)
      assert.equal(bytes.readUInt32BE(20), size, relative)
    }
  }
})

test("头像输出完整 srcSet，未知角色明确退回中性首字", () => {
  const srcSet = researchAgentAvatarSrcSet("coordinator")
  for (const size of RESEARCH_AGENT_AVATAR_SIZES) {
    assert.match(srcSet, new RegExp(`/png/${size}/coordinator\\.png ${size}w`))
  }
  assert.equal(getResearchAgentAvatar("not-an-agent"), undefined)
  const known = render(ResearchAgentAvatar, { agent: "coordinator", size: 64 })
  assert.match(known, /data-load-state="image"/)
  assert.match(known, /srcset=/i)
  const fallback = render(ResearchAgentAvatar, { agent: "not-an-agent" })
  assert.match(fallback, /data-load-state="fallback"/)
  assert.doesNotMatch(fallback, /<img/)
  assert.match(fallback, />N</)
})

test("公共服务商渲染器保留另一个 agent 的 Kimi 单色修正", () => {
  assert.equal(MODEL_PROVIDER_MARKS.kimi.color, undefined)
  const html = render(ModelProviderMark, { providerId: "kimi", tone: "auto" })
  assert.match(html, /currentColor/)
  assert.doesNotMatch(html, /#1783FF/i)
  assert.equal(render(ModelProviderMark, { providerId: "gemini" }).includes("undefined"), false)
})

test("注册表资源包只写安装器和清单，主组件使用完整私有依赖 URL", () => {
  const assets = JSON.parse(
    fs.readFileSync(path.join(ROOT, "public/r/research-agent-avatar-assets.json"), "utf8")
  )
  assert.equal(assets.files.length, 2)
  assert.deepEqual(
    assets.files.map((file) => file.target).sort(),
    [
      "scripts/install-research-agent-avatar-assets.mjs",
      "scripts/research-agent-avatar-assets.json",
    ]
  )
  assert.ok(assets.files.every((file) => !file.target.endsWith(".png")))
  const avatar = JSON.parse(
    fs.readFileSync(path.join(ROOT, "public/r/research-agent-avatar.json"), "utf8")
  )
  assert.deepEqual(avatar.registryDependencies, [
    "http://localhost:3000/r/research-agent-avatar-assets.json",
    "http://localhost:3000/r/research-agent-avatars.json",
    "http://localhost:3000/r/utils.json",
  ])
  const logoKit = JSON.parse(
    fs.readFileSync(path.join(ROOT, "public/r/logo-kit.json"), "utf8")
  )
  assert.ok(
    logoKit.registryDependencies.includes(
      "http://localhost:3000/r/research-agent-avatar.json"
    )
  )
  assert.ok(
    logoKit.registryDependencies.includes(
      "http://localhost:3000/r/model-provider-mark.json"
    )
  )
  assert.ok(
    logoKit.registryDependencies.includes(
      "http://localhost:3000/r/agent-mark.json"
    )
  )
})

async function run(command, args, cwd = ROOT) {
  return new Promise((resolve, reject) => {
    const existingNoProxy = process.env.NO_PROXY || process.env.no_proxy || ""
    const noProxy = [...new Set([...existingNoProxy.split(",").filter(Boolean), "localhost", "127.0.0.1"])].join(",")
    const env = { ...process.env, NO_COLOR: "1", NO_PROXY: noProxy, no_proxy: noProxy }
    const child = spawn(command, args, {
      cwd,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    })
    let output = ""
    child.stdout.on("data", (chunk) => {
      output += chunk
    })
    child.stderr.on("data", (chunk) => {
      output += chunk
    })
    child.on("error", reject)
    child.on("close", (code) => {
      if (code === 0) resolve(output)
      else reject(new Error(`命令失败（${code}）：${command} ${args.join(" ")}\n${output}`))
    })
  })
}

test("真实 CLI 递归安装、ZIP 下载和 80 张 PNG 字节一致性", { timeout: 180_000 }, async () => {
  const publicRoot = path.join(ROOT, "public")
  let baseOrigin = "http://localhost:3000"
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname)
    const filename = path.resolve(publicRoot, `.${pathname}`)
    if (filename !== publicRoot && !filename.startsWith(`${publicRoot}${path.sep}`)) {
      response.writeHead(403).end()
      return
    }
    if (!fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
      response.writeHead(404).end()
      return
    }
    if (pathname.endsWith(".json")) {
      const body = fs
        .readFileSync(filename, "utf8")
        .replaceAll("http://localhost:3000/", `${baseOrigin}/`)
      response.writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      })
      response.end(body)
      return
    }
    response.writeHead(200, {
      "Content-Type": "application/octet-stream",
      "Cache-Control": "no-store",
    })
    fs.createReadStream(filename).pipe(response)
  })
  await new Promise((resolve, reject) => {
    server.once("error", reject)
    server.listen(0, "127.0.0.1", resolve)
  })
  const address = server.address()
  baseOrigin = `http://127.0.0.1:${address.port}`

  try {
    const probe = path.join(ROOT, ".tmp", "visual-assets-cli-test")
    fs.rmSync(probe, { recursive: true, force: true })
    fs.mkdirSync(probe, { recursive: true })
    fs.copyFileSync(path.join(ROOT, "components.json"), path.join(probe, "components.json"))
    fs.writeFileSync(
      path.join(probe, "tsconfig.json"),
      JSON.stringify({ compilerOptions: { baseUrl: ".", paths: { "@/*": ["./*"] } } })
    )
    fs.writeFileSync(
      path.join(probe, "package.json"),
      JSON.stringify(
        {
          name: "visual-assets-cli-test",
          version: "1.0.0",
          private: true,
          dependencies: {
            clsx: "^2.1.1",
            fflate: "^0.8.3",
            "lucide-react": "^0.511.0",
            "tailwind-merge": "^3.3.0",
          },
        },
        null,
        2
      )
    )
    fs.writeFileSync(
      path.join(probe, "package-lock.json"),
      JSON.stringify({
        name: "visual-assets-cli-test",
        version: "1.0.0",
        lockfileVersion: 3,
        requires: true,
        packages: { "": { name: "visual-assets-cli-test", version: "1.0.0" } },
      })
    )

    await run(process.execPath, [
      path.join(ROOT, "scripts/shadcn-cli.mjs"),
      "add",
      `${baseOrigin}/r/logo-kit.json`,
      "--yes",
      "--overwrite",
      "--cwd",
      probe,
    ])
    for (const relative of [
      "registry/ui/logo-kit.ts",
      "registry/ui/research-agent-avatar.tsx",
      "registry/ui/model-provider-mark.tsx",
      "registry/ui/model-providers.ts",
      "registry/ui/agent-mark.tsx",
      "registry/lib/research-agent-avatars.ts",
      "registry/lib/agent-brand-marks.ts",
      "registry/lib/utils.ts",
      "scripts/install-research-agent-avatar-assets.mjs",
      "scripts/research-agent-avatar-assets.json",
    ]) {
      assert.ok(fs.existsSync(path.join(probe, relative)), `递归安装缺少 ${relative}`)
    }

    await run(process.execPath, [path.join(probe, "scripts/install-research-agent-avatar-assets.mjs")], probe)
    const manifest = JSON.parse(
      fs.readFileSync(path.join(probe, "scripts/research-agent-avatar-assets.json"), "utf8")
    )
    for (const relative of manifest.files) {
      const source = fs.readFileSync(path.join(ROOT, "registry/assets/research-agent-avatars", relative))
      const installed = fs.readFileSync(
        path.join(probe, "public/assets/research-agent-avatars", relative)
      )
      assert.ok(source.equals(installed), `安装后字节不一致：${relative}`)
    }
  } finally {
    server.closeAllConnections()
    await new Promise((resolve) => server.close(resolve))
    fs.rmSync(path.join(ROOT, ".tmp"), { recursive: true, force: true })
  }
})

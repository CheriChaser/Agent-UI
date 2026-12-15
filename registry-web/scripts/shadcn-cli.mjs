#!/usr/bin/env node
/**
 * 桌面 Electron 的 Node 兼容层会让 Commander 误判参数起点。
 * 仅在当前进程移除该标记后启动官方 CLI，不修改 node_modules。
 */
if (process.versions.electron) delete process.versions.electron
await import("../node_modules/shadcn/dist/index.js")

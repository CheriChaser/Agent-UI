# 客户端标记归属说明（Agent Brand Marks）

`registry/lib/agent-brand-marks.ts` 内嵌了 36 个智能体客户端的标记，用于在统计、会话与设置界面里
一眼认出「这条数据来自哪个客户端」。这些图形是各自所有者的商标，本组件库只把它们用于识别与描述
对应的软件，不主张任何著作权，也不暗示任何官方背书或合作关系。

## 来源

| 来源 | 覆盖 | 许可 / 说明 |
|---|---|---|
| LobeHub icons（`@lobehub/icons-static-svg` 图标集，随 Agent HUD / Magpie 分发） | claude, codex, deepseek, antigravity, cursor, grok, copilot, openclaw, hermes, codebuddy, workbuddy, qwen, opencode, kimi, pi, qoder, trae, devin, glm, minimax, ark, kilo, mimo-code, droid, cline, roo-code, goose | MIT License, Copyright (c) 2023 LobeHub。路径与视框原样保留。 |
| 客户端自带应用图标（`zcode.png`、`teleagent.png`，来自 Agent HUD 的本地资源） | zcode, teleagent | 商标归各自所有者；仅按 64×64 透明 PNG 内嵌，未做重绘。 |

LobeHub MIT 许可要求保留版权与许可声明：

```
MIT License

Copyright (c) 2023 LobeHub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 生成与清理

数据文件由一次性脚本从本地参考仓库生成，没有手抄图形：

1. 去掉 `<?xml>`、`<!DOCTYPE>`、注释、`<title>`、`<script>`、`<style>`；
2. 去掉所有 `on*=` 事件属性与非锚点的 `href`/`xlink:href`；
3. 根节点宽高归一为 `100%`，去掉根 `style` / `class`，保留 `viewBox`；
4. 渐变、裁剪用到的 `id` 统一加 `abm-<file>-` 前缀，并把 `url(#…)`、`href="#…"` 同步改写，
   避免同一页面里多个标记的 id 互相覆盖；`AgentMark` 渲染时再把这段前缀换成 `useId()` 的实例 id，
   所以同一品牌在一页里出现多次（网格 + 行 + 胶囊）也不会产生重复 id；
5. 源文件若本身没有 `viewBox`（例如 workbuddy 直接按 64 单位绘制），用它的原始宽高补一个，
   否则宽高归一为 100% 后图形会只露出左上角；
6. 位图统一缩到 64×64 透明 PNG，以 `data:image/png;base64,` 内嵌；
7. 保留 SVG 原路径、渐变、透明度及裁剪关系。实色随 `currentColor`，反白细节取 `--background`，
   分层和渐变取 `--chart-1` 至 `--chart-5`。这是主题适配色，不是品牌标准色。

`AgentMark` 的 `tone="mono"` 还会用 CSS `grayscale` 将主题色和位图统一转灰。

## 体量取舍

29 份标记合在 `agent-brand-marks.ts` 一个 `registry:lib` 里：约 77 KB 原文、gzip 约 31 KB、brotli 约 26 KB。
好处是 `npx shadcn add agent-mark` 一次就把图形带上、运行时不发额外请求；代价是只用一个标记的调用方
也会打包整本目录。按品牌拆分会变成 36 个 registry 条目和 36 条依赖边，本阶段不拆——
如果将来需要，只需把生成脚本的 MAP 按 id 拆文件，`AgentBrand` 数据与 `AgentMark` API 都不用动。

## 使用约定

- 未收录的 id 会退回自绘几何单字标记（形状编码分类、色阶取 `--chart-1..5`），不会凭空发明品牌图形。
- 调用方可用 `AgentMark` 的 `logoSrc` 覆盖任意标记，自带资源时请同样确认其授权。
- 商标所有者如要求移除某个标记，删除数据文件里对应的一行即可，其余代码无需改动。

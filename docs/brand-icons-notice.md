# 客户端标记归属说明（Agent Brand Marks）

`registry/lib/agent-brand-marks.ts` 内嵌了 36 个智能体客户端的标记，用于在统计、会话与设置界面里
一眼认出「这条数据来自哪个客户端」。这些图形是各自所有者的商标，本组件库只把它们用于识别与描述
对应的软件，不主张任何著作权，也不暗示任何官方背书或合作关系。

## 来源

| 来源 | 覆盖 | 许可 / 说明 |
|---|---|---|
| LobeHub icons（`@lobehub/icons-static-svg` 图标集，随 Agent HUD / Magpie 分发） | claude, codex, deepseek, antigravity, cursor, grok, copilot, openclaw, hermes, codebuddy, workbuddy, qwen, opencode, kimi, pi, qoder, trae, devin, glm, minimax, ark, kilo, mimo-code, droid, cline, roo-code, goose | MIT License, Copyright (c) 2023 LobeHub。路径、视框与颜色原样保留。 |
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

## 颜色策略（重要）

**品牌标记的颜色是商标的一部分，不参与主题系统。**

| 类型 | 判定 | 渲染 |
|---|---|---|
| 官方彩色版（`ink: "color"`） | 图形自带十六进制原色 | 原样渲染，换皮肤、切亮暗都不改色 |
| 官方只有单色墨（`ink: "mono"`） | 源文件只有 `currentColor` | 跟随所在文字颜色，这是单色标的通行做法，也是它在深色底上仍然可见的原因 |
| 整张图只有一种近黑/近白墨色 | 无渐变且所有字面色近黑（≤72）或近白（≥224） | 生成时改写成 `currentColor`（与 magpie 的 `toneCheck` 同一判定），否则在深色底上整块消失 |

历史上这一版把实色改成 `currentColor`、反白改成 `var(--background)`、渐变改成 `var(--chart-1..5)`，
于是同一个 logo 在九套皮肤 × 亮暗两种模式下是十八种颜色，DeepSeek 不是蓝的、Claude 不是橙的。
该做法已废弃，`tests/agent-brand-marks.test.mjs` 现在禁止任何标记里出现 `var(--`，
也禁止彩色标里出现 `currentColor`。需要整条工具栏统一转灰时用 `AgentMark` 的 `tone="mono"`，
那是显式降级，不是默认行为。

## 生成与清理

数据文件由 `registry-web/scripts/build-agent-brand-marks.mjs` 从图标源生成，没有手抄图形：

```bash
cd registry-web
pnpm brand-marks:build   # 重新生成 registry/lib/agent-brand-marks.ts
pnpm brand-marks:check   # 只校验是否与图标源同步（CI 用）
```

1. 去掉 `<?xml>`、`<!DOCTYPE>`、注释、`<title>`、`<script>`、`<style>`、`<metadata>`；
2. 去掉所有 `on*=` 事件属性与非锚点的 `href`/`xlink:href`；
3. 根节点宽高归一为 `100%`，去掉根 `style` / `class` / `xmlns:xlink`，保留 `viewBox`；
4. 渐变、裁剪、蒙版用到的 `id` 统一加 `abm-<slug>-` 前缀（slug 只含字母数字），
   并把 `url(#…)`、`href="#…"` 同步改写，避免同一页面里多个标记的 id 互相覆盖；
   `AgentMark` 渲染时再把这段前缀换成 `useId()` 的实例 id，所以同一品牌在一页里出现多次也不会撞 id；
5. 源文件若本身没有 `viewBox`（例如 workbuddy 直接按 64 单位绘制），用它的原始宽高补一个，
   否则宽高归一为 100% 后图形会只露出左上角；
6. 位图统一缩到 64×64 透明 PNG，以 `data:image/png;base64,` 内嵌（脚本从现有文件里原样搬回，不重新编码）；
7. 保留 SVG 原路径、渐变、透明度、裁剪关系与**官方原色**。

`AGENT_BRAND_MARK_META` 记录每个标记的墨色与形态：`tile: true` 的图形一直画到盒子边缘，
和线性标并排时显得偏大，渲染时按 82% 绘制（与 magpie 的 `.ic:is(...) > *` 列表同一取值）。

## 体量取舍

36 个 id、29 份图形合在 `agent-brand-marks.ts` 一个 `registry:lib` 里：约 77 KB 原文、gzip 约 31 KB、brotli 约 26 KB。
好处是 `npx shadcn add agent-mark` 一次就把图形带上、运行时不发额外请求；代价是只用一个标记的调用方
也会打包整本目录。按品牌拆分会变成 36 个 registry 条目和 36 条依赖边，本阶段不拆——
如果将来需要，只需把生成脚本的 `MARK_SOURCES` 按 id 拆文件，`AgentBrand` 数据与 `AgentMark` API 都不用动。

## 使用约定

- 未收录的 id 会退回自绘几何单字标记（形状编码分类、色阶取 `--chart-1..5`），不会凭空发明品牌图形。
- 调用方可用 `AgentMark` 的 `logoSrc` 覆盖任意标记，自带资源时请同样确认其授权。
- 商标所有者如要求移除某个标记，删除 `MARK_SOURCES` 里对应的一行并重新生成即可，其余代码无需改动。

"use client"

/**
 * ASCII Cloud Sea — fixed-dark dusk landscape background.
 *
 * Adapted from `cloud sea` by @bas3line (https://ascii.rest/cloud-sea/, MIT).
 * Intentionally single-theme (charcoal dusk + amber/tangerine cloud billows)
 * using pure OKLCH color stops so it stays consistent regardless of host theme.
 */

import * as React from "react"
import { useMotionConfig } from "@/registry/hooks/use-motion-config"
import { cn } from "@/registry/lib/utils"

const W = 200
const H = 100
const HZ = 40
const SUN_X = 150
const SUN_Y = HZ + 1.5
const SR = 10
const COVER = [0, 0.3, 0.6, 1] as const
const DOT_RADII = [0, 0.17, 0.32, 0.48] as const
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47)

const SKY = 0
const SEA = 1

interface PaletteStop {
  readonly rgb: readonly [number, number, number]
  readonly css: string
}

const PALETTE: readonly PaletteStop[] = [
  { rgb: [0.0549, 0.0549, 0.0588], css: "oklch(0.1642 0.0021 286.17)" },
  { rgb: [0.0863, 0.0863, 0.0902], css: "oklch(0.2006 0.0020 286.22)" },
  { rgb: [0.1216, 0.1216, 0.1255], css: "oklch(0.2397 0.0019 286.26)" },
  { rgb: [0.1647, 0.1647, 0.1686], css: "oklch(0.2854 0.0018 286.29)" },
  { rgb: [0.2078, 0.2078, 0.2118], css: "oklch(0.3293 0.0017 286.30)" },
  { rgb: [0.251, 0.251, 0.2549], css: "oklch(0.3719 0.0017 286.32)" },
  { rgb: [0.3294, 0.3294, 0.3373], css: "oklch(0.4466 0.0032 286.27)" },
  { rgb: [0.4235, 0.4235, 0.4314], css: "oklch(0.5319 0.0031 286.29)" },
  { rgb: [0.5412, 0.5412, 0.549], css: "oklch(0.6341 0.0029 286.32)" },
  { rgb: [0.6392, 0.6039, 0.5804], css: "oklch(0.6921 0.0137 56.16)" },
  { rgb: [0.1725, 0.1294, 0.1098], css: "oklch(0.2591 0.0194 45.70)" },
  { rgb: [0.2627, 0.1882, 0.1647], css: "oklch(0.3292 0.0299 38.25)" },
  { rgb: [0.3686, 0.2353, 0.1647], css: "oklch(0.3914 0.0561 48.46)" },
  { rgb: [0.4863, 0.2824, 0.149], css: "oklch(0.4562 0.0857 52.13)" },
  { rgb: [0.6118, 0.3216, 0.1216], css: "oklch(0.5192 0.1165 51.29)" },
  { rgb: [0.7608, 0.3765, 0.1098], css: "oklch(0.5972 0.1461 49.77)" },
  { rgb: [0.8627, 0.4353, 0.1176], css: "oklch(0.6579 0.1605 50.92)" },
  { rgb: [0.9529, 0.502, 0.1255], css: "oklch(0.7163 0.1706 53.45)" },
  { rgb: [0.9647, 0.5725, 0.1804], css: "oklch(0.7503 0.1601 59.95)" },
  { rgb: [0.9804, 0.6824, 0.251], css: "oklch(0.8056 0.1493 72.15)" },
  { rgb: [0.9843, 0.7412, 0.3608], css: "oklch(0.8370 0.1337 76.24)" },
  { rgb: [0.9882, 0.7961, 0.4863], css: "oklch(0.8686 0.1119 78.41)" },
  { rgb: [0.9922, 0.8549, 0.6196], css: "oklch(0.9040 0.0857 80.73)" },
  { rgb: [0.9961, 0.9176, 0.7686], css: "oklch(0.9436 0.0540 83.45)" },
  { rgb: [1, 0.9647, 0.902], css: "oklch(0.9759 0.0232 82.12)" },
]

const SKY_STOPS: readonly (readonly [number, number, number, number])[] = [
  [0, 0.035, 0.035, 0.04],
  [0.4, 0.075, 0.075, 0.08],
  [0.72, 0.16, 0.155, 0.16],
  [0.9, 0.2, 0.185, 0.18],
  [1, 0.25, 0.2, 0.18],
]

const SEA_STOPS: readonly (readonly [number, number, number, number])[] = [
  [0, 0.06, 0.06, 0.065],
  [0.2, 0.13, 0.125, 0.13],
  [0.38, 0.3, 0.2, 0.15],
  [0.55, 0.62, 0.3, 0.1],
  [0.7, 0.953, 0.502, 0.125],
  [0.84, 0.98, 0.682, 0.251],
  [0.94, 1.0, 0.84, 0.55],
  [1, 1.0, 0.94, 0.8],
]

const DY: number[] = []
for (let d = 0.7; d < 120; d *= 1.1) DY.push(d)
const NL = DY.length
const WB = 1.7
const PU = 50
const RES = 16
const US = PU * RES

function hash(x: number, y: number): number {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function noise(x: number, y: number, period: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const fx = x - xi
  const fy = y - yi
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  let x0 = xi
  let x1 = xi + 1
  if (period) {
    x0 = ((xi % period) + period) % period
    x1 = (x0 + 1) % period
  }
  const a = hash(x0, yi)
  const b = hash(x1, yi)
  const c = hash(x0, yi + 1)
  const d = hash(x1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm(x: number, y: number, octaves: number, period: number): number {
  let s = 0
  let n = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < octaves; i++) {
    s += amp * noise(x * f, y * f, period * f)
    n += amp
    amp *= 0.5
    f *= 2
  }
  return s / n
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const smooth = (a: number, b: number, v: number) => {
  const k = clamp01((v - a) / (b - a))
  return k * k * (3 - 2 * k)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k

function sampleRamp(
  stops: readonly (readonly [number, number, number, number])[],
  v: number,
  out: [number, number, number],
): void {
  let i = 1
  while (i < stops.length - 1 && v > stops[i]![0]) i++
  const a = stops[i - 1]!
  const b = stops[i]!
  const k = clamp01((v - a[0]) / (b[0] - a[0]))
  out[0] = mix(a[1], b[1], k)
  out[1] = mix(a[2], b[2], k)
  out[2] = mix(a[3], b[3], k)
}

interface CloudSeaEngine {
  render: (t: number) => { readonly steps: Uint8Array; readonly colors: Uint8Array }
}

function createCloudSeaEngine(): CloudSeaEngine {
  const N = W * H
  const steps = new Uint8Array(N)
  const colors = new Uint8Array(N)

  const lut = new Uint8Array(32768).fill(255)
  const nearest = (r: number, g: number, b: number): number => {
    const k =
      (Math.min(31, (r * 31.99) | 0) << 10) |
      (Math.min(31, (g * 31.99) | 0) << 5) |
      Math.min(31, (b * 31.99) | 0)
    if (lut[k] !== 255) return lut[k]!
    let best = 0
    let bd = 1e9
    for (let i = 0; i < PALETTE.length; i++) {
      const p = PALETTE[i]!.rgb
      const dr = p[0] - r
      const dg = p[1] - g
      const db = p[2] - b
      const d = 0.3 * dr * dr + 0.5 * dg * dg + 0.2 * db * db
      if (d < bd) {
        bd = d
        best = i
      }
    }
    lut[k] = best
    return best
  }

  const g: [number, number, number] = [0, 0, 0]
  const SEAT = new Float32Array(256 * 3)
  for (let i = 0; i < 256; i++) {
    sampleRamp(SEA_STOPS, i / 255, g)
    SEAT[i * 3] = g[0]
    SEAT[i * 3 + 1] = g[1]
    SEAT[i * 3 + 2] = g[2]
  }

  const sky = new Float32Array(N * 3)
  for (let r = 0; r < H; r++) {
    for (let x = 0; x < W; x++) {
      const y = r + 0.5
      const dx = x + 0.5 - SUN_X
      const v = Math.min(1, y / HZ)
      const near = Math.exp(-Math.abs(dx) / 60)
      sampleRamp(SKY_STOPS, Math.pow(v, 1.15 - 0.2 * near), g)
      const haze = 0.9 + 0.2 * fbm(x * 0.025, y * 0.14, 3, 0)
      const hot = Math.pow(smooth(0.6, 1, v), 1.6) * (0.08 + 0.92 * near)
      const k = (r * W + x) * 3
      sky[k] = (g[0] + 0.75 * hot) * haze
      sky[k + 1] = (g[1] + 0.33 * hot) * haze
      sky[k + 2] = (g[2] * (1 - 0.3 * hot) + 0.03 * hot) * haze
      const ci =
        smooth(0.6, 0.78, fbm(x * 0.011 + y * 0.02, y * 0.42, 4, 0)) *
        smooth(4, 14, y) *
        smooth(34, 20, y)
      const lit = ci * 0.5 * near
      sky[k] = mix(sky[k]!, 0.95, lit)
      sky[k + 1] = mix(sky[k + 1]!, 0.5, lit)
      sky[k + 2] = mix(sky[k + 2]!, 0.18, lit)
    }
  }

  const HT = new Float32Array(NL * US)
  const SL = new Float32Array(NL * US)
  const prof = (j: number, u: number) => {
    const n = fbm(u * 0.9, j * 4.7, 4, PU * 0.9)
    return 0.05 + 0.36 * Math.pow(smooth(0.28, 0.74, n), 0.85)
  }
  for (let j = 0; j < NL; j++) {
    for (let i = 0; i < US; i++) {
      const u = i / RES
      HT[j * US + i] = prof(j, u)
      SL[j * US + i] = (prof(j, u + 0.05) - prof(j, u - 0.05)) * 10
    }
  }

  const mat = new Uint8Array(N)
  const lay = new Uint8Array(N)
  const sv = new Float32Array(N)
  const sl = new Float32Array(N)
  const uu = new Float32Array(N)
  const dtop = new Float32Array(N)
  const FR = new Float32Array(N)
  const FG = new Float32Array(N)
  const FB = new Float32Array(N)

  return {
    render(t: number) {
      const drift = t * 0.12
      const pulse = Math.sin((t / 4) * Math.PI * 2)
      mat.fill(SKY)

      for (let x = 0; x < W; x++) {
        const xc = x + 0.5
        let ub = H
        for (let j = NL - 1; j >= 0 && ub > 0; j--) {
          const dy = DY[j]!
          const base = HZ + dy
          const u = ((xc - 100) / dy) * WB + drift + j * 13.7
          let su = u * RES
          su = ((su % US) + US) % US
          const i0 = su | 0
          const f = su - i0
          const i1 = (i0 + 1) % US
          const o = j * US
          const ht = HT[o + i0]! + (HT[o + i1]! - HT[o + i0]!) * f
          const h = ht * dy
          const top = base - h
          const r0 = Math.max(0, Math.ceil(top - 0.5))
          if (r0 >= ub) continue
          const slope = SL[o + i0]! + (SL[o + i1]! - SL[o + i0]!) * f
          for (let r = r0; r < ub; r++) {
            const k = r * W + x
            mat[k] = SEA
            lay[k] = j
            sv[k] = (base - r - 0.5) / h
            sl[k] = slope
            uu[k] = u
            dtop[k] = r + 0.5 - top
          }
          ub = r0
        }
      }

      const sr = SR + 0.35 * pulse
      const glowK = 1 + 0.12 * pulse
      for (let r = 0; r < H; r++) {
        const y = r + 0.5
        for (let x = 0; x < W; x++) {
          const k = r * W + x
          const m = mat[k]!
          const dx = x + 0.5 - SUN_X
          const dsy = y - SUN_Y
          const ds = Math.sqrt(dx * dx + dsy * dsy * 2.2)
          const near = Math.exp(-Math.abs(dx) / 55)
          let cr = 0
          let cg = 0
          let cb = 0
          if (m === SKY) {
            const s = k * 3
            cr = sky[s]!
            cg = sky[s + 1]!
            cb = sky[s + 2]!
            const glow = (Math.exp(-ds / 30) * 0.3 + Math.exp(-ds / 11) * 0.35) * glowK
            cr += glow
            cg += glow * 0.55
            cb += glow * 0.18
            const dd = Math.sqrt(dx * dx + dsy * dsy)
            if (dd < sr + 0.6) {
              const e = dd / sr
              const a = smooth(sr + 0.45, sr - 0.45, dd)
              cr = mix(cr, 1.0, a)
              cg = mix(cg, 0.94 - 0.3 * e * e * e, a)
              cb = mix(cb, 0.78 - 0.5 * e * e, a)
            }
            if (r < 16 && hash(x, r * 5 + 3) > 0.992) {
              const tw = 0.55 + 0.45 * Math.sin(t * (0.8 + hash(r, x) * 1.6) + hash(x, r) * 6.28)
              const st = tw * smooth(16, 2, r) * 0.7
              cr = Math.max(cr, st * 0.95)
              cg = Math.max(cg, st * 0.92)
              cb = Math.max(cb, st * 0.86)
            }
          } else {
            const j = lay[k]!
            const dy = DY[j]!
            const s = sv[k]!
            const u = uu[k]!
            const dt = dtop[k]!
            const rim = Math.exp(-dt / (0.7 + 0.06 * dy))
            const face = clamp01(s)
            const side = clamp01(0.5 - sl[k]! * (dx < 0 ? -1 : 1) * 0.9)
            const close = smooth(3, 14, dy)
            const tex = (noise(u * 3.2, s * 2.5 + j * 5.3, 0) - 0.5) * 0.18 * close
            const sh = noise(u * 2.2 - t * 0.35, j * 1.7 + t * 0.25, 0)
            const shimmer = smooth(0.55, 0.85, sh) * rim * (0.1 + 0.45 * near)
            const az = 0.25 + 0.9 * near
            let b =
              (0.07 + 0.17 * face + 0.22 * (side - 0.5) * face + tex) * az +
              rim * (0.22 + 0.55 * near) +
              shimmer
            b -= 0.2 * smooth(0, -0.6, s)
            b = clamp01(b * (0.9 + 0.12 * smooth(30, 4, dy)))
            const ci = ((b * 255) | 0) * 3
            cr = SEAT[ci]!
            cg = SEAT[ci + 1]!
            cb = SEAT[ci + 2]!
            const cool = (1 - near) * (1 - rim) * 0.7
            cr = mix(cr, 0.07 * az, cool)
            cg = mix(cg, 0.068 * az, cool)
            cb = mix(cb, 0.072 * az, cool)
            const haze = Math.exp(-dy / 5) * 0.85
            const hg = (Math.exp(-ds / 26) * 0.5 + 0.5 * near) * glowK
            cr = mix(cr, 0.17 + 0.83 * hg, haze)
            cg = mix(cg, 0.16 + 0.48 * hg, haze)
            cb = mix(cb, 0.17, haze)
            const bloom = Math.exp(-ds / 13) * 0.5 * glowK * (0.4 + rim)
            cr += bloom
            cg += bloom * 0.62
            cb += bloom * 0.25
          }
          FR[k] = cr
          FG[k] = cg
          FB[k] = cb
        }
      }

      for (let i = 0; i < 3; i++) {
        const bx = Math.floor(((t * (4.5 + i * 0.4) + i * 11 + 30) % (W + 40)) - 20)
        const by = Math.round(16 + i * 2.6 + 0.8 * Math.sin(t * 0.9 + i * 2))
        const up = Math.sin(t * 7 + i * 1.9) > 0
        const cells = up
          ? [
              [0, 0],
              [-1, -1],
              [1, -1],
              [-2, -1],
              [2, -1],
            ]
          : [
              [0, 0],
              [-1, 0],
              [1, 0],
              [-2, 1],
              [2, 1],
            ]
        for (const [ox, oy] of cells) {
          const x = bx + ox!
          const r = by + oy!
          if (x < 0 || x >= W || r < 0 || r >= H) continue
          const k = r * W + x
          if (mat[k] !== SKY) continue
          FR[k] = 0.3
          FG[k] = 0.18
          FB[k] = 0.12
        }
      }

      for (let r = 0; r < H; r++) {
        const fade = smooth(H + 4, H - 6, r + 0.5)
        for (let x = 0; x < W; x++) {
          const k = r * W + x
          const m = mat[k]!
          const cr = FR[k]!
          const cg = FG[k]!
          const cb = FB[k]!
          const floor = m === SKY ? 0.04 : 0.06
          const cellFade = m === SEA ? fade : 1
          const peak = Math.max(cr, cg, cb, 1e-4)
          const level = clamp01(floor + (1 - floor) * Math.pow(peak, 0.85) * 0.95) * cellFade
          const step = Math.max(
            0,
            Math.min(3, Math.round(level * 3 + BAYER[(r & 3) * 4 + (x & 3)]!)),
          )
          steps[k] = step
          const want = step ? Math.min(1, (level + 0.06) / COVER[step]!) : 0
          const scale = ((0.3 + 0.7 * want) * (0.4 + 0.6 * smooth(0.14, 0.5, level))) / peak
          colors[k] = nearest(clamp01(cr * scale), clamp01(cg * scale), clamp01(cb * scale))
        }
      }

      return { steps, colors }
    },
  }
}

export interface AsciiCloudSeaProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Frame rate cap in frames per second (default 15, matching ascii.rest). */
  fps?: number
  /** Pause animation explicitly (e.g., when a modal is closed). */
  paused?: boolean
  /** Static timestamp rendered when reduced-motion or paused is active. */
  stillTime?: number
}

export function AsciiCloudSea({
  fps = 15,
  paused = false,
  stillTime = 6.4,
  className,
  ...props
}: AsciiCloudSeaProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null)
  const { ref: motionRef, shouldAnimate } = useMotionConfig<HTMLDivElement>()
  const [inView, setInView] = React.useState(true)

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node
      motionRef(node)
    },
    [motionRef],
  )

  React.useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInView(entry.isIntersecting)
      },
      { threshold: 0.02 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const engine = createCloudSeaEngine()
    const ground = PALETTE[0]!.css
    let width = 0
    let height = 0

    const resize = () => {
      const rect = container.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = Math.max(1, Math.round(rect.width))
      height = Math.max(1, Math.round(rect.height))
      canvas.width = Math.max(1, Math.round(width * dpr))
      canvas.height = Math.max(1, Math.round(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (t: number) => {
      if (width <= 0 || height <= 0) return
      const { steps, colors } = engine.render(t)
      ctx.fillStyle = ground
      ctx.fillRect(0, 0, width, height)

      // Cover-fit the 200x100 square-cell grid into any container aspect ratio.
      const cell = Math.max(width / W, height / H)
      const offsetX = (width - W * cell) * 0.5
      const offsetY = (height - H * cell) * 0.5

      // Batch by palette color to minimize canvas fillStyle transitions.
      for (let colorIdx = 1; colorIdx < PALETTE.length; colorIdx++) {
        ctx.fillStyle = PALETTE[colorIdx]!.css
        ctx.beginPath()
        let hasDots = false
        for (let r = 0; r < H; r++) {
          const cy = offsetY + (r + 0.5) * cell
          if (cy + cell < 0 || cy - cell > height) continue
          const rowOff = r * W
          for (let x = 0; x < W; x++) {
            const k = rowOff + x
            const step = steps[k]!
            if (step === 0 || colors[k] !== colorIdx) continue
            const cx = offsetX + (x + 0.5) * cell
            if (cx + cell < 0 || cx - cell > width) continue
            const rad = Math.max(0.55, cell * DOT_RADII[step]!)
            ctx.moveTo(cx + rad, cy)
            ctx.arc(cx, cy, rad, 0, Math.PI * 2)
            hasDots = true
          }
        }
        if (hasDots) ctx.fill()
      }
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      draw(stillTime)
    })
    ro.observe(container)

    if (!shouldAnimate || paused || !inView) {
      draw(stillTime)
      return () => ro.disconnect()
    }

    let rafId = 0
    const start = performance.now()
    let lastFrame = -Infinity
    const interval = 1000 / Math.max(1, fps)

    const tick = (now: number) => {
      if (now - lastFrame >= interval) {
        lastFrame = now
        draw(stillTime + (now - start) / 1000)
      }
      rafId = requestAnimationFrame(tick)
    }

    draw(stillTime)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
    }
  }, [fps, inView, paused, shouldAnimate, stillTime])

  return (
    <div
      ref={setRefs}
      data-slot="ascii-cloud-sea"
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden select-none", className)}
      {...props}
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  )
}

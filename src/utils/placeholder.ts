/**
 * Generated placeholder media.
 *
 * These images are deliberately stylised and carry a visible
 * "placeholder" badge so they can never be mistaken for real photographs
 * of the campus. Any media field set to `placeholder:<seed>` is rendered
 * with these helpers; real URLs are passed through untouched.
 */

export const PLACEHOLDER_PREFIX = 'placeholder:'

export function isPlaceholder(src: string | undefined | null): boolean {
  return !!src && src.startsWith(PLACEHOLDER_PREFIX)
}

// ── Deterministic randomness ───────────────────────────────────────
function hashString(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ── Colour helpers ─────────────────────────────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const v = hex.replace('#', '')
  const n = parseInt(v.length === 3 ? v.replace(/(.)/g, '$1$1') : v, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Mix two hex colours; t = 0 → a, t = 1 → b. */
function mix(a: string, b: string, t: number): string {
  const ca = hexToRgb(a)
  const cb = hexToRgb(b)
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t))
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
}

function escapeXml(s: string): string {
  return s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!)
}

const cache = new Map<string, string>()

// ── Photo placeholder (SVG) ────────────────────────────────────────
export interface PhotoPlaceholderOptions {
  seed: string
  title: string
  badge: string
  note?: string
  accent?: string
  width?: number
  height?: number
  /** Hide the text block (e.g. for small thumbnails / hero backgrounds with own copy). */
  minimal?: boolean
}

export function placeholderPhoto({
  seed,
  title,
  badge,
  note,
  accent = '#17365D',
  width = 1600,
  height = 1000,
  minimal = false,
}: PhotoPlaceholderOptions): string {
  const key = `photo|${seed}|${title}|${badge}|${note}|${accent}|${width}|${height}|${minimal}`
  const hit = cache.get(key)
  if (hit) return hit

  const rnd = mulberry32(hashString(seed))
  const W = width
  const H = height
  const ground = H * (0.74 + rnd() * 0.06)
  const skyTop = mix(accent, '#ffffff', 0.55)
  const skyBottom = mix(accent, '#ffffff', 0.9)
  const bldA = mix(accent, '#0b1220', 0.15)
  const bldB = mix(accent, '#ffffff', 0.25)

  const parts: string[] = []
  // Sun
  parts.push(`<circle cx="${W * (0.15 + rnd() * 0.7)}" cy="${H * 0.22}" r="${H * 0.07}" fill="#ffffff" opacity="0.55"/>`)
  // Back row of buildings
  let x = -W * 0.05
  while (x < W) {
    const bw = W * (0.08 + rnd() * 0.14)
    const bh = H * (0.18 + rnd() * 0.22)
    parts.push(`<rect x="${x}" y="${ground - bh}" width="${bw}" height="${bh}" fill="${bldB}" opacity="0.55"/>`)
    x += bw + W * 0.01
  }
  // Front row with windows
  x = W * (rnd() * 0.06)
  while (x < W * 0.98) {
    const bw = W * (0.12 + rnd() * 0.2)
    const bh = H * (0.22 + rnd() * 0.3)
    const top = ground - bh
    parts.push(`<rect x="${x}" y="${top}" width="${bw}" height="${bh}" rx="4" fill="${bldA}"/>`)
    const cols = Math.max(2, Math.floor(bw / (W * 0.03)))
    const rows = Math.max(2, Math.floor(bh / (H * 0.07)))
    const gw = bw / cols
    const gh = bh / rows
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols; c++) {
        if (rnd() < 0.15) continue
        parts.push(
          `<rect x="${(x + c * gw + gw * 0.22).toFixed(1)}" y="${(top + r * gh + gh * 0.3).toFixed(1)}" width="${(gw * 0.56).toFixed(1)}" height="${(gh * 0.45).toFixed(1)}" fill="#ffffff" opacity="${(0.25 + rnd() * 0.35).toFixed(2)}"/>`,
        )
      }
    }
    x += bw + W * (0.02 + rnd() * 0.05)
  }
  // Trees
  for (let i = 0; i < 7; i++) {
    const tx = rnd() * W
    const tr = H * (0.03 + rnd() * 0.04)
    parts.push(`<circle cx="${tx}" cy="${ground - tr * 0.6}" r="${tr}" fill="${mix('#2e7d5b', accent, 0.25)}" opacity="0.9"/>`)
  }

  const fs = Math.round(H * 0.06)
  const text = minimal
    ? `<g transform="translate(${W * 0.04} ${H * 0.07})"><rect width="${badge.length * fs * 0.42 + fs}" height="${fs * 0.95}" rx="${fs * 0.48}" fill="#0f172a" opacity="0.72"/><text x="${fs * 0.5}" y="${fs * 0.64}" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="${fs * 0.42}" font-weight="700" letter-spacing="1.5" fill="#fff">${escapeXml(badge)}</text></g>`
    : `<g font-family="Inter, Segoe UI, Arial, sans-serif">
        <g transform="translate(${W * 0.05} ${H * 0.07})"><rect width="${badge.length * fs * 0.36 + fs}" height="${fs * 0.85}" rx="${fs * 0.42}" fill="#0f172a" opacity="0.72"/><text x="${fs * 0.5}" y="${fs * 0.57}" font-size="${fs * 0.36}" font-weight="700" letter-spacing="2" fill="#fff">${escapeXml(badge)}</text></g>
        <text x="${W * 0.05}" y="${H * 0.86}" font-size="${fs}" font-weight="700" fill="#fff">${escapeXml(title)}</text>
        ${note ? `<text x="${W * 0.05}" y="${H * 0.86 + fs * 0.95}" font-size="${fs * 0.42}" fill="#fff" opacity="0.85">${escapeXml(note)}</text>` : ''}
      </g>`

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset="1" stop-color="${skyBottom}"/></linearGradient>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix('#94a3b8', accent, 0.15)}"/><stop offset="1" stop-color="${mix('#475569', accent, 0.2)}"/></linearGradient>
<linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0.45" stop-color="#0f172a" stop-opacity="0"/><stop offset="1" stop-color="#0f172a" stop-opacity="${minimal ? 0.25 : 0.7}"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#s)"/>
${parts.join('')}
<rect y="${ground}" width="${W}" height="${H - ground}" fill="url(#g)"/>
<rect width="${W}" height="${H}" fill="url(#v)"/>
${text}
</svg>`

  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  cache.set(key, url)
  return url
}

// ── 360° placeholder (equirectangular canvas) ──────────────────────
export interface PanoramaPlaceholderOptions {
  seed: string
  title: string
  badge: string
  note: string
  accent?: string
  compass: { north: string; east: string; south: string; west: string }
  /** Yaw (deg) that faces map-north inside this sphere. */
  northOffset?: number
}

/** Draws a labelled 2:1 equirectangular sphere. Returns a JPEG data URL. */
export function placeholderPanorama({
  seed,
  title,
  badge,
  note,
  accent = '#17365D',
  compass,
  northOffset = 0,
}: PanoramaPlaceholderOptions): string {
  const key = `pano|${seed}|${title}|${badge}|${note}|${accent}|${compass.north}|${northOffset}`
  const hit = cache.get(key)
  if (hit) return hit

  const W = 4096
  const H = 2048
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const rnd = mulberry32(hashString(seed))
  const horizon = H / 2
  /** yaw (deg, clockwise from image centre) → x */
  const yawToX = (deg: number) => (((W / 2 + (deg / 360) * W) % W) + W) % W

  // Sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, mix(accent, '#ffffff', 0.35))
  sky.addColorStop(1, mix(accent, '#ffffff', 0.92))
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, horizon)

  // Ground
  const ground = ctx.createLinearGradient(0, horizon, 0, H)
  ground.addColorStop(0, mix('#cbd5e1', accent, 0.1))
  ground.addColorStop(1, mix('#475569', accent, 0.25))
  ctx.fillStyle = ground
  ctx.fillRect(0, horizon, W, H - horizon)

  // Buildings around the horizon (wrap seamlessly)
  const drawBuilding = (bx: number, bw: number, bh: number, color: string, windows: boolean) => {
    for (const offset of [0, -W, W]) {
      const x = bx + offset
      if (x + bw < 0 || x > W) continue
      ctx.fillStyle = color
      ctx.fillRect(x, horizon - bh, bw, bh)
      if (!windows) continue
      const cols = Math.max(2, Math.floor(bw / 34))
      const rows = Math.max(2, Math.floor(bh / 42))
      const gw = bw / cols
      const gh = bh / rows
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = `rgba(255,255,255,${0.2 + ((r * 7 + c * 13) % 10) / 30})`
          ctx.fillRect(x + c * gw + gw * 0.25, horizon - bh + r * gh + gh * 0.3, gw * 0.5, gh * 0.42)
        }
      }
    }
  }
  let x = 0
  while (x < W) {
    const bw = 120 + rnd() * 260
    drawBuilding(x, bw, 120 + rnd() * 180, mix(accent, '#ffffff', 0.45), false)
    x += bw + 10
  }
  x = rnd() * 80
  while (x < W) {
    const bw = 180 + rnd() * 380
    drawBuilding(x, bw, 160 + rnd() * 260, mix(accent, '#0b1220', 0.1), true)
    x += bw + 60 + rnd() * 200
  }
  // Trees
  for (let i = 0; i < 40; i++) {
    const tx = rnd() * W
    const tr = 26 + rnd() * 30
    ctx.fillStyle = mix('#2e7d5b', accent, 0.2)
    ctx.beginPath()
    ctx.arc(tx, horizon - tr * 0.5, tr, 0, Math.PI * 2)
    ctx.fill()
  }

  // Orientation grid
  ctx.lineWidth = 2
  for (let deg = 0; deg < 360; deg += 15) {
    const gx = yawToX(deg + northOffset)
    ctx.strokeStyle = deg % 90 === 0 ? 'rgba(15,23,42,0.35)' : 'rgba(15,23,42,0.1)'
    ctx.beginPath()
    ctx.moveTo(gx, horizon + 30)
    ctx.lineTo(gx, H)
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(0, horizon)
  ctx.lineTo(W, horizon)
  ctx.stroke()

  // Compass letters on the ground, just below the horizon
  const font = 'Inter, "Segoe UI", Arial, sans-serif'
  const dirs: [number, string][] = [
    [0, compass.north],
    [90, compass.east],
    [180, compass.south],
    [270, compass.west],
  ]
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [deg, label] of dirs) {
    const cx = yawToX(deg + northOffset)
    ctx.fillStyle = 'rgba(15,23,42,0.72)'
    ctx.beginPath()
    ctx.arc(cx, horizon + 46, 32, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 34px ${font}`
    ctx.fillText(label, cx, horizon + 48)
  }

  // Labels in four directions
  for (const deg of [0, 90, 180, 270]) {
    const cx = yawToX(deg + northOffset)
    const cy = horizon - 250
    ctx.font = `700 34px ${font}`
    const badgeW = ctx.measureText(badge).width + 60
    ctx.fillStyle = 'rgba(15,23,42,0.78)'
    roundRect(ctx, cx - badgeW / 2, cy - 120, badgeW, 60, 30)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.fillText(badge, cx, cy - 88)

    ctx.font = `800 72px ${font}`
    ctx.fillStyle = '#0f172a'
    ctx.fillText(title, cx, cy)
    ctx.font = `500 32px ${font}`
    ctx.fillStyle = 'rgba(15,23,42,0.75)'
    ctx.fillText(note, cx, cy + 62)
  }

  const url = canvas.toDataURL('image/jpeg', 0.82)
  cache.set(key, url)
  return url
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

// Draws the starfield as one SVG string. Every streak sits on a spoke through
// the middle and grows outward, which reads as flying forward at speed.

// A small seeded generator, so the sky is the same on every load.
function seeded(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const STREAKS = 110
const STARS = 90

// Blends two #rrggbb colors: 0 gives the first, 1 the second.
function blend(cool, hot, t) {
  const part = i => {
    const a = parseInt(cool.slice(i, i + 2), 16)
    const b = parseInt(hot.slice(i, i + 2), 16)
    return Math.round(a + (b - a) * t).toString(16).padStart(2, '0')
  }
  return `#${part(1)}${part(3)}${part(5)}`
}

// heat: 0 is cool blue, 1 is red. nowSeconds keeps each streak where it was
// when the scene is drawn again in a new color.
export function buildScene(heat = 0, nowSeconds = 0) {
  const t = Math.min(1, Math.max(0, heat))
  const rand = seeded(1977)
  const fixed = n => n.toFixed(1)
  const parts = []

  for (let i = 0; i < STARS; i++) {
    const x = rand() * 1600 - 800
    const y = rand() * 1000 - 500
    const r = 0.5 + rand() * 0.9
    const o = 0.25 + rand() * 0.5
    parts.push(`<circle cx="${fixed(x)}" cy="${fixed(y)}" r="${r.toFixed(2)}" fill="${blend('#cfe0ff', '#ffd2c4', t)}" opacity="${o.toFixed(2)}"/>`)
  }

  for (let i = 0; i < STREAKS; i++) {
    const angle = rand() * 360
    const start = 90 + rand() * 330
    const length = 18 + rand() * 90
    const width = 0.8 + rand() * 1.6
    const opacity = 0.45 + rand() * 0.5
    // Full heat flies about three times as fast as idle.
    const duration = (5 + rand() * 7) / (1 + 2 * t)
    const delay = (rand() * duration + nowSeconds) % duration
    const paint = rand() < 0.7 ? 'a' : 'b'
    parts.push(
      `<g transform="rotate(${fixed(angle)})" opacity="${opacity.toFixed(2)}">` +
        `<rect class="s" x="${fixed(start)}" y="${(-width / 2).toFixed(2)}" width="${fixed(length)}" height="${width.toFixed(2)}" rx="${(width / 2).toFixed(2)}" fill="url(#${paint})" style="animation-duration:${duration.toFixed(2)}s;animation-delay:-${delay.toFixed(2)}s"/>` +
        `</g>`,
    )
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-800 -500 1600 1000" preserveAspectRatio="xMidYMid slice">` +
    `<defs>` +
    `<linearGradient id="a"><stop offset="0" stop-color="${blend('#3f7dff', '#ff1f0f', t)}" stop-opacity="0"/><stop offset="0.7" stop-color="${blend('#8fb8ff', '#ff5a3c', t)}" stop-opacity="0.8"/><stop offset="1" stop-color="${blend('#f2f7ff', '#ffc9b8', t)}"/></linearGradient>` +
    `<linearGradient id="b"><stop offset="0" stop-color="${blend('#7a5cff', '#ff3d00', t)}" stop-opacity="0"/><stop offset="0.7" stop-color="${blend('#b9a8ff', '#ff8a4a', t)}" stop-opacity="0.7"/><stop offset="1" stop-color="${blend('#ffffff', '#ffe0cf', t)}"/></linearGradient>` +
    `<radialGradient id="glow" cx="0" cy="0" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${blend('#1c3f8f', '#8f1c14', t)}" stop-opacity="0.45"/><stop offset="0.5" stop-color="${blend('#0c1c48', '#480c0a', t)}" stop-opacity="0.25"/><stop offset="1" stop-color="#03050d" stop-opacity="0"/></radialGradient>` +
    `</defs>` +
    `<style>` +
    `.s{animation-name:jump;animation-timing-function:cubic-bezier(.55,0,.9,.45);animation-iteration-count:infinite}` +
    `@keyframes jump{0%{transform:scale(.22);opacity:0}14%{opacity:1}88%{opacity:1}100%{transform:scale(3.4);opacity:0}}` +
    `</style>` +
    `<rect x="-800" y="-500" width="1600" height="1000" fill="#03050d"/>` +
    `<rect x="-800" y="-500" width="1600" height="1000" fill="url(#glow)"/>` +
    parts.join('') +
    `</svg>`
  )
}

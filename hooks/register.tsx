import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Engine } from '../types'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Deep space: near-black navy surfaces, pale blue-white words, a lightspeed blue accent.
const { theme, problems } = makeColors({
  label: 'Warp speed',
  only: 'dark',
  roles: { accent: '#4f9dff', danger: '#ff5a4f', success: '#4fd08a', warning: '#ffc247', pro: '#a98bff' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#05070f',
        'surface-1': '#0a0f1e',
        'surface-2': '#0f1629',
        'surface-3': '#141c33',
        'text-primary': '#eaf1ff',
        'text-secondary': '#c0cde8',
        'text-muted': '#93a3c4',
      },
    },
  },
})

// Heat runs 0 to MAX. A turn starting, each model request and each tool call
// add some; a long turn keeps warming; a quiet session cools back to blue.
const MAX = 6
const TICK_MS = 15_000
const IDLE: Engine = { heat: 0, busy: 0 }
const engine = atom({ plugin: 'warp-speed', key: 'engine' } as const, IDLE, { shape: 'engine-1' })
const level = atom({ plugin: 'warp-speed', key: 'level' } as const, 0)

// Changes the engine, then moves the drawn level only when it crosses a whole
// step, so the backdrop is drawn again a handful of times and not on every call.
async function change($: EngineInterface, fn: (now: Engine) => Engine): Promise<void> {
  // The color is decoration: a failure here must never get in the way of a turn.
  try {
    const next = await update($, engine, now => {
      const made = fn(now)

      return { heat: Math.min(MAX, Math.max(0, made.heat)), busy: Math.max(0, made.busy) }
    })
    const step = Math.round(next.heat)

    if ((await read($, level)) !== step) {
      await update($, level, () => step)
    }
  } catch (error) {
    $.ui.log(String(error))
  }
}

const BASE: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'warp', glass: { blur: 8, tint: '#060a18', opacity: 0.72 } },
}

// Solid enough boxes under the words, so streaks never run behind bare text.
const STYLED: ThemeSetArgs = {
  ...BASE,
  style: {
    UserMessage: {
      color: '#eaf1ff',
      backgroundColor: '#14264fe6',
      borderColor: '#4f9dff66',
      borderWidth: 1,
      radius: 14,
    },
    AssistantMessage: { color: '#eaf1ff', backgroundColor: '#070b18e0', radius: 14, padding: 14 },
    ToolUse: { color: '#c0cde8', backgroundColor: '#0a1022e0', radius: 8, paddingX: 8 },
  },
}

// A low engine rumble, heard only if the person turns the theme's sound on.
const FULL: ThemeSetArgs = {
  ...STYLED,
  sound: { ambience: { layers: [{ wave: 'brown', drone: true, gain: 0.15 }] } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    // An older build refuses a set that names sound or style, so step down.
    for (const look of [FULL, STYLED, BASE]) {
      try {
        const set = await $.theme.set(look)

        if (!set.isDrawn) {
          $.ui.log(set.reason)
        }
        break
      } catch (error) {
        $.ui.log(String(error))
      }
    }

    // A reload starts with nothing running, so a count left over is dropped.
    await change($, now => ({ ...now, busy: 0 }))
    $.clock.every(TICK_MS, () =>
      change($, now => ({ ...now, heat: now.busy > 0 ? now.heat + 0.25 : now.heat - 1 })),
    )

    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    await change($, now => ({ heat: now.heat + 1, busy: now.busy + 1 }))

    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    await change($, now => ({ ...now, heat: now.heat + 0.25 }))

    return yield* next(e)
  })

  on('tool.call', async ($, e, next) => {
    await change($, now => ({ ...now, heat: now.heat + 0.5 }))

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    await change($, now => ({ ...now, busy: now.busy - 1 }))

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    const step = await read($, level)
    const seconds = (await $.clock.now()) / 1000

    return (
      <Svg
        source={buildScene(step / MAX, seconds)}
        alt="Stars streaking past as if jumping to lightspeed, redder the harder Claude is working"
        isInteractive
      />
    )
  })
}

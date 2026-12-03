// How hard Claude has been working lately.
export type Engine = {
  // 0 (idle) to 6 (flat out), in fractions.
  heat: number
  // Turns running now, the main one and any subagents.
  busy: number
}

declare module 'claude-code' {
  interface PluginState {
    'warp-speed': {
      engine: Shaped<Engine>
      // The whole step of heat the backdrop is drawn at: 0 to 6.
      level: number
    }
  }
}

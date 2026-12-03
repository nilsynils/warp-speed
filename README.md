# Warp speed

A dark deep-space theme for the Claude desktop and mobile apps. Stars streak out from the middle of the screen behind the conversation, like a jump to lightspeed. The harder Claude works (turns, model requests, tool calls), the redder and faster the stars get. When it goes quiet they cool back to blue within about a minute and a half.

It also tints the app's colors navy, puts messages on solid dark boxes so they stay easy to read, and adds a low engine rumble you can turn on with the speaker button in the session's title bar.

The terminal and editor extensions don't draw themes, so it only shows in the desktop and mobile apps.

## Install

In the desktop app: click **+** next to the prompt box, then **Plugins**, then **Add marketplace**, and enter `nilsynils/warp-speed`. Then click **Add plugin**.

At the prompt of a terminal session:

```
/plugin install warp-speed --marketplace nilsynils/warp-speed
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```bash
claude plugin install warp-speed --marketplace nilsynils/warp-speed
```

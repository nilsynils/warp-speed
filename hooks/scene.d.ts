/**
 * The whole backdrop as one SVG document: stars streaking out from the middle.
 *
 * @param heat 0 (cool blue) to 1 (red)
 * @param nowSeconds the time now, so a redraw picks each streak up where it was
 */
export function buildScene(heat?: number, nowSeconds?: number): string

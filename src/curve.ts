export type Point = readonly [x: number, y: number];

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * An SVG path through every point, smoothed as a Catmull-Rom spline and written
 * as cubic Béziers. The curve passes through each point exactly, so a value read
 * off the line is the value in the data. The two ends reuse their own point as
 * the missing neighbour, which keeps the curve from overshooting at the edges.
 */
export function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  let d = `M ${round(first[0])} ${round(first[1])}`;
  if (rest.length === 0) return d;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 2] ?? points[i - 1];
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const [x3, y3] = points[i + 1] ?? points[i];
    d += ` C ${round(x1 + (x2 - x0) / 6)} ${round(y1 + (y2 - y0) / 6)} ${round(x2 - (x3 - x1) / 6)} ${round(y2 - (y3 - y1) / 6)} ${round(x2)} ${round(y2)}`;
  }
  return d;
}

/** Closes a line path down to `baseline` so it can be filled as an area. */
export function areaPath(line: string, points: readonly Point[], baseline: number): string {
  if (points.length === 0) return "";
  const lastX = round(points[points.length - 1][0]);
  const firstX = round(points[0][0]);
  return `${line} L ${lastX} ${round(baseline)} L ${firstX} ${round(baseline)} Z`;
}

/** The data index under a pointer, from its position across the plot (0 to 1). */
export function indexAt(fraction: number, count: number): number {
  if (count <= 1) return 0;
  const clamped = Math.min(1, Math.max(0, fraction));
  return Math.round(clamped * (count - 1));
}

/**
 * Where a key press lands, or `undefined` for a key the chart doesn't use.
 * Follows the slider pattern: right and up go forward, left and down go back.
 * Shift moves a tenth of the chart, and Escape (`null`) lets go.
 */
export function indexForKey(key: string, at: number, count: number, shift = false): number | null | undefined {
  const step = shift ? Math.max(1, Math.round(count / 10)) : 1;
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return Math.min(count - 1, at + step);
    case "ArrowLeft":
    case "ArrowDown":
      return Math.max(0, at - step);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "Escape":
      return null;
    default:
      return undefined;
  }
}

/**
 * A y-domain that holds every value. It starts at zero unless the data goes
 * below it, and the top is the largest value, so the chart never hides a peak.
 */
export function domainOf(values: readonly number[]): [number, number] {
  if (values.length === 0) return [0, 1];
  const min = Math.min(0, ...values);
  const max = Math.max(...values);
  return max === min ? [min, min + 1] : [min, max];
}

export type Point = readonly [x: number, y: number];

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * The curve's slope at each point, by the Fritsch-Carlson method (d3 calls the
 * result `curveMonotoneX`). It's level at a peak, at a dip and beside a flat
 * stretch, and never steep enough to swing past the next point.
 */
function slopesAt(points: readonly Point[]): number[] {
  const end = points.length - 1;
  const widths = points.slice(1).map(([x], i) => x - points[i][0]);
  const rises = points.slice(1).map(([, y], i) => (widths[i] ? (y - points[i][1]) / widths[i] : 0));
  if (end < 2) return points.map(() => rises[0] ?? 0);
  const slopes = points.map((_, i) => {
    const [before, after] = [rises[i - 1], rises[i]];
    if (i === 0 || i === end || before * after <= 0) return 0;
    const mean = (before * widths[i] + after * widths[i - 1]) / (widths[i - 1] + widths[i]);
    return Math.sign(before) * Math.min(2 * Math.abs(before), 2 * Math.abs(after), Math.abs(mean));
  });
  slopes[0] = (3 * rises[0] - slopes[1]) / 2;
  slopes[end] = (3 * rises[end - 1] - slopes[end - 1]) / 2;
  return slopes;
}

/**
 * An SVG path through every point, left to right, smoothed as a monotone cubic
 * spline and written as cubic Béziers. Between two points the curve never goes
 * above the higher one or below the lower one, so it can't draw a peak or a dip
 * that isn't in the data.
 */
export function smoothPath(points: readonly Point[]): string {
  if (points.length === 0) return "";
  const slopes = slopesAt(points);
  let d = `M ${round(points[0][0])} ${round(points[0][1])}`;
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const third = (x2 - x1) / 3;
    d += ` C ${round(x1 + third)} ${round(y1 + slopes[i - 1] * third)} ${round(x2 - third)} ${round(y2 - slopes[i] * third)} ${round(x2)} ${round(y2)}`;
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
